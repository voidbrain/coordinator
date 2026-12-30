// F-030-T02: the live index reads each repository from a local clone of its own, kept in the index data folder and
// updated with `git fetch` (not counted against the GitHub API rate limit). The REST API is asked only for PR state and
// CI (prs rows), and only for a PR whose earlier answer was not final. The token reaches git through an askpass helper
// that reads it from the child's environment: never on a command line, never printed, never stored by git.
import { execFile } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { buildLocal } from '../tools/backlog-index.mjs';
import { addProposals } from './proposals.mjs';
import { addHealth, localReader } from './health.mjs';
import { cleanUpdate } from './closing-branch.mjs';
import { addOrder } from './order.mjs';
import { addAreas } from './areas.mjs';
import { addStepDates } from './step-dates.mjs';
import { addStepHours } from './step-hours.mjs';
import { addClaims, CLAIMS_REF } from './claims.mjs';

const run = promisify(execFile);
const ASKPASS =
  '#!/bin/sh\ncase "$1" in Username*) echo x-access-token ;; *) printf \'%s\\n\' "$COORDINATOR_GIT_TOKEN" ;; esac\n';

export const clonePath = (data, s) => join(data, 'clones', `${s.repo}.git`);

// The helper git calls for a username and password; it holds no secret itself.
export function askpass(data) {
  const file = join(data, 'git-askpass.sh');
  mkdirSync(data, { recursive: true });
  writeFileSync(file, ASKPASS);
  chmodSync(file, 0o700);
  return file;
}

// What git needs in its environment to read a private repository.
export const gitEnv = (data, token) => ({
  ...process.env,
  GIT_TERMINAL_PROMPT: '0',
  ...(token ? { GIT_ASKPASS: askpass(data), COORDINATOR_GIT_TOKEN: token } : {}),
});

// Creates the bare clone once, then fetches `s.ref` with its history and its v* tags (F-033-T31: the newest release;
// no other tags) and answers its commit: project_health
// dates files and reads the commits since the backlog header (B-014). A clone left shallow by an earlier version is
// deepened once; later fetches stay incremental. A failure
// throws a short reason and leaves the clone as it was. (Fixtures point github.com elsewhere with git's insteadOf.)
export async function syncClone(data, s, { token = '', timeout = 120000 } = {}) {
  const dir = clonePath(data, s);
  const env = gitEnv(data, token);
  const git = async (...args) =>
    (await run('git', ['-C', dir, ...args], { env, timeout, maxBuffer: 64 * 1024 * 1024 })).stdout.trim();
  if (!existsSync(join(dir, 'HEAD'))) {
    mkdirSync(dir, { recursive: true });
    await git('init', '-q', '--bare');
    await git('remote', 'add', 'origin', `https://github.com/${s.ownerName}.git`);
  }
  const branch = `refs/heads/${s.ref}`;
  await git('symbolic-ref', 'HEAD', branch);
  try {
    const deepen = (await git('rev-parse', '--is-shallow-repository')) === 'true' ? ['--unshallow'] : [];
    await git(
      '-c',
      'credential.helper=',
      'fetch',
      '-q',
      ...deepen,
      '--no-tags',
      'origin',
      `+${branch}:${branch}`,
      '+refs/tags/v*:refs/tags/v*',
    );
  } catch (e) {
    const why = e.killed
      ? `timed out after ${timeout} ms`
      : String(e.stderr ?? '')
          .trim()
          .split('\n')
          .pop() || e.message;
    throw Error(`git fetch failed: ${why.slice(0, 200)}`);
  }
  // F-033-T30: the project's claims branch, when it has one; gone upstream, it goes here too.
  try {
    await git('-c', 'credential.helper=', 'fetch', '-q', '--no-tags', 'origin', `+${CLAIMS_REF}:${CLAIMS_REF}`);
  } catch {
    await git('update-ref', '-d', CLAIMS_REF).catch(() => {});
  }
  return git('rev-parse', '--verify', `${branch}^{commit}`);
}

const FAILED = new Set(['failure', 'cancelled', 'timed_out', 'action_required', 'startup_failure']);
const ciOf = (runs) =>
  !runs.length
    ? null
    : runs.some((r) => r.status !== 'completed')
      ? 'pending'
      : runs.some((r) => FAILED.has(r.conclusion))
        ? 'failure'
        : 'success';
const final = (p) => (p.state === 'merged' || p.state === 'closed') && p.ci !== 'pending';

const MANY = 30; // unknown PRs above which the list is read

