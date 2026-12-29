// B-055-T03: harness 9 and later name the template as an object with its address; the latest release was unknown for
// every project that did.
import test from 'node:test';
import assert from 'node:assert/strict';
import { templateOf } from '../src/template-name.mjs';

test('the template is read from its address too, so the latest release is known', () => {
  for (const [template, name] of [
    ['example/harness', 'example/harness'],
    [{ path: '../harness', repo: 'https://github.com/example/harness' }, 'example/harness'],
    [{ path: '../harness', repo: 'https://github.com/example/harness.git' }, 'example/harness'],
    [{ path: '../harness' }, null],
    [undefined, null],
  ])
    assert.equal(templateOf({ template }), name);
});
