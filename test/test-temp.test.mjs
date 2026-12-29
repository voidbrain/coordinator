// B-047-T01: a test process leaves no folder behind. Run with: npm test.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const preload = fileURLToPath(new URL('../tools/test-temp.mjs', import.meta.url));

test('test process temp folder is shared by temp variables and removed on exit', () => {
  const child = spawnSync(
    process.execPath,
    [
      '--import',
      preload,
      '--input-type=module',
      '-e',
      'console.log(JSON.stringify({tmpdir: process.env.TMPDIR, tmp: process.env.TMP, temp: process.env.TEMP}))',
    ],
    { encoding: 'utf8' },
  );

  assert.equal(child.status, 0, child.stderr);
  const paths = JSON.parse(child.stdout.trim());
  assert.ok(paths.tmpdir);
  assert.equal(paths.tmp, paths.tmpdir);
  assert.equal(paths.temp, paths.tmpdir);
  assert.equal(existsSync(paths.tmpdir), false);
});
