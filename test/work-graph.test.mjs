// F-026-T02, F-026-T03, F-026-T04: work graph computation (critical path, slack, lanes, areas, reorder constraints,
// gaps, problems, Workshop queries), additive `work_graph` MCP read tool, and live screen "Critical path" section.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { A, B, cache } from './fixture-cache.mjs';
import { buildWorkGraph } from '../src/work-graph.mjs';
import { answer, load, TOOLS, VERSION } from '../src/read-tools.mjs';
import { mcpServer } from '../src/mcp.mjs';
import { screen } from '../src/screen.mjs';

const SHA = 'c'.repeat(40);
const src = (repo, layout = 'source-owned', sha = SHA) => ({
  repo,
  owner_name: `example/${repo}`,
  ref: 'main',
  commit_sha: sha,
  read_at: '2026-12-01T12:00:00.000Z',
  layout,
});
const rec = (repo, id, status = 'Open', extra = {}) => ({
  repo,
  id,
  kind: id[0],
  title: `Record ${id}`,
  status,
  priority: 'P2',
  effort: 'Small',
  human_action: 'No',
  next: null,
  file: `docs/work/records/${id}.md`,
  archived: 0,
  ...extra,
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

function makeCache(sources, records, steps, depends = [], problems = []) {
  return { sources, records, steps, depends, prs: [], problems };
}

test('F-026-T02: chain computes critical path, zero slack, and transitive mustFollow/mustPrecede', () => {
  const g = buildWorkGraph(
    makeCache(
      [src('alpha')],
      [rec('alpha', 'F-001')],
      [
        step('alpha', 'F-001-T01', { agent_hours: 2 }),
        step('alpha', 'F-001-T02', { agent_hours: 3 }),
        step('alpha', 'F-001-T03', { agent_hours: 1 }),
      ],
      [dep('alpha', 'F-001-T02', 'F-001-T01'), dep('alpha', 'F-001-T03', 'F-001-T02')],
    ),
  );
  assert.equal(g.totalHours, 6);
  assert.equal(g.partial, false);
  assert.deepEqual(g.criticalPath, ['alpha:F-001-T01', 'alpha:F-001-T02', 'alpha:F-001-T03']);
  assert.equal(g.edges.length, 2);
  const byId = new Map(g.nodes.map((n) => [n.id, n]));
  assert.equal(byId.get('alpha:F-001-T01').slack, 0);
  assert.equal(byId.get('alpha:F-001-T01').onCriticalPath, true);
  assert.equal(byId.get('alpha:F-001-T01').state, 'available');
  assert.deepEqual(byId.get('alpha:F-001-T01').mustFollow, []);
  assert.deepEqual(byId.get('alpha:F-001-T01').mustPrecede, ['alpha:F-001-T02', 'alpha:F-001-T03']);
  assert.equal(byId.get('alpha:F-001-T03').state, 'locked');
  assert.deepEqual(byId.get('alpha:F-001-T03').mustFollow, ['alpha:F-001-T01', 'alpha:F-001-T02']);
  assert.deepEqual(byId.get('alpha:F-001-T03').mustPrecede, []);
  // No dates or PERT fields anywhere in the output.
  const text = JSON.stringify(g);
  assert.doesNotMatch(text, /startDate|endDate|optimistic|pessimistic|probability/i);
});

test('F-026-T02: diamond marks longer branch critical and gives shorter branch exact slack', () => {
  const g = buildWorkGraph(
    makeCache(
      [src('alpha')],
      [rec('alpha', 'F-001')],
      [
        step('alpha', 'F-001-T01', { agent_hours: 1 }),
        step('alpha', 'F-001-T02', { agent_hours: 4 }),
        step('alpha', 'F-001-T03', { agent_hours: 1 }),
        step('alpha', 'F-001-T04', { agent_hours: 2 }),
      ],
      [
        dep('alpha', 'F-001-T02', 'F-001-T01'),
        dep('alpha', 'F-001-T03', 'F-001-T01'),
        dep('alpha', 'F-001-T04', 'F-001-T02'),
        dep('alpha', 'F-001-T04', 'F-001-T03'),
      ],
    ),
  );
  assert.equal(g.totalHours, 7);
  const byId = new Map(g.nodes.map((n) => [n.id, n]));
  assert.equal(byId.get('alpha:F-001-T02').onCriticalPath, true);
  assert.equal(byId.get('alpha:F-001-T02').slack, 0);
  assert.equal(byId.get('alpha:F-001-T03').onCriticalPath, false);
  assert.equal(byId.get('alpha:F-001-T03').slack, 3);
  assert.deepEqual(g.criticalPath, ['alpha:F-001-T01', 'alpha:F-001-T02', 'alpha:F-001-T04']);
});

test('F-026-T02: two equal paths are both critical', () => {
  const g = buildWorkGraph(
    makeCache(
      [src('alpha')],
      [rec('alpha', 'F-001')],
      [
        step('alpha', 'F-001-T01', { agent_hours: 1 }),
        step('alpha', 'F-001-T02', { agent_hours: 3 }),
        step('alpha', 'F-001-T03', { agent_hours: 3 }),
        step('alpha', 'F-001-T04', { agent_hours: 1 }),
      ],
      [
        dep('alpha', 'F-001-T02', 'F-001-T01'),
        dep('alpha', 'F-001-T03', 'F-001-T01'),
        dep('alpha', 'F-001-T04', 'F-001-T02'),
        dep('alpha', 'F-001-T04', 'F-001-T03'),
      ],
    ),
  );
  assert.equal(g.totalHours, 5);
  const byId = new Map(g.nodes.map((n) => [n.id, n]));
  for (const id of ['alpha:F-001-T01', 'alpha:F-001-T02', 'alpha:F-001-T03', 'alpha:F-001-T04']) {
    assert.equal(byId.get(id).onCriticalPath, true);
    assert.equal(byId.get(id).slack, 0);
  }
});

test('F-026-T02: closed prerequisite is shown done (not scheduled) with actualHours preserved, never feeding estimate', () => {
  const g = buildWorkGraph(
    makeCache(
      [src('alpha')],
      [rec('alpha', 'F-001')],
      [
        step('alpha', 'F-001-T01', { status: 'closed', agent_hours: 0, actual_hours: 1.5 }),
        step('alpha', 'F-001-T02', { status: 'planned', agent_hours: 2 }),
      ],
      [dep('alpha', 'F-001-T02', 'F-001-T01')],
    ),
  );
  const byId = new Map(g.nodes.map((n) => [n.id, n]));
  const done = byId.get('alpha:F-001-T01');
  const open = byId.get('alpha:F-001-T02');
  assert.equal(done.state, 'done');
  assert.equal(done.actualHours, 1.5);
  assert.equal(done.onCriticalPath, false);
  assert.equal(done.slack, null);
  assert.equal(open.state, 'available');
  assert.equal(open.remainingHours, 2);
  assert.equal(open.onCriticalPath, true);
  assert.equal(g.totalHours, 2);
});

test('F-026-T02: unestimated step, record without steps, cycle, unknown ref, unreadable repo and cross-repo edge', () => {
  const g = buildWorkGraph(
    makeCache(
      [src('alpha'), src('beta'), src('gamma', 'unreadable', null)],
      [rec('alpha', 'F-001'), rec('alpha', 'F-002'), rec('beta', 'F-003')],
      [
        step('alpha', 'F-001-T01', { agent_hours: null, owner_hours: null }),
        step('alpha', 'F-001-T02', { agent_hours: 2, runner: 'night', areas: '["work-graph","api"]' }),
        step('alpha', 'F-001-T03', { agent_hours: 1 }),
        step('alpha', 'F-001-T04', { agent_hours: 1 }),
        step('alpha', 'F-001-T05', { agent_hours: 1 }),
        step('alpha', 'F-001-T06', { agent_hours: 1 }),
        step('beta', 'F-003-T01', { owner_kind: 'decision', owner_hours: 0.5, agent_hours: 0 }),
      ],
      [
        dep('alpha', 'F-001-T02', 'beta:F-003-T01'), // cross-repo
        dep('alpha', 'F-001-T03', 'F-001-T04'), // cycle
        dep('alpha', 'F-001-T04', 'F-001-T03'),
        dep('alpha', 'F-001-T05', 'F-999-T01'), // unknown ref
        dep('alpha', 'F-001-T06', 'gamma:F-001-T01'), // unreadable repo
      ],
      [{ repo: 'gamma', file: null, message: 'HTTP 404' }],
    ),
  );
  const byId = new Map(g.nodes.map((n) => [n.id, n]));
  assert.equal(g.partial, true);
  // Missing estimate flagged, never counted as zero.
  assert.equal(byId.get('alpha:F-001-T01').estimateMissing, true);
  assert.equal(byId.get('alpha:F-001-T01').remainingHours, null);
  assert.equal(byId.get('alpha:F-001-T01').slack, null);
  assert.ok(g.gaps.missingEstimate.includes('alpha:F-001-T01'));
  // Record without steps is a node and flagged in gaps.
  assert.equal(byId.get('alpha:F-002').kind, 'record');
  assert.ok(g.gaps.recordsWithoutSteps.includes('alpha:F-002'));
  // Cross-repo edge + lane from runner + areas parsed.
  assert.ok(g.edges.some((e) => e.from === 'beta:F-003-T01' && e.to === 'alpha:F-001-T02'));
  assert.equal(byId.get('alpha:F-001-T02').lane, 'night');
  assert.deepEqual(byId.get('alpha:F-001-T02').areas, ['work-graph', 'api']);
  assert.equal(byId.get('beta:F-003-T01').lane, 'owner');
  // Problems: cycle, unknown ref, unreadable repo.
  assert.ok(g.problems.some((p) => p.kind === 'cycle' && p.nodes.includes('alpha:F-001-T03')));
  assert.ok(g.problems.some((p) => p.kind === 'unknown-reference' && p.target === 'alpha:F-999-T01'));
  assert.ok(g.problems.some((p) => p.kind === 'unreadable-repository' && p.repo === 'gamma'));
  assert.ok(g.gaps.danglingPrerequisites.some((d) => d.from === 'alpha:F-001-T05'));
  assert.ok(g.gaps.brokenChains.some((b) => b.from === 'alpha:F-001-T06'));
  // Workshop filters & goal "time to reach it".
  const toTarget = buildWorkGraph(
    makeCache(
      [src('alpha'), src('beta')],
      [rec('alpha', 'F-001'), rec('beta', 'F-003')],
      [
        step('alpha', 'F-001-T02', { agent_hours: 2, runner: 'night', areas: '["work-graph"]' }),
        step('beta', 'F-003-T01', { owner_kind: 'decision', owner_hours: 0.5, agent_hours: 0 }),
      ],
      [dep('alpha', 'F-001-T02', 'beta:F-003-T01')],
    ),
    { target: 'alpha:F-001-T02' },
  );
  assert.equal(toTarget.goal.target, 'alpha:F-001-T02');
  assert.equal(toTarget.goal.agentHours, 2);
  assert.equal(toTarget.goal.ownerHours, 0.5);
  assert.deepEqual(toTarget.goal.criticalPath, ['beta:F-003-T01', 'alpha:F-001-T02']);
});

test('F-026-T03: work_graph MCP tool is additive (version stays 1, existing tools unchanged) and works over HTTP', async (t) => {
  const db = cache(t);
  assert.equal(VERSION, 1);
  assert.ok(TOOLS.some((x) => x.name === 'work_graph' && x.annotations.readOnlyHint === true));
  // Existing tools keep their exact shape.
  assert.equal(answer(db, 'record_lookup', { ref: 'alpha:F-001' }).item.id, 'F-001');
  assert.equal(answer(db, 'waiting_on_me', {}).steps[0].id, 'F-001-T02');
  assert.equal(answer(db, 'blocked_by', { ref: 'beta:F-003-T01' }).items.length, 2);

  const s = mcpServer(db, undefined, 'invented-token');
  await new Promise((resolve) => s.listen(0, '127.0.0.1', resolve));
  t.after(() => s.close());
  const url = `http://127.0.0.1:${s.address().port}/mcp`;
  const rpc = async (method, params = {}) =>
    (
      await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer invented-token' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      })
    ).json();

  const call = (await rpc('tools/call', { name: 'work_graph', arguments: {} })).result;
  assert.equal(call.isError, undefined);
  assert.deepEqual(JSON.parse(call.content[0].text), call.structuredContent);
  const g = call.structuredContent;
  assert.equal(g.version, 1);
  assert.equal(g.snapshot, '2026-11-27T09:05:00.000Z'); // F-030-T03: the newest repository update
  assert.ok(g.nodes.some((n) => n.id === 'alpha:F-001-T02' && n.source.url.includes(`/blob/${A}/`)));
  assert.ok(g.problems.some((p) => p.kind === 'unreadable-repository' && p.repo === 'gamma'));

  const filtered = (await rpc('tools/call', { name: 'work_graph', arguments: { repo: 'beta' } })).result;
  assert.equal(filtered.isError, undefined);
  assert.ok(filtered.structuredContent.nodes.every((n) => n.repo === 'beta'));
  assert.ok(
    filtered.structuredContent.nodes.some((n) => n.id === 'beta:F-003-T02' && n.source.url.includes(`/blob/${B}/`)),
  );
});

test('F-026-T04: live screen renders a text-only Critical path section with slack, links, problems and empty state', (t) => {
  const html = screen(cache(t), '');
  assert.match(html, /<h2>Critical path<\/h2>/);
  const cp = html.slice(html.indexOf('<h2>Critical path</h2>'), html.indexOf('<h2>Waiting'));
  assert.match(cp, /beta:F-003-T02/);
  assert.match(cp, /alpha:F-001-T02/);
  assert.match(cp, /gamma/);
  assert.doesNotMatch(cp, /<svg/i);

  // Empty graph state.
  const dir = mkdtempSync(join(tmpdir(), 'empty-graph-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const emptyDb = join(dir, 'empty.sqlite');
  write(emptyDb, 'empty', src('empty'), { records: [], steps: [], depends_on: [], prs: [], problems: [] });
  const emptyHtml = screen(emptyDb, '');
  assert.match(emptyHtml, /<h2>Critical path<\/h2>/);
  assert.match(emptyHtml.slice(emptyHtml.indexOf('<h2>Critical path</h2>')), /None\./);
});

test('F-026-T02: load(db) works with buildWorkGraph directly', (t) => {
  const g = buildWorkGraph(load(cache(t)));
  assert.ok(g.nodes.length >= 3);
  assert.ok(g.criticalPath.length >= 1);
});

// F-033-T12: each open node carries its earliest start: the hours of unfinished work on its longest chain of
// prerequisites (0: it can start now), and whether a prerequisite has no estimate, so the hours are a floor.
test('F-033-T12: earliest start is the longest chain of unfinished prerequisites; a done step has none', () => {
  const g = buildWorkGraph(
    makeCache(
      [src('alpha')],
      [rec('alpha', 'F-001')],
      [
        step('alpha', 'F-001-T01', { agent_hours: 1 }),
        step('alpha', 'F-001-T02', { agent_hours: 4 }),
        step('alpha', 'F-001-T03', { agent_hours: 1 }),
        step('alpha', 'F-001-T04', { agent_hours: 2 }),
        step('alpha', 'F-001-T05', { agent_hours: null }),
        step('alpha', 'F-001-T06', { agent_hours: 1 }),
        step('alpha', 'F-001-T07', { status: 'closed', agent_hours: 9 }),
        step('alpha', 'F-001-T08', { agent_hours: 1 }),
      ],
      [
        dep('alpha', 'F-001-T02', 'F-001-T01'),
        dep('alpha', 'F-001-T03', 'F-001-T01'),
        dep('alpha', 'F-001-T04', 'F-001-T02'),
        dep('alpha', 'F-001-T04', 'F-001-T03'),
        dep('alpha', 'F-001-T06', 'F-001-T05'),
        dep('alpha', 'F-001-T08', 'F-001-T07'),
      ],
    ),
  );
  const at = (id) => {
    const n = g.nodes.find((x) => x.id === `alpha:${id}`);
    return [n.earliestStart, n.earliestStartAtLeast];
  };
  assert.deepEqual(at('F-001-T01'), [0, false]);
  assert.deepEqual(at('F-001-T03'), [1, false]);
  assert.deepEqual(at('F-001-T04'), [5, false]);
  // An unestimated prerequisite counts as nothing, so the start is a floor.
  assert.deepEqual(at('F-001-T06'), [0, true]);
  // Closed work never delays: the dependent starts now; the closed step itself has no start.
  assert.deepEqual(at('F-001-T08'), [0, false]);
  assert.deepEqual(at('F-001-T07'), [null, false]);
});

test('F-033-T18: a step that only waits for verification counts no remaining work and holds nothing back', () => {
  const g = buildWorkGraph(
    makeCache(
      [src('alpha')],
      [rec('alpha', 'F-001')],
      [
        step('alpha', 'F-001-T01', { status: 'implemented', agent_hours: 5 }),
        step('alpha', 'F-001-T02', { agent_hours: 2 }),
      ],
      [dep('alpha', 'F-001-T02', 'F-001-T01')],
    ),
  );
  const at = (id) => g.nodes.find((n) => n.id === `alpha:${id}`);
  assert.equal(at('F-001-T01').remainingHours, 0, 'implemented: nothing left to do');
  assert.equal(at('F-001-T01').estimateMissing, false);
  assert.equal(at('F-001-T02').state, 'available', 'what waits on it can start');
  assert.equal(at('F-001-T02').earliestStart, 0);
  assert.equal(g.totalHours, 2, 'the critical path counts only the work still to do');
});
