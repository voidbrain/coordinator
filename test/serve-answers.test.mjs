// B-030: the live service answers its read tools while a repository rebuilds. Owner 2026-12-13: NERV's Workshop said
// the Coordinator could not be reached; work_graph took 54 s and project_health more than 60 s on the live service,
// while the same answers take 2 s and 8 s on a copy of its cache: each repository's rebuild ran in the serving process
// and its synchronous parts (git archive, readSnapshot, health) held the event loop for minutes per poll. Here the
// invented GitHub blocks synchronously for 8 s inside the rebuild (hub's PR #7 state) after writing a marker file;
// tools/list must answer within 2 s while it does. Without the fix the answer waits for the block to end.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const cli = resolve('src/cli.mjs');

const STUB = `
import { writeFileSync } from 'node:fs';
let block = true;
globalThis.fetch = async (url) => {
  const u = String(url);
  if (block && u.includes('example/hub/pulls/7')) {
    block = false;
    writeFileSync(process.env.B030_MARKER, 'blocking');
    const end = Date.now() + 8000;
    while (Date.now() < end);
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

test('serve answers its read tools while a rebuild blocks', { timeout: 60000 }, async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'serve answers '));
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
    B030_MARKER: join(root, 'marker'),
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
  const port = await freePort();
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
      String(port),
    ],
    { env, stdio: ['ignore', 'ignore', 'pipe'] },
  );
  t.after(() => child.kill());
  let stderr = '';
  child.stderr.on('data', (d) => (stderr += d));
  const marker = join(root, 'marker');
  const deadline = Date.now() + 40000;
  while (Date.now() < deadline && !existsSync(marker)) await new Promise((r) => setTimeout(r, 50));
  assert.ok(existsSync(marker), `the rebuild never reached hub's PR state; stderr:\n${stderr}`);
  // B-031: serve made its index token before the first poll.
  const access = readFileSync(join(data, 'index-token'), 'utf8').trim();
  const started = Date.now();
  const response = await fetch(`http://127.0.0.1:${port}/mcp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      Authorization: `Bearer ${access}`,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    signal: AbortSignal.timeout(20000),
  });
  const body = await response.json();
  const took = Date.now() - started;
  assert.ok(Array.isArray(body.result?.tools), JSON.stringify(body));
  assert.ok(took < 2000, `tools/list took ${took} ms while a rebuild blocked`);
});
