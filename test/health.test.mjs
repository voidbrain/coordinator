// F-024-T09: each repository's harness release and newest audit date, read at the commit the builder recorded, shown
// on the screen; missing or unreadable evidence is unknown.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { healthOf, loadHealth } from '../src/health.mjs';
import { rebuild, sources } from '../src/live-index.mjs';
import { screen } from '../src/screen.mjs';

const env = {
  ...process.env,
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
};
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { env, encoding: 'utf8' }).trim();
const put = (root, path, content) => {
  mkdirSync(resolve(root, path, '..'), { recursive: true });
  writeFileSync(join(root, path), typeof content === 'string' ? content : JSON.stringify(content));
};
const backlog = '# Invented backlog\n\n## Work items\n';
function repository(root, name, files) {
  for (const [path, content] of Object.entries({ 'docs/BACKLOG.md': backlog, ...files })) put(root, path, content);
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'remote', 'add', 'origin', `https://github.com/example/${name}.git`);
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'fixture');
}
function solution(t) {
  const root = mkdtempSync(join(tmpdir(), 'health '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  repository(join(root, 'alpha'), 'alpha', {
    '.harness.json': { version: '10.25.0' },
    'docs/audits/2026-11-20.md': '# old',
    'docs/audits/2026-11-25.audit.json': '{}',
    'docs/audits/2026-11-25.md': '# newest',
    'docs/audits/notes.md': '# not dated',
  });
  repository(join(root, 'beta'), 'beta', { '.harness.json': '{ not json' });
  repository(join(root, 'hub'), 'hub', {
    '.solution.json': {
      schemaVersion: 1,
      id: 'hub',
      repository: 'example/hub',
      backlog: 'docs/BACKLOG.md',
      repositories: [
        { id: 'alpha', repository: 'example/alpha', path: '../alpha', ref: 'main', backlog: 'docs/BACKLOG.md' },
        { id: 'beta', repository: 'example/beta', path: '../beta', ref: 'main', backlog: 'docs/BACKLOG.md' },
        { id: 'gone', repository: 'example/gone', path: '../gone', ref: 'main', backlog: 'docs/BACKLOG.md' },
      ],
    },
  });
  return { root, hub: join(root, 'hub') };
}
const rows = (db) => {
  const d = new DatabaseSync(db, { readOnly: true });
  try {
    return loadHealth(d);
  } finally {
    d.close();
  }
};
const summary = (html) => html.slice(html.indexOf('<h2>Summary'), html.indexOf('<h2>Waiting'));
const row = (html, text) =>
  summary(html)
    .split('<tr')
    .find((r) => r.includes(text)) ?? '';

test('healthOf reads the version and the newest dated audit, none in the future', async () => {
  const files = { '.harness.json': '{"version":"10.25.0"}' };
  const list = async () => ['2026-11-20.md', '2026-11-25.audit.json', '2099-01-01.md', 'notes.md'];
  // F-033-T09 added template and reviews to the answer (deliberate); this test keeps checking its own two fields.
  const two = ({ harness_version, last_audit }) => ({ harness_version, last_audit });
  assert.deepEqual(two(await healthOf({ read: async (p) => files[p] ?? null, list, today: '2026-11-27' })), {
    harness_version: '10.25.0',
    last_audit: '2026-11-25',
  });
  assert.deepEqual(two(await healthOf({ read: async () => null, list: async () => [] })), {
    harness_version: null,
    last_audit: null,
  });
  assert.equal((await healthOf({ read: async () => '{ no', list: async () => [] })).harness_version, null);
  assert.equal((await healthOf({ read: async () => '{"version":7}', list: async () => [] })).harness_version, null);
});

test('a rebuild records each repository health at the commit of its backlog rows; missing evidence is null', async (t) => {
  const { root, hub } = solution(t);
  const db = join(root, 'index.sqlite');
  await rebuild(db, sources(hub));
  const d = new DatabaseSync(db, { readOnly: true });
  const commits = Object.fromEntries(
    d
      .prepare('SELECT repo, commit_sha FROM sources')
      .all()
      .map((s) => [s.repo, s.commit_sha]),
  );
  d.close();
  // F-033-T09 added template and reviews to each row (deliberate); this test keeps checking its own four fields.
  const health = Object.fromEntries(
    rows(db).map((r) => [
      r.repo,
      { repo: r.repo, commit_sha: r.commit_sha, harness_version: r.harness_version, last_audit: r.last_audit },
    ]),
  );
  assert.deepEqual(health.alpha, {
    repo: 'alpha',
    commit_sha: commits.alpha,
    harness_version: '10.25.0',
    last_audit: '2026-11-25',
  });
  assert.deepEqual(health.beta, { repo: 'beta', commit_sha: commits.beta, harness_version: null, last_audit: null });
  assert.deepEqual(health.gone, { repo: 'gone', commit_sha: null, harness_version: null, last_audit: null });
  assert.equal(health.hub.harness_version, null);
});

test('health is read from the committed tree, not the working copy', async (t) => {
  const { root, hub } = solution(t);
  put(join(root, 'alpha'), '.harness.json', { version: '99.0.0' });
  const db = join(root, 'index.sqlite');
  await rebuild(db, sources(hub));
  assert.equal(rows(db).find((r) => r.repo === 'alpha').harness_version, '10.25.0');
});

test('the screen shows harness version and last audit, unknown when missing or from another commit', async (t) => {
  const { root, hub } = solution(t);
  const db = join(root, 'index.sqlite');
  await rebuild(db, sources(hub));
  let html = screen(db, '');
  assert.match(row(html, '>alpha<'), /<td>10\.25\.0<\/td><td>2026-11-25<\/td>/);
  assert.match(row(html, '>beta<'), /<td>unknown<\/td><td>unknown<\/td>/);
  const d = new DatabaseSync(db);
  d.prepare("UPDATE health SET commit_sha = 'stale' WHERE repo = 'alpha'").run();
  d.close();
  html = screen(db, '');
  assert.match(row(html, '>alpha<'), /<td>unknown<\/td><td>unknown<\/td>/);
});

test('a cache from before this change still renders, health unknown', (t) => {
  const { root, hub } = solution(t);
  const db = join(root, 'index.sqlite');
  return rebuild(db, sources(hub)).then(() => {
    const d = new DatabaseSync(db);
    d.exec('DROP TABLE health');
    d.close();
    assert.match(row(screen(db, ''), '>alpha<'), /<td>unknown<\/td><td>unknown<\/td>/);
  });
});

// F-033-T09: each periodic review's newest dated evidence and its interval from .harness.json, and the template the
// repository follows, so project_health can say what is due or overdue.
test('healthOf reads each review: the newest dated evidence, none in the future, and its interval', async () => {
  const files = {
    '.harness.json': JSON.stringify({
      version: '10.27.0',
      template: 'example/harness',
      audit: { days: 7 },
      maintenance: { reviewDays: 7 },
      reviews: { token: { days: 30 }, skills: { days: 30 } },
    }),
    'docs/agents/maintenance-review.json': JSON.stringify({ reviewed: '2026-11-30T10:00:00.000Z' }),
  };
  const dirs = {
    'docs/audits': ['2026-11-25.md'],
    'docs/reviews/token': ['2026-11-01.md', '2099-01-01.md'],
    'docs/reviews/skills': [],
  };
  const h = await healthOf({
    read: async (p) => files[p] ?? null,
    list: async (d) => dirs[d] ?? [],
    today: '2026-12-04',
  });
  assert.equal(h.template, 'example/harness');
  // F-033-T16 added `result` to each review (deliberate); its own test checks it, this one its other fields.
  assert.deepEqual(
    JSON.parse(h.reviews).map(({ result: _, ...r }) => r),
    [
      { kind: 'audit', last: '2026-11-25', days: 7 },
      { kind: 'maintenance', last: '2026-11-30', days: 7 },
      { kind: 'token', last: '2026-11-01', days: 30 },
      { kind: 'skills', last: null, days: 30 },
    ],
  );
});
test('F-033-T16: each review names the document its last run wrote, or null', async () => {
  const files = {
    '.harness.json': JSON.stringify({
      audit: { days: 7 },
      maintenance: { reviewDays: 7 },
      reviews: { token: { days: 30 }, skills: { days: 30 } },
    }),
    'docs/agents/maintenance-review.json': JSON.stringify({ reviewed: '2026-11-30T10:00:00.000Z' }),
  };
  const dirs = {
    // the report is preferred to its manifest of the same day; a future one is never the last
    'docs/audits': ['2026-11-20.md', '2026-11-25.audit.json', '2026-11-25-full.md', '2099-01-01.md'],
    'docs/reviews/token': ['2026-11-01.md', '2099-01-01.md'],
    'docs/reviews/skills': [],
  };
  const h = await healthOf({
    read: async (p) => files[p] ?? null,
    list: async (d) => dirs[d] ?? [],
    today: '2026-12-04',
  });
  assert.deepEqual(
    JSON.parse(h.reviews).map((r) => [r.kind, r.result]),
    [
      ['audit', 'docs/audits/2026-11-25-full.md'],
      ['maintenance', 'docs/agents/maintenance-review.json'],
      ['token', 'docs/reviews/token/2026-11-01.md'],
      ['skills', null],
    ],
  );
});

// F-033-T20 (owner 2026-12-05: "t20 event"): the rule review and the behaviour checks have no interval in the template,
// so they are event-driven activities: `last` from the evidence the project keeps (a rule outcome in its maintenance
// receipt), else unknown; never `next`, never due.
test('F-033-T20: healthOf serves the rule review and the behaviour checks as event-driven activities', async () => {
  const read = (files) => async (p) => files[p] ?? null;
  const h = await healthOf({
    read: read({
      '.harness.json': JSON.stringify({ behaviour: { runner: 'invented-runner' } }),
      'docs/agents/maintenance-review.json': JSON.stringify({
        reviewed: '2026-11-30T10:00:00.000Z',
        outcomes: [{ kind: 'rule', disposition: 'implemented', target: 'AGENTS.md', evidence: 'Invented.' }],
      }),
    }),
    list: async () => [],
    today: '2026-12-04',
  });
  assert.deepEqual(JSON.parse(h.activities), [
    {
      kind: 'rule-review',
      trigger: 'event',
      last: '2026-11-30',
      next: null,
      state: 'fine',
      evidence: 'docs/agents/maintenance-review.json',
    },
    { kind: 'behaviour-checks', trigger: 'event', last: null, next: null, state: 'unknown', evidence: null },
  ]);
  // no rule outcome in the receipt: unknown, never fine; no runner: no behaviour entry; no .harness.json: none at all
  const bare = await healthOf({
    read: read({
      '.harness.json': '{}',
      'docs/agents/maintenance-review.json': JSON.stringify({ reviewed: '2026-11-30T10:00:00.000Z', outcomes: [] }),
    }),
    list: async () => [],
    today: '2026-12-04',
  });
  assert.deepEqual(JSON.parse(bare.activities), [
    { kind: 'rule-review', trigger: 'event', last: null, next: null, state: 'unknown', evidence: null },
  ]);
  const none = await healthOf({ read: read({}), list: async () => [], today: '2026-12-04' });
  assert.deepEqual(JSON.parse(none.activities), []);
});

// F-033-T21: coverage and estimate calibration, in the shape F-033-T20 set. Coverage is event-driven: `last` is the day
// the committed coverage table last changed. Estimate calibration: `last` is the last re-estimation day
// (workItems.estimation.since), and it is due when `work-items calibrate` would say so on the closed steps.
test('F-033-T21: healthOf serves coverage and estimate calibration', async () => {
  const step = (id, baseline, actual, reviewed) => ({
    id,
    parent: id.slice(0, 5),
    status: 'closed',
    effort: { size: 'small', baselineAgentHours: baseline, actualAgentHours: actual, actualSource: 'stated', reviewed },
  });
  const tasks = {
    'docs/work/tasks/F-001-T01.json': step('F-001-T01', 1, 4, '2026-11-28'),
    'docs/work/tasks/F-001-T02.json': step('F-001-T02', 1, 1, '2026-11-29'),
    'docs/work/tasks/F-001-T03.json': { id: 'F-001-T03', parent: 'F-001', status: 'ready', effort: {} },
  };
  const files = {
    '.harness.json': JSON.stringify({
      coverage: { summary: 'coverage/coverage-summary.json' },
      workItems: { enabled: true, tasks: 'docs/work/tasks', estimation: { since: '2026-11-26', minSamples: 1 } },
    }),
    'docs/agents/coverage.json': '{}',
    ...Object.fromEntries(Object.entries(tasks).map(([k, v]) => [k, JSON.stringify(v)])),
  };
  const reader = {
    read: async (p) => files[p] ?? null,
    readAll: async (paths) => paths.map((p) => files[p] ?? null),
    list: async (d) => (d === 'docs/work/tasks' ? Object.keys(tasks).map((p) => p.split('/').pop()) : []),
    changed: async (p) => (p === 'docs/agents/coverage.json' ? '2026-12-01' : null),
    today: '2026-12-04',
  };
  const pick = async (r) =>
    JSON.parse((await healthOf(r)).activities).filter((a) => ['coverage', 'estimate-calibration'].includes(a.kind));
  assert.deepEqual(await pick(reader), [
    {
      kind: 'coverage',
      trigger: 'event',
      last: '2026-12-01',
      next: null,
      state: 'fine',
      evidence: 'docs/agents/coverage.json',
    },
    {
      kind: 'estimate-calibration',
      trigger: 'event',
      last: '2026-11-26',
      next: null,
      state: 'due',
      evidence: '.harness.json',
      reasons: [
        'median actual/baseline 2.5 over 2 closed steps is outside 0.67–1.5',
        'F-001-T01 took 4x its baseline (outlier threshold 3x)',
      ],
    },
  ]);
  // a reader that cannot date a file or read many at once: unknown, never fine
  const { changed: _c, readAll: _r, ...plain } = reader;
  assert.deepEqual(
    (await pick(plain)).map((a) => [a.kind, a.state, a.evidence]),
    [
      ['coverage', 'unknown', null],
      ['estimate-calibration', 'unknown', null],
    ],
  );
});
