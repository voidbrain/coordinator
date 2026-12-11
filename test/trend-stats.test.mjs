// F-043-T01: trend_stats, per ISO week (Monday, UTC) and repository, read from the store F-043-T04 added: steps closed,
// their baseline agent hours, actual against baseline, merged PRs and their lead time, CI runs. Invented data, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { addMerged } from '../src/merged-prs.mjs';
import { addRuns } from '../src/runs.mjs';
import { addStepDates } from '../src/step-dates.mjs';
import { addStepHours } from '../src/step-hours.mjs';
import { answer } from '../src/read-tools.mjs';

const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
};
const git = (dir, args, extra = {}) =>
  execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', env: { ...env, ...extra } }).trim();
const NOW = new Date('2026-12-10T12:00:00Z');

// An invented repository's history: T01 closed, reopened and closed again; T03 closed then reopened; T06 closed and
// archived (its file left the folder); T02 and T05 record an actual, T04 does not.
async function store(t, { audits = false } = {}) {
  process.env.TZ = 'Europe/Rome';
  const work = mkdtempSync(join(tmpdir(), 'trend stats '));
  t.after(() => rmSync(work, { recursive: true, force: true }));
  const tasks = join(work, 'repo', 'docs/work/tasks');
  mkdirSync(tasks, { recursive: true });
  const repo = join(work, 'repo');
  git(repo, ['init', '-q', '-b', 'main']);
  const day = (when, files, gone = []) => {
    for (const [id, [status, effort = {}]] of Object.entries(files))
      writeFileSync(
        join(tasks, `${id}.json`),
        JSON.stringify({ version: 1, id, parent: 'F-001', title: `Invented ${id}`, status, effort }, null, 2),
      );
    for (const id of gone) rmSync(join(tasks, `${id}.json`));
    git(repo, ['add', '-A']);
    git(repo, ['commit', '-qm', when], { GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when });
  };
  day('2026-11-24T10:00:00Z', {
    'F-001-T01': ['planned'],
    'F-001-T02': ['planned'],
    'F-001-T03': ['planned'],
    'F-001-T04': ['planned'],
    'F-001-T05': ['planned'],
    'F-001-T06': ['planned'],
  });
  day('2026-12-01T10:00:00Z', { 'F-001-T06': ['closed', { baselineAgentHours: 1.5 }] });
  day('2026-12-02T10:00:00Z', { 'F-001-T01': ['closed'], 'F-001-T03': ['closed'] }, ['F-001-T06']);
  day('2026-12-03T10:00:00Z', { 'F-001-T01': ['planned'], 'F-001-T03': ['planned'] });
  day('2026-12-08T10:00:00Z', {
    'F-001-T01': ['closed', { baselineAgentHours: 1 }],
    'F-001-T02': ['closed', { baselineAgentHours: 2, actualAgentHours: 3.5 }],
    'F-001-T05': ['verified', { baselineAgentHours: 2, actualAgentHours: 1 }],
  });
  day('2026-12-09T10:00:00Z', { 'F-001-T04': ['closed', { baselineAgentHours: 0.5 }] });
  if (audits) {
    mkdirSync(join(repo, 'docs/audits'));
    for (const [path, text] of Object.entries(AUDITS)) writeFileSync(join(repo, path), text);
    git(repo, ['add', '-A']);
    git(repo, ['commit', '-qm', 'audits'], {
      GIT_AUTHOR_DATE: '2026-12-09T11:00:00Z',
      GIT_COMMITTER_DATE: '2026-12-09T11:00:00Z',
    });
    mkdirSync(join(work, 'clones'));
    git(work, ['clone', '-q', '--bare', repo, join(work, 'clones', 'alpha.git')]);
  }
  const db = join(work, 'index.sqlite');
  const status = { T01: 'closed', T02: 'closed', T03: 'planned', T04: 'closed', T05: 'verified' };
  write(
    db,
    'alpha',
    {
      repo: 'alpha',
      owner_name: 'example/alpha',
      ref: 'main',
      commit_sha: git(repo, ['rev-parse', 'HEAD']),
      read_at: '2026-12-10T09:00:00.000Z',
      layout: 'source-owned',
    },
    {
      records: [],
      steps: Object.entries(status).map(([n, s]) => ({
        repo: 'alpha',
        id: `F-001-${n}`,
        parent: 'F-001',
        title: `Invented F-001-${n}`,
        status: s,
        owner_kind: null,
        agent_hours: 0,
        owner_hours: null,
        file: `docs/work/tasks/F-001-${n}.json`,
      })),
      depends_on: [],
      prs: [],
      problems: [],
    },
  );
  await addStepDates(db, 'alpha', repo);
  await addStepHours(db, 'alpha', repo);
  addMerged(db, 'alpha', [
    { number: 1, created_at: '2026-12-07T10:00:00Z', merged_at: '2026-12-08T10:00:00Z' },
    { number: 2, created_at: '2026-12-08T00:00:00Z', merged_at: '2026-12-08T12:00:00Z' },
    { number: 3, created_at: null, merged_at: '2026-12-01T09:00:00Z' },
  ]);
  const run = (id, event, branch, conclusion, attempt = 1) => ({
    id,
    event,
    branch,
    conclusion,
    attempt,
    created_on: '2026-12-08',
  });
  addRuns(db, 'alpha', [
    run(1, 'push', 'main', 'success'),
    run(2, 'push', 'main', 'failure', 2),
    run(3, 'pull_request', 'feature/a', 'success'),
    run(4, 'pull_request', 'feature/a', 'failure'),
    run(5, 'pull_request', 'feature/b', null),
    run(6, 'schedule', 'main', 'failure'),
    run(7, 'push', 'feature/a', 'failure'),
  ]);
  return db;
}

