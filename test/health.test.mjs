// F-024-T09: each repository's harness release and newest audit date, read at the commit the builder recorded, shown
// on the screen; missing or unreadable evidence is unknown.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { healthOf, loadHealth, localReader, templateOf } from '../src/health.mjs';
import { rebuild, sources } from '../src/live-index.mjs';
import { screen } from '../src/screen.mjs';
import { answer } from '../src/read-tools.mjs';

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
  // F-033-T16 added `result`, F-033-T32 `runs` and F-033-T36 `guide` and `guideSentence` to each review (deliberate);
  // their own tests check them, this one the other fields.
  assert.deepEqual(
    JSON.parse(h.reviews).map(({ result: _, runs: __, guide: ___, guideSentence: ____, ...r }) => r),
    [
      { kind: 'audit', last: '2026-11-25', days: 7 },
      { kind: 'maintenance', last: '2026-11-30', days: 7 },
      { kind: 'token', last: '2026-11-01', days: 30 },
      { kind: 'skills', last: null, days: 30 },
    ],
  );
});
// F-039-T01: a review with its own "dir" is read where check:freshness reads it: <dir>/<kind>/<date>.md and the flat
// <dir>/<date>-<kind>.md; other reports in that folder are not its runs.
test('F-039-T01: a review with a dir reads its flat dated reports there, as check:freshness does', async () => {
  const files = {
    '.harness.json': JSON.stringify({
      reviews: { 'cross-project': { days: 7, dir: 'docs/audits/' }, 'gap-review': { days: 7, dir: 'docs/audits' } },
    }),
  };
  const dirs = {
    'docs/audits': [
      '2026-11-26-cross-project.md',
      '2026-11-26-dormant-checks.md',
      '2026-12-03-full.md',
      '2099-01-01-cross-project.md',
    ],
    'docs/audits/cross-project': ['2026-11-19.md'],
  };
  const h = await healthOf({
    read: async (p) => files[p] ?? null,
    list: async (d) => dirs[d] ?? [],
    today: '2026-12-07',
  });
  const byKind = Object.fromEntries(JSON.parse(h.reviews).map((r) => [r.kind, r]));
  assert.equal(byKind['cross-project'].last, '2026-11-26');
  assert.equal(byKind['cross-project'].result, 'docs/audits/2026-11-26-cross-project.md');
  assert.deepEqual(
    byKind['cross-project'].runs.map((r) => r.result),
    ['docs/audits/cross-project/2026-11-19.md', 'docs/audits/2026-11-26-cross-project.md'],
  );
  assert.equal(byKind['gap-review'].last, null, "another review's report is not its run");
  assert.deepEqual(byKind['gap-review'].runs, []);
});
// B-026-T01: project_health reads the review folder, the flat names and the run dates by check:freshness's rules: a
// dir with a dot is read (not replaced by docs/reviews), the flat name matches whatever its case, an impossible date
// is no run, and in the <kind>/ folder only <date>.md is a run.
test('B-026-T01: reviews are read by the same rules as check:freshness', async () => {
  const files = {
    '.harness.json': JSON.stringify({
      reviews: { x: { days: 30, dir: '.github/reviews' }, y: { days: 30 }, z: { days: 30 } },
    }),
  };
  const dirs = {
    '.github/reviews/x': ['2026-12-01.md'],
    'docs/reviews': ['2026-12-02-Y.md'],
    'docs/reviews/z': ['2026-02-30.md', '2026-12-03-notes.txt', '2026-12-04-draft.md', '2026-11-20.MD'],
  };
  const h = await healthOf({
    read: async (p) => files[p] ?? null,
    list: async (d) => dirs[d] ?? [],
    today: '2026-12-07',
  });
  const byKind = Object.fromEntries(JSON.parse(h.reviews).map((r) => [r.kind, r]));
  assert.equal(byKind.x.result, '.github/reviews/x/2026-12-01.md', 'a dir with a dot is read where it is');
  assert.equal(byKind.y.result, 'docs/reviews/2026-12-02-Y.md', 'the flat name matches whatever its case');
  assert.deepEqual(
    byKind.z.runs.map((r) => r.result),
    ['docs/reviews/z/2026-11-20.MD'],
    'an impossible date, a non-Markdown file and a suffixed name are no runs',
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

// F-033-T32 (owner 2026-12-06 chose (b), coordinator#272): each review lists its runs, oldest first, with the date, the
// skills the run recorded (a `skills` list in its manifest or receipt, else null) and how many active records still
// name its document (null when the records cannot be read); tokens are never served here.
test('F-033-T32: each review serves its runs: date, skills used and findings still open', async () => {
  const files = {
    '.harness.json': JSON.stringify({
      audit: { days: 7 },
      maintenance: { reviewDays: 7 },
      reviews: { token: { days: 30 } },
    }),
    'docs/agents/maintenance-review.json': JSON.stringify({
      reviewed: '2026-11-30T10:00:00.000Z',
      skills: ['rule-review'],
    }),
    'docs/audits/2026-11-25-full.audit.json': JSON.stringify({ skills: ['security-scan', 'coverage'] }),
    'docs/work/records/B-001.md': 'Found in docs/audits/2026-11-25-full.md, finding 2.',
    'docs/work/records/F-002.md': 'From docs/audits/2026-11-25-full.md and docs/reviews/token/2026-11-01.md.',
    'docs/work/records/F-003.md': 'Unrelated.',
  };
  const dirs = {
    'docs/audits': ['2026-11-20.md', '2026-11-25-full.audit.json', '2026-11-25-full.md', '2099-01-01.md'],
    'docs/reviews/token': ['2026-11-01.md'],
    'docs/work/records': ['B-001.md', 'F-002.md', 'F-003.md'],
  };
  const read = async (p) => files[p] ?? null;
  const list = async (d) => dirs[d] ?? [];
  const h = await healthOf({ read, list, readAll: async (ps) => ps.map((p) => files[p] ?? null), today: '2026-12-04' });
  assert.deepEqual(
    JSON.parse(h.reviews).map((r) => [r.kind, r.runs]),
    [
      [
        'audit',
        [
          { date: '2026-11-20', result: 'docs/audits/2026-11-20.md', skills: null, findings: null, openFindings: 0 },
          {
            date: '2026-11-25',
            result: 'docs/audits/2026-11-25-full.md',
            skills: ['security-scan', 'coverage'],
            findings: null,
            openFindings: 2,
          },
        ],
      ],
      [
        'maintenance',
        [
          {
            date: '2026-11-30',
            result: 'docs/agents/maintenance-review.json',
            skills: ['rule-review'],
            findings: null,
            openFindings: 0,
          },
        ],
      ],
      [
        'token',
        [
          {
            date: '2026-11-01',
            result: 'docs/reviews/token/2026-11-01.md',
            skills: null,
            findings: null,
            openFindings: 1,
          },
        ],
      ],
    ],
  );
  // without a way to read the records, open findings are unknown, never zero
  const blind = await healthOf({ read, list, today: '2026-12-04' });
  assert.equal(JSON.parse(blind.reviews)[2].runs[0].openFindings, null);
});

// F-033-T33 (for 𖣂 nerv:F-166-T18): each run serves the findings its JSON manifest lists (🦺 Harness F-134-T01), each an
// item with its id, text and evidence; null when the run names none or its list is not one the harness accepts.
test('F-033-T33: each review run serves its findings as items', async () => {
  const files = {
    '.harness.json': JSON.stringify({ audit: { days: 7 } }),
    'docs/audits/2026-11-20-full.audit.json': JSON.stringify({ findings: [] }),
    'docs/audits/2026-11-25-full.audit.json': JSON.stringify({
      findings: [
        { id: 'a-1', text: 'An invented finding.', evidence: 'src/invented.mjs' },
        { id: 'a-2', text: 'Another invented finding.', evidence: null },
      ],
    }),
    'docs/audits/2026-11-28-full.audit.json': JSON.stringify({ findings: [{ id: 'a-1', text: '' }] }),
  };
  const dirs = {
    'docs/audits': [
      '2026-11-18.md',
      '2026-11-20-full.audit.json',
      '2026-11-20-full.md',
      '2026-11-25-full.audit.json',
      '2026-11-25-full.md',
      '2026-11-28-full.audit.json',
      '2026-11-28-full.md',
    ],
  };
  const h = await healthOf({
    read: async (p) => files[p] ?? null,
    list: async (d) => dirs[d] ?? [],
    today: '2026-12-04',
  });
  assert.deepEqual(
    JSON.parse(h.reviews)[0].runs.map((r) => [r.date, r.findings]),
    [
      ['2026-11-18', null],
      ['2026-11-20', []],
      [
        '2026-11-25',
        [
          { id: 'a-1', text: 'An invented finding.', evidence: 'src/invented.mjs' },
          { id: 'a-2', text: 'Another invented finding.', evidence: null },
        ],
      ],
      ['2026-11-28', null],
    ],
  );
});

// F-033-T33, the join: a manifest's findings in a repository reach project_health through the rebuild and the cache.
test('F-033-T33: project_health serves the findings a committed audit manifest lists', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'health '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  repository(join(root, 'alpha'), 'alpha', {
    '.harness.json': { version: '12.7.0', audit: { days: 7 } },
    'docs/audits/2026-11-25-full.md': '# invented audit',
    'docs/audits/2026-11-25-full.audit.json': {
      findings: [{ id: 'f-1', text: 'An invented finding.', evidence: 'docs/invented.md' }],
    },
  });
  repository(join(root, 'hub'), 'hub', {
    '.solution.json': {
      schemaVersion: 1,
      id: 'hub',
      repository: 'example/hub',
      backlog: 'docs/BACKLOG.md',
      repositories: [
        { id: 'alpha', repository: 'example/alpha', path: '../alpha', ref: 'main', backlog: 'docs/BACKLOG.md' },
      ],
    },
  });
  const db = join(root, 'index.sqlite');
  await rebuild(db, sources(join(root, 'hub')));
  const { projects } = answer(db, 'project_health', {}, new Date('2026-12-01T12:00:00Z'));
  const audit = projects.find((p) => p.repo === 'alpha').reviews.find((r) => r.kind === 'audit');
  assert.deepEqual(audit.runs.at(-1).findings, [
    { id: 'f-1', text: 'An invented finding.', evidence: 'docs/invented.md' },
  ]);
});

// B-055-T03: harness 9 and later name the template as an object with its address; the latest release was unknown for
// every project that did.
test('the template is read from its address too, so the latest release is known', () => {
  for (const [template, name] of [
    ['example/harness', 'example/harness'],
    [{ path: '../harness', repo: 'https://github.com/example/harness' }, 'example/harness'],
    [{ path: '../harness', repo: 'https://github.com/example/harness.git' }, 'example/harness'],
    [{ path: '../harness' }, null],
    [undefined, null],
  ])
    assert.equal(templateOf({ template }), name);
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

// F-033-T22: work-usage measurement (the newest job of the private local ledger for the repository, when
// workUsage.enabled) and backlog freshness (the merged PRs since the commit the backlog header names, as
// check:freshness reads them: records-only merges exempt, due under freshness.backlogPRs and backlogDays, overdue at
// either or for a commit with no PR; listed when the project keeps a backlog: docs/BACKLOG.md or workItems.enabled).
test('F-033-T22: healthOf serves work-usage measurement from the newest ledger job', async (t) => {
  const store = mkdtempSync(join(tmpdir(), 'usage '));
  t.after(() => rmSync(store, { recursive: true, force: true }));
  mkdirSync(join(store, 'jobs'));
  const job = (id, repository, started) =>
    writeFileSync(join(store, 'jobs', `${id}.json`), JSON.stringify({ version: 1, id, repository, started }));
  job('a', 'alpha', '2026-11-30T10:00:00.000Z');
  job('b', 'example/alpha', '2026-12-02T09:05:02.524Z');
  job('c', 'beta', '2026-12-03T08:00:00.000Z');
  job('d', 'alpha', '2099-01-01T00:00:00.000Z');
  const harness = JSON.stringify({ workUsage: { enabled: true } });
  const reader = (names, s = store) => ({
    ...localReader('/nowhere', 'f'.repeat(40), s),
    read: async (p) => (p === '.harness.json' ? harness : null),
    list: async () => [],
    names,
    today: '2026-12-04',
  });
  const usage = async (r) => JSON.parse((await healthOf(r)).activities).find((a) => a.kind === 'work-usage');
  assert.deepEqual(await usage(reader(['alpha', 'example/alpha'])), {
    kind: 'work-usage',
    trigger: 'event',
    last: '2026-12-02',
    next: null,
    state: 'fine',
    evidence: 'work-usage ledger (local)',
  });
  // a store with no job for the repository: never run; an unreadable store: unknown, never fine
  assert.equal((await usage(reader(['gamma']))).state, 'never run');
  assert.equal((await usage(reader(['alpha'], join(store, 'missing')))).state, 'unknown');
  // not enabled: no entry
  const off = { read: async () => '{}', list: async () => [], names: ['alpha'] };
  assert.equal(
    JSON.parse((await healthOf(off)).activities).find((a) => a.kind === 'work-usage'),
    undefined,
  );
});

test('F-033-T22: healthOf serves backlog freshness from the PRs merged since the backlog header', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'freshness '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'alpha');
  repository(dir, 'alpha', {
    '.harness.json': { workItems: { enabled: true }, freshness: { backlogPRs: 2, backlogDays: 3 } },
    'src/a.txt': '1',
  });
  const base = git(dir, 'rev-parse', 'HEAD');
  const merge = (n, path) => {
    git(dir, 'checkout', '-qb', `b${n}`);
    put(dir, path, String(n));
    git(dir, 'add', '.');
    git(dir, 'commit', '-qm', `change ${n}`);
    git(dir, 'checkout', '-q', 'main');
    git(dir, 'merge', '-q', '--no-ff', '-m', `Merge pull request #${n} from example/b${n}`, `b${n}`);
  };
  const header = (sha) =>
    `# Invented backlog\n\nCurrent work ledger, reviewed 3 December 2026 against main \`${sha.slice(0, 7)}\`. Fixture.\n`;
  put(dir, 'docs/BACKLOG.md', header(base));
  git(dir, 'commit', '-qam', 'reconcile');
  merge(11, 'src/a.txt');
  merge(12, 'docs/archive/note.md'); // records only: exempt
  const day = git(dir, 'log', '-1', '--format=%cs');
  const freshness = async (sha, today = day) =>
    JSON.parse((await healthOf({ ...localReader(dir, sha), today })).activities).find(
      (a) => a.kind === 'backlog-freshness',
    );
  const head = git(dir, 'rev-parse', 'HEAD');
  assert.deepEqual(await freshness(head), {
    kind: 'backlog-freshness',
    trigger: 'event',
    last: '2026-12-03',
    next: null,
    state: 'due',
    evidence: 'docs/BACKLOG.md',
    behind: { prs: [11], commits: [] },
  });
  // older than backlogDays: overdue
  const later = new Date(Date.parse(day) + 5 * 86_400_000).toISOString().slice(0, 10);
  assert.equal((await freshness(head, later)).state, 'overdue');
  // backlogPRs reached: overdue
  merge(13, 'src/a.txt');
  assert.deepEqual((await freshness(git(dir, 'rev-parse', 'HEAD'))).behind, { prs: [11, 13], commits: [] });
  assert.equal((await freshness(git(dir, 'rev-parse', 'HEAD'))).state, 'overdue');
  // the header moved to the tip: fine
  put(dir, 'docs/BACKLOG.md', header(git(dir, 'rev-parse', 'HEAD')));
  git(dir, 'commit', '-qam', 'reconcile again');
  assert.equal((await freshness(git(dir, 'rev-parse', 'HEAD'))).state, 'fine');
  // no ledger: the newest entry of the reconciliation log names the commit (views "built")
  git(dir, 'rm', '-q', 'docs/BACKLOG.md');
  put(
    dir,
    'docs/archive/reconciliation-2026.md',
    `# Log\n\n## 2026-12-04 — main \`${base.slice(0, 7)}\`\n\nFixture.\n`,
  );
  git(dir, 'add', '.');
  git(dir, 'commit', '-qm', 'log only');
  const logged = await freshness(git(dir, 'rev-parse', 'HEAD'));
  assert.deepEqual([logged.last, logged.evidence, logged.behind.prs], ['2026-12-04', 'docs/archive', [11, 13]]);
  // a header naming a commit the clone lacks, or no header at all: unknown, never fine
  put(dir, 'docs/archive/reconciliation-2026.md', '# Log\n\n## 2026-12-04 — main `abcdef1`\n\nFixture.\n');
  git(dir, 'commit', '-qam', 'unknown commit');
  assert.equal((await freshness(git(dir, 'rev-parse', 'HEAD'))).state, 'unknown');
  const none = await healthOf({
    read: async (p) => (p === '.harness.json' ? '{"workItems":{"enabled":true}}' : null),
    list: async () => [],
  });
  assert.equal(JSON.parse(none.activities).find((a) => a.kind === 'backlog-freshness').state, 'unknown');
});

// F-033-T25: the solution row's stored part, in the coordinator's health row (harness solution.role "coordinator"):
// the order's and SOLUTION.md's last change and its version compatibility table, and the newest cross-project audit
// report in docs/audits; and a shallow clone cannot date a file, so it reads unknown instead of the tip's day.
test('F-033-T25: healthOf serves the solution row entries for the coordinator', async () => {
  const solutionMd =
    '# Solution\n\n### Version compatibility\n\n| Consumer | Depends on | Pinned by |\n|---|---|---|\n' +
    '| Every component | the template release | `version` in `.harness.json` |\n| alpha | beta tools | `version` 1 |\n\n## Next\n';
  const files = {
    '.harness.json': JSON.stringify({ solution: { role: 'coordinator' } }),
    'docs/SOLUTION.md': solutionMd,
    'docs/solution-order.json': '{"items":[]}',
  };
  const reader = {
    read: async (p) => files[p] ?? null,
    list: async (d) => (d === 'docs/audits' ? ['2026-11-20-cross-project.md', '2026-12-01-full.md'] : []),
    changed: async (p) => ({ 'docs/SOLUTION.md': '2026-11-30', 'docs/solution-order.json': '2026-12-02' })[p] ?? null,
    today: '2026-12-05',
  };
  assert.deepEqual(JSON.parse((await healthOf(reader)).solution), [
    {
      kind: 'order-age',
      trigger: 'event',
      last: '2026-12-02',
      next: null,
      state: 'fine',
      evidence: 'docs/solution-order.json',
    },
    {
      kind: 'contract-versions',
      trigger: 'event',
      last: '2026-11-30',
      next: null,
      state: 'fine',
      evidence: 'docs/SOLUTION.md',
      contracts: [
        { consumer: 'Every component', dependsOn: 'the template release', pinnedBy: '`version` in `.harness.json`' },
        { consumer: 'alpha', dependsOn: 'beta tools', pinnedBy: '`version` 1' },
      ],
    },
    {
      kind: 'cross-project-audit',
      trigger: 'event',
      last: '2026-11-20',
      next: null,
      state: 'fine',
      evidence: 'docs/audits/2026-11-20-cross-project.md',
    },
  ]);
  // a component: no solution entries
  assert.equal((await healthOf({ ...reader, read: async () => '{}' })).solution, null);
});

test('F-033-T25: a shallow clone dates no file', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'shallow '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'alpha');
  repository(dir, 'alpha', { 'docs/a.md': '1' });
  put(dir, 'docs/b.md', '2');
  git(dir, 'add', '.');
  git(dir, 'commit', '-qm', 'second');
  const thin = join(root, 'thin');
  execFileSync('git', ['clone', '-q', '--depth', '1', `file://${dir}`, thin]);
  const full = localReader(dir, git(dir, 'rev-parse', 'HEAD'));
  assert.match((await full.changed('docs/a.md')) ?? '', /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(await localReader(thin, git(thin, 'rev-parse', 'HEAD')).changed('docs/a.md'), null);
});

// F-033-T31: the package.json dependency on @voidbrain/bricks, and the newest vX.Y.Z tag the reader knows.
test('F-033-T31: healthOf reads the Bricks dependency and the newest release tag', async () => {
  const pkg = (deps) => ({ '.harness.json': '{}', 'package.json': JSON.stringify(deps) });
  const of = async (files, tags) =>
    healthOf({ read: async (p) => files[p] ?? null, list: async () => [], tags, today: '2026-12-05' });
  assert.equal((await of(pkg({ dependencies: { '@voidbrain/bricks': '0.9.2' } }))).bricks_version, '0.9.2');
  assert.equal((await of(pkg({ devDependencies: { '@voidbrain/bricks': '^0.8.0' } }))).bricks_version, '^0.8.0');
  assert.equal((await of(pkg({ dependencies: { other: '1.0.0' } }))).bricks_version, null);
  assert.equal((await of({})).bricks_version, null);
  assert.equal((await of({ 'package.json': '{ no' })).bricks_version, null);
  const tagged = await of({}, async () => ['v0.9.2', 'v0.10.0', 'v0.9.10', 'nightly', 'v1.0.0-rc.1']);
  assert.equal(tagged.release_tag, 'v0.10.0');
  assert.equal((await of({})).release_tag, null);
});

// B-018-T01: the backlog header and its commits carry local days; healthOf's own today is the local day too, so in
// the hour after local midnight (still yesterday in UTC) a header written today is not "in the future".
test('B-018-T01: just after local midnight, a backlog header reviewed today is not unknown', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'midnight '));
  const zone = process.env.TZ;
  t.after(() => {
    rmSync(root, { recursive: true, force: true });
    if (zone === undefined) delete process.env.TZ;
    else process.env.TZ = zone;
  });
  const dir = join(root, 'alpha');
  repository(dir, 'alpha', { '.harness.json': { workItems: { enabled: true } }, 'src/a.txt': '1' });
  const base = git(dir, 'rev-parse', 'HEAD');
  put(
    dir,
    'docs/BACKLOG.md',
    `# Invented backlog\n\nCurrent work ledger, reviewed 9 December 2026 against main \`${base.slice(0, 7)}\`. Fixture.\n`,
  );
  git(dir, 'commit', '-qam', 'reconcile');
  const head = git(dir, 'rev-parse', 'HEAD');
  process.env.TZ = 'Europe/Rome';
  // 00:20 on 9 December in Rome is 23:20 on 8 December in UTC.
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-08T23:20:00Z') });
  const health = await healthOf({ ...localReader(dir, head) });
  const freshness = JSON.parse(health.activities).find((a) => a.kind === 'backlog-freshness');
  assert.deepEqual([freshness.state, freshness.last], ['fine', '2026-12-09']);
});

