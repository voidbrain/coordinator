// F-029-T01: work_stats — every open record's status (records with steps too), open steps per status and merged PRs
// per day and week, per repository, from the cache; merged PRs come from the pulls answer the poller already fetches.
/* global Response */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cache } from './fixture-cache.mjs';
import { answer } from '../src/read-tools.mjs';
import { addMerged, mergedOf } from '../src/merged-prs.mjs';
import { poller } from '../src/poller.mjs';

const pulls = [
  { number: 9, merged_at: '2026-11-30T10:00:00Z' },
  { number: 8, merged_at: '2026-11-30T23:59:00Z' },
  { number: 7, merged_at: '2026-11-24T08:00:00Z' },
  { number: 6, merged_at: null },
];

test('mergedOf keeps merged PRs only', () => {
  assert.deepEqual(
    mergedOf(pulls).map((p) => p.number),
    [9, 8, 7],
  );
  assert.deepEqual(mergedOf({ message: 'x' }), []);
});

test('work_stats: open record statuses, open steps per status, merged PRs per day and per week', async (t) => {
  const db = cache(t);
  addMerged(db, 'alpha', mergedOf(pulls));
  addMerged(db, 'alpha', mergedOf(pulls.slice(0, 1))); // a PR seen twice counts once
  const out = answer(db, 'work_stats', { days: 28 }, new Date('2026-12-02T12:00:00Z'));
  assert.deepEqual(out.records, { alpha: { Open: ['F-001'] }, beta: { Open: ['F-003'] } });
  assert.deepEqual(out.steps, { alpha: { planned: 2 }, beta: { planned: 1 } });
  assert.deepEqual(out.merged.alpha, {
    from: '2026-11-24',
    daily: { '2026-11-24': 1, '2026-11-30': 2 },
    weekly: { '2026-11-23': 1, '2026-11-30': 2 },
  });
  assert.equal(out.merged.beta, undefined);
  const one = answer(db, 'work_stats', { repo: 'beta' });
  assert.deepEqual(Object.keys(one.records), ['beta']);
  assert.throws(() => answer(db, 'work_stats', { days: 0 }), /days must be/);
  assert.throws(() => answer(db, 'work_stats', { repo: 'Bad!' }), /repo must be/);
  assert.throws(() => answer(db, 'work_stats', { x: 1 }), /unknown argument x/);
});

test('the poller hands the merged PRs of a changed pulls answer to rebuildOne, with no extra request', async () => {
  const requests = [];
  const fetch = async (url) => {
    requests.push(url);
    const body = url.includes('/pulls') ? JSON.stringify(pulls) : '[]';
    return new Response(body, { status: 200, headers: { ETag: '"v1"' } });
  };
  const got = [];
  const poll = poller({
    list: [{ repo: 'hub', ownerName: 'example/hub', ref: 'main' }],
    token: 't',
    fetch,
    sync: async () => 'a'.repeat(40),
    rebuildOne: async (s, merged) => got.push([s.repo, merged.map((p) => p.number)]),
  });
  await poll();
  assert.equal(requests.length, 2);
  assert.deepEqual(got, [['hub', [9, 8, 7]]]);
});
