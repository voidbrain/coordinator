// F-033-T28: each work_graph node carries the day its step first read implemented and the day it first read closed (or
// left the tasks folder for the archive) on the default branch, read from git history at the cached commit. Invented
// fixture repository, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { answer } from '../src/read-tools.mjs';
import { addStepDates } from '../src/step-dates.mjs';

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
const task = (id, status) =>
  JSON.stringify({ version: 1, id, parent: 'F-001', title: `Invented ${id}`, status }, null, 2);

// One commit per day; 23:30 UTC is already the next day in the solution's time zone (Europe/Rome in the fixture).
function history(t) {
  const work = mkdtempSync(join(tmpdir(), 'step dates '));
  t.after(() => rmSync(work, { recursive: true, force: true }));
  mkdirSync(join(work, 'docs/work/tasks'), { recursive: true });
  git(work, ['init', '-q', '-b', 'main']);
  const day = (when, files) => {
    for (const [id, status] of Object.entries(files)) {
      const file = join(work, 'docs/work/tasks', `${id}.json`);
      if (status === null) rmSync(file);
      else writeFileSync(file, task(id, status));
    }
    git(work, ['add', '-A']);
    git(work, ['commit', '-qm', when], { GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when });
  };
  day('2026-12-01T10:00:00Z', {
    'F-001-T01': 'planned',
    'F-001-T02': 'planned',
    'F-001-T03': 'planned',
    'F-001-T04': 'planned',
    'F-001-T05': 'planned',
  });
  day('2026-12-02T10:00:00Z', { 'F-001-T01': 'implemented', 'F-001-T02': 'closed', 'F-001-T03': 'implemented' });
  day('2026-12-03T23:30:00Z', { 'F-001-T01': 'closed', 'F-001-T05': null });
  return { work, sha: git(work, ['rev-parse', 'HEAD']) };
}

const step = (id, status) => ({
  repo: 'alpha',
  id,
  parent: 'F-001',
  title: `Invented ${id}`,
  status,
  owner_kind: null,
  agent_hours: 1,
  owner_hours: null,
  file: `docs/work/tasks/${id}.json`,
});

function cache(t, work, sha) {
  const db = join(work, '..', `${work.split('/').pop()}.sqlite`);
  t.after(() => rmSync(db, { force: true }));
  write(
    db,
    'alpha',
    {
      repo: 'alpha',
      owner_name: 'example/alpha',
      ref: 'main',
      commit_sha: sha,
      read_at: '2026-12-04T09:00:00.000Z',
      layout: 'source-owned',
    },
    {
      records: [],
      steps: [
        step('F-001-T01', 'closed'),
        step('F-001-T02', 'closed'),
        step('F-001-T03', 'implemented'),
        step('F-001-T04', 'planned'),
      ],
      // T04 waits on the two closed steps, so the graph serves them as done prerequisite nodes.
      depends_on: ['F-001-T01', 'F-001-T02'].map((target) => ({
        repo: 'alpha',
        item: 'F-001-T04',
        target,
        file: 'docs/work/tasks/F-001-T04.json',
      })),
      prs: [],
      problems: [],
    },
  );
  return db;
}

test('work_graph nodes carry the day each step first read implemented and closed, from git history', async (t) => {
  const { work, sha } = history(t);
  const db = cache(t, work, sha);
  process.env.TZ = 'Europe/Rome';
  await addStepDates(db, 'alpha', work);
  const nodes = new Map(answer(db, 'work_graph', {}).nodes.map((n) => [n.id, n]));
  const days = (id) => [nodes.get(id).implementedOn, nodes.get(id).closedOn];
  assert.deepEqual(days('alpha:F-001-T01'), ['2026-12-02', '2026-12-04']);
  assert.deepEqual(days('alpha:F-001-T02'), [null, '2026-12-02'], 'closed straight from planned');
  assert.deepEqual(days('alpha:F-001-T03'), ['2026-12-02', null]);
  assert.deepEqual(days('alpha:F-001-T04'), [null, null]);
});

test('a step that left the tasks folder for the archive is closed on that day', async (t) => {
  const { work, sha } = history(t);
  const db = cache(t, work, sha);
  process.env.TZ = 'Europe/Rome';
  const dates = await addStepDates(db, 'alpha', work);
  assert.deepEqual(dates.get('F-001-T05'), { implementedOn: null, closedOn: '2026-12-04', lastClosedOn: '2026-12-04' });
});

