// F-033-T30: each work_graph node carries its category (project-harness F-127; null before a project migrates) and the
// claim a project records on its harness/claims-v1 branch (who, since when, until when); agent-ready work counts only
// code, docs and research steps. Invented fixture repository, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { answer } from '../src/read-tools.mjs';
import { buildWorkGraph } from '../src/work-graph.mjs';
import { ownerView } from '../src/owner-view.mjs';
import { addClaims } from '../src/claims.mjs';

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
  read_at: '2026-12-07T09:00:00.000Z',
  layout: 'source-owned',
};
const STEPS = [
  step('F-001-T01', { category: 'code' }),
  step('F-001-T02', { category: 'docs' }),
  step('F-001-T03', { category: 'research' }),
  step('F-001-T04', { category: 'night-run' }),
  step('F-001-T05', { category: 'evaluation' }),
  step('F-001-T06', { category: 'owner-check', agent_hours: null, owner_hours: 0.25 }),
  step('F-001-T07', { category: 'purchase', agent_hours: null, owner_hours: 0.5 }),
  step('F-001-T08'),
];
const graphOf = (steps, claims = []) =>
  buildWorkGraph({
    sources: [source],
    records: [
      {
        repo: 'alpha',
        id: 'F-001',
        kind: 'F',
        title: 'Invented',
        status: 'Open',
        priority: 'P2',
        effort: 'Small',
        human_action: 'No',
        next: null,
        file: 'docs/work/records/F-001.md',
        archived: 0,
      },
    ],
    steps,
    depends: [],
    prs: [],
    problems: [],
    claims,
  });

test('a node carries its category, null when the step names none', () => {
  const nodes = new Map(graphOf(STEPS).nodes.map((n) => [n.stepId, n]));
  assert.equal(nodes.get('F-001-T01').category, 'code');
  assert.equal(nodes.get('F-001-T06').category, 'owner-check');
  assert.equal(nodes.get('F-001-T08').category, null);
});

test('agent-ready counts only code, docs and research; owner-check and purchase are the owner’s; unset keeps the lane', () => {
  const g = graphOf(STEPS);
  const ready = (id) => g.nodes.find((n) => n.stepId === id).agentReady;
  for (const id of ['F-001-T01', 'F-001-T02', 'F-001-T03', 'F-001-T08']) assert.equal(ready(id), true, id);
  for (const id of ['F-001-T04', 'F-001-T05', 'F-001-T06', 'F-001-T07']) assert.equal(ready(id), false, id);
  const v = ownerView(g);
  const state = (id) => v.states.get(`alpha:${id}`).state;
  assert.equal(state('F-001-T01'), 'Ready');
  assert.equal(state('F-001-T08'), 'Ready');
  assert.equal(state('F-001-T06'), 'Owner');
  assert.equal(state('F-001-T07'), 'Owner');
  // A night run or an evaluation can start, but no coding agent runs it.
  assert.equal(state('F-001-T04'), 'Not agent');
  assert.equal(state('F-001-T05'), 'Not agent');
  // The agent runway counts the four agent steps only.
  assert.equal(v.runway.get('alpha').agent, 4);
});

test('a node carries the active claim on its step: who, since when and until when; none otherwise', () => {
  const claim = {
    repo: 'alpha',
    task: 'F-001-T01',
    owner: 'agent-a',
    branch: 'feat/f-001-t01',
    since: '2026-12-07T08:00:00Z',
    expires: '2026-12-07T10:00:00.000Z',
  };
  const nodes = new Map(graphOf(STEPS, [claim]).nodes.map((n) => [n.stepId, n]));
  assert.deepEqual(nodes.get('F-001-T01').claim, {
    owner: 'agent-a',
    branch: 'feat/f-001-t01',
    since: '2026-12-07T08:00:00Z',
    expires: '2026-12-07T10:00:00.000Z',
  });
  assert.equal(nodes.get('F-001-T02').claim, null);
});

