// B-033: rebuilds leave index.sqlite.*.next copies in the live data folder. A rebuild whose worker exits without an
// answer removes its copy, and serve removes copies older than a day when it starts (one a restart cut short).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { removeStaleCopies } from '../src/live-index.mjs';
import { removeTree } from './remove-tree.mjs';

const DAY = 24 * 60 * 60 * 1000;
const cli = resolve('src/cli.mjs');

// In worker threads only: the cache copy is written, then the worker exits at once, as a crashed worker would.
const EXIT_AFTER_COPY = `
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { isMainThread } from 'node:worker_threads';
if (!isMainThread) {
  const copy = fs.copyFileSync;
  fs.copyFileSync = (...args) => {
    copy(...args);
    process.exit(1);
  };
  syncBuiltinESMExports();
}
`;

test('a rebuild whose worker exits without an answer leaves no copy of the cache', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'stale-copies-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const db = join(dir, 'index.sqlite');
  writeFileSync(db, 'invented cache');
  const script = `
    import { rebuildInWorker } from ${JSON.stringify(pathToFileURL(resolve('src/rebuild-worker.mjs')).href)};
    const s = { repo: 'invented', ownerName: 'example/invented', ref: 'main', others: [] };
    try {
      await rebuildInWorker({ b030: true, db: ${JSON.stringify(db)}, data: ${JSON.stringify(dir)}, s, merged: [], runs: [], token: '' });
    } catch (e) {
      console.log(e.message);
    }
  `;
  const run = join(dir, 'run.mjs');
  writeFileSync(run, script);
  const r = spawnSync(
    process.execPath,
    ['--import', `data:text/javascript,${encodeURIComponent(EXIT_AFTER_COPY)}`, run],
    { encoding: 'utf8' },
  );
  assert.match(r.stdout, /rebuild worker exited without an answer/, r.stderr);
  assert.deepEqual(readdirSync(dir).sort(), ['index.sqlite', 'run.mjs']);
});

const freePort = () =>
  new Promise((done) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => {
      const port = s.address().port;
      s.close(() => done(port));
    });
  });

test('serve removes leftover cache copies older than a day when it starts, and keeps newer ones', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'stale-copies-serve-'));
  const checkout = join(root, 'checkout');
  mkdirSync(checkout, { recursive: true });
  writeFileSync(
    join(checkout, '.solution.json'),
    JSON.stringify({ id: 'hub', repository: 'example/hub', repositories: [] }),
  );
  const data = join(root, 'data');
  mkdirSync(data);
  const old = 'index.sqlite.00000000-0000-4000-8000-000000000001.next';
  const fresh = 'index.sqlite.00000000-0000-4000-8000-000000000002.next';
  for (const f of [old, `${old}-journal`, fresh, 'index.sqlite', 'unrelated.next'])
    writeFileSync(join(data, f), 'invented');
  const twoDaysAgo = new Date(Date.now() - 2 * DAY);
  for (const f of [old, `${old}-journal`, 'unrelated.next']) utimesSync(join(data, f), twoDaysAgo, twoDaysAgo);
  writeFileSync(join(root, 'token'), 'fixture-token\n');
  // No network: GitHub's git and API point at nothing.
  writeFileSync(join(root, 'gitconfig'), `[url "file://${join(root, 'none')}/"]\n\tinsteadOf = https://github.com/\n`);
  // The hourly sweep runs every 50 ms here (B-033-T02).
  const offline = `globalThis.fetch = async () => { throw Error("offline fixture"); };
const every = globalThis.setInterval;
globalThis.setInterval = (f, ms, ...rest) => every(f, ms === 3600000 ? 50 : ms, ...rest);`;
  const child = spawn(
    process.execPath,
    [
      '--import',
      `data:text/javascript,${encodeURIComponent(offline)}`,
      cli,
      'serve',
      '--data',
      data,
      '--checkout',
      checkout,
      '--token',
      join(root, 'token'),
      '--port',
      String(await freePort()),
    ],
    {
      env: { ...process.env, GIT_CONFIG_GLOBAL: join(root, 'gitconfig'), GIT_CONFIG_NOSYSTEM: '1', GH_TOKEN: '' },
      stdio: ['ignore', 'ignore', 'pipe'],
    },
  );
  const exited = new Promise((done) => child.on('exit', done));
  t.after(async () => {
    child.kill('SIGKILL');
    await exited;
    await removeTree(root);
  });
  let stderr = '';
  child.stderr.on('data', (d) => (stderr += d));
  const logFile = join(data, 'logs', 'index.log');
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline && !(existsSync(logFile) && readFileSync(logFile, 'utf8').includes('MCP read tools')))
    await new Promise((r) => setTimeout(r, 100));
  const files = readdirSync(data);
  assert.ok(!files.includes(old) && !files.includes(`${old}-journal`), `${files.join(', ')}\n${stderr}`);
  assert.ok(
    files.includes(fresh) && files.includes('index.sqlite') && files.includes('unrelated.next'),
    files.join(', '),
  );
  // B-033-T02: a copy that becomes a day old while serve runs goes too, without another start.
  const later = 'index.sqlite.00000000-0000-4000-8000-000000000003.next';
  writeFileSync(join(data, later), 'invented');
  utimesSync(join(data, later), twoDaysAgo, twoDaysAgo);
  while (Date.now() < deadline && existsSync(join(data, later))) await new Promise((r) => setTimeout(r, 50));
  assert.ok(!existsSync(join(data, later)), 'the running service left a copy older than a day');
  assert.ok(existsSync(join(data, fresh)), 'the running service removed a younger copy');
});

