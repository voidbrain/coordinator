// F-035-T07: the area-edit job — rename, add, remove an area; move a step to another area. It returns one change set
// per repository touched (NERV opens one PR each behind its Orange card), never writes git.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { proposeAreaEdit } from '../src/area-edit.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const pretty = (v) => JSON.stringify(v, null, 2) + '\n';
const AREAS = pretty({
  areas: [
    { id: 'alpha', title: 'Alpha work' },
    { id: 'beta', title: 'Beta work', scope: 'kept' },
  ],
});
const ORDER = pretty({ items: [{ ref: 'demo:beta', note: 'first' }, { ref: 'other:gamma' }, { ref: 'demo:alpha' }] });
const step = (id, status, areas) => ({
  path: `docs/work/tasks/${id}.json`,
  content: pretty({ version: 1, id, status, areas, title: 'Invented step' }),
});
const STEPS = [
  step('F-001-T01', 'planned', ['alpha']),
  step('F-001-T02', 'closed', ['alpha']),
  step('F-002-T01', 'ready', ['beta']),
];
const input = (op, over = {}) => ({
  repo: 'demo',
  solution: 'coord',
  areas: AREAS,
  steps: STEPS,
  solutionAreas: ORDER,
  op,
  ...over,
});
const file = (r, repo, path) => r.changes.find((c) => c.repo === repo && c.path === path)?.content;

test('rename changes the id and title, retags every step and the solution order; notes and scope stay', () => {
  const r = proposeAreaEdit(input({ kind: 'rename', area: 'alpha', to: 'alpha-two', title: 'Alpha, renamed' }));
  assert.equal(r.ok, true, r.message);
  assert.deepEqual(JSON.parse(file(r, 'demo', 'docs/areas.json')).areas[0], {
    id: 'alpha-two',
    title: 'Alpha, renamed',
  });
  assert.equal(JSON.parse(file(r, 'demo', 'docs/areas.json')).areas[1].scope, 'kept');
  for (const p of ['docs/work/tasks/F-001-T01.json', 'docs/work/tasks/F-001-T02.json'])
    assert.deepEqual(JSON.parse(file(r, 'demo', p)).areas, ['alpha-two']);
  assert.equal(
    file(r, 'demo', 'docs/work/tasks/F-002-T01.json'),
    undefined,
    'an untouched step is not in the change set',
  );
  assert.deepEqual(JSON.parse(file(r, 'coord', 'docs/solution-areas.json')).items, [
    { ref: 'demo:beta', note: 'first' },
    { ref: 'other:gamma' },
    { ref: 'demo:alpha-two' },
  ]);
  assert.match(r.title, /demo:alpha → demo:alpha-two/);
});

test('a title-only rename touches only the area list', () => {
  const r = proposeAreaEdit(input({ kind: 'rename', area: 'beta', title: 'Beta, retitled' }));
  assert.equal(r.ok, true, r.message);
  assert.deepEqual(
    r.changes.map((c) => `${c.repo}:${c.path}`),
    ['demo:docs/areas.json'],
  );
});

test('add places the area in the project list and the solution order', () => {
  const r = proposeAreaEdit(
    input({ kind: 'add', area: 'delta', title: 'Delta work', after: 'alpha', solutionAfter: 'demo:beta' }),
  );
  assert.equal(r.ok, true, r.message);
  assert.deepEqual(
    JSON.parse(file(r, 'demo', 'docs/areas.json')).areas.map((a) => a.id),
    ['alpha', 'delta', 'beta'],
  );
  assert.deepEqual(
    JSON.parse(file(r, 'coord', 'docs/solution-areas.json')).items.map((i) => i.ref),
    ['demo:beta', 'demo:delta', 'other:gamma', 'demo:alpha'],
  );
  const end = proposeAreaEdit(input({ kind: 'add', area: 'delta', title: 'Delta work' }));
  assert.deepEqual(JSON.parse(file(end, 'demo', 'docs/areas.json')).areas.at(-1).id, 'delta');
  assert.equal(JSON.parse(file(end, 'coord', 'docs/solution-areas.json')).items.at(-1).ref, 'demo:delta');
});