// F-033-T36 (asked by 𖣂 NERV:F-166-T32): each review serves its guide's path and first sentence beside its latest report
test('F-033-T36: project_health serves each review guide path and first sentence, and the latest report when there is one', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'health '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  repository(join(root, 'alpha'), 'alpha', {
    '.harness.json': {
      version: '12.7.0',
      audit: { days: 7 },
      reviews: { token: { days: 30 }, models: { days: 30, doc: 'docs/agents/models-review.md' } },
    },
    'docs/agents/audit.md':
      '# Audit\n\n<!-- invented note -->\nAn invented audit reads every\nfile once. It then writes a report.\n',
    'docs/audits/2026-11-25.md': '# invented audit',
    'docs/agents/rule-review.md': '# Rule review\n\n> A quoted aside.\n\nThe rule review keeps rules short!\n',
  });
  repository(join(root, 'hub'), 'hub', {
    '.solution.json': {
      schemaVersion: 1,
      id: 'hub',
      repository: 'example/hub',
      backlog: 'docs/BACKLOG.md',
      repositories: [
        { id: 'alpha', repository: 'example/alpha', path: '../alpha', ref: 'main', backlog: 'docs/BACKLOG.md' },
      ],
    },
  });
  const db = join(root, 'index.sqlite');
  await rebuild(db, sources(join(root, 'hub')));
  const { projects } = answer(db, 'project_health', {}, new Date('2026-12-01T12:00:00Z'));
  const reviews = projects.find((p) => p.repo === 'alpha').reviews;
  assert.deepEqual(
    reviews.map((r) => [r.kind, r.guide, r.guideSentence, r.result]),
    [
      ['audit', 'docs/agents/audit.md', 'An invented audit reads every file once.', 'docs/audits/2026-11-25.md'],
      ['token', 'docs/agents/rule-review.md', 'The rule review keeps rules short!', null],
      // a guide the clone does not hold: its path, no sentence
      ['models', 'docs/agents/models-review.md', null, null],
    ],
  );
});

