// B-056: what project_health says of a failed scheduled run and of a closing pull request that is still open,
// and of a count of finished steps that could not be made.
import { branchChanges, leftAlone } from './closing-branch.mjs';

export const FAILED = new Set(['failure', 'cancelled', 'timed_out', 'action_required', 'startup_failure']);

/** A failed run's address and its failed jobs, each with the step it stopped at. */
export async function failedJobs(api, run) {
  const jobs = (await api(`actions/runs/${run.id}/jobs?per_page=100`))?.jobs;
  return {
    run: run.html_url ?? null,
    jobs: (Array.isArray(jobs) ? jobs : [])
      .filter((j) => FAILED.has(j.conclusion))
      .map((j) => ({
        name: j.name,
        conclusion: j.conclusion,
        step: j.steps?.find((x) => FAILED.has(x.conclusion))?.name ?? null,
      })),
  };
}

/**
 * The derived closing's oldest pull request that waits to land, overdue once it is open for more than a day; `reason`
 * says why the bot leaves it alone, null when it goes on with it.
 */
export async function closingPull(open, today, api, clean = async () => false) {
  const pull = (Array.isArray(open) ? open : [])
    .filter((p) => p.head?.ref?.startsWith('bot/close-steps-') && p.head.repo?.id === p.base?.repo?.id)
    .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))[0];
  if (!pull) return null;
  const compared = await api(`compare/main...${pull.head.sha ?? pull.head.ref}`);
  let reason = 'whether the bot may go on with it could not be read';
  try {
    if (compared) {
      const { others } = await branchChanges(compared, clean);
      reason = others.length ? `left alone: ${leftAlone(others)}` : null;
    }
  } catch (e) {
    reason = `left alone: ${e.message}`;
  }
  const since = String(pull.created_at).slice(0, 10);
  return {
    since,
    state: Date.parse(today) - Date.parse(since) > 86_400_000 ? 'overdue' : 'due',
    url: pull.html_url ?? null,
    more: { number: pull.number, since, reason },
  };
}

/** A count nobody could make, with the reason (B-056). */
export const freshnessUnknown = (reason) => ({
  kind: 'backlog-freshness',
  trigger: 'event',
  last: null,
  next: null,
  state: 'unknown',
  evidence: null,
  reason,
});
