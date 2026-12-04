// F-033-T13: each work_graph node names the PRs its step or record lists, with their state and CI, as the other tools'
// items do, so a consumer such as nerv sorts open work into planned, in PR and done. Neutral invented data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cache } from './fixture-cache.mjs';
import { answer } from '../src/read-tools.mjs';

const NOW = new Date('2026-12-04T00:00:00Z');

test('work_graph nodes carry their PRs with state and CI; a node with none has an empty list', (t) => {
  const g = answer(cache(t), 'work_graph', {}, NOW);
  const node = (id) => g.nodes.find((n) => n.id === id);
  assert.deepEqual(node('alpha:F-001-T01').prs, [{ number: 7, state: 'merged', ci: 'success' }]);
  assert.ok(g.nodes.filter((n) => n.id !== 'alpha:F-001-T01').every((n) => Array.isArray(n.prs) && !n.prs.length));
});
