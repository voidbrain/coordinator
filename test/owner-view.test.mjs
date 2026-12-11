// F-033-T02: the owner view on the live page, from the cache: each open step's state (Ready, Owner, Waiting, Blocked)
// with the block it reaches, and the agent runway per repository, as harness solution-dashboard-views.md (retired in v12.0.0) defines them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorkGraph } from '../src/work-graph.mjs';
import { ownerView } from '../src/owner-view.mjs';

const SHA = 'c'.repeat(40);
const src = (repo) => ({
  repo,
  owner_name: `example/${repo}`,
  ref: 'main',
  commit_sha: SHA,
  read_at: '2026-12-01T12:00:00.000Z',
  layout: 'source-owned',
});
const rec = (repo, id) => ({
  repo,
  id,
  kind: id[0],
  title: `Record ${id}`,
  status: 'Open',
  priority: 'P2',
  effort: 'Small',
  human_action: 'No',
  next: null,
  file: `docs/work/records/${id}.md`,
  archived: 0,
});
const step = (repo, id, extra = {}) => ({
  repo,
  id,
  parent: id.slice(0, 5),
  title: `Step ${id}`,
  status: 'planned',
  owner_kind: null,
  agent_hours: 1,
  owner_hours: null,
  file: `docs/work/tasks/${id}.json`,
  runner: null,
  areas: null,
  ...extra,
});
const dep = (repo, item, target) => ({ repo, item, target, file: `docs/work/tasks/${item}.json` });

// alpha: T01 agent 2 h (Ready) -> T02 owner decision 0.25 h (Owner) -> T03 agent 1 h (Blocked by T02);
//        T04 agent, no estimate, waits on T01 (Waiting, not estimated).
// beta:  T01 agent 3 h waits on alpha:F-001-T01 (Waiting across repositories, in the runway);
//        T02 agent 1 h waits on alpha:F-001-T03 (Blocked: its chain reaches alpha's owner step).
// gamma: one step behind an unknown prerequisite (Blocked, unknown), so gamma has nothing to do.
function view() {
  const cache = {
    sources: [src('alpha'), src('beta'), src('gamma')],
    records: [rec('alpha', 'F-001'), rec('beta', 'F-002'), rec('gamma', 'F-003')],
    steps: [
      step('alpha', 'F-001-T01', { agent_hours: 2 }),
      step('alpha', 'F-001-T02', { owner_kind: 'decision', agent_hours: 0, owner_hours: 0.25 }),
      step('alpha', 'F-001-T03'),
      step('alpha', 'F-001-T04', { agent_hours: null }),
      step('beta', 'F-002-T01', { agent_hours: 3 }),
      step('beta', 'F-002-T02'),
      step('gamma', 'F-003-T01'),
    ],
    depends: [
      dep('alpha', 'F-001-T02', 'F-001-T01'),
      dep('alpha', 'F-001-T03', 'F-001-T02'),
      dep('alpha', 'F-001-T04', 'F-001-T01'),
      dep('beta', 'F-002-T01', 'alpha:F-001-T01'),
      dep('beta', 'F-002-T02', 'alpha:F-001-T03'),
      dep('gamma', 'F-003-T01', 'F-999-T01'),
    ],
    prs: [],
    problems: [],
  };
  return ownerView(buildWorkGraph(cache));
}

test('each open step gets its state and the block its chain reaches', () => {
  const v = view();
  const state = (id) => v.states.get(id);
  assert.deepEqual(state('alpha:F-001-T01'), { state: 'Ready', block: null });
  assert.deepEqual(state('alpha:F-001-T02'), { state: 'Owner', block: null });
  assert.deepEqual(state('alpha:F-001-T03'), {
    state: 'Blocked',
    block: { kind: 'owner', id: 'alpha:F-001-T02' },
  });
  assert.equal(state('alpha:F-001-T04').state, 'Waiting');
  assert.equal(state('beta:F-002-T01').state, 'Waiting');
  assert.deepEqual(state('beta:F-002-T02'), { state: 'Blocked', block: { kind: 'owner', id: 'alpha:F-001-T02' } });
  assert.equal(state('gamma:F-003-T01').state, 'Blocked');
  assert.equal(state('gamma:F-003-T01').block.kind, 'unknown');
});

test('the runway counts Ready and runnable Waiting agent work per repository, never work behind a block', () => {
  const v = view();
  assert.deepEqual(v.runway.get('alpha'), {
    agent: 2,
    unestimated: ['alpha:F-001-T04'],
    blocks: [{ kind: 'owner', id: 'alpha:F-001-T02' }],
    unblockOwnerHours: 0.25,
  });
  assert.deepEqual(v.runway.get('beta'), {
    agent: 3,
    unestimated: [],
    blocks: [{ kind: 'owner', id: 'alpha:F-001-T02' }],
    unblockOwnerHours: 0,
  });
  assert.equal(v.runway.get('gamma').agent, 0);
  assert.deepEqual(v.nothingToDo, [{ repo: 'gamma', why: 'every agent step is blocked: unknown prerequisite' }]);
});
