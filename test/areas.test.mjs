// F-035-T02: each project's ordered area list (docs/areas.json) and the solution order of areas
// (docs/solution-areas.json, beside the manifest) read at the cached commit; solution_areas answers them in order with
// progress, work_graph nodes carry area and areaRank, and wrong tags or missing areas are problems. Invented data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { cache } from './fixture-cache.mjs';
import { localReader } from '../src/health.mjs';
import { addAreas, parseAreaList, parseSolutionAreas } from '../src/areas.mjs';
import { answer } from '../src/read-tools.mjs';

const NOW = new Date('2026-12-03T00:00:00Z');
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
function checkout(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'areas '));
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
const ALPHA = {
  areas: [
    { id: 'core', title: 'Invented core', scope: 'the core', acceptance: 'core works' },
    { id: 'extras', title: 'Invented extras' },
  ],
};
const BETA = { areas: [{ id: 'core', title: 'Beta core' }] };
const ORDER = {
  items: [{ ref: 'beta:core', note: 'first' }, { ref: 'alpha:core' }, { ref: 'alpha:ghost' }],
};
const tag = (db, repo, id, areas) => {
  const d = new DatabaseSync(db);
  d.prepare('UPDATE steps SET areas = ? WHERE repo = ? AND id = ?').run(JSON.stringify(areas), repo, id);
  d.close();
};

async function built(t) {
  const db = cache(t);
  tag(db, 'alpha', 'F-001-T01', ['core']);
  tag(db, 'alpha', 'F-001-T02', ['core']);
  tag(db, 'alpha', 'F-001-T03', ['nowhere']);
  tag(db, 'beta', 'F-003-T02', ['core']);
  const a = checkout(t, {
    '.solution.json': json({ id: 'alpha' }),
    'docs/areas.json': json(ALPHA),
    'docs/solution-areas.json': json(ORDER),
  });
  const b = checkout(t, { 'docs/areas.json': json(BETA) });
  await addAreas(db, 'alpha', () => localReader(a.dir, a.sha));
  await addAreas(db, 'beta', () => localReader(b.dir, b.sha));
  return db;
}

test('the list and the order files are checked', () => {
  assert.deepEqual(parseAreaList(json(BETA)), {
    areas: [{ id: 'core', title: 'Beta core', scope: '', acceptance: '' }],
  });
  assert.match(parseAreaList('{').problem, /not valid JSON/);
  assert.match(parseAreaList(json({ areas: [{ id: 'Bad Id', title: 'x' }] })).problem, /area 1/);
  assert.match(
    parseAreaList(
      json({
        areas: [
          { id: 'a', title: 'x' },
          { id: 'a', title: 'y' },
        ],
      }),
    ).problem,
    /twice/,
  );
  assert.match(parseAreaList(json({ areas: [], extra: 1 })).problem, /write/);
  assert.deepEqual(parseSolutionAreas(json(ORDER)).items[0], { ref: 'beta:core', note: 'first' });
  assert.match(parseSolutionAreas(json({ items: [{ ref: 'core' }] })).problem, /item 1/);
});

test('solution_areas answers the areas in order with progress, the unordered ones and the problems', async (t) => {
  const db = await built(t);
  const a = answer(db, 'solution_areas', {}, NOW);
  assert.deepEqual(
    a.items.map((i) => [i.rank, i.ref, i.title, i.known, i.done, i.open, i.hoursLeft]),
    [
      [1, 'beta:core', 'Beta core', true, 0, 1, 1],
      [2, 'alpha:core', 'Invented core', true, 1, 1, 0.5],
      [3, 'alpha:ghost', null, false, 0, 0, 0],
    ],
  );
  assert.equal(a.items[0].note, 'first');
  assert.equal(a.items[1].scope, 'the core');
  assert.deepEqual(
    a.unordered.map((u) => u.ref),
    ['alpha:extras'],
  );
  assert.deepEqual(a.problems.sort(), [
    'alpha: step F-001-T03 names area nowhere, not in docs/areas.json',
    'docs/solution-areas.json: alpha:extras is not in the order',
    'docs/solution-areas.json: alpha:ghost is not an area of alpha',
  ]);
});

test('work_graph nodes carry their area and its rank; untagged work is misc', async (t) => {
  const db = await built(t);
  const g = answer(db, 'work_graph', {}, NOW);
  const by = new Map(g.nodes.map((n) => [n.id, n]));
  assert.deepEqual([by.get('beta:F-003-T02').area, by.get('beta:F-003-T02').areaRank], ['core', 1]);
  assert.deepEqual([by.get('alpha:F-001-T02').area, by.get('alpha:F-001-T02').areaRank], ['core', 2]);
  assert.deepEqual([by.get('alpha:F-001-T03').area, by.get('alpha:F-001-T03').areaRank], ['nowhere', null]);
});

test('a malformed list is a problem, and a cache from before F-035 answers empty', async (t) => {
  const db = cache(t);
  const old = answer(db, 'solution_areas', {}, NOW);
  assert.deepEqual([old.items, old.unordered, old.problems], [[], [], []]);
  const b = checkout(t, { 'docs/areas.json': '{' });
  await addAreas(db, 'beta', () => localReader(b.dir, b.sha));
  assert.deepEqual(answer(db, 'solution_areas', {}, NOW).problems, [
    'beta: docs/areas.json: the area list is not valid JSON',
  ]);
  const g = answer(db, 'work_graph', {}, NOW);
  assert.ok(g.nodes.every((n) => n.area === 'misc' && n.areaRank === null));
});

test('B-021: an area takes work_graph remaining hours and counts implemented steps apart', async (t) => {
  const db = await built(t);
  const d = new DatabaseSync(db);
  d.prepare("UPDATE steps SET status = 'implemented', agent_hours = 3 WHERE repo = 'beta' AND id = 'F-003-T01'").run();
  d.prepare("UPDATE steps SET agent_hours = 2 WHERE repo = 'beta' AND id = 'F-003-T02'").run();
  d.close();
  tag(db, 'beta', 'F-003-T01', ['core']);
  const core = answer(db, 'solution_areas', {}, NOW).items.find((i) => i.ref === 'beta:core');
  assert.deepEqual([core.done, core.implemented, core.open, core.hoursLeft], [0, 1, 1, 2]);
  const g = answer(db, 'work_graph', {}, NOW);
  const left = g.nodes
    .filter((n) => n.repo === 'beta' && n.area === 'core' && n.state !== 'done')
    .reduce((h, n) => h + n.remainingHours, 0);
  assert.equal(core.hoursLeft, left);
});
