// B-030-T02: work_graph answers open work and done work apart (part open or done), each in pages of at most 1000
// nodes with a cursor; an edge from a done step carries met and its title, so the open view needs no done page. Without
// part the answer is the open part's first page (B-030-T04): the whole unpaged answer is gone. Invented data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { answer, TOOLS } from '../src/read-tools.mjs';

const NOW = new Date('2026-12-14T00:00:00Z');
const N = 1100;
const ids = Array.from({ length: N }, (_, i) => `T${1001 + i}`);
const step = (id, status) => ({
  repo: 'alpha',
  id,
  parent: id.slice(0, 5),
  title: `Invented ${id}`,
  status,
  owner_kind: null,
  agent_hours: 1,
  owner_hours: null,
  file: `docs/work/tasks/${id}.json`,
});
const record = (id) => ({
  repo: 'alpha',
  id,
  kind: id[0],
  title: `Invented ${id}`,
  status: 'Open',
  priority: 'P2',
  effort: 'Small',
  human_action: 'No',
  next: null,
  file: `docs/work/records/${id}.md`,
  archived: 0,
});

// 1100 open steps of F-001, each waiting on one of 1100 closed steps of F-002: 2200 nodes and 1100 edges.
function bigCache(t) {
  const dir = mkdtempSync(join(tmpdir(), 'work graph pages '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const db = join(dir, 'index.sqlite');
  write(
    db,
    'alpha',
    {
      repo: 'alpha',
      owner_name: 'example/alpha',
      ref: 'main',
      commit_sha: 'a'.repeat(40),
      read_at: '2026-12-13T09:00:00.000Z',
      layout: 'source-owned',
    },
    {
      records: [record('F-001'), record('F-002')],
      steps: [...ids.map((t) => step(`F-001-${t}`, 'planned')), ...ids.map((t) => step(`F-002-${t}`, 'closed'))],
      depends_on: ids.map((t) => ({
        repo: 'alpha',
        item: `F-001-${t}`,
        target: `F-002-${t}`,
        file: `docs/work/tasks/F-001-${t}.json`,
      })),
      prs: [],
      problems: [],
    },
  );
  return db;
}

const walk = (db, part) => {
  const pages = [];
  let cursor;
  do {
    const page = answer(db, 'work_graph', cursor ? { part, cursor } : { part }, NOW);
    pages.push(page);
    cursor = page.nextCursor;
  } while (cursor);
  return pages;
};

test('the default page holds open work only, at most 1000 nodes, with a cursor to the next', (t) => {
  const page = answer(bigCache(t), 'work_graph', { part: 'open' }, NOW);
  assert.equal(page.part, 'open');
  assert.equal(page.nodes.length, 1000);
  assert.equal(page.total, N);
  assert.ok(page.nodes.every((n) => n.state !== 'done'));
  assert.equal(typeof page.nextCursor, 'string');
  assert.ok(Array.isArray(page.records), 'the first open page carries the records');
});

test('the cursor walks every node of both parts once, and together they are the whole graph', (t) => {
  const db = bigCache(t);
  const open = walk(db, 'open');
  const done = walk(db, 'done');
  assert.deepEqual(
    open.map((p) => p.nodes.length),
    [1000, 100],
  );
  assert.deepEqual(
    done.map((p) => p.nodes.length),
    [1000, 100],
  );
  assert.ok(done.every((p) => p.nodes.every((n) => n.state === 'done')));
  const seen = [...open, ...done].flatMap((p) => p.nodes.map((n) => n.id));
  assert.equal(new Set(seen).size, seen.length, 'no node twice');
  assert.deepEqual(new Set(seen), new Set(ids.flatMap((t) => [`alpha:F-001-${t}`, `alpha:F-002-${t}`])));
  assert.equal(open.at(-1).nextCursor, null);
  assert.equal(done.at(-1).nextCursor, null);
  assert.ok(
    [...open.slice(1), ...done.slice(1)].every((p) => p.records === undefined),
    'records come once, on the first open page',
  );
  // computed on the whole graph, the same on every page
  for (const p of [...open, ...done]) {
    assert.deepEqual(p.criticalPath, open[0].criticalPath);
    assert.equal(p.totalHours, open[0].totalHours);
  }
});

test('an open page carries each edge into its nodes once; an edge from a done step is met and names it', (t) => {
  const db = bigCache(t);
  const open = walk(db, 'open');
  const edges = open.flatMap((p) => p.edges);
  assert.equal(edges.length, N);
  const e = edges.find((x) => x.to === 'alpha:F-001-T1001');
  assert.deepEqual(e, {
    from: 'alpha:F-002-T1001',
    to: 'alpha:F-001-T1001',
    crossRepo: false,
    met: true,
    title: 'Invented F-002-T1001',
  });
  for (const p of open) {
    const mine = new Set(p.nodes.map((n) => n.id));
    assert.ok(p.edges.every((x) => mine.has(x.to)));
  }
  assert.ok(walk(db, 'done').every((p) => p.edges.length === 0));
});

test('an open prerequisite makes an unmet edge without a title', (t) => {
  const db = bigCache(t);
  write(
    db,
    'beta',
    {
      repo: 'beta',
      owner_name: 'example/beta',
      ref: 'main',
      commit_sha: 'b'.repeat(40),
      read_at: '2026-12-13T09:00:00.000Z',
      layout: 'source-owned',
    },
    {
      records: [{ ...record('F-003'), repo: 'beta' }],
      steps: [
        { ...step('F-003-T01', 'planned'), repo: 'beta' },
        { ...step('F-003-T02', 'planned'), repo: 'beta' },
      ],
      depends_on: [{ repo: 'beta', item: 'F-003-T02', target: 'F-003-T01', file: 'x' }],
      prs: [],
      problems: [],
    },
  );
  const edges = walk(db, 'open').flatMap((p) => p.edges);
  assert.deepEqual(
    edges.find((x) => x.to === 'beta:F-003-T02'),
    { from: 'beta:F-003-T01', to: 'beta:F-003-T02', crossRepo: false, met: false },
  );
});

test("without part the answer is the open part's first page, never the whole graph", (t) => {
  const db = bigCache(t);
  const page = answer(db, 'work_graph', {}, NOW);
  assert.equal(page.part, 'open');
  assert.equal(page.nodes.length, 1000);
  assert.equal(typeof page.nextCursor, 'string');
  assert.deepEqual(page, answer(db, 'work_graph', { part: 'open' }, NOW));
});

test('the description no longer offers the whole answer', () => {
  const tool = TOOLS.find((x) => x.name === 'work_graph');
  assert.doesNotMatch(tool.description, /whole graph comes at once/);
  assert.match(tool.description, /Without part the open part's first page/);
});

test('part and cursor are checked', (t) => {
  const db = bigCache(t);
  assert.throws(() => answer(db, 'work_graph', { part: 'all' }, NOW), /part must be open or done/);
  assert.throws(() => answer(db, 'work_graph', { cursor: 'alpha:F-001-T1001' }, NOW), /cursor needs part/);
  assert.throws(() => answer(db, 'work_graph', { part: 'open', cursor: 'nope' }, NOW), /cursor must be/);
});

test('the tool describes its parts and pages', () => {
  const tool = TOOLS.find((x) => x.name === 'work_graph');
  assert.match(tool.description, /part/);
  assert.match(tool.description, /1000/);
  assert.match(tool.description, /nextCursor/);
  assert.deepEqual(tool.inputSchema.properties.part.enum, ['open', 'done']);
  assert.ok(tool.inputSchema.properties.cursor);
});

test('part pages a filtered graph: repo keeps its own nodes only', (t) => {
  const page = answer(bigCache(t), 'work_graph', { part: 'open', repo: 'alpha' }, NOW);
  assert.equal(page.total, N);
  assert.ok(page.nodes.every((n) => n.repo === 'alpha'));
});