// F-033-T35 (asked by 𖣂 NERV:F-166-T38): project_health serves each project's harness opt-ins, read from its
// .harness.json at the indexed commit: on, off, or absent when the file does not name it.
test('F-033-T35: project_health serves each harness opt-in: on, off or absent', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'health '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  repository(join(root, 'alpha'), 'alpha', {
    '.harness.json': {
      version: '13.1.1',
      copied: { 'tools/axe-routes.mjs': 'angular/tools/axe-routes.mjs' },
      workItems: { enabled: true, records: 'docs/work/records', views: 'built', order: 'queue', estimation: {} },
      audit: { days: 7, enforce: true },
      coverage: { enforce: false },
      ciActionPins: { 'actions/checkout': { release: 'v7.0.1', sha: 'a'.repeat(40) } },
    },
    'docs/entities.json': { entities: [] },
  });
  repository(join(root, 'beta'), 'beta', {
    '.harness.json': { version: '13.1.1', workItems: { enabled: true, views: 'committed' }, audit: { enforce: false } },
  });
  repository(join(root, 'hub'), 'hub', {
    '.solution.json': {
      schemaVersion: 1,
      id: 'hub',
      repository: 'example/hub',
      backlog: 'docs/BACKLOG.md',
      repositories: ['alpha', 'beta'].map((id) => ({
        id,
        repository: `example/${id}`,
        path: `../${id}`,
        ref: 'main',
        backlog: 'docs/BACKLOG.md',
      })),
    },
  });
  const db = join(root, 'index.sqlite');
  await rebuild(db, sources(join(root, 'hub')));
  const { projects } = answer(db, 'project_health', {}, new Date('2026-12-01T12:00:00Z'));
  const of = (repo) => projects.find((p) => p.repo === repo).harnessOptIns;
  assert.deepEqual(of('alpha'), {
    builtViews: 'on',
    jsonRecords: 'on',
    axePerRoute: 'on',
    entities: 'on',
    auditEnforced: 'on',
    coverageEnforced: 'off',
    pinnedCiActions: 'on',
    workOrder: 'on',
    estimates: 'on',
  });
  assert.deepEqual(of('beta'), {
    builtViews: 'off',
    jsonRecords: 'absent',
    axePerRoute: 'absent',
    entities: 'absent',
    auditEnforced: 'off',
    coverageEnforced: 'absent',
    pinnedCiActions: 'absent',
    workOrder: 'absent',
    estimates: 'absent',
  });
});

