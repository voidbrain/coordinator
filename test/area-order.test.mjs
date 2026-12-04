// F-035-T08: the reorder job rewrites the solution area order (docs/solution-areas.json), so the owner can drag areas
// in the Workshop (nerv:F-164-T26). show-areas prints the order and its base; propose-areas checks a proposal against
// that base and keeps every area exactly once with its note. Read-only on git, like propose and propose-positions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { areaOrderBase, proposeAreaOrder } from '../src/areas.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const ORDER =
  '{\n  "items": [\n    { "ref": "alpha:core", "note": "first" },\n    { "ref": "beta:core" },\n    { "ref": "alpha:docs" }\n  ]\n}\n';

test('propose-areas rewrites the area order and keeps the notes', () => {
  const r = proposeAreaOrder({
    content: ORDER,
    base: areaOrderBase(ORDER),
    refs: ['beta:core', 'alpha:core', 'alpha:docs'],
  });
  assert.equal(r.ok, true);
  assert.equal(
    r.content,
    '{\n  "items": [\n    { "ref": "beta:core" },\n    { "ref": "alpha:core", "note": "first" },\n    { "ref": "alpha:docs" }\n  ]\n}\n',
  );
  assert.deepEqual(r.moves, [
    { ref: 'beta:core', from: 2, to: 1 },
    { ref: 'alpha:core', from: 1, to: 2 },
  ]);
  assert.equal(r.title, 'Reorder solution areas: beta:core 2→1, alpha:core 1→2');
  assert.equal(r.base, areaOrderBase(r.content));
});

test('an unchanged area order has no title and no moves', () => {
  const r = proposeAreaOrder({
    content: ORDER,
    base: areaOrderBase(ORDER),
    refs: ['alpha:core', 'beta:core', 'alpha:docs'],
  });
  assert.deepEqual([r.ok, r.title, r.moves], [true, null, []]);
});

test('propose-areas refuses a stale base and a proposal that drops, adds or repeats an area', () => {
  const base = areaOrderBase(ORDER);
  const refuse = (refs, b = base) => proposeAreaOrder({ content: ORDER, base: b, refs }).message;
  assert.equal(
    refuse(['alpha:core', 'beta:core', 'alpha:docs'], 'f'.repeat(64)),
    'the area order changed since the card loaded it; reload it and try again',
  );
  assert.equal(refuse(['alpha:core', 'beta:core']), 'the proposal drops alpha:docs; a reorder keeps every area');
  assert.equal(
    refuse(['alpha:core', 'beta:core', 'alpha:docs', 'gamma:x']),
    'unknown area gamma:x in the proposed order',
  );
  assert.equal(
    refuse(['alpha:core', 'alpha:core', 'beta:core', 'alpha:docs']),
    'alpha:core listed twice in the proposed order',
  );
  assert.equal(refuse('alpha:core'), 'write the proposed order as a list of <repo>:<area>');
});

test('the reorder CLI shows and proposes the area order', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'area-order '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'docs'));
  writeFileSync(join(dir, '.solution.json'), JSON.stringify({ id: 'alpha', repositories: [{ id: 'beta' }] }));
  writeFileSync(join(dir, 'docs/solution-order.json'), '{"items": []}');
  writeFileSync(join(dir, 'docs/solution-areas.json'), ORDER);
  const run = (...args) => {
    try {
      return execFileSync('node', [join(root, 'tools/reorder.mjs'), ...args, '--checkout', dir], { encoding: 'utf8' });
    } catch (e) {
      return e.stdout;
    }
  };
  const shown = JSON.parse(run('show-areas'));
  assert.deepEqual(shown, {
    ok: true,
    items: [
      { ref: 'alpha:core', note: 'first' },
      { ref: 'beta:core', note: '' },
      { ref: 'alpha:docs', note: '' },
    ],
    base: areaOrderBase(ORDER),
  });
  const file = join(dir, 'refs.json');
  writeFileSync(file, JSON.stringify(['alpha:docs', 'alpha:core', 'beta:core']));
  const r = JSON.parse(run('propose-areas', '--refs-file', file, '--base', shown.base));
  assert.deepEqual([r.ok, r.title], [true, 'Reorder solution areas: alpha:docs 3→1, alpha:core 1→2, beta:core 2→3']);
  const stale = JSON.parse(run('propose-areas', '--refs-file', file, '--base', 'f'.repeat(64)));
  assert.equal(stale.ok, false);
});
