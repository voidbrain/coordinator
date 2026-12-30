// B-055-T02: a running service older than what is merged, said in project_health.
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { cloneGit } from './clone-files.mjs';

// Whether the service runs code older than main's. `running` is { repo, commit }: the repository the service
// runs from and the commit it started at, or { repo, error } when git could not say. null: it runs main's code, or only
// documents differ; { running, main, since }: main has newer code under src/ or tools/, since the first merge into main
// that brought it (a branch's own commits can be much older); { state: 'unknown', reason }: that cannot be told.
export function serviceAge(c, db, running) {
  const unknown = (reason) => ({ state: 'unknown', reason });
  if (!running?.commit)
    return unknown(
      `the service did not record the commit it started from${running?.error ? `: ${running.error}` : ''}`,
    );
  const main = c.sources.find((s) => s.repo === running.repo)?.commit_sha;
  if (!main) return unknown(`${running.repo} is not in the index`);
  if (main === running.commit) return null;
  const clone = join(dirname(db), 'clones', `${running.repo}.git`);
  if (!existsSync(clone)) return unknown(`the index has no clone of ${running.repo}`);
  const lines = (...args) => cloneGit(clone, args).toString().split('\n').filter(Boolean);
  const short = running.commit.slice(0, 7);
  try {
    lines('cat-file', '-e', `${running.commit}^{commit}`);
  } catch {
    return unknown(`${short} is not in the index's clone of ${running.repo}`);
  }
  try {
    if (!lines('rev-list', '-n', '1', `${running.commit}..${main}`).length) return null; // the index is behind it
    if (lines('rev-list', '-n', '1', `${main}..${running.commit}`).length)
      return unknown(`${short}, which the service runs, is not on main`);
    const range = `${running.commit}..${main}`;
    const times = lines('log', '--first-parent', '--format=%ct', range, '--', 'src', 'tools');
    if (!times.length) return null;
    const since = new Date(Number(times.at(-1)) * 1000).toISOString().slice(0, 19);
    return { running: running.commit, main, since: `${since}Z` };
  } catch {
    return unknown(`the history of ${running.repo} could not be read`);
  }
}