// Review of #431: one unreadable or odd entry must never stop serve from starting; it is logged and skipped, and only
// index.sqlite.<uuid>.next and its journal are copies.
const COPY = 'index.sqlite.00000000-0000-4000-8000-00000000000a.next';
const aged = (dir, names) => {
  const twoDaysAgo = new Date(Date.now() - 2 * DAY);
  for (const f of names) utimesSync(join(dir, f), twoDaysAgo, twoDaysAgo);
};

test('removeStaleCopies keeps names that are not a uuid copy', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'stale-copies-names-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const kept = ['index.sqlite.next', 'index.sqlite.backup.next', 'index.sqlite.backup.next-journal', 'index.sqlite'];
  for (const f of [...kept, COPY, `${COPY}-journal`]) writeFileSync(join(dir, f), 'invented');
  aged(dir, [...kept, COPY, `${COPY}-journal`]);
  removeStaleCopies(join(dir, 'index.sqlite'), () => {});
  assert.deepEqual(readdirSync(dir).sort(), kept.sort());
});

test('removeStaleCopies logs and skips a directory named like a copy', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'stale-copies-dir-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const folder = 'index.sqlite.00000000-0000-4000-8000-00000000000b.next';
  mkdirSync(join(dir, folder));
  writeFileSync(join(dir, COPY), 'invented');
  aged(dir, [folder, COPY]);
  const lines = [];
  removeStaleCopies(join(dir, 'index.sqlite'), (l) => lines.push(l));
  assert.deepEqual(readdirSync(dir), [folder]);
  assert.equal(lines.length, 1);
  assert.match(lines[0], new RegExp(folder.replaceAll('.', '\\.')));
});

test('removeStaleCopies logs and skips a dangling symlink named like a copy', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'stale-copies-link-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const link = 'index.sqlite.00000000-0000-4000-8000-00000000000c.next';
  symlinkSync(join(dir, 'missing'), join(dir, link));
  writeFileSync(join(dir, COPY), 'invented');
  aged(dir, [COPY]);
  const lines = [];
  removeStaleCopies(join(dir, 'index.sqlite'), (l) => lines.push(l));
  assert.ok(!readdirSync(dir).includes(COPY));
  assert.equal(lines.length, 1);
  assert.match(lines[0], new RegExp(link.replaceAll('.', '\\.')));
});

test('removeStaleCopies logs and skips a copy that disappears between the listing and its stat', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'stale-copies-gone-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const gone = 'index.sqlite.00000000-0000-4000-8000-00000000000d.next';
  for (const f of [gone, COPY]) writeFileSync(join(dir, f), 'invented');
  aged(dir, [gone, COPY]);
  // a rebuild renames its copy over the cache after the folder was listed
  const stat = fs.statSync;
  fs.statSync = (p, ...rest) => {
    if (String(p).endsWith(gone)) fs.renameSync(p, join(dir, 'index.sqlite'));
    return stat(p, ...rest);
  };
  syncBuiltinESMExports();
  t.after(() => {
    fs.statSync = stat;
    syncBuiltinESMExports();
  });
  const lines = [];
  removeStaleCopies(join(dir, 'index.sqlite'), (l) => lines.push(l));
  assert.deepEqual(readdirSync(dir), ['index.sqlite']);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /ENOENT/);
});

test('removeStaleCopies logs an unreadable folder instead of throwing', () => {
  const lines = [];
  removeStaleCopies(join(tmpdir(), 'stale-copies-no-such-folder', 'index.sqlite'), (l) => lines.push(l));
  assert.equal(lines.length, 1);
  assert.match(lines[0], /ENOENT/);
});
