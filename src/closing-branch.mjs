// B-056: what the open closing branch holds beside main, and whether the bot may go on with it. The daily closing
// (derived-closing.mjs) and project_health (github-waiting.mjs) read it here, so both say the same.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const SHA = /^[a-f0-9]{40}$/;

/** The last line of every commit the bot makes: how it knows its own again (the token may be a person's). */
export const MADE_BY = 'Made-by: derived closing (F-034-T02)';

/**
 * GitHub's comparison of main with a branch: { files, others }, the files it changes and the commits that are neither
 * the bot's as it made them nor a clean update from main, which `clean({ sha, parents })` tells.
 */
export async function branchChanges(got, clean) {
  if (got.total_commits > got.commits.length || got.files.length >= 300) throw Error('too many changes to read');
  const others = [];
  for (const { sha, parents = [], commit: c } of got.commits) {
    if (c.message.endsWith(`\n\n${MADE_BY}`) && c.author.date === c.committer.date) continue;
    if (parents.length === 2 && (await clean({ sha, parents: parents.map((p) => p.sha) }))) continue;
    others.push({ sha, message: c.message });
  }
  return { files: got.files.map((f) => f.filename), others };
}

/** Why the bot leaves a branch alone, in words. */
export const leftAlone = ([{ sha, message }]) =>
  `it holds a commit the bot did not make (${sha.slice(0, 7)} "${message.split('\n')[0]}")`;

/**
 * Whether a commit is a clean update from main: a merge of a commit of main whose tree is the one git itself makes from
 * its two parents. `dir` is the service's clone, which has only main, so the commit is fetched by its name (no ref is
 * written); `env` holds the credentials. What cannot be read is not clean.
 */
export const cleanUpdate =
  (dir, env = process.env) =>
  async ({ sha, parents }) => {
    const git = async (...args) =>
      (await run('git', ['-C', dir, ...args], { env, timeout: 120000, maxBuffer: 64 * 1024 * 1024 })).stdout.trim();
    if (parents.length !== 2 || ![sha, ...parents].every((s) => SHA.test(s))) return false;
    try {
      await git('merge-base', '--is-ancestor', parents[1], 'refs/heads/main');
      await git('-c', 'credential.helper=', 'fetch', '-q', '--no-tags', '--no-write-fetch-head', 'origin', sha);
      const made = await git('merge-tree', '--write-tree', ...parents); // fails on a conflict
      return made === (await git('rev-parse', `${sha}^{tree}`));
    } catch {
      return false;
    }
  };
