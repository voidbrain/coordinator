// F-029-T03: the one-time backfill of merged PRs from each repository's closed-PR history, against a fake GitHub.
/* global Response */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { backfillMerged } from '../src/merged-prs.mjs';

const now = new Date('2026-12-02T12:00:00Z');
const list = [{ repo: 'alpha', ownerName: 'invented/alpha' }];
const pr = (number, day, merged = true) => ({
  number,
  updated_at: `2026-${day}T10:00:00Z`,
  merged_at: merged ? `2026-${day}T09:00:00Z` : null,
});
// Page 1 is full (100 PRs, newest first); page 2 crosses the cutoff, so page 3 is never asked.
const page1 = Array.from({ length: 100 }, (_, i) => pr(300 - i, '11-20', i % 10 !== 0));
const page2 = [pr(150, '10-01'), pr(149, '08-01'), pr(148, '07-01')];

function fakeGitHub(remaining = 5000) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, auth: init?.headers?.Authorization });
    const headers = { 'x-ratelimit-remaining': String(remaining) };
    if (url.endsWith('/rate_limit'))
      return new Response(JSON.stringify({ resources: { core: { remaining } } }), { headers });
    const page = Number(new URL(url).searchParams.get('page'));
    return new Response(JSON.stringify(page === 1 ? page1 : page === 2 ? page2 : []), { headers });
  };
  return { fetch, calls };
}

function tempDb(t) {
  const dir = mkdtempSync(join(tmpdir(), 'backfill-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return join(dir, 'index.sqlite');
}
const rows = (db) => {
  const d = new DatabaseSync(db);
  try {
    return d
      .prepare('SELECT number FROM merged_prs ORDER BY number')
      .all()
      .map((r) => r.number);
  } finally {
    d.close();
  }
};

test('backfill fills merged_prs from the closed-PR history back to the cutoff, once', async (t) => {
  const db = tempDb(t);
  const gh = fakeGitHub();
  const first = await backfillMerged({ db, list, token: 'invented', fetch: gh.fetch, days: 92, now });
  assert.equal(first.added, 91); // 90 merged on page 1, #150 on page 2; #149 and #148 are before the cutoff
  assert.ok(rows(db).includes(150) && !rows(db).includes(149));
  const pulls = gh.calls.filter((c) => c.url.includes('/pulls?'));
  assert.equal(pulls.length, 2);
  assert.match(pulls[0].url, /state=closed&sort=updated&direction=desc&per_page=100&page=1/);
  assert.equal(pulls[0].auth, 'Bearer invented');
  const again = await backfillMerged({ db, list, token: 'invented', fetch: fakeGitHub().fetch, days: 92, now });
  assert.equal(again.added, 0);
  assert.equal(rows(db).length, 91);
});

test('backfill stops cleanly when fewer than 1,000 API calls remain', async (t) => {
  const db = tempDb(t);
  const gh = fakeGitHub(999);
  const out = await backfillMerged({ db, list, token: 'invented', fetch: gh.fetch, days: 92, now });
  assert.equal(out.added, 0);
  assert.match(out.stopped, /999/);
  assert.equal(gh.calls.filter((c) => c.url.includes('/pulls?')).length, 0);
});