// Each PR's state, merge time and CI, as the builder's remote reads them: the last answer in the cache is kept, and
// GitHub is asked only for a PR with no final answer (open, unknown, or CI pending). A rate limit (403 or 429) stops
// the asking at once; the PRs not asked keep their earlier answer.
async function addPrStates(file, repo, ownerName, previous, { token, fetch }) {
  const d = new DatabaseSync(file);
  try {
    const set = d.prepare('UPDATE prs SET state = ?, merged_at = ?, ci = ? WHERE repo = ? AND number = ?');
    const numbers = [
      ...new Set(
        d
          .prepare('SELECT number FROM prs WHERE repo = ?')
          .all(repo)
          .map((r) => r.number),
      ),
    ];
    numbers.sort((a, b) => a - b);
    for (const n of numbers) if (previous.has(n)) set.run(...Object.values(previous.get(n)), repo, n);
    const github = async (path) => {
      const response = await fetch(`https://api.github.com/repos/${ownerName}/${path}`, {
        headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        signal: AbortSignal.timeout(60000),
      });
      if (!response.ok)
        throw Object.assign(Error(`GitHub returned HTTP ${response.status}`), { status: response.status });
      return response.json();
    };
    // B-055: many at once (a first read, or a cache that lost them) come as pages of the list; a finished one needs no CI
    const unknown = new Set(numbers.filter((n) => !previous.has(n)));
    if (unknown.size > MANY)
      try {
        for (let page = 1, list = [0]; unknown.size && list.length; page++) {
          list = await github(`pulls?state=all&per_page=100&page=${page}`);
          for (const p of list)
            if (unknown.delete(p.number) && p.state === 'closed') {
              const known = { state: p.merged_at ? 'merged' : 'closed', merged_at: p.merged_at ?? null, ci: null };
              previous.set(p.number, known);
              set.run(...Object.values(known), repo, p.number);
            }
        }
      } catch (e) {
        d.prepare('INSERT INTO problems (repo, file, message) VALUES (?, ?, ?)').run(repo, null, e.message);
        return; // asked again at the next change, never one by one
      }
    for (const number of numbers.filter((n) => !previous.has(n) || !final(previous.get(n))))
      try {
        const pr = await github(`pulls/${number}`);
        const head = pr.head?.sha;
        const runs = [];
        for (let page = 1; /^[a-f0-9]{40}$/.test(head ?? ''); page++) {
          const body = await github(`commits/${head}/check-runs?per_page=100${page > 1 ? `&page=${page}` : ''}`);
          runs.push(...(body.check_runs ?? []));
          if (!body.check_runs?.length || runs.length >= (body.total_count ?? 0)) break;
        }
        set.run(pr.merged_at ? 'merged' : (pr.state ?? null), pr.merged_at ?? null, ciOf(runs), repo, number);
      } catch (e) {
        d.prepare('INSERT INTO problems (repo, file, message) VALUES (?, ?, ?)').run(
          repo,
          null,
          `#${number}: ${e.message}`,
        );
        if (e.status === 403 || e.status === 429) break;
      }
  } finally {
    d.close();
  }
}

const settingsProblem = (file, repo) => {
  const d = new DatabaseSync(file, { readOnly: true });
  try {
    return d
      .prepare(
        "SELECT message FROM problems JOIN sources USING (repo) WHERE repo = ? AND file = '.harness.json' AND layout = 'unknown'",
      )
      .get(repo)?.message;
  } finally {
    d.close();
  }
};

// One repository's rows from its clone, into `file` (a copy of the cache): the builder reads the clone's committed
// tree, the health row comes from the same commit, and PR state carries over from the rows `file` held before.
export async function buildFromClone(file, s, dir, { token = '', fetch = globalThis.fetch } = {}) {
  const previous = new Map();
  try {
    const d = new DatabaseSync(file, { readOnly: true });
    try {
      for (const p of d.prepare('SELECT number, state, merged_at, ci FROM prs WHERE repo = ?').all(s.repo))
        if (p.state !== null) previous.set(p.number, { state: p.state, merged_at: p.merged_at, ci: p.ci });
    } finally {
      d.close();
    }
  } catch {
    // no cache yet, or one without the prs table: every PR is asked
  }
  await buildLocal(file, s.repo, dir, s.others);
  // B-055: settings this version cannot read give no rows; the caller then keeps the last good ones and notes why
  const e = settingsProblem(file, s.repo);
  if (e) throw Error(`${s.repo}: its settings cannot be read: ${e}`);
  // The manifest's owner/name, as the remote read records it (not parsed back from the clone's URL).
  const d = new DatabaseSync(file);
  try {
    d.prepare('UPDATE sources SET owner_name = ? WHERE repo = ?').run(s.ownerName, s.repo);
  } finally {
    d.close();
  }
  await addHealth(file, s.repo, (sha) => localReader(dir, sha), {
    branch: s.ref,
    token,
    fetch,
    clean: cleanUpdate(dir, gitEnv(dirname(dirname(dir)), token)), // the clone is <data>/clones/<repo>.git
  });
  await addOrder(file, s.repo, (sha) => localReader(dir, sha));
  await addAreas(file, s.repo, (sha) => localReader(dir, sha));
  await addStepDates(file, s.repo, dir);
  await addStepHours(file, s.repo, dir); // B-053: as the local rebuild does (live-index.mjs buildOne)
  await addProposals(file, s.repo, (sha) => localReader(dir, sha));
  await addClaims(file, s.repo, dir);
  await addPrStates(file, s.repo, s.ownerName, previous, { token, fetch });
}

// F-030-T03: each repository's last successful fetch and the reason of a failed one, in a `fetches` table of the
// cache. A success sets the time and clears the reason; a failure keeps the time of the last good fetch.
export function noteFetch(db, repo, error, at = new Date().toISOString()) {
  const d = new DatabaseSync(db);
  try {
    d.exec('CREATE TABLE IF NOT EXISTS fetches (repo PRIMARY KEY, fetched_at, error)');
    if (error)
      d.prepare('INSERT INTO fetches (repo, error) VALUES (?, ?) ON CONFLICT (repo) DO UPDATE SET error = ?').run(
        repo,
        error,
        error,
      );
    else d.prepare('INSERT OR REPLACE INTO fetches (repo, fetched_at, error) VALUES (?, ?, NULL)').run(repo, at);
  } finally {
    d.close();
  }
}
