// B-033-T02: a copy left by a rebuild a restart cut short goes while serve runs, not only when it starts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sweepStaleCopies } from '../src/live-index.mjs';

const DAY = 24 * 60 * 60 * 1000;

test('a copy older than a day that appears while the service runs is removed; a younger one stays', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'stale-copies-running-'));
  const db = join(dir, 'index.sqlite');
  writeFileSync(db, 'invented cache');
  const stop = sweepStaleCopies(db, () => {}, 20);
  t.after(() => {
    stop();
    rmSync(dir, { recursive: true, force: true });
  });
  const old = 'index.sqlite.00000000-0000-4000-8000-000000000001.next';
  const fresh = 'index.sqlite.00000000-0000-4000-8000-000000000002.next';
  for (const f of [old, `${old}-journal`, fresh]) writeFileSync(join(dir, f), 'invented');
  const twoDaysAgo = new Date(Date.now() - 2 * DAY);
  for (const f of [old, `${old}-journal`]) utimesSync(join(dir, f), twoDaysAgo, twoDaysAgo);
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline && readdirSync(dir).includes(old)) await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual(readdirSync(dir).sort(), ['index.sqlite', fresh]);
});

// Review of #517: a timer's error ends the process, so a log that cannot be written must not leave the sweep.
test('a log that cannot be written stops neither the sweep nor the service', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'stale-copies-log-'));
  const db = join(dir, 'index.sqlite');
  const twoDaysAgo = new Date(Date.now() - 2 * DAY);
  const folder = join(dir, 'index.sqlite.00000000-0000-4000-8000-000000000001.next');
  mkdirSync(folder); // an entry that cannot be removed, so it is logged
  utimesSync(folder, twoDaysAgo, twoDaysAgo);
  let looks = 0;
  const stop = sweepStaleCopies(
    db,
    () => {
      looks++;
      throw Error('no space left');
    },
    20,
  );
  t.after(() => {
    stop();
    rmSync(dir, { recursive: true, force: true });
  });
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline && looks < 2) await new Promise((r) => setTimeout(r, 20));
  assert.ok(looks >= 2, `the sweep looked ${looks} times`);
});
