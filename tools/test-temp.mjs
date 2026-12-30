// B-047-T01: preloaded by the test scripts: each test process gets one temporary folder, removed when it ends.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const testTempDir = mkdtempSync(join(tmpdir(), 'coordinator-test-'));
process.env.TMPDIR = testTempDir;
process.env.TMP = testTempDir;
process.env.TEMP = testTempDir;

process.on('exit', () => {
  rmSync(testTempDir, { recursive: true, force: true });
});
