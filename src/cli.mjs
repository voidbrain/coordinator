// F-024-T02: the live index service's command line. `rebuild` builds the cache once (local checkouts, no token);
// `serve` is the supervised process (launchd, Task Scheduler, systemd --user files in service/). F-024-T03: serve polls
// GitHub every 5 minutes with conditional requests and rebuilds only a repository that changed, with the read-only
// token from a file on the base. F-024-T04: serve also answers the MCP read tools on 127.0.0.1 (src/mcp.mjs);
// F-024-T05: and the live screen (src/screen.mjs). F-030-T02: serve reads each repository from its own clone in
// <data>/clones, updated with git fetch; GitHub's API is asked only for PRs, CI runs and PR state. F-034-T02: with a
// write token in <data>/github-write-token (owner step F-034-T03), serve opens one derived-closing bot PR per
// repository per day after a poll; without the file it opens none.
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { backfillMerged } from './merged-prs.mjs';
import { closingReader, landedAs } from './closing-proof.mjs';
import { cleanUpdate } from './closing-branch.mjs';
import { dailyBotPrs, githubWriter, localDay } from './derived-closing.mjs';
import { rebuild, removeStaleCopies, sources, sweepStaleCopies } from './live-index.mjs';
import { clonePath, gitEnv, noteFetch, syncClone } from './clones.mjs';
import { rebuildInWorker } from './rebuild-worker.mjs';
import { indexToken, mcpServer } from './mcp.mjs';
import { reservations, takenNames } from './reservations.mjs';
import { bricksCss, screen } from './screen.mjs';
import { poller, readToken } from './poller.mjs';

const USAGE =
  'Usage: node src/cli.mjs (rebuild | serve | backfill-merged) [--data <dir>] [--checkout <coordinator checkout>] [--remote] [--token <file>] [--port <n>] [--days <n>]\n' +
  '  --data      cache and logs folder (default ~/.coordinator-index)\n' +
  '  --checkout  the coordinator checkout whose .solution.json lists the repositories (default this one)\n' +
  '  --remote    rebuild: read GitHub instead of local checkouts; set GH_TOKEN (node tools/with-gh-token.mjs …)\n' +
  '  --token     serve, backfill-merged: the read-only GitHub token file (default <data>/github-token)\n' +
  '  --days      backfill-merged: how far back to read merged PRs once (1-92, default 92)\n' +
  '  --port      serve: the MCP read tools (and reserve_id, F-034-T01) at http://127.0.0.1:<n>/mcp and the screen at / (default 7380), both asking\n' +
  '              for the index token in <data>/index-token (made on the first serve; B-031)';
const EVERY_MS = 5 * 60 * 1000;

function options(argv) {
  const [command, ...rest] = argv;
  if (!['rebuild', 'serve', 'backfill-merged'].includes(command)) return null;
  const o = {
    command,
    data: join(homedir(), '.coordinator-index'),
    checkout: resolve(fileURLToPath(new URL('..', import.meta.url))),
    remote: false,
    token: null,
    port: 7380,
    days: 92,
  };
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '--remote') o.remote = true;
    else if (['--data', '--checkout', '--token'].includes(rest[i]) && rest[i + 1] !== undefined)
      o[rest[i].slice(2)] = resolve(rest[++i]);
    else if (rest[i] === '--port' && /^[1-9]\d{0,4}$/.test(rest[i + 1] ?? '') && Number(rest[i + 1]) <= 65535)
      o.port = Number(rest[++i]);
    else if (rest[i] === '--days' && /^[1-9]\d?$/.test(rest[i + 1] ?? '') && Number(rest[i + 1]) <= 92)
      o.days = Number(rest[++i]);
    else return null;
  }
  return o;
}

async function once(o, log) {
  const list = sources(o.checkout);
  await rebuild(join(o.data, 'index.sqlite'), list, { remote: o.remote });
  log(`rebuilt ${list.length} repositories from ${o.remote ? 'GitHub' : 'local checkouts'}`);
}

