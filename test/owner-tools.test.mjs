// F-033-T08: the owner view served as data, so 𖣂 nerv renders it: each work_graph node's state and block, the source
// problems in the work_graph answer, a `runway` tool and a `project_health` tool, on the invented fixture cache.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { A, B, cache } from './fixture-cache.mjs';
import { answer } from '../src/read-tools.mjs';
import { noteFetch } from '../src/clones.mjs';

test('work_graph nodes carry their state and block, and the answer carries the source problems', (t) => {
  const g = answer(cache(t), 'work_graph', {});
  const node = (id) => g.nodes.find((n) => n.id === id);
  assert.equal(node('alpha:F-001-T02').ownerState, 'Owner');
  assert.equal(node('beta:F-003-T02').ownerState, 'Ready');
  assert.equal(node('beta:F-003-T02').block, null);
  assert.ok(g.sourceProblems.some((p) => p.repo === 'gamma' && /unreadable/.test(p.message)));
});

test('runway gives each readable repository its doable agent hours, blocks and nothing to do', (t) => {
  const r = answer(cache(t), 'runway', {});
  const repo = (name) => r.runway.find((x) => x.repo === name);
  assert.deepEqual(repo('beta'), {
    repo: 'beta',
    agentHours: 1,
    atLeast: false,
    unestimated: [],
    blocks: [],
    unblockOwnerHours: 0,
  });
  assert.deepEqual(repo('alpha').agentHours, 0);
  assert.deepEqual(r.nothingToDo, [{ repo: 'alpha', why: 'no open agent work' }]);
  assert.throws(() => answer(cache(t), 'runway', { repo: 'alpha' }), /runway takes no arguments/);
});

test("project_health gives each repository's harness version and last audit at the cached commit, else unknown", (t) => {
  const db = cache(t);
  const d = new DatabaseSync(db);
  d.exec('CREATE TABLE health (repo, commit_sha, harness_version, last_audit)');
  d.prepare('INSERT INTO health VALUES (?, ?, ?, ?)').run('alpha', A, '10.27.0', '2026-12-01');
  d.prepare('INSERT INTO health VALUES (?, ?, ?, ?)').run('beta', 'f'.repeat(40), '10.20.0', '2026-11-01');
  d.close();
  const h = answer(db, 'project_health', {});
  // F-033-T31 added bricksVersion and F-033-T35 harnessOptIns to every project (deliberate); this test keeps checking
  // its own fields.
  const repo = (name) => {
    const { bricksVersion, harnessOptIns, ...rest } = h.projects.find((x) => x.repo === name);
    assert.equal(bricksVersion, null);
    assert.equal(harnessOptIns, null);
    return rest;
  };
  assert.deepEqual(repo('alpha'), { repo: 'alpha', harnessVersion: '10.27.0', lastAudit: '2026-12-01' });
  // beta's row is from another commit than the cached backlog: unknown, never stale.
  assert.deepEqual(repo('beta'), { repo: 'beta', harnessVersion: null, lastAudit: null });
  assert.deepEqual(repo('gamma'), { repo: 'gamma', harnessVersion: null, lastAudit: null });
});

test('project_health gives each review its next due date and whether it is overdue, and the latest template release', (t) => {
  const db = cache(t);
  const d = new DatabaseSync(db);
  d.exec('CREATE TABLE health (repo, commit_sha, harness_version, last_audit, template, reviews)');
  const reviews = JSON.stringify([
    { kind: 'audit', last: '2026-11-25', days: 7 },
    { kind: 'token', last: '2026-11-30', days: 30 },
    { kind: 'skills', last: null, days: 30 },
  ]);
  d.prepare('INSERT INTO health VALUES (?, ?, ?, ?, ?, ?)').run(
    'alpha',
    A,
    '10.27.0',
    '2026-11-25',
    'example/beta',
    reviews,
  );
  d.prepare('INSERT INTO health VALUES (?, ?, ?, ?, ?, ?)').run('beta', B, '11.0.0', null, null, '[]');
  d.close();
  const alpha = answer(db, 'project_health', {}, new Date('2026-12-04T12:00:00Z')).projects.find(
    (x) => x.repo === 'alpha',
  );
  assert.equal(alpha.latestRelease, '11.0.0');
  assert.deepEqual(alpha.reviews, [
    { kind: 'audit', last: '2026-11-25', days: 7, due: '2026-12-02', overdue: true },
    { kind: 'token', last: '2026-11-30', days: 30, due: '2026-12-30', overdue: false },
    { kind: 'skills', last: null, days: 30, due: null, overdue: true },
  ]);
});

