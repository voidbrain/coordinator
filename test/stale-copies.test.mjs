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
  utimesSync,
  writeFileSync,
} from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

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
  t.after(() => rmSync(root, { recursive: true, force: true }));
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
  const offline = 'globalThis.fetch = async () => { throw Error("offline fixture"); };';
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
    child.kill();
    await exited;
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
});
