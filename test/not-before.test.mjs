// F-033-T15: a step that cannot start before a date (harness 12.3.0 notBefore, cache column not_before) reads Waiting
// until that date in work_graph, with a date block; the runway leaves it out and its earliest start is at least the
// hours until the date. Invented fixture repository, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { answer } from '../src/read-tools.mjs';

const step = (id, extra = {}) => ({
  repo: 'alpha',
  id,
  parent: id.slice(0, 5),
  title: `Invented ${id}`,
  status: 'planned',
  owner_kind: null,
  agent_hours: 1,
  owner_hours: null,
  file: `docs/work/tasks/${id}.json`,
  runner: null,
  areas: null,
  ...extra,
});
const source = {
  repo: 'alpha',
  owner_name: 'example/alpha',
  ref: 'main',
  commit_sha: 'c'.repeat(40),
  read_at: '2026-12-08T09:00:00.000Z',
  layout: 'source-owned',
};
// Noon UTC, so the local day is 2026-12-08 in any time zone from UTC-11 to UTC+11.
const now = new Date('2026-12-08T12:00:00Z');

function cacheDb(t) {
  const db = join(mkdtempSync(join(tmpdir(), 'not-before cache ')), 'index.sqlite');
  t.after(() => rmSync(db, { force: true }));
  write(db, 'alpha', source, {
    records: [],
    steps: [
      step('F-001-T01', { agent_hours: 4, not_before: '2026-12-15' }),
      step('F-001-T02'),
      step('F-001-T03', { agent_hours: 2, not_before: '2026-12-01' }),
      step('F-001-T04'),
      step('F-001-T05', { not_before: 'soon' }),
    ],
    depends_on: [{ repo: 'alpha', item: 'F-001-T02', target: 'F-001-T01', file: 'docs/work/tasks/F-001-T02.json' }],
    prs: [],
    problems: [],
  });
  return db;
}

test('a step whose date is ahead waits for it, and so does what depends on it; a past date changes nothing', (t) => {
  const db = cacheDb(t);
  const nodes = new Map(answer(db, 'work_graph', {}, now).nodes.map((n) => [n.stepId, n]));
  const date = { kind: 'date', id: '2026-12-15' };
  const t1 = nodes.get('F-001-T01');
  assert.equal(t1.notBefore, '2026-12-15');
  assert.equal(t1.agentReady, false);
  assert.equal(t1.ownerState, 'Waiting');
  assert.deepEqual(t1.block, date);
  assert.equal(t1.earliestStart, 7 * 24);
  const t2 = nodes.get('F-001-T02');
  assert.equal(t2.ownerState, 'Waiting');
  assert.deepEqual(t2.block, date);
  assert.ok(t2.earliestStart >= 7 * 24);
  const t3 = nodes.get('F-001-T03');
  assert.equal(t3.notBefore, '2026-12-01');
  assert.equal(t3.ownerState, 'Ready');
  assert.equal(t3.agentReady, true);
  assert.equal(nodes.get('F-001-T04').notBefore, null);
  // A value that is not a date is no date: the step reads as if it had none.
  assert.equal(nodes.get('F-001-T05').notBefore, null);
  assert.equal(nodes.get('F-001-T05').ownerState, 'Ready');
});

test('waiting_on_me leaves out an owner step whose date is ahead, counts it apart, and has it back on that day', (t) => {
  const db = join(mkdtempSync(join(tmpdir(), 'not-before owner ')), 'index.sqlite');
  t.after(() => rmSync(db, { force: true }));
  const owner = { owner_kind: 'decision', agent_hours: null, owner_hours: 0.5 };
  write(db, 'alpha', source, {
    records: [],
    steps: [
      step('F-001-T01', { ...owner }),
      step('F-001-T02', { ...owner, not_before: '2026-12-15' }),
      step('F-001-T03', { ...owner, owner_hours: 2, not_before: '2026-12-20' }),
      step('F-001-T04', { ...owner, owner_hours: 1, not_before: '2026-12-01' }),
    ],
    depends_on: [],
    prs: [],
    problems: [],
  });
  const r = answer(db, 'waiting_on_me', {}, now);
  assert.deepEqual(
    r.steps.map((s) => s.id),
    ['F-001-T01', 'F-001-T04'],
  );
  assert.equal(r.ownerHours, 1.5);
  assert.deepEqual(r.waitingForDate, { count: 2, nearest: '2026-12-15' });
  const later = answer(db, 'waiting_on_me', {}, new Date('2026-12-15T12:00:00Z'));
  assert.deepEqual(
    later.steps.map((s) => s.id),
    ['F-001-T01', 'F-001-T02', 'F-001-T04'],
  );
  assert.equal(later.ownerHours, 2);
  assert.deepEqual(later.waitingForDate, { count: 1, nearest: '2026-12-20' });
});

test('the runway leaves out steps waiting for a date', (t) => {
  const db = cacheDb(t);
  const alpha = answer(db, 'runway', {}, now).runway.find((r) => r.repo === 'alpha');
  // T03 (2 h), T04 (1 h) and T05 (1 h) can run; T01 and T02 wait for 2026-12-15.
  assert.equal(alpha.agentHours, 4);
});