test('remove refuses an area that still holds open steps unless they move', () => {
  const r = proposeAreaEdit(input({ kind: 'remove', area: 'alpha' }));
  assert.equal(r.ok, false);
  assert.match(r.message, /alpha still holds open steps: F-001-T01; move them/);
  const moved = proposeAreaEdit(input({ kind: 'remove', area: 'alpha', moveTo: 'beta' }));
  assert.equal(moved.ok, true, moved.message);
  assert.deepEqual(
    JSON.parse(file(moved, 'demo', 'docs/areas.json')).areas.map((a) => a.id),
    ['beta'],
  );
  assert.deepEqual(JSON.parse(file(moved, 'demo', 'docs/work/tasks/F-001-T01.json')).areas, ['beta']);
  assert.deepEqual(JSON.parse(file(moved, 'demo', 'docs/work/tasks/F-001-T02.json')).areas, ['beta']);
  assert.deepEqual(
    JSON.parse(file(moved, 'coord', 'docs/solution-areas.json')).items.map((i) => i.ref),
    ['demo:beta', 'other:gamma'],
  );
});

test('removing an area with only closed steps drops their tag', () => {
  const only = [step('F-001-T02', 'closed', ['alpha', 'beta'])];
  const r = proposeAreaEdit(input({ kind: 'remove', area: 'alpha' }, { steps: only }));
  assert.equal(r.ok, true, r.message);
  assert.deepEqual(JSON.parse(file(r, 'demo', 'docs/work/tasks/F-001-T02.json')).areas, ['beta']);
});

test('move-step retags one step and leaves the lists alone', () => {
  const r = proposeAreaEdit(input({ kind: 'move-step', step: 'F-001-T01', from: 'alpha', to: 'beta' }));
  assert.equal(r.ok, true, r.message);
  assert.deepEqual(
    r.changes.map((c) => c.path),
    ['docs/work/tasks/F-001-T01.json'],
  );
  assert.deepEqual(JSON.parse(r.changes[0].content).areas, ['beta']);
});

test('a retag keeps the rest of a step file byte for byte, even when it is not canonical JSON', () => {
  const odd = {
    path: 'docs/work/tasks/F-003-T01.json',
    content: '{"id": "F-003-T01", "status": "planned", "areas": ["alpha"], "x": [1,2]}\n',
  };
  const r = proposeAreaEdit(
    input({ kind: 'move-step', step: 'F-003-T01', from: 'alpha', to: 'beta' }, { steps: [odd] }),
  );
  assert.equal(r.ok, true, r.message);
  assert.equal(r.changes[0].content, '{"id": "F-003-T01", "status": "planned", "areas": ["beta"], "x": [1,2]}\n');
});

test('invalid edits are refused with a reason', () => {
  const refused = [
    [{ kind: 'rename', area: 'nope', to: 'x' }, /nope is not in docs\/areas.json/],
    [{ kind: 'rename', area: 'alpha', to: 'beta' }, /beta is already in docs\/areas.json/],
    [{ kind: 'rename', area: 'alpha', to: 'Bad Id' }, /kebab-case/],
    [{ kind: 'rename', area: 'alpha' }, /give a new id or a new title/],
    [{ kind: 'add', area: 'alpha', title: 'Again' }, /alpha is already in docs\/areas.json/],
    [{ kind: 'add', area: 'delta' }, /title/],
    [{ kind: 'add', area: 'delta', title: 'D', after: 'nope' }, /nope is not in docs\/areas.json/],
    [{ kind: 'add', area: 'delta', title: 'D', solutionAfter: 'x:y' }, /x:y is not in docs\/solution-areas.json/],
    [{ kind: 'remove', area: 'alpha', moveTo: 'alpha' }, /move them to another area/],
    [{ kind: 'remove', area: 'alpha', moveTo: 'nope' }, /nope is not in docs\/areas.json/],
    [{ kind: 'move-step', step: 'F-009-T01', from: 'alpha', to: 'beta' }, /no step F-009-T01/],
    [{ kind: 'move-step', step: 'F-002-T01', from: 'alpha', to: 'beta' }, /F-002-T01 is not in alpha/],
    [{ kind: 'move-step', step: 'F-001-T01', from: 'alpha', to: 'nope' }, /nope is not in docs\/areas.json/],
    [{ kind: 'paint' }, /unknown edit/],
  ];
  for (const [op, why] of refused) {
    const r = proposeAreaEdit(input(op));
    assert.equal(r.ok, false, JSON.stringify(op));
    assert.match(r.message, why, JSON.stringify(op));
  }
  assert.match(
    proposeAreaEdit(input({ kind: 'add', area: 'd', title: 'D' }, { areas: '{' })).message,
    /area list is not valid JSON/,
  );
});

