// F-043-T04: what the index keeps for the weekly trends (F-043-T01): merged PRs' created time, the CI runs the poller
// reads, each step's baseline and actual agent hours, and its last close day. Invented data, no network.
/* global Response */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { write } from '../tools/backlog-index.mjs';
import { addMerged, mergedOf } from '../src/merged-prs.mjs';
import { addRuns, runsOf } from '../src/runs.mjs';
import { addStepDates } from '../src/step-dates.mjs';
import { addStepHours } from '../src/step-hours.mjs';
import { poller } from '../src/poller.mjs';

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
const temp = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'trend store '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const rows = (db, sql) => {
  const d = new DatabaseSync(db);
  try {
    return d
      .prepare(sql)
      .all()
      .map((r) => ({ ...r })); // plain objects, not node:sqlite null-prototype rows
  } finally {
    d.close();
  }
};

test('merged PRs keep their created time, also in a cache from before the column', (t) => {
  const pulls = [
    { number: 7, created_at: '2026-12-01T09:00:00Z', merged_at: '2026-12-02T10:00:00Z' },
    { number: 8, created_at: '2026-12-01T09:00:00Z', merged_at: null },
  ];
  assert.deepEqual(mergedOf(pulls), [
    { number: 7, created_at: '2026-12-01T09:00:00Z', merged_at: '2026-12-02T10:00:00Z' },
  ]);
  const db = join(temp(t), 'cache.sqlite');
  const d = new DatabaseSync(db);
  d.exec('CREATE TABLE merged_prs (repo, number, merged_at, PRIMARY KEY (repo, number))');
  d.close();
  addMerged(db, 'alpha', mergedOf(pulls));
  assert.deepEqual(rows(db, 'SELECT repo, number, merged_at, created_at FROM merged_prs'), [
    { repo: 'alpha', number: 7, merged_at: '2026-12-02T10:00:00Z', created_at: '2026-12-01T09:00:00Z' },
  ]);
});

test('the CI runs the poller reads are kept: event, branch, conclusion, attempt and created day', async (t) => {
  const answer = {
    workflow_runs: [
      {
        id: 11,
        event: 'pull_request',
        head_branch: 'feature/x',
        conclusion: 'failure',
        run_attempt: 2,
        created_at: '2026-12-03T23:30:00Z',
      },
      {
        id: 12,
        event: 'push',
        head_branch: 'main',
        conclusion: null,
        run_attempt: 1,
        created_at: '2026-12-04T08:00:00Z',
      },
      { id: 'bad' },
    ],
  };
  process.env.TZ = 'Europe/Rome';
  assert.deepEqual(runsOf(answer), [
    { id: 11, event: 'pull_request', branch: 'feature/x', conclusion: 'failure', attempt: 2, created_on: '2026-12-04' },
    { id: 12, event: 'push', branch: 'main', conclusion: null, attempt: 1, created_on: '2026-12-04' },
  ]);
  assert.deepEqual(runsOf([]), []);
  const db = join(temp(t), 'cache.sqlite');
  addRuns(db, 'alpha', runsOf(answer));
  addRuns(db, 'alpha', [{ ...runsOf(answer)[1], conclusion: 'success' }]);
  assert.deepEqual(rows(db, "SELECT id, conclusion FROM runs WHERE repo = 'alpha' ORDER BY id"), [
    { id: 11, conclusion: 'failure' },
    { id: 12, conclusion: 'success' },
  ]);
  // The poller hands a changed runs answer to the rebuild beside the merged PRs.
  const handed = [];
  const poll = poller({
    list: [{ repo: 'alpha', ownerName: 'example/alpha', ref: 'main' }],
    sync: async () => 'a'.repeat(40),
    token: 'fixture-token',
    fetch: async (url) =>
      new Response(JSON.stringify(url.includes('/actions/runs') ? answer : []), {
        status: 200,
        headers: { ETag: '"v1"' },
      }),
    rebuildOne: async (s, merged, runs) => handed.push(runs),
  });
  await poll();
  assert.deepEqual(handed, [runsOf(answer)]);
});