// B-028-T01: with docs/work records, backlog freshness is the sweep debt: the steps implemented whose named PRs all
// merged (a merge-train member too) and are not closed, due or overdue by freshness.backlogPRs and backlogDays on
// their PRs and the oldest such merge; docs/work changes are records, never drift, and the BACKLOG.md header is not read.
test('B-028-T01: with docs/work records, backlog freshness counts implemented steps whose PRs merged', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'sweep debt '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'alpha');
  const task = (id, status, prs) => ({ version: 1, id, parent: 'F-001', title: `Invented ${id}`, status, prs });
  const tasks = (status) => ({
    'docs/work/tasks/F-001-T01.json': task('F-001-T01', status, [{ pr: 21, note: 'implemented' }]),
    'docs/work/tasks/F-001-T02.json': task('F-001-T02', 'implemented', [{ pr: 22 }, { pr: 23 }]),
    'docs/work/tasks/F-001-T03.json': task('F-001-T03', 'closed', [{ pr: 24 }]),
    'docs/work/tasks/F-001-T04.json': task('F-001-T04', status, [{ pr: 25 }]),
    'docs/work/tasks/F-001-T05.json': task('F-001-T05', 'implemented', []),
  });
  repository(dir, 'alpha', {
    '.harness.json': { workItems: { enabled: true }, freshness: { backlogPRs: 3, backlogDays: 2 } },
    'src/a.txt': '0',
  });
  const base = git(dir, 'rev-parse', 'HEAD');
  put(
    dir,
    'docs/BACKLOG.md',
    `# Invented backlog\n\nCurrent work ledger, reviewed 3 December 2026 against main \`${base.slice(0, 7)}\`. Fixture.\n`,
  );
  git(dir, 'commit', '-qam', 'reconcile');
  const branch = (name, files, message) => {
    git(dir, 'checkout', '-qb', name);
    for (const [path, content] of Object.entries(files)) put(dir, path, content);
    git(dir, 'add', '.');
    git(dir, 'commit', '-qm', message);
    git(dir, 'checkout', '-q', 'main');
  };
  const merge = (name, message) => git(dir, 'merge', '-q', '--no-ff', '-m', message, name);
  branch('b21', { 'src/a.txt': '21', ...tasks('implemented') }, 'change 21');
  merge('b21', 'Merge pull request #21 from example/b21');
  branch('b22', { 'src/b.txt': '22' }, 'change 22');
  merge('b22', 'Merge pull request #22 from example/b22');
  branch('b24', { 'src/c.txt': '24' }, 'change 24');
  merge('b24', 'Merge pull request #24 from example/b24');
  // #25 lands in a merge train, merged as #26
  branch('b25', { 'src/d.txt': '25' }, 'change 25');
  git(dir, 'checkout', '-qb', 'train');
  git(dir, 'merge', '-q', '--no-ff', '-m', 'Merge PR #25 (merge train)', 'b25');
  git(dir, 'checkout', '-q', 'main');
  merge('train', 'Merge pull request #26 from example/train');
  const day = git(dir, 'log', '-1', '--format=%cs');
  const freshness = async (today = day) =>
    JSON.parse((await healthOf({ ...localReader(dir, git(dir, 'rev-parse', 'HEAD')), today })).activities).find(
      (a) => a.kind === 'backlog-freshness',
    );
  assert.deepEqual(await freshness(), {
    kind: 'backlog-freshness',
    trigger: 'event',
    last: day,
    next: null,
    state: 'due',
    evidence: 'docs/work/tasks',
    behind: { prs: [21, 25], commits: [], steps: ['F-001-T01', 'F-001-T04'], since: day },
  });
  // the oldest such merge older than backlogDays: overdue
  const later = new Date(Date.parse(day) + 3 * 86_400_000).toISOString().slice(0, 10);
  assert.equal((await freshness(later)).state, 'overdue');
  // the sweep closes them: fine, though the BACKLOG.md header is far behind
  branch('sweep', tasks('closed'), 'sweep');
  merge('sweep', 'Merge pull request #27 from example/sweep');
  const swept = await freshness();
  assert.deepEqual(
    [swept.state, swept.evidence, swept.behind],
    ['fine', 'docs/work/tasks', { prs: [], commits: [], steps: [], since: null }],
  );
});

