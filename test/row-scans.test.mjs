// B-030-T06: an answer looks up PRs, prerequisites and a record's steps through maps built once, never by scanning
// every row for each node or record. Counted, not timed: the full-table passes (filter, find, some, every on an array
// as long as a table) one answer makes stay a small constant as the tables grow. Invented data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { answer, load } from '../src/read-tools.mjs';

const NOW = new Date('2026-12-14T12:00:00Z');

function cache(t, n) {
  const dir = mkdtempSync(join(tmpdir(), 'row scans '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const db = join(dir, 'index.sqlite');
  const recs = Array.from({ length: n }, (_, i) => `F-${String(i + 1).padStart(4, '0')}`);
  const step = (r, k) => ({
    repo: 'alpha',
    id: `${r}-T0${k}`,
    parent: r,
    title: `Invented ${r}-T0${k}`,
    status: k === 1 ? 'closed' : 'planned',
    owner_kind: k === 2 ? 'Procedure' : null,
    agent_hours: 1,
    owner_hours: k === 2 ? 1 : null,
    file: `docs/work/tasks/${r}-T0${k}.json`,
  });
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
      records: recs.map((id) => ({
        repo: 'alpha',
        id,
        kind: 'F',
        title: `Invented ${id}`,
        status: 'Open',
        priority: 'P2',
        effort: 'Small',
        human_action: 'No',
        next: null,
        file: `docs/work/records/${id}.md`,
        archived: 0,
      })),
      steps: recs.flatMap((r) => [step(r, 1), step(r, 2)]),
      depends_on: recs.flatMap((r) => [
        { repo: 'alpha', item: `${r}-T02`, target: `${r}-T01`, file: `docs/work/tasks/${r}-T02.json` },
        { repo: 'alpha', item: r, target: `${r}-T01`, file: `docs/work/records/${r}.md` },
      ]),
      prs: recs.flatMap((r, i) => [
        {
          repo: 'alpha',
          item: `${r}-T01`,
          number: 2 * i + 1,
          state: 'merged',
          ci: 'success',
          merged_at: '2026-12-01T00:00:00Z',
        },
        { repo: 'alpha', item: `${r}-T02`, number: 2 * i + 2, state: 'open', ci: null },
      ]),
      problems: [],
    },
  );
  return db;
}

// full-table passes: array methods called on an array at least as long as the record count
function passes(n, fn) {
  const methods = ['filter', 'find', 'some', 'every'];
  const saved = methods.map((m) => Array.prototype[m]);
  let count = 0;
  methods.forEach((m, i) => {
    Array.prototype[m] = function (...a) {
      if (this.length >= n) count++;
      return saved[i].apply(this, a);
    };
  });
  try {
    fn();
  } finally {
    methods.forEach((m, i) => (Array.prototype[m] = saved[i]));
  }
  return count;
}

const tools = [
  ['work_graph', { repo: 'alpha' }],
  ['work_graph', {}],
  ['waiting_on_me', {}],
  ['project_health', {}],
  ['gap_review', {}],
];

test('the full-table passes of an answer do not grow with the number of nodes', (t) => {
  for (const [name, args] of tools) {
    const small = cache(t, 300),
      large = cache(t, 600);
    const a = passes(300, () => answer(small, name, args, NOW));
    const b = passes(600, () => answer(large, name, args, NOW));
    assert.equal(b, a, `${name} ${JSON.stringify(args)}: ${a} passes over 300 records, ${b} over 600`);
    assert.ok(a < 60, `${name} ${JSON.stringify(args)}: ${a} passes`);
  }
});

test('each node lists the PRs and each record counts the steps a scan of every row finds', (t) => {
  const db = cache(t, 50);
  const c = load(db);
  const g = answer(db, 'work_graph', { repo: 'alpha' }, NOW);
  for (const n of g.nodes) {
    const want = c.prs
      .filter((p) => p.repo === n.repo && p.item === n.id.slice(n.repo.length + 1))
      .map((p) => ({ number: p.number, state: p.state, ci: p.ci }));
    assert.deepEqual(n.prs, want, n.id);
  }
  for (const r of g.records) {
    const own = c.steps.filter((s) => s.repo === r.repo && s.parent === r.recordId);
    assert.equal(r.steps, own.length, r.id);
    assert.equal(r.stepsDone, own.filter((s) => s.status === 'closed').length, r.id);
  }
  const owner = answer(db, 'waiting_on_me', {}, NOW);
  assert.equal(owner.steps.length, 50);
  for (const s of owner.steps) assert.deepEqual(s.dependsOn, [`${s.id.slice(0, 6)}-T01`], s.id);
});