test('trend_stats: steps closed, hours, accuracy, PRs and CI per week and repository', async (t) => {
  const db = await store(t);
  const out = answer(db, 'trend_stats', {}, NOW);
  assert.equal(out.weeks, 12);
  assert.equal(out.since, '2026-09-21');
  const { from, weekly } = out.repos.alpha;
  assert.deepEqual(
    { from, weekly },
    {
      from: { steps: '2026-12-01', actual: '2026-12-08', prs: '2026-12-01', lead: '2026-12-08', ci: '2026-12-08' },
      weekly: {
        // the archived T06 counts with the hours its last task file held; the reopened T03 is absent
        '2026-11-30': { steps: 1, hours: 1.5, prs: 1 },
        // T01, closed twice, counts once, in its last close week; T04 records no actual, so the median is T02 and T05's
        '2026-12-07': {
          steps: 4,
          hours: 5.5,
          accuracy: 1.125,
          prs: 2,
          leadHours: 18,
          ci: { main: 2, prs: 3, failed: 0.5, reruns: 1 },
        },
      },
    },
  );
});

test('trend_stats: weeks is a number or all; a week before the range is absent', async (t) => {
  const db = await store(t);
  const one = answer(db, 'trend_stats', { weeks: 1, repo: 'alpha' }, NOW);
  assert.equal(one.since, '2026-12-07');
  assert.deepEqual(Object.keys(one.repos.alpha.weekly), ['2026-12-07']);
  assert.equal(one.repos.alpha.from.steps, '2026-12-01'); // where the data starts, whatever the range
  const all = answer(db, 'trend_stats', { weeks: 'all' }, NOW);
  assert.equal(all.since, null);
  assert.deepEqual(Object.keys(all.repos.alpha.weekly), ['2026-11-30', '2026-12-07']);
});

test('trend_stats refuses a wrong argument or an unknown repository', async (t) => {
  const db = await store(t);
  for (const [args, message] of [
    [{ weeks: 0 }, /weeks must be/],
    [{ weeks: 1.5 }, /weeks must be/],
    [{ weeks: 'some' }, /weeks must be/],
    [{ days: 3 }, /unknown argument days/],
    [{ repo: 'Not A Label' }, /repo must be/],
  ])
    assert.throws(() => answer(db, 'trend_stats', args, NOW), message);
  assert.throws(() => answer(db, 'trend_stats', { repo: 'gamma' }, NOW), /gamma is not in the index/);
});