// An invented repository: F-001-T01 closed, reopened and closed again; F-001-T02 with baseline and actual hours.
function history(t) {
  const work = temp(t);
  mkdirSync(join(work, 'docs/work/tasks'), { recursive: true });
  git(work, ['init', '-q', '-b', 'main']);
  const task = (id, status, effort = {}) =>
    JSON.stringify({ version: 1, id, parent: 'F-001', title: `Invented ${id}`, status, effort }, null, 2);
  const day = (when, files) => {
    for (const [id, [status, effort]] of Object.entries(files))
      writeFileSync(join(work, 'docs/work/tasks', `${id}.json`), task(id, status, effort));
    git(work, ['add', '-A']);
    git(work, ['commit', '-qm', when], { GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when });
  };
  day('2026-12-01T10:00:00Z', { 'F-001-T01': ['planned'], 'F-001-T02': ['planned', { baselineAgentHours: 2 }] });
  day('2026-12-02T10:00:00Z', { 'F-001-T01': ['closed'] });
  day('2026-12-03T10:00:00Z', { 'F-001-T01': ['planned'] });
  day('2026-12-08T10:00:00Z', {
    'F-001-T01': ['closed'],
    'F-001-T02': ['closed', { baselineAgentHours: 2, actualAgentHours: 3.5 }],
  });
  const sha = git(work, ['rev-parse', 'HEAD']);
  const db = join(work, '..', `${work.split('/').pop()}.sqlite`);
  t.after(() => rmSync(db, { force: true }));
  const step = (id) => ({
    repo: 'alpha',
    id,
    parent: 'F-001',
    title: `Invented ${id}`,
    status: 'closed',
    owner_kind: null,
    agent_hours: 0,
    owner_hours: null,
    file: `docs/work/tasks/${id}.json`,
  });
  write(
    db,
    'alpha',
    {
      repo: 'alpha',
      owner_name: 'example/alpha',
      ref: 'main',
      commit_sha: sha,
      read_at: '2026-12-09T09:00:00.000Z',
      layout: 'source-owned',
    },
    { records: [], steps: [step('F-001-T01'), step('F-001-T02')], depends_on: [], prs: [], problems: [] },
  );
  return { work, db };
}

test('step_dates keeps the last close day beside the first', async (t) => {
  const { work, db } = history(t);
  process.env.TZ = 'Europe/Rome';
  await addStepDates(db, 'alpha', work);
  assert.deepEqual(rows(db, "SELECT id, closed_on, last_closed_on FROM step_dates WHERE id = 'F-001-T01'"), [
    { id: 'F-001-T01', closed_on: '2026-12-02', last_closed_on: '2026-12-08' },
  ]);
});

test('steps keep their baseline and actual agent hours from the task files at the cached commit', async (t) => {
  const { work, db } = history(t);
  writeFileSync(join(work, 'docs/work/tasks/F-001-T02.json'), '{ "not": "committed" }');
  await addStepHours(db, 'alpha', work);
  assert.deepEqual(rows(db, 'SELECT id, baseline_agent_hours, actual_agent_hours FROM step_hours ORDER BY id'), [
    { id: 'F-001-T01', baseline_agent_hours: null, actual_agent_hours: null },
    { id: 'F-001-T02', baseline_agent_hours: 2, actual_agent_hours: 3.5 },
  ]);
  rmSync(join(work, '.git'), { recursive: true, force: true });
  await addStepHours(db, 'alpha', work);
  assert.match(
    rows(db, "SELECT message FROM problems WHERE repo = 'alpha'").at(-1).message,
    /^step hours could not be read/,
  );
});

test('B-053: a git that ends before it has read its input is a problem row, never a throw', async (t) => {
  const { db } = history(t);
  const d = new DatabaseSync(db);
  const put = d.prepare('INSERT INTO steps (repo, id, file) VALUES (?, ?, ?)');
  d.exec('BEGIN');
  // more than a pipe holds, so the write is still going on when git ends
  for (let i = 0; i < 9000; i++) put.run('alpha', `F-900-${i}`, `docs/work/tasks/F-900-${i}.json`);
  d.exec('COMMIT');
  d.close();
  const bin = temp(t);
  const path = process.env.PATH;
  t.after(() => (process.env.PATH = path));
  for (const code of [0, 1]) {
    writeFileSync(join(bin, 'git'), `#!/bin/sh\nexit ${code}\n`);
    chmodSync(join(bin, 'git'), 0o755);
    process.env.PATH = `${bin}:${path}`;
    await addStepHours(db, 'alpha', bin);
    process.env.PATH = path;
    assert.equal(rows(db, "SELECT message FROM problems WHERE message LIKE 'step hours could not be read%'").length, 1);
    assert.deepEqual(rows(db, 'SELECT * FROM step_hours'), []);
    const e = new DatabaseSync(db);
    e.exec('DELETE FROM problems');
    e.close();
  }
});
