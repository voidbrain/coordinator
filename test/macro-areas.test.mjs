// F-038-T01: the solution's macro-areas: docs/macro-areas.json maps each component area (repo:area, else the
// repository's fallback) to one of five; work_graph nodes carry it, and a node with none is a problem. Invented data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildWorkGraph } from '../src/work-graph.mjs';
import { parseMacroAreas, macroAreaOf } from '../src/macro-areas.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { cache } from './fixture-cache.mjs';
import { localReader } from '../src/health.mjs';
import { addAreas } from '../src/areas.mjs';
import { answer } from '../src/read-tools.mjs';

const map = parseMacroAreas(
  JSON.stringify({
    macroAreas: [
      { id: 'ui', title: 'UI' },
      { id: 'ops', title: 'Ops' },
    ],
    repositories: { alpha: 'ops' },
    areas: { 'alpha:screens': 'ui', 'beta:screens': 'ui' },
  }),
);

test('F-038-T01: an area maps by its own entry, else its repository, else none', () => {
  assert.equal(macroAreaOf(map, 'alpha', 'screens'), 'ui');
  assert.equal(macroAreaOf(map, 'alpha', 'jobs'), 'ops');
  assert.equal(macroAreaOf(map, 'beta', 'jobs'), null);
  assert.equal(macroAreaOf(null, 'alpha', 'screens'), null);
});

test('F-038-T01: the file is refused when it names an unknown macro-area or a bad key', () => {
  const base = { macroAreas: [{ id: 'ui', title: 'UI' }] };
  assert.match(parseMacroAreas('{').problem, /not valid JSON/);
  assert.match(parseMacroAreas(JSON.stringify({ macroAreas: [] })).problem, /must be a list/);
  assert.match(
    parseMacroAreas(JSON.stringify({ ...base, areas: { 'alpha:x': 'nope' } })).problem,
    /unknown macro-area nope/,
  );
  assert.match(parseMacroAreas(JSON.stringify({ ...base, areas: { alpha: 'ui' } })).problem, /not a valid key/);
  assert.match(
    parseMacroAreas(
      JSON.stringify({
        macroAreas: [
          { id: 'ui', title: 'UI' },
          { id: 'ui', title: 'Again' },
        ],
      }),
    ).problem,
    /unique id/,
  );
});

const SHA = 'c'.repeat(40);
const src = (repo) => ({
  repo,
  owner_name: `example/${repo}`,
  ref: 'main',
  commit_sha: SHA,
  read_at: '2026-12-07T12:00:00.000Z',
  layout: 'source-owned',
});
const rec = (repo, id) => ({
  repo,
  id,
  kind: 'F',
  title: id,
  status: 'Open',
  priority: 'P2',
  effort: 'Small',
  human_action: 'No',
  next: null,
  file: `docs/work/records/${id}.md`,
  archived: 0,
});
const step = (repo, id, areas) => ({
  repo,
  id,
  parent: id.slice(0, 5),
  title: id,
  status: 'planned',
  owner_kind: null,
  agent_hours: 1,
  owner_hours: null,
  file: `docs/work/tasks/${id}.json`,
  runner: null,
  areas: areas ? JSON.stringify(areas) : null,
});

test('F-038-T01: work_graph nodes carry their macro-area; an area with none is a problem', () => {
  const g = buildWorkGraph({
    sources: [src('alpha'), src('beta')],
    records: [rec('alpha', 'F-001'), rec('beta', 'F-002')],
    steps: [step('alpha', 'F-001-T01', ['screens']), step('alpha', 'F-001-T02'), step('beta', 'F-002-T01', ['jobs'])],
    depends: [],
    prs: [],
    problems: [],
    macroAreas: map,
  });
  const by = Object.fromEntries(g.nodes.map((n) => [n.id, n.macroArea]));
  assert.deepEqual(by, { 'alpha:F-001-T01': 'ui', 'alpha:F-001-T02': 'ops', 'beta:F-002-T01': null });
  assert.ok(g.problems.some((p) => p.kind === 'no-macro-area' && /beta:jobs/.test(p.message)));
  assert.ok(!g.problems.some((p) => p.kind === 'no-macro-area' && /alpha/.test(p.message)));
});

test('F-038-T01: without the file every node has macroArea null and no problem is raised', () => {
  const g = buildWorkGraph({
    sources: [src('alpha')],
    records: [rec('alpha', 'F-001')],
    steps: [step('alpha', 'F-001-T01')],
    depends: [],
    prs: [],
    problems: [],
  });
  assert.equal(g.nodes[0].macroArea, null);
  assert.ok(!g.problems.some((p) => p.kind === 'no-macro-area'));
});

test('F-038-T01: the real file parses and gives every solution repository a fallback', () => {
  const real = parseMacroAreas(readFileSync('docs/macro-areas.json', 'utf8'));
  assert.equal(real.problem, undefined);
  assert.equal(real.macroAreas.length, 5);
  const m = JSON.parse(readFileSync('.solution.json', 'utf8'));
  for (const id of [m.id, ...m.repositories.map((r) => r.id)])
    assert.ok(real.repositories[id], `${id} has no fallback`);
  for (const a of JSON.parse(readFileSync('docs/areas.json', 'utf8')).areas)
    assert.ok(macroAreaOf(real, m.id, a.id), `${m.id}:${a.id} has no macro-area`);
});

// The join: the coordinator's file is read into the index and served on work_graph nodes.

test('F-038-T01: docs/macro-areas.json is read into the index and served on work_graph nodes', async (t) => {
  const db = cache(t);
  const d = new DatabaseSync(db);
  d.prepare('UPDATE steps SET areas = ? WHERE repo = ? AND id = ?').run('["core"]', 'alpha', 'F-001-T01');
  d.close();
  const dir = mkdtempSync(join(tmpdir(), 'macro '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const files = {
    '.solution.json': JSON.stringify({ id: 'alpha' }),
    'docs/areas.json': JSON.stringify({ areas: [{ id: 'core', title: 'Invented core' }] }),
    'docs/macro-areas.json': JSON.stringify({
      macroAreas: [
        { id: 'ui', title: 'UI' },
        { id: 'ops', title: 'Ops' },
      ],
      repositories: { alpha: 'ops' },
      areas: { 'alpha:core': 'ui' },
    }),
  };
  for (const [p, text] of Object.entries(files)) {
    mkdirSync(join(dir, p, '..'), { recursive: true });
    writeFileSync(join(dir, p), text);
  }
  const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' }).trim();
  git('init', '-q', '-b', 'main');
  git('add', '.');
  git('-c', 'user.name=f', '-c', 'user.email=f@example.invalid', 'commit', '-qm', 'fixture');
  await addAreas(db, 'alpha', () => localReader(dir, git('rev-parse', 'HEAD')));
  const g = answer(db, 'work_graph', {}, new Date('2026-12-07T00:00:00Z'));
  const alpha = g.nodes.filter((n) => n.repo === 'alpha');
  assert.equal(alpha.find((n) => n.id === 'alpha:F-001-T01').macroArea, 'ui');
  assert.ok(alpha.filter((n) => n.id !== 'alpha:F-001-T01').every((n) => n.macroArea === 'ops'));
  assert.ok(g.nodes.filter((n) => n.repo !== 'alpha').every((n) => n.macroArea === null));
  assert.ok(g.problems.some((p) => /has no macro-area/.test(typeof p === 'string' ? p : p.message)));
});
