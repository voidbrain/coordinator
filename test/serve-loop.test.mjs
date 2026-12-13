// B-009: the serve loop and the poller together, in a real `cli serve` child: a repository whose rebuild never
// settles is timed out and logged, and the next poll still runs. The child's timers are scaled 600x (5-minute
// scheduling and the 15-minute rebuild bound run in milliseconds) and its GitHub is invented: it hangs once on
// hub's PR #7 state, inside rebuildOne, ignoring the fetch's abort signal. F-030-T02: the repositories are local bare
// fixtures that git's insteadOf puts in github.com's place, fetched into the child's clones. Without the fix the first poll never ends,
// nothing is logged after the start line, and no second poll runs. B-029: the 15-minute rebuild bound is scaled to 8 s,
// not 1.5 s, so a real rebuild of the bare fixtures still finishes inside it on a loaded machine; the deadline waits
// on the log line, bounded at 45 s. B-030: each rebuild runs in its own worker thread, which loads this stub afresh,
// so "hangs once" is a file, not a variable, and the hung request keeps its thread alive as an open socket would.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const cli = resolve('src/cli.mjs');

const STUB = `
import { existsSync, writeFileSync } from 'node:fs';
const real = globalThis.setTimeout;
const scaled = (ms) => (ms >= 15 * 60 * 1000 ? 8000 : Math.max(1, Math.round(ms / 600)));
globalThis.setTimeout = (fn, ms, ...rest) => real(fn, scaled(ms), ...rest);
globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.includes('example/hub/pulls/7') && !existsSync(process.env.B009_HUNG)) {
    writeFileSync(process.env.B009_HUNG, 'hung');
    // a hung request holds its thread open, as an open socket would
    return new Promise(() => setInterval(() => {}, 1000));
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
  { timeout: 75000 },
  async (t) => {
    const root = mkdtempSync(join(tmpdir(), 'serve loop '));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    writeFileSync(
      join(root, 'gitconfig'),
      `[url "file://${join(root, 'remotes')}/"]\n\tinsteadOf = https://github.com/\n`,
    );
    const env = {
      ...process.env,
      GIT_CONFIG_GLOBAL: join(root, 'gitconfig'),
      GIT_CONFIG_NOSYSTEM: '1',
      GIT_AUTHOR_NAME: 'Fixture',
      GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
      GIT_COMMITTER_NAME: 'Fixture',
      GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
      GH_TOKEN: '',
      GITHUB_TOKEN: '',
      B009_HUNG: join(root, 'hung'),
    };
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
    const remotes = join(root, 'remotes');
    for (const name of ['hub', 'alpha']) {
      const work = join(root, 'work', name);
      mkdirSync(join(work, 'docs'), { recursive: true });
      writeFileSync(
        join(work, 'docs/BACKLOG.md'),
        '# Invented backlog\n\n## Work items\n\n### F-001\n\n**Invented**\n\n| Signal | Priority | Status | Effort |\n' +
          '|---|---|---|---|\n| 🔴 | 🔺 P1 | Open | 🟢 Small |\n\n| Field | Value |\n|---|---|\n| PR / evidence | #7 |\n\n---\n',
      );
      const git = (...args) => execFileSync('git', ['-C', work, ...args], { env });
      git('init', '-q', '-b', 'main');
      git('add', '.');
      git('commit', '-qm', 'fixture');
      execFileSync('git', ['clone', '-q', '--bare', work, join(remotes, 'example', `${name}.git`)], { env });
    }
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
      { env, stdio: ['ignore', 'ignore', 'pipe'] },
    );
    t.after(() => child.kill());
    let stderr = '';
    child.stderr.on('data', (d) => (stderr += d));
    const logFile = join(data, 'logs', 'index.log');
    const deadline = Date.now() + 45000;
    let text = '';
    while (Date.now() < deadline) {
      text = existsSync(logFile) ? readFileSync(logFile, 'utf8') : '';
      if (text.includes('rebuilt hub, alpha from local clones')) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    const shown = `index.log:\n${text}\nstderr:\n${stderr}`;
    assert.match(text, /hub: rebuild timed out after 900000 ms/, shown);
    assert.match(text, /rebuilt alpha from local clones/, shown);
    assert.match(text, /rebuilt hub, alpha from local clones/, shown);
  },
);