// A clone with the claims branch: one active claim, one released, one expired; then the repository without it.
function clone(t) {
  const dir = mkdtempSync(join(tmpdir(), 'claims '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  git(dir, ['init', '-q', '-b', 'main']);
  writeFileSync(join(dir, 'README.md'), 'Invented\n');
  git(dir, ['add', '-A']);
  git(dir, ['commit', '-qm', 'main']);
  const base = git(dir, ['rev-parse', 'HEAD']);
  git(dir, ['checkout', '-q', '-b', 'harness/claims-v1']);
  const entry = (task, fence, state, expires, leaseId) => ({
    task,
    owner: `agent-${fence}`,
    baseline: base,
    branch: `feat/${task.toLowerCase()}`,
    fence,
    resources: [`docs/work/tasks/${task}.json`],
    leaseId,
    expires,
    state,
    profile: null,
  });
  const lease = (n) => `0000000${n}-0000-4000-8000-000000000000`;
  const commit = (when, claims) => {
    writeFileSync(join(dir, '.harness-claims.json'), JSON.stringify({ version: 1, fence: claims.length, claims }));
    git(dir, ['add', '-A']);
    git(dir, ['commit', '-qm', when], { GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when });
  };
  const later = Date.parse('2026-12-07T12:00:00Z');
  const a = entry('F-001-T01', 1, 'active', later, lease(1));
  const b = entry('F-001-T02', 2, 'released', later, lease(2));
  const c = entry('F-001-T03', 3, 'active', Date.parse('2026-12-07T07:00:00Z'), lease(3));
  commit('2026-12-07T06:00:00Z', [c]);
  commit('2026-12-07T08:00:00Z', [c, a]);
  commit('2026-12-07T08:30:00Z', [c, a, b]);
  git(dir, ['checkout', '-q', 'main']);
  return dir;
}
function cacheDb(t) {
  const db = join(mkdtempSync(join(tmpdir(), 'claims cache ')), 'index.sqlite');
  t.after(() => rmSync(db, { force: true }));
  write(db, 'alpha', source, {
    records: [],
    steps: STEPS.slice(0, 3),
    depends_on: [],
    prs: [],
    problems: [],
  });
  return db;
}

test('the claims an index reads from a clone reach work_graph: only active, unexpired claims, since their commit', async (t) => {
  const dir = clone(t);
  const db = cacheDb(t);
  await addClaims(db, 'alpha', dir, { now: Date.parse('2026-12-07T09:00:00Z') });
  const nodes = new Map(answer(db, 'work_graph', {}).nodes.map((n) => [n.stepId, n]));
  assert.deepEqual(nodes.get('F-001-T01').claim, {
    owner: 'agent-1',
    branch: 'feat/f-001-t01',
    since: '2026-12-07T08:00:00Z',
    expires: '2026-12-07T12:00:00.000Z',
  });
  assert.equal(nodes.get('F-001-T02').claim, null, 'released');
  assert.equal(nodes.get('F-001-T03').claim, null, 'expired');
  assert.equal(nodes.get('F-001-T01').category, 'code', 'the index carries the category');
});

test('a repository without a claims branch, or a refresh after the claim ends, leaves no claim', async (t) => {
  const dir = clone(t);
  const db = cacheDb(t);
  await addClaims(db, 'alpha', dir, { now: Date.parse('2026-12-07T09:00:00Z') });
  await addClaims(db, 'alpha', dir, { now: Date.parse('2026-12-07T13:00:00Z') });
  assert.equal(answer(db, 'work_graph', {}).nodes.find((n) => n.stepId === 'F-001-T01').claim, null, 'expired since');
  git(dir, ['branch', '-q', '-D', 'harness/claims-v1']);
  await addClaims(db, 'alpha', dir, { now: Date.parse('2026-12-07T09:00:00Z') });
  assert.ok(answer(db, 'work_graph', {}).nodes.every((n) => n.claim === null));
});