// B-028-T01 review: a step names its planning and record PRs too; it became sweepable when its last named PR merged,
// so since is the earliest of those days, and backlogPRs counts each step's finishing PR. A squash merge "(#N)" counts;
// one task file that is not JSON makes the mark unknown, never fine.
test('B-028-T01: the sweep debt dates each step by its last merged PR', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'sweep days '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'alpha');
  repository(dir, 'alpha', {
    '.harness.json': { workItems: { enabled: true }, freshness: { backlogPRs: 2, backlogDays: 3 } },
    'docs/work/tasks/F-001-T01.json': { id: 'F-001-T01', status: 'planned', prs: [] },
  });
  const at = (when, ...args) =>
    execFileSync('git', ['-C', dir, ...args], {
      env: { ...env, GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when },
      encoding: 'utf8',
    });
  const land = (when, subject, files) => {
    for (const [path, content] of Object.entries(files)) put(dir, path, content);
    git(dir, 'add', '.');
    at(when, 'commit', '-qm', subject);
  };
  land('2026-12-01T10:00:00Z', 'Record F-001 (#31)', { 'docs/a.md': '1' });
  land('2026-12-10T10:00:00Z', 'Implement F-001-T01 (#32)', {
    'docs/work/tasks/F-001-T01.json': {
      id: 'F-001-T01',
      status: 'implemented',
      prs: [
        { pr: 31, note: 'recorded' },
        { pr: 32, note: 'implemented' },
      ],
    },
  });
  const freshness = async (today) =>
    JSON.parse((await healthOf({ ...localReader(dir, git(dir, 'rev-parse', 'HEAD')), today })).activities).find(
      (a) => a.kind === 'backlog-freshness',
    );
  const one = await freshness('2026-12-11');
  assert.deepEqual(
    [one.state, one.behind],
    ['due', { prs: [32], commits: [], steps: ['F-001-T01'], since: '2026-12-10' }],
  );
  // a second finishing PR reaches backlogPRs: overdue
  land('2026-12-11T10:00:00Z', 'Implement F-001-T02 (#33)', {
    'docs/work/tasks/F-001-T02.json': { id: 'F-001-T02', status: 'implemented', prs: [{ pr: 33 }] },
  });
  const two = await freshness('2026-12-11');
  assert.deepEqual([two.state, two.behind.prs], ['overdue', [32, 33]]);
  // a task file that is not JSON: unknown
  land('2026-12-11T11:00:00Z', 'Broken (#34)', { 'docs/work/tasks/F-001-T03.json': '{ no' });
  assert.equal((await freshness('2026-12-11')).state, 'unknown');
});

