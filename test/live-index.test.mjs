// F-024-T02: the live index service rebuilds its node:sqlite cache from invented fixture checkouts through the harness
// builder (tools/backlog-index.mjs); the cache is disposable, so deleting it and rebuilding gives the same rows.
/* global Response */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { dump } from '../tools/backlog-index.mjs';
import { buildFromClone } from '../src/clones.mjs';
import { rebuild, rebuildOne, sources } from '../src/live-index.mjs';
import { answer } from '../src/read-tools.mjs';

const cli = resolve('src/cli.mjs');
const env = {
  ...process.env,
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
  GH_TOKEN: '',
  GITHUB_TOKEN: '',
};
const temp = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'live index '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const put = (root, path, content) => {
  mkdirSync(resolve(root, path, '..'), { recursive: true });
  writeFileSync(join(root, path), typeof content === 'string' ? content : JSON.stringify(content, null, 2));
};
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { env, encoding: 'utf8' }).trim();
function repository(root, name, files) {
  for (const [path, content] of Object.entries(files)) put(root, path, content);
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'remote', 'add', 'origin', `https://github.com/example/${name}.git`);
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'fixture');
}
const backlog = (id, title, status) =>
  '# Invented backlog\n\n## Work items\n\n' +
  `### ${id}\n\n**${title}**\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔴 | 🔺 P1 | ${status} | 🟢 Small |\n\n` +
  '💻 **→ Human action required: No**<br />Next: an invented step.\n\n| Field | Value |\n|---|---|\n| PR / evidence | #7 |\n\n---\n';

// An invented solution: the coordinator checkout with its manifest, one component beside it and one missing.
function solution(t) {
  const root = temp(t);
  const hub = join(root, 'hub');
  repository(join(root, 'alpha'), 'alpha', { 'docs/BACKLOG.md': backlog('B-001', 'Invented crash', 'Open') });
  repository(hub, 'hub', {
    '.solution.json': {
      schemaVersion: 1,
      id: 'hub',
      repository: 'example/hub',
      backlog: 'docs/BACKLOG.md',
      repositories: [
        { id: 'alpha', repository: 'example/alpha', path: '../alpha', ref: 'main', backlog: 'docs/BACKLOG.md' },
        { id: 'beta', repository: 'example/beta', path: '../beta', ref: 'main', backlog: 'docs/BACKLOG.md' },
      ],
    },
    'docs/BACKLOG.md': backlog('F-002', 'Invented feature', 'Open'),
  });
  return { root, hub };
}

test('sources lists the coordinator first, then each component checkout from the manifest', (t) => {
  const { root, hub } = solution(t);
  // B-019-T02: each source also names the others (tested below).
  assert.deepEqual(
    sources(hub).map(({ others: _others, ...s }) => s),
    [
      { repo: 'hub', ownerName: 'example/hub', ref: 'main', checkout: hub },
      { repo: 'alpha', ownerName: 'example/alpha', ref: 'main', checkout: join(root, 'alpha') },
      { repo: 'beta', ownerName: 'example/beta', ref: 'main', checkout: join(root, 'beta') },
    ],
  );
});

test('rebuild reads every checkout into the cache; a missing one is a problem row, never no work', async (t) => {
  const { root, hub } = solution(t);
  const db = join(root, 'data', 'index.sqlite');
  await rebuild(db, sources(hub));
  const { tables } = JSON.parse(dump(db));
  assert.deepEqual(
    tables.records.map((r) => [r.repo, r.id, r.title]),
    [
      ['alpha', 'B-001', 'Invented crash'],
      ['hub', 'F-002', 'Invented feature'],
    ],
  );
  assert.deepEqual(
    tables.sources.map((s) => [s.repo, s.layout]),
    [
      ['alpha', 'authored'],
      ['beta', 'unreadable'],
      ['hub', 'authored'],
    ],
  );
  assert.equal(tables.problems.length, 1);
  assert.match(tables.problems[0].message, /^unreadable repository/);
});

test('deleting the cache and rebuilding gives the same rows', async (t) => {
  const { root, hub } = solution(t);
  const db = join(root, 'index.sqlite');
  await rebuild(db, sources(hub));
  const first = dump(db);
  rmSync(db);
  await rebuild(db, sources(hub));
  assert.equal(dump(db), first);
});

