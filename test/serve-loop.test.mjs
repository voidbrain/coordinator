// B-009: the serve loop and the poller together, in a real `cli serve` child: a repository whose rebuild never
// settles is timed out and logged, and the next poll still runs. The child's timers are scaled 600x (5-minute
// scheduling and the 15-minute rebuild bound run in milliseconds) and its GitHub is invented: it hangs once on
// hub's tarball, inside rebuildOne, ignoring the fetch's abort signal. Without the fix the first poll never ends,
// nothing is logged after the start line, and no second poll runs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const cli = resolve('src/cli.mjs');

const STUB = `
const real = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms, ...rest) => real(fn, Math.max(1, Math.round(ms / 600)), ...rest);
let hang = true;
globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.includes('/commits/'))
    return new Response(JSON.stringify({ sha: 'a'.repeat(40) }), { status: 200, headers: { ETag: '"v1"' } });
  if (hang && u.includes('example/hub/tarball/')) {
    hang = false;
    return new Promise(() => {});
  }
  return new Response('[]', { status: 200, headers: { ETag: '"v1"' } });
};
`;

const freePort = () =>
  new Promise((done) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => {
      const port = s.address().port;
      s.close(() => done(port));
    });
  });

test(
  'serve keeps polling after a rebuild that never settles: a timeout is logged and the next poll rebuilds',
  { timeout: 30000 },
  async (t) => {
    const root = mkdtempSync(join(tmpdir(), 'serve loop '));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const checkout = join(root, 'checkout');
    mkdirSync(checkout, { recursive: true });
    writeFileSync(
      join(checkout, '.solution.json'),
      JSON.stringify({
        id: 'hub',
        repository: 'example/hub',
        repositories: [{ id: 'alpha', repository: 'example/alpha', ref: 'main', path: 'alpha' }],
      }),
    );
    const data = join(root, 'data');
    const token = join(root, 'token');
    writeFileSync(token, 'fixture-token\n');
    const child = spawn(
      process.execPath,
      [
        '--import',
        `data:text/javascript,${encodeURIComponent(STUB)}`,
        cli,
        'serve',
        '--data',
        data,
        '--checkout',
        checkout,
        '--token',
        token,
        '--port',
        String(await freePort()),
      ],
      { env: { ...process.env, GH_TOKEN: '', GITHUB_TOKEN: '' }, stdio: ['ignore', 'ignore', 'pipe'] },
    );
    t.after(() => child.kill());
    let stderr = '';
    child.stderr.on('data', (d) => (stderr += d));
    const logFile = join(data, 'logs', 'index.log');
    const deadline = Date.now() + 20000;
    let text = '';
    while (Date.now() < deadline) {
      text = existsSync(logFile) ? readFileSync(logFile, 'utf8') : '';
      if (text.includes('rebuilt hub, alpha from GitHub')) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    const shown = `index.log:\n${text}\nstderr:\n${stderr}`;
    assert.match(text, /hub: rebuild timed out after 900000 ms/, shown);
    assert.match(text, /rebuilt alpha from GitHub/, shown);
    assert.match(text, /rebuilt hub, alpha from GitHub/, shown);
  },
);