// F-065: project-harness:B-227 keeps each maintenance review in its own file; the old single file stays as the first.
test('F-065: the newest maintenance review of the old file and the new folder is shown, and few files are read', async () => {
  const folder = 'docs/agents/maintenance-reviews';
  const receipt = (kind) => JSON.stringify({ outcomes: [{ kind }] });
  const old = (reviewed) => ({
    'docs/agents/maintenance-review.json': JSON.stringify({ reviewed, outcomes: [{ kind: 'rule' }] }),
  });
  const health = async (files) => {
    const asked = [];
    const all = { '.harness.json': JSON.stringify({ maintenance: { reviewDays: 7 } }), ...files };
    const h = await healthOf({
      read: async (p) => {
        asked.push(p);
        return all[p] ?? null;
      },
      list: async (d) =>
        Object.keys(files)
          .filter((p) => p.startsWith(`${d}/`) && !p.slice(d.length + 1).includes('/'))
          .map((p) => p.slice(d.length + 1)),
      today: '2026-12-24',
    });
    const [m] = JSON.parse(h.reviews);
    const [rule] = JSON.parse(h.activities);
    return {
      maintenance: [m.last, m.result, m.runs.length],
      rule: [rule.last, rule.evidence],
      asked: asked.filter((p) => p.startsWith(folder)).length,
    };
  };
  const name = (time) => `${folder}/${time}-0a1b2c3d.json`;
  const files = {
    [name('2026-12-20T080000.000Z')]: receipt('tool'),
    [name('2026-12-21T080000.000Z')]: receipt('rule'),
    [name('2026-12-23T080000.000Z')]: receipt('tool'),
    [name('2026-12-23T090000.000Z')]: 'not JSON',
    [name('2099-01-01T080000.000Z')]: receipt('rule'),
  };
  assert.deepEqual(await health({ ...old('2026-12-19T10:00:00.000Z'), ...files }), {
    maintenance: ['2026-12-23', name('2026-12-23T080000.000Z'), 1],
    rule: ['2026-12-21', name('2026-12-21T080000.000Z')],
    asked: 3,
  });
  const single = 'docs/agents/maintenance-review.json';
  assert.deepEqual(
    await health({ ...old('2026-12-22T10:00:00.000Z'), [name('2026-12-20T080000.000Z')]: receipt('tool') }),
    {
      maintenance: ['2026-12-22', single, 1],
      rule: ['2026-12-22', single],
      asked: 0,
    },
  );
  assert.deepEqual((await health(files)).maintenance, ['2026-12-23', name('2026-12-23T080000.000Z'), 1]);
  assert.deepEqual(await health({}), { maintenance: [null, null, 0], rule: [null, null], asked: 0 });
});
