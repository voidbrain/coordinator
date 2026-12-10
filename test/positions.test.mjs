// F-035-T06 (option B, owner 2026-12-04): Now pins and per-area positions live in the coordinator-owned
// docs/solution-positions.json. The reorder job validates and rewrites it; the live index ranks work-graph nodes:
// Now in order, then area by area (each area's positions, then its unpositioned work), then the rest; unpositioned work
// by priority (B-012: rank, dependencies, then ID; this fixture ranks nothing, so by ID).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { cache } from './fixture-cache.mjs';
import { localReader } from '../src/health.mjs';
import { addAreas } from '../src/areas.mjs';
import { addOrder } from '../src/order.mjs';
import { parsePositions, positionsBase, proposePositions } from '../src/positions.mjs';
import { answer } from '../src/read-tools.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const NOW = new Date('2026-12-04T00:00:00Z');
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
function checkout(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'positions '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, '..'), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'add', '.');
  git(dir, '-c', 'user.name=f', '-c', 'user.email=f@example.invalid', 'commit', '-qm', 'fixture');
  return { dir, sha: git(dir, 'rev-parse', 'HEAD') };
}
const json = (v) => JSON.stringify(v, null, 2) + '\n';
const AREAS = ['beta:core', 'alpha:core'];
const POSITIONS = {
  now: ['alpha:F-001-T03'],
  areas: { 'alpha:core': ['alpha:F-001-T02', 'alpha:F-001-T03'], 'beta:core': [] },
};