// F-043-T03: an invented repository's audits: a full one whose report classifies its findings in a table, and a scoped
// one whose manifest lists its findings (🦺 Harness F-134). The audit is enforced every 7 days.
const manifest = (date, kind, areas, extra = {}) =>
  JSON.stringify({
    schemaVersion: 1,
    kind,
    reviewed: `${date}T10:00:00.000Z`,
    baseline: 'c'.repeat(40),
    report: `docs/audits/${date}-${kind}.md`,
    areas,
    ...extra,
  });
const area = (result) => ({
  result,
  evidence: 'invented',
  limits: 'invented',
  ...(result === 'blocked' ? { blocker: 'invented' } : {}),
});
const table = (rows) =>
  [
    '# Invented audit',
    '',
    '## Findings',
    '',
    '| # | Classification | Area | Evidence |',
    '|---|---|---|---|',
    ...rows.map((r, i) => `| ${i + 1} | ${r} | code | invented |`),
    '',
    '## Recommendations',
    '',
    '| Not | a | finding |',
  ].join('\n');
const AUDITS = {
  '.harness.json': JSON.stringify({ audit: { days: 7, enforce: true } }),
  'docs/audits/2026-11-20-full.audit.json': manifest('2026-11-20', 'full', {
    code: area('checked'),
    tests: area('checked'),
    security: area('blocked'),
    documentation: area('not-applicable'),
  }),
  'docs/audits/2026-11-20-full.md': table([
    'Confirmed bug',
    'Documentation drift (fixed)',
    'Harness drift (carried)',
    'Context',
    'Clue or hypothesis (a bug?)',
    'Improvement proposal',
  ]),
  'docs/audits/2026-12-01-scoped.audit.json': manifest(
    '2026-12-01',
    'scoped',
    { code: area('checked') },
    {
      findings: [
        { id: 'S-1', text: 'invented', evidence: null },
        { id: 'S-2', text: 'invented', evidence: 'docs/x.md' },
      ],
    },
  ),
  'docs/audits/2026-12-01-scoped.md': table(['Incomplete agreed work', 'Annotation']),
};

test('trend_stats lists audits over time: kind, areas by result, findings by class, and when an enforced audit went due', async (t) => {
  const db = await store(t, { audits: true });
  const out = answer(db, 'trend_stats', {}, NOW);
  assert.deepEqual(out.repos.alpha.audits, [
    {
      date: '2026-11-20',
      kind: 'full',
      report: 'docs/audits/2026-11-20-full.md',
      areas: { checked: ['code', 'tests'], blocked: ['security'], 'not-applicable': ['documentation'] },
      findings: {
        count: 6,
        from: 'report',
        byClass: { 'confirmed bug': 1, documentation: 1, drift: 1, annotation: 1, other: 2 },
      },
    },
    {
      date: '2026-12-01',
      kind: 'scoped',
      report: 'docs/audits/2026-12-01-scoped.md',
      areas: { checked: ['code'] },
      findings: { count: 2, from: 'manifest', byClass: { 'incomplete agreed work': 1, annotation: 1 } },
    },
  ]);
  // a blocked area is never fresh, so it never goes due; landed is null while no report has covered it again
  assert.deepEqual(out.repos.alpha.due, [
    { due: '2026-11-27', landed: '2026-12-01', areas: ['code'] },
    { due: '2026-11-27', landed: null, areas: ['documentation', 'tests'] },
    { due: '2026-12-08', landed: null, areas: ['code'] },
  ]);
  const one = answer(db, 'trend_stats', { weeks: 1 }, NOW);
  assert.deepEqual(
    one.repos.alpha.audits.map((a) => a.date),
    [],
  );
  assert.deepEqual(
    one.repos.alpha.due.map((d) => d.due),
    ['2026-11-27', '2026-12-08'],
  ); // still open in the range
});

test('trend_stats says when a repository has no local clone to read audits from', async (t) => {
  const db = await store(t);
  assert.equal(answer(db, 'trend_stats', {}, NOW).repos.alpha.audits, null);
});
