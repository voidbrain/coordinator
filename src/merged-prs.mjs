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
    .map((p) => ({ number: p.number, merged_at: p.merged_at }));
}

export function addMerged(db, repo, merged) {
  const d = new DatabaseSync(db);
  try {
    d.exec('CREATE TABLE IF NOT EXISTS merged_prs (repo, number, merged_at, PRIMARY KEY (repo, number))');
    const put = d.prepare('INSERT OR REPLACE INTO merged_prs (repo, number, merged_at) VALUES (?, ?, ?)');
    for (const p of merged) put.run(repo, p.number, p.merged_at);
  } finally {
    d.close();
  }
}