test('the positions file is checked', () => {
  assert.equal(parsePositions(json(POSITIONS)).problem, undefined);
  const bad = [
    ['{', /not valid JSON/],
    [json({ now: [] }), /write \{"now"/],
    [json({ now: ['nope'], areas: {} }), /nope: write <repo>:<B-\/F-ID>/],
    [json({ now: ['a:F-001', 'a:F-001'], areas: {} }), /a:F-001 is pinned twice/],
    [json({ now: [], areas: { 'Bad Key': [] } }), /Bad Key: write <repo>:<area>/],
    [json({ now: [], areas: { 'a:x': ['a:F-001'], 'a:y': ['a:F-001'] } }), /a:F-001 is placed in a:x and a:y/],
  ];
  for (const [text, why] of bad) assert.match(parsePositions(text).problem, why, text);
});

test('the reorder job validates a proposal against the base, the areas and the repositories', () => {
  const content = json(POSITIONS);
  const base = positionsBase(content);
  const ok = proposePositions({
    content,
    base,
    proposal: { now: [], areas: { 'alpha:core': ['alpha:F-001-T03', 'alpha:F-001-T02'] } },
    repos: ['alpha', 'beta'],
    areaRefs: AREAS,
  });
  assert.equal(ok.ok, true, ok.message);
  assert.deepEqual(JSON.parse(ok.content), {
    now: [],
    areas: { 'alpha:core': ['alpha:F-001-T03', 'alpha:F-001-T02'] },
  });
  assert.equal(ok.base, positionsBase(ok.content));
  assert.match(ok.title, /positions/i);
  const refuse = (over, why) => {
    const r = proposePositions({ content, base, repos: ['alpha', 'beta'], areaRefs: AREAS, ...over });
    assert.equal(r.ok, false, JSON.stringify(over));
    assert.match(r.message, why);
  };
  refuse({ base: 'stale', proposal: POSITIONS }, /changed since the card loaded it/);
  refuse({ proposal: { now: [], areas: { 'alpha:ghost': [] } } }, /alpha:ghost is not in docs\/solution-areas.json/);
  refuse({ proposal: { now: ['zeta:F-001'], areas: {} } }, /unknown repository zeta/);
  refuse({ proposal: { now: ['alpha:F-001', 'alpha:F-001'], areas: {} } }, /pinned twice/);
});

test('work_graph nodes carry a placement: Now, then area by area, then the rest by ID', async (t) => {
  const db = cache(t);
  const d = new DatabaseSync(db);
  const tag = (repo, id, areas) =>
    d.prepare('UPDATE steps SET areas = ? WHERE repo = ? AND id = ?').run(JSON.stringify(areas), repo, id);
  tag('alpha', 'F-001-T01', ['core']);
  tag('alpha', 'F-001-T02', ['core']);
  tag('alpha', 'F-001-T03', ['core']);
  tag('beta', 'F-003-T02', ['core']);
  d.close();
  const a = checkout(t, {
    '.solution.json': json({ id: 'alpha' }),
    'docs/areas.json': json({ areas: [{ id: 'core', title: 'Invented core' }] }),
    'docs/solution-areas.json': json({ items: AREAS.map((ref) => ({ ref })) }),
    'docs/solution-positions.json': json(POSITIONS),
  });
  const b = checkout(t, { 'docs/areas.json': json({ areas: [{ id: 'core', title: 'Beta core' }] }) });
  await addAreas(db, 'alpha', () => localReader(a.dir, a.sha));
  await addAreas(db, 'beta', () => localReader(b.dir, b.sha));
  const g = answer(db, 'work_graph', {}, NOW);
  const placed = g.nodes
    .filter((n) => n.placement !== null)
    .sort((x, y) => x.placement - y.placement)
    .map((n) => n.id);
  // Now first (its home area keeps it in the positions list), after its open blocker F-001-T02 (B-020); beta:core comes
  // first among the areas; within alpha:core the unpositioned F-001-T01 by ID; then every other node by ID.
  assert.deepEqual(placed.slice(0, 4), ['alpha:F-001-T02', 'alpha:F-001-T03', 'beta:F-003-T02', 'alpha:F-001-T01']);
  assert.equal(placed.length, g.nodes.length, 'every node has a placement');
  const rest = placed.slice(4);
  assert.deepEqual(rest, [...rest].sort());
  assert.equal(g.nodes.find((n) => n.id === 'alpha:F-001-T03').pinned, true);
});

test('a malformed positions file is a problem and placements fall back to areas', async (t) => {
  const db = cache(t);
  const a = checkout(t, {
    '.solution.json': json({ id: 'alpha' }),
    'docs/areas.json': json({ areas: [{ id: 'core', title: 'Invented core' }] }),
    'docs/solution-areas.json': json({ items: [{ ref: 'alpha:core' }] }),
    'docs/solution-positions.json': '{',
  });
  await addAreas(db, 'alpha', () => localReader(a.dir, a.sha));
  assert.ok(
    answer(db, 'solution_areas', {}, NOW).problems.includes(
      'docs/solution-positions.json: the positions file is not valid JSON',
    ),
  );
  const g = answer(db, 'work_graph', {}, NOW);
  assert.ok(g.nodes.every((n) => typeof n.placement === 'number' && n.pinned === false));
});

test('the reorder CLI shows and proposes positions', (t) => {
  const c = checkout(t, {
    '.solution.json': json({ id: 'alpha', repositories: [{ id: 'beta' }], order: 'docs/solution-order.json' }),
    'docs/solution-order.json': json({ items: [] }),
    'docs/solution-areas.json': json({ items: AREAS.map((ref) => ({ ref })) }),
    'docs/solution-positions.json': json(POSITIONS),
  });
  const run = (...args) =>
    execFileSync('node', [join(root, 'tools/reorder.mjs'), ...args, '--checkout', c.dir], { encoding: 'utf8' });
  const shown = JSON.parse(run('show-positions'));
  assert.deepEqual([shown.ok, shown.now, shown.areas], [true, POSITIONS.now, POSITIONS.areas]);
  const file = join(c.dir, 'proposal.json');
  writeFileSync(file, JSON.stringify({ now: [], areas: {} }));
  const r = JSON.parse(run('propose-positions', '--positions-file', file, '--base', shown.base));
  assert.deepEqual([r.ok, JSON.parse(r.content)], [true, { now: [], areas: {} }]);
});

test('B-012: inside an area, unpositioned steps follow the priority, then dependencies, then ID', async () => {
  const { placeNodes } = await import('../src/positions.mjs');
  const node = (id, rank, dependsOn = []) => ({
    id: `alpha:${id}`,
    repo: 'alpha',
    parent: id.slice(0, 5),
    area: 'core',
    rank,
    dependsOn: dependsOn.map((d) => `alpha:${d}`),
  });
  // F-009 ranks first and F-002 second in the solution order; F-001 is not ranked; F-002-T01 waits on F-002-T03.
  const nodes = [
    node('F-001-T01', null),
    node('F-002-T01', 2, ['F-002-T03']),
    node('F-002-T03', 2),
    node('F-009-T01', 1),
    { ...node('F-005-T01', 3), area: 'unlisted' },
    { ...node('F-004-T01', null), area: 'unlisted' },
  ];
  placeNodes(nodes, { now: [], areas: {} }, ['alpha:core']);
  assert.deepEqual(
    [...nodes].sort((a, b) => a.placement - b.placement).map((n) => n.id.slice(6)),
    ['F-009-T01', 'F-002-T03', 'F-002-T01', 'F-001-T01', 'F-005-T01', 'F-004-T01'],
  );
});

test('B-020: an open blocker is placed before every open step that waits on it, across areas', async () => {
  const { placeNodes } = await import('../src/positions.mjs');
  const node = (id, area, dependsOn = [], state = 'available') => ({
    id: `alpha:${id}`,
    repo: 'alpha',
    parent: id.slice(0, 5),
    area,
    rank: null,
    state,
    dependsOn: dependsOn.map((d) => `alpha:${d}`),
  });
  // core comes first (F-002-T01 before F-001-T01: fewer dependencies); F-001-T01 waits on F-007-T01 (late), which waits on F-008-T01 (late); F-002-T01 waits on
  // a done step, which keeps its place; F-003-T01 is pinned and waits on F-009-T01.
  const nodes = [
    node('F-001-T01', 'core', ['F-007-T01']),
    node('F-002-T01', 'core', ['F-006-T01']),
    node('F-003-T01', 'late', ['F-009-T01']),
    node('F-005-T01', 'late'),
    node('F-006-T01', 'late', [], 'done'),
    node('F-007-T01', 'late', ['F-008-T01']),
    node('F-008-T01', 'late'),
    node('F-009-T01', 'late'),
  ];
  placeNodes(nodes, { now: ['alpha:F-003-T01'], areas: { 'alpha:late': ['alpha:F-005-T01'] } }, [
    'alpha:core',
    'alpha:late',
  ]);
  assert.deepEqual(
    [...nodes].sort((a, b) => a.placement - b.placement).map((n) => [n.id.slice(6), n.pinned]),
    [
      ['F-009-T01', false],
      ['F-003-T01', true],
      ['F-002-T01', false],
      ['F-008-T01', false],
      ['F-007-T01', false],
      ['F-001-T01', false],
      ['F-005-T01', false],
      ['F-006-T01', false],
    ],
  );
});

// F-040-T03 (owner choice A, 2026-12-08): queues (each a list of refs) and parked (refs) live in the positions file
// beside now and areas; F-040-T01's rules moved here from the order file.
const QUEUED = {
  ...POSITIONS,
  queues: [['alpha:F-001-T02'], ['beta:F-003']],
  parked: ['alpha:F-001-T01'],
};

test('the positions file takes optional queues and parked, each ref in one place', () => {
  const p = parsePositions(json(QUEUED));
  assert.equal(p.problem, undefined);
  assert.deepEqual([p.queues, p.parked], [QUEUED.queues, QUEUED.parked]);
  assert.deepEqual([parsePositions(json(POSITIONS)).queues, parsePositions(json(POSITIONS)).parked], [[], []]);
  const bad = (extra) => parsePositions(json({ now: [], areas: {}, ...extra })).problem;
  assert.match(bad({ queues: [['a:F-001'], ['a:F-001']] }), /a:F-001 is in two queues/);
  assert.match(bad({ queues: [['a:F-001', 'a:F-001']] }), /a:F-001 is in two queues/);
  assert.match(bad({ queues: [['a:F-001']], parked: ['a:F-001'] }), /a:F-001 is both queued and parked/);
  assert.match(bad({ parked: ['a:F-001', 'a:F-001'] }), /a:F-001 is parked twice/);
  assert.match(bad({ queues: ['a:F-001'] }), /queues must be a list of lists of references/);
  assert.match(bad({ parked: 'a:F-001' }), /parked must be a list of references/);
  assert.match(bad({ parked: ['F-001'] }), /F-001: write <repo>:<B-\/F-ID>/);
  assert.match(bad({ other: [] }), /write \{"now"/);
});

test('a positions reorder keeps the queues and parked; a proposal that names them replaces them', () => {
  const content = json(QUEUED);
  const base = positionsBase(content);
  const run = (proposal) => proposePositions({ content, base, proposal, repos: ['alpha', 'beta'], areaRefs: AREAS });
  const kept = run({ now: [], areas: {} });
  assert.equal(kept.ok, true, kept.message);
  assert.deepEqual(JSON.parse(kept.content), { now: [], areas: {}, queues: QUEUED.queues, parked: QUEUED.parked });
  const moved = run({ now: [], areas: {}, queues: [['beta:F-003']], parked: [] });
  assert.deepEqual(JSON.parse(moved.content), { now: [], areas: {}, queues: [['beta:F-003']] });
  const unknown = run({ now: [], areas: {}, parked: ['zeta:F-001'] });
  assert.equal(unknown.ok, false);
  assert.match(unknown.message, /unknown repository zeta/);
  // A file without queues keeps its base: the hash covers only what the file holds.
  assert.equal(positionsBase(json(POSITIONS)), positionsBase(JSON.stringify(POSITIONS)));
});

test('solution_order and work_graph serve queue and parked from the positions file, not the order file', async (t) => {
  const db = cache(t);
  const a = checkout(t, {
    '.solution.json': json({ id: 'alpha', order: 'docs/solution-order.json' }),
    'docs/solution-order.json': json({ items: [{ ref: 'alpha:F-001' }], queues: [['alpha:F-001-T03']] }),
    'docs/areas.json': json({ areas: [{ id: 'core', title: 'Invented core' }] }),
    'docs/solution-areas.json': json({ items: AREAS.map((ref) => ({ ref })) }),
    'docs/solution-positions.json': json(QUEUED),
  });
  await addOrder(db, 'alpha', () => localReader(a.dir, a.sha));
  await addAreas(db, 'alpha', () => localReader(a.dir, a.sha));
  const o = answer(db, 'solution_order', {}, NOW);
  assert.deepEqual([o.queues, o.parked, o.problem], [QUEUED.queues, QUEUED.parked, null]);
  const g = answer(db, 'work_graph', {}, NOW);
  const at = (id) => {
    const n = g.nodes.find((x) => x.id === id);
    return [n.queue, n.parked];
  };
  assert.deepEqual(at('alpha:F-001-T02'), [1, false]);
  assert.deepEqual(at('beta:F-003-T02'), [2, false]); // its record's queue
  assert.deepEqual(at('alpha:F-001-T01'), [null, true]);
  assert.deepEqual(at('alpha:F-001-T03'), [null, false]); // the order file's queues are not read
});

test('without queues in the positions file, nodes carry none', async (t) => {
  const db = cache(t);
  const a = checkout(t, {
    '.solution.json': json({ id: 'alpha' }),
    'docs/solution-positions.json': json(POSITIONS),
  });
  await addAreas(db, 'alpha', () => localReader(a.dir, a.sha));
  const o = answer(db, 'solution_order', {}, NOW);
  assert.deepEqual([o.queues, o.parked], [[], []]);
  assert.ok(answer(db, 'work_graph', {}, NOW).nodes.every((n) => n.queue === null && n.parked === false));
});