test('a cache with no step dates answers null days', (t) => {
  const { work, sha } = history(t);
  const db = cache(t, work, sha);
  for (const n of answer(db, 'work_graph', {}).nodes) assert.deepEqual([n.implementedOn, n.closedOn], [null, null]);
});

test('a history git cannot read is a problem row, never a throw', async (t) => {
  const { work, sha } = history(t);
  const db = cache(t, work, sha);
  rmSync(join(work, '.git'), { recursive: true, force: true });
  assert.equal((await addStepDates(db, 'alpha', work)).size, 0);
  assert.match(answer(db, 'work_graph', {}).sourceProblems.at(-1).message, /^step days could not be read/);
});

// F-033-T29: the steps closed in the last 7 days are done nodes even when nothing depends on them; an archived one
// keeps the title its task file had. They add no edges and no hours.
test('F-033-T29: work_graph serves the steps closed in the last 7 days as done nodes', async (t) => {
  const work = mkdtempSync(join(tmpdir(), 'recent done '));
  t.after(() => rmSync(work, { recursive: true, force: true }));
  mkdirSync(join(work, 'docs/work/tasks'), { recursive: true });
  git(work, ['init', '-q', '-b', 'main']);
  const day = (when, files) => {
    for (const [id, status] of Object.entries(files)) {
      const file = join(work, 'docs/work/tasks', `${id}.json`);
      if (status === null) rmSync(file);
      else writeFileSync(file, task(id, status));
    }
    git(work, ['add', '-A']);
    git(work, ['commit', '-qm', when], { GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when });
  };
  day('2026-11-20T10:00:00Z', {
    'F-001-T06': 'planned',
    'F-001-T07': 'planned',
    'F-001-T08': 'planned',
    'F-001-T09': 'planned',
  });
  day('2026-11-26T10:00:00Z', { 'F-001-T07': 'closed' });
  day('2026-12-03T10:00:00Z', { 'F-001-T06': 'closed', 'F-001-T08': 'closed' });
  day('2026-12-04T10:00:00Z', { 'F-001-T08': null });
  const sha = git(work, ['rev-parse', 'HEAD']);
  const db = join(work, 'index.sqlite');
  write(
    db,
    'alpha',
    {
      repo: 'alpha',
      owner_name: 'example/alpha',
      ref: 'main',
      commit_sha: sha,
      read_at: '2026-12-05T09:00:00.000Z',
      layout: 'source-owned',
    },
    {
      records: [],
      steps: [step('F-001-T06', 'closed'), step('F-001-T07', 'closed'), step('F-001-T09', 'planned')],
      depends_on: [],
      prs: [],
      problems: [],
    },
  );
  process.env.TZ = 'Europe/Rome';
  const now = new Date('2026-12-05T12:00:00Z');
  const before = answer(db, 'work_graph', {}, now);
  await addStepDates(db, 'alpha', work);
  const g = answer(db, 'work_graph', {}, now);
  const nodes = new Map(g.nodes.map((n) => [n.id, n]));
  assert.equal(nodes.get('alpha:F-001-T06')?.state, 'done', 'closed 2 days ago, nothing depends on it');
  assert.equal(nodes.get('alpha:F-001-T06').closedOn, '2026-12-03');
  assert.equal(nodes.get('alpha:F-001-T07'), undefined, 'closed 9 days ago');
  assert.equal(nodes.get('alpha:F-001-T08')?.state, 'done', 'archived yesterday');
  assert.equal(nodes.get('alpha:F-001-T08').title, 'Invented F-001-T08');
  assert.deepEqual(g.edges, before.edges);
  assert.equal(g.totalHours, before.totalHours);
  assert.deepEqual(g.criticalPath, before.criticalPath);
  // filters apply to them as to other nodes
  assert.equal(
    answer(db, 'work_graph', { lane: 'owner' }, now).nodes.some((n) => n.state === 'done'),
    false,
  );
  assert.ok(answer(db, 'work_graph', { repo: 'alpha' }, now).nodes.some((n) => n.id === 'alpha:F-001-T08'));
});
