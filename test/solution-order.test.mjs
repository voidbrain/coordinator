// F-032-T01: the live index reads the solution order (docs/solution-order.json, harness 11.0.0) at the cached commit,
// answers it with solution_order and ranks work_graph nodes. Fixtures are local git repositories (no network).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { cache, A } from './fixture-cache.mjs';
import { localReader } from '../src/health.mjs';
import { addOrder } from '../src/order.mjs';
import { answer } from '../src/read-tools.mjs';
import { orderBase } from '../src/reorder.mjs';

const NOW = new Date('2026-12-03T00:00:00Z');
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();

// A checkout of the repository `alpha` at commit A in the cache: its manifest names the order file.
function checkout(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'order '));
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
const manifest = JSON.stringify({ id: 'alpha', order: 'docs/solution-order.json' });
const order = (items) => JSON.stringify({ items }, null, 2) + '\n';
const ITEMS = [
  { ref: 'beta:F-003', note: 'first' },
  { ref: 'alpha:F-001-T02' },
  { ref: 'alpha:F-009', note: 'not in any backlog' },
];

async function built(t, files) {
  const db = cache(t);
  const { dir, sha } = checkout(t, files);
  await addOrder(db, 'alpha', () => localReader(dir, sha));
  return db;
}

test('solution_order answers the items in rank order with known, the file, commit and link', async (t) => {
  const db = await built(t, { '.solution.json': manifest, 'docs/solution-order.json': order(ITEMS) });
  const a = answer(db, 'solution_order', {}, NOW);
  assert.deepEqual(
    a.items.map((i) => [i.rank, i.ref, i.note, i.known]),
    [
      [1, 'beta:F-003', 'first', true],
      [2, 'alpha:F-001-T02', '', true],
      [3, 'alpha:F-009', 'not in any backlog', false],
    ],
  );
  assert.equal(a.items[0].kind, 'record');
  assert.equal(a.items[1].kind, 'step');
  assert.equal(a.items[2].kind, null);
  assert.deepEqual(a.source, {
    repo: 'alpha',
    file: 'docs/solution-order.json',
    commit: A,
    url: `https://github.com/example/alpha/blob/${A}/docs/solution-order.json`,
  });
  assert.equal(a.problem, null);
  assert.ok(a.snapshot);
});

test('solution_order serves the base the reorder job checks, so a reorder can start from the index', async (t) => {
  // F-032-T05: nerv:F-164-T15 reads the order from the live index and proposes against this base.
  const db = await built(t, { '.solution.json': manifest, 'docs/solution-order.json': order(ITEMS) });
  assert.equal(answer(db, 'solution_order', {}, NOW).base, orderBase(order(ITEMS)));
  const bad = await built(t, { '.solution.json': manifest, 'docs/solution-order.json': '1. alpha:F-001\n' });
  assert.equal(answer(bad, 'solution_order', {}, NOW).base, null);
});

test("work_graph nodes carry rank: their own, else their record's, else null", async (t) => {
  const db = await built(t, { '.solution.json': manifest, 'docs/solution-order.json': order(ITEMS) });
  const g = answer(db, 'work_graph', {}, NOW);
  const rank = (id) => g.nodes.find((n) => n.id === id)?.rank;
  assert.equal(rank('alpha:F-001-T02'), 2);
  assert.equal(rank('beta:F-003-T02'), 1);
  assert.equal(rank('alpha:F-001-T03'), null);
});

test('a malformed order is a problem row and an empty answer, not a crash', async (t) => {
  const db = await built(t, { '.solution.json': manifest, 'docs/solution-order.json': '1. alpha:F-001\n' });
  const a = answer(db, 'solution_order', {}, NOW);
  assert.deepEqual(a.items, []);
  assert.match(a.problem, /not valid JSON/);
  const d = new DatabaseSync(db, { readOnly: true });
  const rows = d.prepare("SELECT message FROM problems WHERE repo = 'alpha'").all();
  d.close();
  assert.ok(rows.some((r) => /solution-order\.json/.test(r.message)));
  assert.equal(
    answer(db, 'work_graph', {}, NOW).nodes.every((n) => n.rank === null),
    true,
  );
});

test('a repository without an order answers no items and no source', async (t) => {
  const db = await built(t, { 'README.md': 'x\n' });
  const a = answer(db, 'solution_order', {}, NOW);
  assert.deepEqual([a.items, a.source, a.problem], [[], null, null]);
});

test('a rebuild replaces the order, and solution_order takes no arguments', async (t) => {
  const db = cache(t);
  const first = checkout(t, { '.solution.json': manifest, 'docs/solution-order.json': order(ITEMS) });
  await addOrder(db, 'alpha', () => localReader(first.dir, first.sha));
  const next = checkout(t, { '.solution.json': manifest, 'docs/solution-order.json': order([ITEMS[1]]) });
  await addOrder(db, 'alpha', () => localReader(next.dir, next.sha));
  assert.deepEqual(
    answer(db, 'solution_order', {}, NOW).items.map((i) => i.ref),
    ['alpha:F-001-T02'],
  );
  assert.throws(() => answer(db, 'solution_order', { repo: 'alpha' }, NOW), /takes no arguments/);
});

// F-040-T01: the order file's optional queues and parked, served by solution_order and on work_graph nodes.
const queued = (extra) => JSON.stringify({ items: ITEMS, ...extra }, null, 2) + '\n';

test('solution_order serves queues and parked; work_graph nodes carry queue and parked', async (t) => {
  const db = await built(t, {
    '.solution.json': manifest,
    'docs/solution-order.json': queued({ queues: [['alpha:F-001-T02'], ['beta:F-003']], parked: ['alpha:F-001-T03'] }),
  });
  const a = answer(db, 'solution_order', {}, NOW);
  assert.deepEqual(a.queues, [['alpha:F-001-T02'], ['beta:F-003']]);
  assert.deepEqual(a.parked, ['alpha:F-001-T03']);
  const g = answer(db, 'work_graph', {}, NOW);
  const at = (id) => {
    const n = g.nodes.find((x) => x.id === id);
    return [n.queue, n.parked];
  };
  assert.deepEqual(at('alpha:F-001-T02'), [1, false]);
  assert.deepEqual(at('beta:F-003-T02'), [2, false]); // its record's queue
  assert.deepEqual(at('alpha:F-001-T03'), [null, true]);
});

test('an order without queues serves empty ones; a ref queued and parked is a problem', async (t) => {
  const plain = await built(t, { '.solution.json': manifest, 'docs/solution-order.json': order(ITEMS) });
  const a = answer(plain, 'solution_order', {}, NOW);
  assert.deepEqual([a.queues, a.parked], [[], []]);
  assert.ok(answer(plain, 'work_graph', {}, NOW).nodes.every((n) => n.queue === null && n.parked === false));
  const bad = await built(t, {
    '.solution.json': manifest,
    'docs/solution-order.json': queued({ queues: [['alpha:F-001-T02']], parked: ['alpha:F-001-T02'] }),
  });
  const b = answer(bad, 'solution_order', {}, NOW);
  assert.match(b.problem, /alpha:F-001-T02: both queued and parked/);
  assert.deepEqual([b.items, b.queues, b.parked], [[], [], []]);
});
