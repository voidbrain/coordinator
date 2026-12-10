// B-022: a large tool answer is sent once, in structuredContent; its text says where it is. NERV reads the structured
// answer whole and caps a reply at 4 MiB (nerv:B-189), so the whole-solution work_graph sent twice (about 4.3 MB on
// 2026-12-10) could not be read at all.
import test from 'node:test';
import assert from 'node:assert/strict';
import { toolReply } from '../src/mcp.mjs';

test('B-022: a small answer keeps its JSON text beside the structured answer', () => {
  const a = { items: [{ id: 'one' }] };
  const r = toolReply(a);
  assert.equal(r.content[0].text, JSON.stringify(a));
  assert.deepEqual(r.structuredContent, a);
});

test('B-022: a large answer is sent once, in structuredContent, and its text says so', () => {
  const a = { nodes: Array.from({ length: 4000 }, (_, i) => ({ id: `nerv:F-${i}-T01`, title: 'x'.repeat(200) })) };
  const json = JSON.stringify(a);
  assert.ok(json.length > 512 * 1024);
  const r = toolReply(a);
  assert.deepEqual(r.structuredContent, a);
  assert.ok(r.content[0].text.length < 300, r.content[0].text);
  assert.match(r.content[0].text, /structuredContent/);
  assert.ok(JSON.stringify(r).length < json.length * 1.1);
});