const o = options(process.argv.slice(2));
if (!o) {
  console.error(USAGE);
  process.exit(2);
}
if (o.command === 'rebuild') {
  const log = (line) => console.log(`${line} into ${join(o.data, 'index.sqlite')}`);
  await once(o, log).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
} else if (o.command === 'backfill-merged') {
  // F-029-T03: once, with the live index stopped (its rebuilds replace the cache file).
  try {
    const token = readToken(o.token ?? join(o.data, 'github-token'));
    const out = await backfillMerged({
      db: join(o.data, 'index.sqlite'),
      list: sources(o.checkout),
      token,
      days: o.days,
      log: (line) => console.log(line),
    });
    console.log(`added ${out.added} merged PRs from the last ${o.days} days${out.stopped ? `; ${out.stopped}` : ''}`);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
} else {
  mkdirSync(join(o.data, 'logs'), { recursive: true });
  const log = (line) => {
    const text = `${new Date().toISOString()} ${line}\n`;
    appendFileSync(join(o.data, 'logs', 'index.log'), text);
    process.stdout.write(text);
  };
  let token;
  try {
    token = readToken(o.token ?? join(o.data, 'github-token'));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
  const db = join(o.data, 'index.sqlite');
  removeStaleCopies(db, log); // B-033: copies left by rebuilds a restart cut short
  sweepStaleCopies(db, log); // B-033-T02: and again every hour while it runs
  const bricks = sources(o.checkout).find((s) => s.repo === 'bricks')?.checkout;
  let access;
  try {
    access = indexToken(join(o.data, 'index-token'));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
  // F-034-T01: ID reservations in a store of their own, never in the disposable cache.
  const list = sources(o.checkout);
  const { reserve } = reservations(join(o.data, 'reservations.sqlite'), {
    repos: list.map((s) => s.repo),
    taken: (repo) =>
      takenNames(
        o.data,
        list.find((s) => s.repo === repo),
        { token },
      ),
  });
  // B-055-T02: the commit this service started from, so project_health can say when main has moved on.
  const running = { repo: list[0].repo };
  try {
    running.commit = execFileSync('git', ['-C', o.checkout, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch (e) {
    running.error = 'git could not read its checkout';
    log(`start commit unknown: ${e.message}`);
  }
  const mcp = mcpServer(db, () => screen(db, bricks && bricksCss(bricks)), access, { reserve, running });
  mcp.on('error', (e) => {
    log(`MCP server: ${e.message}`);
    process.exit(1);
  });
  mcp.listen(o.port, '127.0.0.1', () =>
    log(
      `MCP read tools at http://127.0.0.1:${o.port}/mcp, the screen at http://127.0.0.1:${o.port}/?token=<index-token>, both with the token in ${join(o.data, 'index-token')}`,
    ),
  );
  // F-034-T02: the write token is separate from the read-only one and optional; without it nothing is written.
  const cloneOf = (ownerName) =>
    clonePath(
      o.data,
      list.find((s) => s.ownerName === ownerName),
    );
  let writer = null;
  try {
    writer = githubWriter({
      token: readToken(join(o.data, 'github-write-token')),
      clean: (ownerName, c) => cleanUpdate(cloneOf(ownerName), gitEnv(o.data, token))(c),
    });
  } catch (e) {
    log(`derived closing off: ${e.message}`);
  }
  let closedOn = null;
  const poll = poller({
    list: sources(o.checkout),
    token,
    sync: (s) => syncClone(o.data, s, { token }),
    note: (repo, error) => noteFetch(db, repo, error),
    // B-030: in a worker thread, so the read tools answer from the last built cache while it runs
    rebuildOne: (s, merged, runs, signal) =>
      rebuildInWorker({ b030: true, db, data: o.data, s, merged, runs, token }, signal),
    log,
  });
  // The first poll rebuilds every repository; a failed one keeps the last good cache and is logged. The next poll
  // starts 5 minutes after one ends, never while one is running, and is scheduled even when a poll or its log
  // throws (B-009): the chain must never end silently.
  const run = async () => {
    try {
      const rebuilt = await poll();
      if (rebuilt.length) log(`rebuilt ${rebuilt.join(', ')} from local clones`);
      if (writer && closedOn !== localDay()) {
        closedOn = localDay();
        await dailyBotPrs({
          db,
          list,
          github: writer,
          proof: closingReader({
            token,
            landed: (ownerName, sha) => landedAs(cloneOf(ownerName), sha),
          }),
          day: closedOn,
          log,
        });
      }
    } catch (e) {
      try {
        log(`poll failed: ${e.message}`);
      } catch {
        // the log cannot be written; the next poll still runs
      }
    } finally {
      setTimeout(run, EVERY_MS);
    }
  };
  await run();
}
