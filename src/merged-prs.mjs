// F-029-T01: merged PRs per repository, from the pulls answer the poller already fetches (no extra GitHub request).
// Kept in a `merged_prs` table of the cache beside the builder's tables; rebuildOne copies the cache, so the rows
// accumulate across polls. A full `rebuild` starts a new file and starts the history again.
import { DatabaseSync } from 'node:sqlite';

const ISO = /^\d{4}-\d{2}-\d{2}T/;

// The merged PRs in a GitHub pulls answer; anything else answers none.
export function mergedOf(pulls) {
  if (!Array.isArray(pulls)) return [];
  return pulls
    .filter((p) => Number.isInteger(p?.number) && typeof p.merged_at === 'string' && ISO.test(p.merged_at))
    .map((p) => ({
      number: p.number,
      // F-043-T04: when the PR was opened, for lead time
      created_at: typeof p.created_at === 'string' && ISO.test(p.created_at) ? p.created_at : null,
      merged_at: p.merged_at,
    }));
}

// The table, with the created_at column a cache from before F-043-T04 lacks.
const table = (d) => {
  d.exec('CREATE TABLE IF NOT EXISTS merged_prs (repo, number, merged_at, created_at, PRIMARY KEY (repo, number))');
  if (
    !d
      .prepare('PRAGMA table_info(merged_prs)')
      .all()
      .some((c) => c.name === 'created_at')
  )
    d.exec('ALTER TABLE merged_prs ADD COLUMN created_at');
};

export function addMerged(db, repo, merged) {
  const d = new DatabaseSync(db);
  try {
    table(d);
    const put = d.prepare(
      'INSERT OR REPLACE INTO merged_prs (repo, number, merged_at, created_at) VALUES (?, ?, ?, ?)',
    );
    for (const p of merged) put.run(repo, p.number, p.merged_at, p.created_at ?? null);
  } finally {
    d.close();
  }
}

const count = (db) => {
  const d = new DatabaseSync(db);
  try {
    table(d);
    return d.prepare('SELECT count(*) AS n FROM merged_prs').get().n;
  } finally {
    d.close();
  }
};

// F-029-T03: a one-time backfill of merged PRs from each repository's closed-PR history, newest update first,
// 100 per page, until a page reaches the cutoff (at most 10 pages per repository). INSERT OR REPLACE keeps it
// idempotent. It stops cleanly, keeping what it added, once GitHub reports fewer than 1,000 calls remaining.
export async function backfillMerged({
  db,
  list,
  token,
  fetch = globalThis.fetch,
  days = 92,
  now = new Date(),
  log = () => {},
}) {
  const cutoff = new Date(now.getTime() - days * 86400000).toISOString();
  const before = count(db);
  const get = async (path) => {
    const response = await fetch(`https://api.github.com/${path}`, {
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(60000),
    });
    if (!response.ok) throw Error(`GitHub returned HTTP ${response.status} for ${path}`);
    return { body: await response.json(), remaining: Number(response.headers.get('x-ratelimit-remaining')) };
  };
  const done = (stopped) => ({ added: count(db) - before, stopped });
  const low = (n) => (Number.isFinite(n) && n < 1000 ? `stopped: ${n} GitHub API calls remaining (below 1,000)` : null);
  const start = await get('rate_limit');
  const first = low(start.body?.resources?.core?.remaining);
  if (first) return done(first);
  for (const s of list)
    for (let page = 1; page <= 10; page++) {
      const { body, remaining } = await get(
        `repos/${s.ownerName}/pulls?state=closed&sort=updated&direction=desc&per_page=100&page=${page}`,
      );
      if (!Array.isArray(body)) throw Error(`${s.repo}: GitHub answered no PR list`);
      addMerged(
        db,
        s.repo,
        mergedOf(body).filter((p) => p.merged_at >= cutoff),
      );
      log(`${s.repo}: page ${page}, ${body.length} closed PRs`);
      const stop = low(remaining);
      if (stop) return done(stop);
      if (body.length < 100 || !(body.at(-1).updated_at >= cutoff)) break;
    }
  return done(null);
}