test("F-033-T20: project_health passes each project's activities through; an older cache has none", (t) => {
  const db = cache(t);
  const d = new DatabaseSync(db);
  d.exec('CREATE TABLE health (repo, commit_sha, harness_version, last_audit, template, reviews, activities)');
  const activities = [
    { kind: 'rule-review', trigger: 'event', last: '2026-11-30', next: null, state: 'fine', evidence: 'x.json' },
  ];
  d.prepare('INSERT INTO health VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    'alpha',
    A,
    '10.27.0',
    null,
    null,
    '[]',
    JSON.stringify(activities),
  );
  d.prepare('INSERT INTO health VALUES (?, ?, ?, ?, ?, ?, ?)').run('beta', B, '11.0.0', null, null, '[]', null);
  d.close();
  const h = answer(db, 'project_health', {}, new Date('2026-12-04T12:00:00Z')).projects;
  // F-033-T24 appends the owner queue (deliberate); the stored activities pass through unchanged before it
  assert.deepEqual(
    h.find((x) => x.repo === 'alpha').activities.filter((a) => a.kind !== 'owner-queue'),
    activities,
  );
  assert.equal(h.find((x) => x.repo === 'beta').activities, undefined);
});

// F-033-T24: the owner queue, at answer time from the cache: the owner steps waiting (waiting_on_me's steps) per
// repository, and the oldest one's age from the first merged PR that names it; one no merged PR names is undated.
test('F-033-T24: project_health adds the owner queue to each project with activities', (t) => {
  const db = cache(t);
  const d = new DatabaseSync(db);
  d.exec('CREATE TABLE health (repo, commit_sha, harness_version, last_audit, template, reviews, activities)');
  for (const [repo, sha] of [
    ['alpha', A],
    ['beta', B],
  ])
    d.prepare('INSERT INTO health VALUES (?, ?, ?, ?, ?, ?, ?)').run(repo, sha, null, null, null, '[]', '[]');
  d.prepare('INSERT INTO prs VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    'alpha',
    'F-001-T02',
    9,
    'merged',
    '2026-11-20T10:00:00Z',
    'success',
    'docs/work/tasks/F-001-T02.json',
  );
  d.close();
  const h = answer(db, 'project_health', {}, new Date('2026-12-04T12:00:00Z')).projects;
  const queue = (repo) => h.find((x) => x.repo === repo).activities.find((a) => a.kind === 'owner-queue');
  assert.deepEqual(queue('alpha'), {
    kind: 'owner-queue',
    trigger: 'event',
    last: '2026-11-20',
    next: null,
    state: 'due',
    evidence: 'docs/work/tasks/F-001-T02.json',
    waiting: 1,
    oldestDays: 14,
    undated: 0,
  });
  assert.deepEqual(queue('beta'), {
    kind: 'owner-queue',
    trigger: 'event',
    last: null,
    next: null,
    state: 'fine',
    evidence: null,
    waiting: 0,
    oldestDays: null,
    undated: 0,
  });
});

