// F-067-T13: docs/SOLUTION.md types no version; a figure read on a date is wrong a week later.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const TYPED_FIGURE = /\bread \d{4}-\d{2}-\d{2}|\(latest v?\d/g;

test('the detector finds a dated read and a typed latest', () => {
  assert.equal('pinned, read 2030-01-02: a 1.0.0'.match(TYPED_FIGURE)?.length, 1);
  assert.equal('`pkg` (latest v1.2.3)'.match(TYPED_FIGURE)?.length, 1);
  assert.equal('in each `package.json` on `main`'.match(TYPED_FIGURE), null);
});

test('docs/SOLUTION.md has no "read <date>" or "latest v…" figure', () => {
  const page = readFileSync(new URL('../docs/SOLUTION.md', import.meta.url), 'utf8');
  assert.deepEqual(page.match(TYPED_FIGURE) ?? [], []);
});
