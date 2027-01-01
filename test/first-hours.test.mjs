// B-053-T02: work_graph says what a step was first estimated at and what it really took. Closing a step sets its hours
// left to 0, so a reader could hold no real hours against an estimate. Invented fixture repository, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { bothParts } from './fixture-cache.mjs';
import { addStepDates } from '../src/step-dates.mjs';
import { addStepHours } from '../src/step-hours.mjs';
import { answer } from '../src/read-tools.mjs';

const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (dir, ...args) =>
  execFileSync('git', ['-C', dir, '-c', 'user.name=F', '-c', 'user.email=f@example.invalid', ...args], {
    encoding: 'utf8',
    env,
  }).trim();

function world(t) {
  const work = mkdtempSync(join(tmpdir(), 'first hours '));
  t.after(() => rmSync(work, { recursive: true, force: true }));
  const tasks = join(work, 'docs/work/tasks');
  mkdirSync(tasks, { recursive: true });
  git(work, 'init', '-q', '-b', 'main');
  const put = (id, status, effort) =>
    writeFileSync(
      join(tasks, `${id}.json`),
      JSON.stringify({ version: 1, id, parent: 'F-001', title: `Invented ${id}`, status, effort }, null, 2),
    );
  const commit = () => (git(work, 'add', '-A'), git(work, 'commit', '-qm', 'x'));
  put('F-001-T01', 'planned', { agentHours: 2 });
  put('F-001-T02', 'planned', { agentHours: 3 });
  put('F-001-T03', 'planned', { agentHours: 4 });
  put('F-001-T04', 'planned', { agentHours: 1 });
  put('F-001-T05', 'planned', { ownerHours: 1 });
  put('F-001-T06', 'planned', { agentHours: 3 });
  put('F-001-T07', 'planned', { agentHours: 0 });
  commit();
  put('F-001-T01', 'planned', { agentHours: 1 });
  commit();
  put('F-001-T01', 'closed', { agentHours: 0, actualAgentHours: 0.25 });
  put('F-001-T02', 'closed', { agentHours: 0, baselineAgentHours: 5 });
  put('F-001-T04', 'planned', {
    agentHours: 0.25,
    baselineAgentHours: 1,
    basis:
      'Invented. New hours from closed steps 2026-12-30: 24 feature steps of this project, medium; 4 h before, checked by X. New hours from closed steps 2027-01-06: 30 feature steps of this project, medium; 0.1 h before, checked by X.',
  });
  put('F-001-T03', 'closed', { agentHours: 0, actualAgentHours: 0.5 });
  put('F-001-T06', 'closed', { agentHours: 0, baselineAgentHours: 0 });
  put('F-001-T07', 'closed', { agentHours: 0, baselineAgentHours: 0 });
  commit();
  rmSync(join(tasks, 'F-001-T03.json')); // archived
  commit();
  const db = join(work, 'index.sqlite');
  const step = (id, status, agent_hours) => ({
    repo: 'alpha',
    id,
    parent: 'F-001',
    title: `Invented ${id}`,
    status,
    owner_kind: null,
    agent_hours,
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
      commit_sha: git(work, 'rev-parse', 'HEAD'),
      read_at: new Date().toISOString(),
      layout: 'source-owned',
    },
    {
      records: [],
      steps: [
        step('F-001-T01', 'closed', 0),
        step('F-001-T02', 'closed', 0),
        step('F-001-T04', 'planned', 0.25),
        step('F-001-T05', 'planned', null),
        step('F-001-T06', 'closed', 0),
        step('F-001-T07', 'closed', 0),
      ],
      depends_on: [],
      prs: [],
      problems: [],
    },
  );
  const node = () => {
    const nodes = new Map(bothParts(db, {}, new Date()).nodes.map((n) => [n.stepId, n]));
    const of = (id) => [nodes.get(id).firstHours, nodes.get(id).actualHours, nodes.get(id).hoursFrom];
    return Object.assign(of, { recount: (id) => nodes.get(id).hoursRecount });
  };
  return { work, db, node };
}

test('B-053-T02: a step carries its first estimate and its real hours, also once closed or archived', async (t) => {
  const { work, db, node } = world(t);
  await addStepDates(db, 'alpha', work);
  await addStepHours(db, 'alpha', work);
  const of = node();
  assert.deepEqual(of('F-001-T01'), [2, 0.25, null], 'the first hours in its history, not the last ones');
  assert.deepEqual(of('F-001-T02'), [5, null, null], 'the baseline it names itself comes first');
  assert.deepEqual(of('F-001-T03'), [4, 0.5, null], 'archived');
  assert.deepEqual(of('F-001-T04'), [1, null, 'samples'], 'its hours come from closed steps like it');
  assert.deepEqual(of.recount('F-001-T04'), { on: '2026-12-30', before: 4 }, 'the first change of the way of counting');
  assert.equal(of.recount('F-001-T01'), null);
  assert.deepEqual(of('F-001-T05'), [null, null, null], 'the owner’s own step has none');
});

test('B-053-T04: a recorded first estimate of 0 never hides the real one in the history', async (t) => {
  const { work, db, node } = world(t);
  await addStepDates(db, 'alpha', work);
  await addStepHours(db, 'alpha', work);
  const of = node();
  assert.equal(of('F-001-T06')[0], 3, 'the first hours above 0 in its history');
  assert.equal(of('F-001-T07')[0], null, 'no estimate above 0 ever: null, never 0');
  // trend_stats counts the same way: T06 with its real 3 hours, T07 as unestimated
  const [week] = Object.values(answer(db, 'trend_stats', { repo: 'alpha' }).repos.alpha.weekly);
  assert.equal(week.unestimated, 3, 'T07, and T01 and T03 that never recorded a baseline');
  assert.equal(week.hours, 3 + 5, 'T06 at its real 3 h and T02 at 5 h');
});

test('B-053-T02: a cache built before this says null, never a guess', (t) => {
  const { node } = world(t);
  assert.deepEqual(node()('F-001-T04'), [null, null, null]);
});