// F-033-T25: project_health's solution row: the coordinator's stored entries (order age with its days), the gap
// review's count and the snapshot's age, computed when asked.
test('F-033-T25: project_health answers one solution row', (t) => {
  const db = cache(t);
  const d = new DatabaseSync(db);
  d.exec(
    'CREATE TABLE health (repo, commit_sha, harness_version, last_audit, template, reviews, activities, solution)',
  );
  const stored = [
    { kind: 'order-age', trigger: 'event', last: '2026-11-25', next: null, state: 'fine', evidence: 'o.json' },
  ];
  d.prepare('INSERT INTO health VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    'alpha',
    A,
    null,
    null,
    null,
    '[]',
    '[]',
    JSON.stringify(stored),
  );
  d.prepare('INSERT INTO health VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run('beta', B, null, null, null, '[]', '[]', null);
  d.close();
  const h = answer(db, 'project_health', {}, new Date('2026-11-28T12:00:00Z'));
  const gaps = answer(db, 'gap_review', {}, new Date('2026-11-28T12:00:00Z')).gaps.length;
  assert.equal(h.solution.repo, 'alpha');
  const kind = (k) => h.solution.activities.find((a) => a.kind === k);
  assert.deepEqual(kind('order-age'), { ...stored[0], days: 3 });
  assert.deepEqual(kind('gap-review'), {
    kind: 'gap-review',
    trigger: 'event',
    last: '2026-11-28',
    next: null,
    state: gaps ? 'due' : 'fine',
    evidence: null,
    gaps,
  });
  // B-054-T02 changed snapshot-age from the newest read to the oldest update (alpha, 2026-11-27T09:00Z, 27 hours
  // before) and added repos naming every stale repository (deliberate): overdue past a day
  assert.deepEqual(kind('snapshot-age'), {
    kind: 'snapshot-age',
    trigger: 'event',
    last: '2026-11-27',
    next: null,
    state: 'overdue',
    evidence: null,
    hours: 27,
    repos: ['alpha', 'beta', 'gamma'],
  });
  // no coordinator row: the stored entries are unknown, never fine
  const d2 = new DatabaseSync(db);
  d2.prepare("UPDATE health SET commit_sha = 'stale' WHERE repo = 'alpha'").run();
  d2.close();
  const later = answer(db, 'project_health', {}, new Date('2026-11-28T12:00:00Z'));
  assert.equal(later.solution.repo, null);
  assert.deepEqual(
    later.solution.activities
      .filter((a) => !['gap-review', 'snapshot-age'].includes(a.kind))
      .map((a) => [a.kind, a.state, a.last]),
    [
      ['order-age', 'unknown', null],
      ['contract-versions', 'unknown', null],
      ['cross-project-audit', 'unknown', null],
    ],
  );
});

// B-054-T02: one stale repository shows in snapshot-age even while the other repositories keep fetching; snapshot
// itself stays the newest update time.
test('B-054-T02: snapshot-age is overdue and names a stale repository while snapshot stays newest', (t) => {
  const db = cache(t);
  const now = new Date('2026-11-30T09:00:00.000Z');
  noteFetch(db, 'alpha', null, '2026-11-27T09:00:00.000Z');
  noteFetch(db, 'alpha', 'git fetch failed: invented reason');
  noteFetch(db, 'beta', null, '2026-11-30T09:00:00.000Z');
  noteFetch(db, 'gamma', null, '2026-11-30T09:00:00.000Z');
  const h = answer(db, 'project_health', {}, now);
  assert.equal(h.snapshot, '2026-11-30T09:00:00.000Z');
  const age = h.solution.activities.find((a) => a.kind === 'snapshot-age');
  assert.deepEqual(age, {
    kind: 'snapshot-age',
    trigger: 'event',
    last: '2026-11-27',
    next: null,
    state: 'overdue',
    evidence: null,
    hours: 72,
    repos: ['alpha'],
  });
});

// F-033-T31: each project's Bricks version (its package.json dependency) and the newest Bricks release tag, read from
// the bricks source's health row at its cached commit; null when unknown.
test("F-033-T31: project_health gives each project's bricksVersion and the latestBricks tag", (t) => {
  const db = cache(t);
  const d = new DatabaseSync(db);
  d.prepare('INSERT INTO sources (repo, owner_name, ref, commit_sha) VALUES (?, ?, ?, ?)').run(
    'bricks',
    'example/bricks',
    'main',
    B,
  );
  d.exec('CREATE TABLE health (repo, commit_sha, harness_version, last_audit, bricks_version, release_tag)');
  const row = d.prepare('INSERT INTO health VALUES (?, ?, ?, ?, ?, ?)');
  row.run('alpha', A, null, null, '0.9.2', null);
  row.run('beta', B, null, null, null, null);
  row.run('bricks', B, null, null, null, 'v0.10.0');
  d.close();
  const h = answer(db, 'project_health', {});
  const version = (repo) => h.projects.find((x) => x.repo === repo).bricksVersion;
  assert.equal(version('alpha'), '0.9.2');
  assert.equal(version('beta'), null);
  assert.equal(version('gamma'), null);
  assert.equal(h.latestBricks, 'v0.10.0');
  // without a current bricks row the newest release is unknown
  const e = new DatabaseSync(db);
  e.prepare('UPDATE health SET commit_sha = ? WHERE repo = ?').run('f'.repeat(40), 'bricks');
  e.close();
  assert.equal(answer(db, 'project_health', {}).latestBricks, null);
});