test('a rebuild replaces the cache whole: a component dropped from the manifest leaves no rows', async (t) => {
  const { root, hub } = solution(t);
  const db = join(root, 'index.sqlite');
  await rebuild(db, sources(hub));
  await rebuild(db, sources(hub).slice(0, 1));
  assert.deepEqual(
    JSON.parse(dump(db)).tables.sources.map((s) => s.repo),
    ['hub'],
  );
  assert.deepEqual(
    readdirSync(root).filter((f) => f.endsWith('.next')),
    [],
  );
});

test('two rebuilds at once each publish a whole cache', async (t) => {
  const { root, hub } = solution(t);
  const db = join(root, 'index.sqlite');
  await rebuild(db, sources(hub));
  const whole = dump(db);
  await Promise.all([rebuild(db, sources(hub)), rebuild(db, sources(hub))]);
  assert.equal(dump(db), whole);
  assert.deepEqual(
    readdirSync(root).filter((f) => f.endsWith('.next')),
    [],
  );
});

test('cli rebuild writes index.sqlite in the data folder', (t) => {
  const { root, hub } = solution(t);
  const data = join(root, 'data');
  const r = spawnSync(process.execPath, [cli, 'rebuild', '--data', data, '--checkout', hub], { env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /3 repositories/);
  assert.deepEqual(
    JSON.parse(dump(join(data, 'index.sqlite'))).tables.records.map((r) => r.id),
    ['B-001', 'F-002'],
  );
});

test('cli refuses an unknown command or option with its usage', () => {
  for (const args of [[], ['start'], ['rebuild', '--data'], ['rebuild', '--colour', 'red'], ['serve', 'x']].concat([
    ['serve', '--port', 'abc'],
    ['serve', '--port', '0'],
    ['serve', '--port', '65536'],
    ['serve', '--port'],
  ])) {
    const r = spawnSync(process.execPath, [cli, ...args], { env, encoding: 'utf8' });
    assert.equal(r.status, 2, args.join(' '));
    assert.match(r.stderr, /^Usage: /);
  }
});

// B-019-T02: one record that fails the record check costs only that record (🦺 Harness 12.8.0, B-151): the index keeps
// the repository's other records and steps, lists the failing record as a problem, and work_graph names it once, not
// one unknown reference per step that waits on it. Each source passes the manifest's other repositories as `others`.
const task = (id, fields = {}) => ({
  version: 1,
  id,
  parent: id.slice(0, 5),
  title: `Invented ${id}`,
  goal: 'An invented outcome',
  status: 'planned',
  acceptance: ['Observable result'],
  dependsOn: [],
  resources: ['src/a.txt'],
  capabilities: ['bounded-edit'],
  privacy: 'Invented fixture',
  validation: ['node --test'],
  escalation: ['Stop on ambiguity'],
  effort: { size: 'small', estimate: '1 h', basis: 'Fixture', reviewed: '2026-11-26', agentHours: 1 },
  ...fields,
});
const recordSource = (id, title) =>
  `### ${id}\n\n**${title}**\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔴 | 🔶 P2 | Open | 🟢 Small |\n\n` +
  `💻 **→ Human action required: No**<br />Next: from tasks.\n\n| | |\n|---|---|\n| **Issue** | An issue. |\n| **Reproduce** | Steps. |\n| **Check** | A check. |\n\n` +
  `<details>\n<summary>Evidence</summary>\n\n| Field | Value |\n|---|---|\n| PR / evidence | — |\n| Opened | 2026-11-26 |\n\n</details>\n\n---\n\n`;

const owned = (files) => ({
  '.harness.json': {
    workItems: {
      enabled: true,
      layout: 'docs/work/layout.json',
      records: 'docs/work/records',
      tasks: 'docs/work/tasks',
      profiles: 'docs/agents/model-profiles.json',
      featurePlans: true,
    },
  },
  'docs/work/layout.json': { version: 1, segments: [{ text: '# Invented\n\n## Work items\n\n' }, { records: 'all' }] },
  'docs/agents/model-profiles.json': {
    version: 1,
    profiles: [{ id: 'fixture', model: 'invented', status: 'candidate', capabilities: ['bounded-edit'], evidence: [] }],
  },
  ...files,
});

test('B-019-T02: one failing record is one problem; the repository keeps its other records and steps', async (t) => {
  const { root, hub } = solution(t);
  rmSync(join(root, 'alpha'), { recursive: true, force: true });
  repository(
    join(root, 'alpha'),
    'alpha',
    owned({
      'docs/work/records/F-001.md': recordSource('F-001', 'Invented feature'),
      'docs/work/records/B-003.md': '### B-003\n\n**Invented broken record**\n\nNo summary table.\n',
      'docs/work/tasks/F-001-T01.json': task('F-001-T01'),
      'docs/work/tasks/B-003-T01.json': task('B-003-T01'),
    }),
  );
  // Two steps of another repository wait on the failing record's step.
  repository(
    join(root, 'beta'),
    'beta',
    owned({
      'docs/work/records/F-004.md': recordSource('F-004', 'Invented waiting feature'),
      'docs/work/tasks/F-004-T01.json': task('F-004-T01', { dependsOn: ['alpha:B-003-T01'] }),
      'docs/work/tasks/F-004-T02.json': task('F-004-T02', { dependsOn: ['alpha:B-003-T01'] }),
    }),
  );
  const db = join(root, 'data', 'index.sqlite');
  await rebuild(db, sources(hub));
  const { tables } = JSON.parse(dump(db));
  assert.deepEqual(
    tables.steps.filter((s) => s.repo === 'alpha').map((s) => s.id),
    ['F-001-T01'],
  );
  assert.deepEqual(
    tables.problems.map((p) => [p.repo, p.file]),
    [['alpha', 'docs/work/records/B-003.md']],
  );
  const graph = answer(db, 'work_graph', {});
  assert.deepEqual(
    graph.problems.filter((p) => p.kind !== 'no-macro-area').map((p) => [p.kind, p.target]),
    [['unreadable-record', 'alpha:B-003']],
  );
  assert.deepEqual(
    graph.gaps.brokenChains.map((b) => [b.from, b.reason]),
    [
      ['beta:F-004-T01', 'unreadable-record'],
      ['beta:F-004-T02', 'unreadable-record'],
    ],
  );
});

test('B-019-T02: a step waiting on a failing record of its own repository keeps the repository', async (t) => {
  const { root, hub } = solution(t);
  rmSync(join(root, 'alpha'), { recursive: true, force: true });
  repository(
    join(root, 'alpha'),
    'alpha',
    owned({
      'docs/work/records/F-001.md': recordSource('F-001', 'Invented feature'),
      'docs/work/records/F-005.md': recordSource('F-005', 'Invented waiting feature'),
      'docs/work/records/B-003.md': '### B-003\n\n**Invented broken record**\n\nNo summary table.\n',
      'docs/work/tasks/F-001-T01.json': task('F-001-T01'),
      'docs/work/tasks/F-005-T01.json': task('F-005-T01', { dependsOn: ['B-003-T01'] }),
      'docs/work/tasks/B-003-T01.json': task('B-003-T01'),
    }),
  );
  const db = join(root, 'data', 'index.sqlite');
  await rebuild(db, sources(hub));
  const { tables } = JSON.parse(dump(db));
  assert.deepEqual(
    tables.steps
      .filter((s) => s.repo === 'alpha')
      .map((s) => s.id)
      .sort(),
    ['F-001-T01', 'F-005-T01'],
  );
  // The fixture's beta is a legacy backlog this test does not rewrite: only alpha's problems count here.
  assert.deepEqual(
    tables.problems.filter((p) => p.repo === 'alpha').map((p) => [p.repo, p.file]),
    [['alpha', 'docs/work/records/B-003.md']],
  );
  const graph = answer(db, 'work_graph', {});
  assert.deepEqual(
    graph.problems
      .filter((p) => p.kind !== 'no-macro-area' && p.target?.startsWith('alpha:'))
      .map((p) => [p.kind, p.target]),
    [['unreadable-record', 'alpha:B-003']],
  );
  assert.deepEqual(
    graph.gaps.brokenChains.map((b) => [b.from, b.reason]),
    [['alpha:F-005-T01', 'unreadable-record']],
  );
});

test('B-019-T02: each source names the manifest other repositories, by id and repository name', (t) => {
  const { hub } = solution(t);
  assert.deepEqual(
    sources(hub).map((s) => [s.repo, s.others]),
    [
      ['hub', ['alpha', 'beta']],
      ['alpha', ['hub', 'beta']],
      ['beta', ['hub', 'alpha']],
    ],
  );
});

// F-042-T01: the index reads each record's proposals block and the document a step's proposals field names, and
// record_lookup serves a step's proposals (its own document's, else its record's) with their status; a malformed
// block is a problem row and serves nothing.
test('F-042-T01: record_lookup serves a step proposals from its document or its record; a bad block is a problem', async (t) => {
  const { root, hub } = solution(t);
  rmSync(join(root, 'alpha'), { recursive: true, force: true });
  const fence = (list) => '```proposals\n' + JSON.stringify(list) + '\n```\n\n';
  const withBlock = (id, title, list) =>
    recordSource(id, title).replace('<details>', 'Notes:\n\n' + fence(list) + '<details>');
  repository(
    join(root, 'alpha'),
    'alpha',
    owned({
      'docs/work/records/F-001.md': withBlock('F-001', 'Invented feature', [
        { id: 'r1', title: 'Invented record idea', status: 'open' },
      ]),
      'docs/work/records/F-002.md': withBlock('F-002', 'Invented other', [{ id: 'x', title: 'Bad', status: 'maybe' }]),
      'docs/decisions/choices.md':
        '# Choices\n\n## Picks\n\n' +
        fence([{ id: 'd1', title: 'Invented choice', status: 'declined', decided: '2026-12-09' }]),
      'docs/work/tasks/F-001-T01.json': task('F-001-T01'),
      'docs/work/tasks/F-001-T02.json': task('F-001-T02', { proposals: 'docs/decisions/choices.md#picks' }),
      'docs/work/tasks/F-002-T01.json': task('F-002-T01'),
    }),
  );
  const db = join(root, 'data', 'index.sqlite');
  await rebuild(db, sources(hub));
  const look = (ref) => answer(db, 'record_lookup', { ref }).item.proposals.map((p) => [p.id, p.status]);
  assert.deepEqual(look('alpha:F-001-T01'), [['r1', 'open']]);
  assert.deepEqual(look('alpha:F-001-T02'), [['d1', 'declined']]);
  assert.deepEqual(look('alpha:F-001'), [['r1', 'open']]);
  assert.deepEqual(look('alpha:F-002-T01'), []);
  const { tables } = JSON.parse(dump(db));
  assert.deepEqual(
    tables.problems.filter((p) => p.repo === 'alpha').map((p) => p.file),
    ['docs/work/records/F-002.md#proposals'],
  );
  // A bad proposals block is not an unreadable record: its record and steps stay in the graph.
  const graph = answer(db, 'work_graph', {});
  assert.equal(graph.problems.filter((p) => p.kind === 'unreadable-record').length, 0);
});

test("B-053: the service's build keeps each step's hours, and trend_stats answers them", async (t) => {
  const { root, hub } = solution(t);
  const alpha = join(root, 'alpha');
  rmSync(alpha, { recursive: true, force: true });
  const hours = { agentHours: 0, baselineAgentHours: 2, actualAgentHours: 3, actualSource: 'stated' };
  const step = task('F-001-T01');
  repository(
    alpha,
    'alpha',
    owned({
      'docs/work/records/F-001.md': recordSource('F-001', 'Invented feature'),
      'docs/work/tasks/F-001-T01.json': { ...step, status: 'closed', effort: { ...step.effort, ...hours } },
      'docs/work/tasks/F-001-T02.json': task('F-001-T02'),
    }),
  );
  const db = join(root, 'data', 'index.sqlite');
  const source = sources(hub).find((s) => s.repo === 'alpha');
  const fetch = async () => new Response('{}', { status: 500 });
  await rebuildOne(db, (file) => buildFromClone(file, source, alpha, { fetch }));
  const [week] = Object.values(answer(db, 'trend_stats', { repo: 'alpha' }).repos.alpha.weekly);
  assert.deepEqual([week.steps, week.hours, week.accuracy, week.unestimated], [1, 2, 1.5, undefined]);
});
