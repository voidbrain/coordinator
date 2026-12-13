// B-030-T01: an aborted rebuild terminates its worker and leaves no copy of the cache, even when the abort comes
// while the copy is being written (review of #368).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rebuildInWorker } from '../src/rebuild-worker.mjs';

test('an aborted rebuild leaves no copy of the cache behind', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'rebuild-worker-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const db = join(dir, 'index.sqlite');
  writeFileSync(db, Buffer.alloc(256 * 1024 * 1024));
  const stop = new AbortController();
  const s = { repo: 'invented', ownerName: 'example/invented', ref: 'main', others: [] };
  const run = rebuildInWorker({ b030: true, db, data: dir, s, merged: [], runs: [], token: '' }, stop.signal);
  setTimeout(() => stop.abort(Error('invented timeout')), 20);
  await assert.rejects(run, /invented timeout/);
  for (let i = 0; i < 50 && readdirSync(dir).some((f) => f.includes('.next')); i++)
    await new Promise((r) => setTimeout(r, 100));
  assert.deepEqual(readdirSync(dir), ['index.sqlite']);
});
