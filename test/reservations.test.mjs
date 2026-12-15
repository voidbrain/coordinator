// F-034-T01 (S9): the live index reserves the next free B- or F- number in a repository for a branch, so parallel
// agents stop taking the same ID. The reservation store is its own small SQLite file (the index cache stays read-only
// and disposable); git fixtures stand in for GitHub through git's insteadOf (no network). Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFile, execFileSync } from 'node:child_process';
import { request } from 'node:http';
import { MAX_ACTIVE, reservations, takenNames, TTL_MS } from '../src/reservations.mjs';
import { mcpServer } from '../src/mcp.mjs';
import { cache } from './fixture-cache.mjs';

const root = mkdtempSync(join(tmpdir(), 'reservations '));
test.after(() => rmSync(root, { recursive: true, force: true }));
const remotes = join(root, 'remotes');
writeFileSync(join(root, 'gitconfig'), `[url "file://${remotes}/"]\n\tinsteadOf = https://github.com/\n`);
Object.assign(process.env, {
  GIT_CONFIG_GLOBAL: join(root, 'gitconfig'),
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
});
let n = 0;
const file = () => join(root, `store-${++n}.sqlite`);
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const REPOS = ['alpha', 'beta'];
const ask = { repo: 'alpha', kind: 'B', branch: 'queue/invented-1' };

test('reserves one past the highest taken number, and the next request one past that', async () => {
  const r = reservations(file(), { repos: REPOS, taken: async () => ['B-004.md', 'B-002-T01.json', 'F-009.md'] });
  const a = await r.reserve({ ...ask, request: 'req-aaaaaaaa' });
  const b = await r.reserve({ ...ask, request: 'req-bbbbbbbb' });
  const f = await r.reserve({ ...ask, kind: 'F', request: 'req-cccccccc' });
  assert.equal(a.id, 'B-005');
  assert.equal(b.id, 'B-006');
  assert.equal(f.id, 'F-010');
  assert.equal(a.repo, 'alpha');
  assert.equal(a.branch, 'queue/invented-1');
});

test('two concurrent reservations get different IDs, also through two handles on one store', async () => {
  const f = file();
  const taken = async () => (await delay(20), ['B-010.md']);
  const one = reservations(f, { repos: REPOS, taken });
  const two = reservations(f, { repos: REPOS, taken });
  const got = await Promise.all([
    one.reserve({ ...ask, request: 'req-concurrent-1' }),
    two.reserve({ ...ask, request: 'req-concurrent-2' }),
    one.reserve({ ...ask, request: 'req-concurrent-3' }),
  ]);
  assert.deepEqual(got.map((g) => g.id).sort(), ['B-011', 'B-012', 'B-013']);
});

test('two processes reserving at once on one store never share an ID', async () => {
  const f = file();
  const module = new URL('../src/reservations.mjs', import.meta.url).href;
  const script = (who) =>
    `import { reservations } from ${JSON.stringify(module)};
     const r = reservations(${JSON.stringify(f)}, { repos: ['alpha'], taken: async () => ['B-001.md'] });
     const ids = [];
     for (let i = 0; i < 10; i++) ids.push((await r.reserve({ repo: 'alpha', kind: 'B', branch: 'b/${who}', request: 'req-${who}-' + String(i).padStart(4, '0') })).id);
     console.log(JSON.stringify(ids));`;
  const child = (who) =>
    new Promise((resolve, reject) =>
      execFile(process.execPath, ['--input-type=module', '-e', script(who)], (e, out) =>
        e ? reject(e) : resolve(JSON.parse(out)),
      ),
    );
  const [a, b] = await Promise.all([child('one'), child('two')]);
  const all = [...a, ...b];
  assert.equal(new Set(all).size, 20, all.join(' '));
  assert.deepEqual(
    all.sort(),
    Array.from({ length: 20 }, (_, i) => `B-${String(i + 2).padStart(3, '0')}`),
  );
});

test('the same request id gets the same reservation; reused with other input it is refused', async () => {
  const r = reservations(file(), { repos: REPOS, taken: async () => [] });
  const a = await r.reserve({ ...ask, request: 'req-same-0001' });
  const again = await r.reserve({ ...ask, request: 'req-same-0001' });
  assert.deepEqual(again, a);
  assert.equal(a.id, 'B-001');
  await assert.rejects(r.reserve({ ...ask, kind: 'F', request: 'req-same-0001' }), /request req-same-0001/);
  assert.equal((await r.reserve({ ...ask, request: 'req-other-0001' })).id, 'B-002');
});

