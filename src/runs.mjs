// F-043-T04: the CI runs of each repository, from the actions/runs answer the poller already fetches (no extra GitHub
// request). Kept in a `runs` table of the cache beside merged_prs; rebuildOne copies the cache, so the rows accumulate
// across polls, and a run seen again (a finished one, a new attempt) replaces its row.
import { DatabaseSync } from 'node:sqlite';

const ISO = /^\d{4}-\d{2}-\d{2}T/;
// The day in the solution's time zone: the local time zone of the host the index runs on (as step_dates).
const dayOf = (iso) => new Date(iso).toLocaleDateString('en-CA');

// The runs in a GitHub actions/runs answer; anything else answers none.
export function runsOf(answer) {
  const runs = answer?.workflow_runs;
  if (!Array.isArray(runs)) return [];
  return runs
    .filter((r) => Number.isInteger(r?.id) && typeof r.created_at === 'string' && ISO.test(r.created_at))
    .map((r) => ({
      id: r.id,
      event: r.event ?? null,
      branch: r.head_branch ?? null,
      conclusion: r.conclusion ?? null,
      attempt: r.run_attempt ?? null,
      created_on: dayOf(r.created_at),
    }));
}

export function addRuns(db, repo, runs) {
  const d = new DatabaseSync(db);
  try {
    d.exec(
      'CREATE TABLE IF NOT EXISTS runs (repo, id, event, branch, conclusion, attempt, created_on, PRIMARY KEY (repo, id))',
    );
    const put = d.prepare(
      'INSERT OR REPLACE INTO runs (repo, id, event, branch, conclusion, attempt, created_on) VALUES (?, ?, ?, ?, ?, ?, ?)',
    );
    for (const r of runs) put.run(repo, r.id, r.event, r.branch, r.conclusion, r.attempt, r.created_on);
  } finally {
    d.close();
  }
}
