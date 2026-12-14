// B-030-T05: work_graph builds its graph once per index snapshot and reuses it for the whole answer and every part
// and page; a rebuild (a new cache file moved over the old one), an in-place write and a new local day build it again.
// Counted, not timed. Invented data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { answer, graphBuilds } from '../src/read-tools.mjs';

const NOW = new Date('2026-12-14T12:00:00Z');
const N = 1100;
const ids = Array.from({ length: N }, (_, i) => `T${1001 + i}`);
const source = (read_at) => ({
  repo: 'alpha',
  owner_name: 'example/alpha',
  ref: 'main',
  commit_sha: 'a'.repeat(40),
  read_at,
  layout: 'source-owned',
});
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
const rows = (status) => ({
  records: [record('F-001'), record('F-002')],
  steps: [...ids.map((t) => step(`F-001-${t}`, status)), ...ids.map((t) => step(`F-002-${t}`, 'closed'))],
  depends_on: ids.map((t) => ({
    repo: 'alpha',
    item: `F-001-${t}`,
    target: `F-002-${t}`,
    file: `docs/work/tasks/F-001-${t}.json`,
  })),
  prs: ids
    .slice(0, 50)
    .map((t, i) => ({ repo: 'alpha', item: `F-001-${t}`, number: 100 + i, state: 'open', ci: null })),
  problems: [],
});

function cache(t) {
  const dir = mkdtempSync(join(tmpdir(), 'work graph cache '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const db = join(dir, 'index.sqlite');
  write(db, 'alpha', source('2026-12-13T09:00:00.000Z'), rows('planned'));
  return db;
}

const calls = [
  {},
  { part: 'open' },
  { part: 'open', cursor: 'alpha:F-001-T2000' },
  { part: 'done' },
  { part: 'done', cursor: 'alpha:F-002-T2000' },
];

test('the whole answer and every part and page share one graph build per snapshot', (t) => {
  const db = cache(t);
  const before = graphBuilds;
  for (const args of calls) answer(db, 'work_graph', args, NOW);
  for (const args of calls) answer(db, 'work_graph', args, NOW);
  assert.equal(graphBuilds - before, 1);
});

test('a reused graph answers byte for byte what a fresh build answers', (t) => {
  const db = cache(t);
  const warm = calls.map((args) => answer(db, 'work_graph', args, NOW));
  const again = calls.map((args) => answer(db, 'work_graph', args, NOW));
  for (const [i, args] of calls.entries()) {
    // a copy of the same cache is another snapshot: a fresh build
    const copy = join(db, '..', `copy-${i}.sqlite`);
    copyFileSync(db, copy);
    const fresh = JSON.stringify(answer(copy, 'work_graph', args, NOW));
    assert.equal(JSON.stringify(warm[i]), fresh, JSON.stringify(args));
    assert.equal(JSON.stringify(again[i]), fresh, JSON.stringify(args));
  }
});

test('a rebuild moved over the cache builds again and answers the new rows', (t) => {
  const db = cache(t);
  answer(db, 'work_graph', { part: 'open' }, NOW);
  const next = `${db}.next`;
  copyFileSync(db, next);
  write(next, 'alpha', source('2026-12-13T10:00:00.000Z'), rows('closed'));
  renameSync(next, db);
  const before = graphBuilds;
  const page = answer(db, 'work_graph', { part: 'open' }, NOW);
  assert.equal(graphBuilds - before, 1);
  assert.equal(page.total, 0, 'the rebuilt cache has no open step');
});

test('a write in place (a fetch noted in the cache) builds again', (t) => {
  const db = cache(t);
  answer(db, 'work_graph', { part: 'open' }, NOW);
  write(db, 'alpha', source('2026-12-13T11:00:00.000Z'), rows('planned'));
  const before = graphBuilds;
  const page = answer(db, 'work_graph', { part: 'open' }, NOW);
  assert.equal(graphBuilds - before, 1);
  assert.equal(page.updated[0].at, '2026-12-13T11:00:00.000Z');
});

test('a new local day builds again: done-since and today depend on it', (t) => {
  const db = cache(t);
  answer(db, 'work_graph', { part: 'open' }, NOW);
  const before = graphBuilds;
  answer(db, 'work_graph', { part: 'open' }, new Date(NOW.getTime() + 86400000));
  assert.equal(graphBuilds - before, 1);
});

test('a filtered answer builds its own graph and leaves the cached one in place', (t) => {
  const db = cache(t);
  answer(db, 'work_graph', { part: 'open' }, NOW);
  const before = graphBuilds;
  answer(db, 'work_graph', { part: 'open', repo: 'alpha' }, NOW);
  answer(db, 'work_graph', { part: 'open' }, NOW);
  assert.equal(graphBuilds - before, 1, 'only the filtered answer built');
});