test('the CLI reads the checkouts from .solution.json and prints the change set', () => {
  const dir = mkdtempSync(join(tmpdir(), 'area-edit-'));
  const coord = join(dir, 'coord');
  const demo = join(dir, 'demo');
  mkdirSync(join(coord, 'docs'), { recursive: true });
  mkdirSync(join(demo, 'docs/work/tasks'), { recursive: true });
  writeFileSync(
    join(coord, '.solution.json'),
    pretty({ id: 'coord', repositories: [{ id: 'demo', path: '../demo' }] }),
  );
  writeFileSync(join(coord, 'docs/solution-areas.json'), ORDER);
  writeFileSync(join(demo, 'docs/areas.json'), AREAS);
  for (const s of STEPS) writeFileSync(join(demo, s.path), s.content);
  const run = (...args) =>
    execFileSync('node', [join(root, 'tools/area-edit.mjs'), ...args, '--checkout', coord], { encoding: 'utf8' });
  const r = JSON.parse(run('remove', '--repo', 'demo', '--area', 'alpha', '--move-to', 'beta'));
  assert.equal(r.ok, true, r.message);
  assert.deepEqual([...new Set(r.changes.map((c) => c.repo))], ['demo', 'coord']);
  let refusal;
  try {
    run('remove', '--repo', 'demo', '--area', 'alpha');
  } catch (e) {
    refusal = e;
  }
  assert.equal(refusal.status, 1);
  assert.equal(JSON.parse(refusal.stdout).ok, false);
});

test('F-035-T06: positions travel with a renamed area and move with a removed one', () => {
  const positions = pretty({
    now: ['demo:F-001-T01'],
    areas: { 'demo:alpha': ['demo:F-001-T01'], 'demo:beta': ['demo:F-002-T01'] },
  });
  const renamed = proposeAreaEdit(input({ kind: 'rename', area: 'alpha', to: 'alpha-two' }, { positions }));
  assert.deepEqual(JSON.parse(file(renamed, 'coord', 'docs/solution-positions.json')).areas, {
    'demo:alpha-two': ['demo:F-001-T01'],
    'demo:beta': ['demo:F-002-T01'],
  });
  const removed = proposeAreaEdit(input({ kind: 'remove', area: 'alpha', moveTo: 'beta' }, { positions }));
  const after = JSON.parse(file(removed, 'coord', 'docs/solution-positions.json'));
  assert.deepEqual(after, { now: ['demo:F-001-T01'], areas: { 'demo:beta': ['demo:F-002-T01', 'demo:F-001-T01'] } });
  const retitled = proposeAreaEdit(input({ kind: 'rename', area: 'alpha', title: 'New' }, { positions }));
  assert.equal(file(retitled, 'coord', 'docs/solution-positions.json'), undefined);
  const without = proposeAreaEdit(input({ kind: 'rename', area: 'alpha', to: 'alpha-two' }));
  assert.equal(file(without, 'coord', 'docs/solution-positions.json'), undefined, 'no positions file, none written');
});