test('an unused reservation expires and its number is free again; a used one stays taken by git', async () => {
  let now = Date.parse('2026-12-01T00:00:00Z');
  let taken = ['B-003.md'];
  const r = reservations(file(), { repos: REPOS, taken: async () => taken, now: () => now });
  const a = await r.reserve({ ...ask, request: 'req-expire-01' });
  assert.equal(a.id, 'B-004');
  assert.equal(a.expires, new Date(now + TTL_MS).toISOString());
  now += TTL_MS + 1;
  const b = await r.reserve({ ...ask, request: 'req-expire-02' });
  assert.equal(b.id, 'B-004', 'the expired, unused B-004 is given again');
  taken = ['B-003.md', 'B-004.md'];
  now += TTL_MS + 1;
  assert.equal((await r.reserve({ ...ask, request: 'req-expire-03' })).id, 'B-005');
});

test('numbers are read as the harness new.mjs reads them: three digits after the prefix', async () => {
  // new.mjs: Number(id.slice(2, 5)); a four-digit name such as F-1000 counts as F-100 there, so it does here too.
  const r = reservations(file(), {
    repos: REPOS,
    taken: async () => ['F-1000.md', 'F-099-T01.json', 'B-12.md', 'B-0x.md'],
  });
  assert.equal((await r.reserve({ ...ask, kind: 'F', request: 'req-digits-01' })).id, 'F-101');
  assert.equal((await r.reserve({ ...ask, request: 'req-digits-02' })).id, 'B-013');
});

test('a repository holds at most MAX_ACTIVE unexpired reservations; past it a request is refused', async () => {
  const r = reservations(file(), { repos: REPOS, taken: async () => [] });
  for (let i = 0; i < MAX_ACTIVE; i++)
    await r.reserve({ ...ask, kind: i % 2 ? 'B' : 'F', request: `req-cap-${String(i).padStart(4, '0')}` });
  await assert.rejects(r.reserve({ ...ask, request: 'req-cap-over' }), /already holds 20/);
  assert.equal((await r.reserve({ ...ask, request: 'req-cap-0001' })).id, 'B-001', 'a repeated request still answers');
  assert.equal((await r.reserve({ ...ask, repo: 'beta', request: 'req-cap-beta' })).id, 'B-001');
});

test('input is validated: repository from the manifest, kind B or F, request id and branch shapes', async () => {
  const r = reservations(file(), { repos: REPOS, taken: async () => [] });
  const bad = [
    [{ ...ask, repo: 'gamma', request: 'req-valid-001' }, /repo/],
    [{ ...ask, repo: '__proto__', request: 'req-valid-001' }, /repo/],
    [{ ...ask, kind: 'X', request: 'req-valid-001' }, /kind/],
    [{ ...ask, kind: 'b', request: 'req-valid-001' }, /kind/],
    [{ ...ask, request: 'short' }, /request/],
    [{ ...ask, request: 'has space in it' }, /request/],
    [{ ...ask, request: 7 }, /request/],
    [{ ...ask, branch: '', request: 'req-valid-001' }, /branch/],
    [{ ...ask, branch: '-delete', request: 'req-valid-001' }, /branch/],
    [{ ...ask, branch: 'a..b', request: 'req-valid-001' }, /branch/],
    [{ ...ask, branch: 'x'.repeat(201), request: 'req-valid-001' }, /branch/],
    [{ ...ask, request: 'req-valid-001', extra: 1 }, /unknown field extra/],
  ];
  for (const [input, why] of bad) await assert.rejects(r.reserve(input), why, JSON.stringify(input));
});

// A working copy pushed to a bare fixture repository that stands in for github.com/example/<name>.
function repository(name) {
  const work = join(root, 'work', name);
  const put = (path, text) => {
    mkdirSync(join(work, path, '..'), { recursive: true });
    writeFileSync(join(work, path), text);
  };
  const git = (...a) => execFileSync('git', ['-C', work, ...a], { encoding: 'utf8' }).trim();
  mkdirSync(work, { recursive: true });
  put(
    '.harness.json',
    JSON.stringify({ workItems: { enabled: true, records: 'docs/work/records', tasks: 'docs/work/tasks' } }),
  );
  put('docs/work/records/B-003.md', '# B-003\n');
  put('docs/work/tasks/F-002-T01.json', '{}\n');
  put('docs/BACKLOG.md', '# Invented backlog\n\n### B-001\n');
  put('docs/archive/backlog-2026.md', '# Archive\n\n## F-020\n');
  put('docs/reviews/B-900-note.md', 'not a record\n');
  put('docs/work/records/old/B-800.md', 'nested: new.mjs does not list it\n');
  git('init', '-q', '-b', 'main');
  git('add', '.');
  git('commit', '-qm', 'fixture');
  const bare = join(remotes, 'example', `${name}.git`);
  execFileSync('git', ['clone', '-q', '--bare', work, bare]);
  git('remote', 'add', 'origin', bare);
  return { work, put, git };
}

test('taken names: main records, steps, ledger and archive headings, and recent unmerged branches', async () => {
  const r = repository('alpha');
  r.git('checkout', '-qb', 'queue/recent');
  r.put('docs/work/records/B-007.md', '# B-007\n');
  r.git('add', '.');
  r.git('commit', '-qm', 'recent branch');
  r.git('push', '-q', 'origin', 'queue/recent');
  r.git('checkout', '-q', 'main');
  r.git('checkout', '-qb', 'queue/stale');
  r.put('docs/work/records/F-050.md', '# F-050\n');
  r.git('add', '.');
  const old = { ...process.env, GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z', GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z' };
  execFileSync('git', ['-C', r.work, 'commit', '-qm', 'stale branch'], { env: old });
  r.git('push', '-q', 'origin', 'queue/stale');
  const s = { repo: 'alpha', ownerName: 'example/alpha', ref: 'main' };
  const names = await takenNames(join(root, 'data'), s, { now: Date.parse('2026-12-15T00:00:00Z') });
  for (const id of ['B-003', 'F-002-T01', 'B-001', 'F-020', 'B-007'])
    assert.ok(
      names.some((x) => x.startsWith(id)),
      `${id} in ${names}`,
    );
  assert.ok(!names.some((x) => x.startsWith('F-050')), 'a branch untouched for 30 days does not count');
  assert.ok(!names.some((x) => x.startsWith('B-900')), 'only record and step folders count');
  assert.ok(!names.some((x) => x.startsWith('B-800')), 'the listing is not recursive, as in new.mjs');
  // A branch deleted upstream (merged and removed) no longer counts on the next read.
  r.git('push', '-q', 'origin', '--delete', 'queue/recent');
  const again = await takenNames(join(root, 'data'), s, { now: Date.parse('2026-12-15T00:00:00Z') });
  assert.ok(!again.some((x) => x.startsWith('B-007')));
});

const TOKEN = 'a'.repeat(64); // invented
const call = (port, body, token = TOKEN) =>
  new Promise((resolve, reject) => {
    const headers = { host: `127.0.0.1:${port}`, 'content-type': 'application/json' };
    if (token) headers.authorization = `Bearer ${token}`;
    const r = request({ host: '127.0.0.1', port, method: 'POST', path: '/mcp', headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(res.statusCode === 200 ? JSON.parse(text) : { status: res.statusCode });
      });
    });
    r.on('error', reject);
    r.end(JSON.stringify(body));
  });
const started = async (t, options) => {
  const s = mcpServer(cache(t), undefined, TOKEN, options);
  await new Promise((resolve) => s.listen(0, '127.0.0.1', resolve));
  t.after(() => s.close());
  return s.address().port;
};

test('the MCP server lists reserve_id and answers it; invalid input is a tool error', async (t) => {
  const r = reservations(file(), { repos: REPOS, taken: async () => ['F-041.md'] });
  const port = await started(t, { reserve: r.reserve });
  const list = await call(port, { jsonrpc: '2.0', id: 1, method: 'tools/list' });
  assert.ok(list.result.tools.some((x) => x.name === 'reserve_id'));
  const args = { repo: 'alpha', kind: 'F', branch: 'queue/invented-2', request: 'req-mcp-00001' };
  const ok = await call(port, {
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/call',
    params: { name: 'reserve_id', arguments: args },
  });
  assert.equal(ok.result.structuredContent.id, 'F-042');
  const bad = await call(port, {
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: { name: 'reserve_id', arguments: { ...args, kind: 'Z' } },
  });
  assert.equal(bad.result.isError, true);
  assert.match(bad.result.content[0].text, /kind/);
});

test('reserve_id needs the index token (B-031): without it or with a wrong one, 401 and nothing reserved', async (t) => {
  const r = reservations(file(), { repos: REPOS, taken: async () => [] });
  const port = await started(t, { reserve: r.reserve });
  const args = { repo: 'alpha', kind: 'B', branch: 'queue/invented-3', request: 'req-token-0001' };
  const body = (id, request) => ({
    jsonrpc: '2.0',
    id,
    method: 'tools/call',
    params: { name: 'reserve_id', arguments: { ...args, request } },
  });
  assert.equal((await call(port, body(1, 'req-token-0001'), null)).status, 401);
  assert.equal((await call(port, body(2, 'req-token-0002'), 'b'.repeat(64))).status, 401);
  const ok = await call(port, body(3, 'req-token-0003'));
  assert.equal(ok.result.structuredContent.id, 'B-001', 'the refused calls reserved nothing');
});

test('without a reservation store the server lists no reserve_id and refuses the call', async (t) => {
  const port = await started(t);
  const list = await call(port, { jsonrpc: '2.0', id: 1, method: 'tools/list' });
  assert.ok(!list.result.tools.some((x) => x.name === 'reserve_id'));
  const no = await call(port, { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'reserve_id' } });
  assert.match(no.error.message, /unknown tool/);
});
