// F-034-T01 (S9): ID reservation. An agent asks the live index for the next free B- or F- number in a repository for
// its branch; the index records it with an expiry and the agent's PR writes the record (check:backlog on main still
// refuses a duplicate). The index cache stays read-only and disposable (F-025 decision b): reservations live in a
// small SQLite file of their own beside it. The next free number is one past the highest of what git holds (main's
// record and step files, ledger and archive headings, and recently pushed unmerged branches, as the harness's
// new.mjs reads them) and of the unexpired reservations, computed inside one write transaction, so two requests at
// once, from one process or two, never get the same number. A repeated request id answers its earlier reservation.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { askpass } from './clones.mjs';

const run = promisify(execFile);
export const TTL_MS = 72 * 60 * 60 * 1000;
const RECENT_MS = 30 * 86_400_000;
const FIELDS = ['repo', 'kind', 'request', 'branch'];
const REQUEST = /^[A-Za-z0-9._:-]{8,100}$/;
// A branch name git accepts, kept to the characters agents use; no leading dash, no "..", no ending ".lock".
const BRANCH = /^(?!-)(?!.*\.\.)(?!.*\.lock$)(?!.*\/\/)[A-Za-z0-9._/-]{1,200}(?<![/.])$/;
// A repository's unexpired reservations, at most: a runaway caller cannot burn its numbers.
export const MAX_ACTIVE = 20;

function validate(input, repos) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('arguments must be an object');
  for (const k of Object.keys(input)) if (!FIELDS.includes(k)) throw Error(`unknown field ${k}`);
  const { repo, kind, request, branch } = input;
  if (typeof repo !== 'string' || !repos.includes(repo)) throw Error(`repo must be one of ${repos.join(', ')}`);
  if (kind !== 'B' && kind !== 'F') throw Error('kind must be B or F');
  if (typeof request !== 'string' || !REQUEST.test(request))
    throw Error('request must be 8 to 100 letters, digits, ".", "_", ":" or "-"');
  if (typeof branch !== 'string' || !BRANCH.test(branch)) throw Error('branch must be a valid branch name');
  return { repo, kind, request, branch };
}

// The harness's new.mjs rule, kept the same so both tools agree: a name that starts with "B-" or "F-" counts as the
// number of its next three characters (F-1000 counts as 100); a name whose three characters are no number is skipped.
const highest = (names, kind) =>
  names.reduce((max, name) => {
    const n = String(name).startsWith(kind + '-') ? Number(String(name).slice(2, 5)) : NaN;
    return Number.isNaN(n) ? max : Math.max(max, n);
  }, 0);

const shape = (row) => ({
  repo: row.repo,
  id: `${row.kind}-${String(row.number).padStart(3, '0')}`,
  branch: row.branch,
  request: row.request,
  expires: new Date(row.expires).toISOString(),
});

// `repos`: the repository ids of the solution manifest; `taken(repo)`: the record and step names git holds (file
// names or IDs). `reserve(input)` resolves to { repo, id, branch, request, expires }, or rejects on invalid input.
export function reservations(file, { repos, taken, now = Date.now }) {
  mkdirSync(dirname(file), { recursive: true });
  const open = () => {
    const d = new DatabaseSync(file, { timeout: 10_000 });
    d.exec(
      'CREATE TABLE IF NOT EXISTS reservations (repo TEXT NOT NULL, kind TEXT NOT NULL, number INTEGER NOT NULL, ' +
        'request TEXT NOT NULL, branch TEXT NOT NULL, expires INTEGER NOT NULL, ' +
        'PRIMARY KEY (repo, kind, number), UNIQUE (repo, request))',
    );
    return d;
  };
  open().close();
  return {
    async reserve(input) {
      const v = validate(input, repos);
      const names = await taken(v.repo);
      const d = open();
      try {
        d.exec('BEGIN IMMEDIATE');
        try {
          const t = now();
          d.prepare('DELETE FROM reservations WHERE expires <= ?').run(t);
          const had = d.prepare('SELECT * FROM reservations WHERE repo = ? AND request = ?').get(v.repo, v.request);
          if (had && (had.kind !== v.kind || had.branch !== v.branch))
            throw Error(`request ${v.request} already reserved ${shape(had).id} for ${had.branch}`);
          const active = d.prepare('SELECT COUNT(*) AS n FROM reservations WHERE repo = ?').get(v.repo).n;
          if (!had && active >= MAX_ACTIVE)
            throw Error(`${v.repo} already holds ${active} unexpired reservations: wait for one to expire`);
          const row =
            had ??
            (() => {
              const reserved =
                d.prepare('SELECT MAX(number) AS n FROM reservations WHERE repo = ? AND kind = ?').get(v.repo, v.kind)
                  .n ?? 0;
              const next = { ...v, number: Math.max(highest(names, v.kind), reserved) + 1, expires: t + TTL_MS };
              d.prepare(
                'INSERT INTO reservations (repo, kind, number, request, branch, expires) VALUES (?, ?, ?, ?, ?, ?)',
              ).run(next.repo, next.kind, next.number, next.request, next.branch, next.expires);
              return next;
            })();
          d.exec('COMMIT');
          return shape(row);
        } catch (e) {
          d.exec('ROLLBACK');
          throw e;
        }
      } finally {
        d.close();
      }
    },
  };
}

// One read at a time per clone folder: two reservations for one repository never fetch into it at once.
const queues = new Map();
function serial(key, job) {
  const next = (queues.get(key) ?? Promise.resolve()).then(job, job);
  queues.set(
    key,
    next.catch(() => {}),
  );
  return next;
}

// The record and step file names, and the ledger and archive headings, a repository's git holds: its default branch
// and every branch pushed in the last 30 days, at their tips, from a shallow bare clone of their own in
// <data>/reserve (not the index's clones, which the poller fetches). A branch gone upstream is pruned. Fork PRs are
// not seen (agents push branches to the repository itself). A failed fetch rejects: no reservation from stale data.
export function takenNames(data, s, { token = '', now = Date.now(), timeout = 60_000 } = {}) {
  const dir = join(data, 'reserve', `${s.repo}.git`);
  return serial(dir, async () => {
    const env = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
    if (token) Object.assign(env, { GIT_ASKPASS: askpass(data), COORDINATOR_GIT_TOKEN: token });
    const git = async (...args) =>
      (await run('git', ['-C', dir, ...args], { env, timeout, maxBuffer: 64 * 1024 * 1024 })).stdout;
    if (!existsSync(join(dir, 'HEAD'))) {
      mkdirSync(dir, { recursive: true });
      await git('init', '-q', '--bare');
      await git('remote', 'add', 'origin', `https://github.com/${s.ownerName}.git`);
    }
    try {
      await git(
        '-c',
        'credential.helper=',
        'fetch',
        '-q',
        '--depth=1',
        '--prune',
        '--no-tags',
        'origin',
        '+refs/heads/*:refs/heads/*',
      );
    } catch (e) {
      const why = e.killed
        ? `timed out after ${timeout} ms`
        : String(e.stderr ?? '')
            .trim()
            .split('\n')
            .pop();
      throw Error(`git fetch failed for ${s.repo}: ${(why || e.message).slice(0, 200)}`);
    }
    // Each fetch keeps only branch tips; the objects of moved and deleted branches go at git's own pace.
    await git('gc', '--auto', '--quiet');
    const main = `refs/heads/${s.ref}`;
    let items = {};
    try {
      items = JSON.parse(await git('show', `${main}:.harness.json`)).workItems ?? {};
    } catch {
      // no stamp: the harness defaults
    }
    // As new.mjs: the folders' own entries, not recursive (a trailing slash lists a folder's children).
    const folders = [items.records ?? 'docs/work/records', items.tasks ?? 'docs/work/tasks'].map(
      (f) => posix.normalize(String(f)).replace(/\/$/, '') + '/',
    );
    const refs = (await git('for-each-ref', '--format=%(committerdate:unix) %(refname)', 'refs/heads'))
      .split('\n')
      .filter(Boolean)
      .map((line) => line.split(' '))
      .filter(([date, ref]) => ref === main || Number(date) * 1000 >= now - RECENT_MS)
      .map(([, ref]) => ref);
    const names = [];
    for (const ref of refs)
      names.push(
        ...(await git('ls-tree', '--name-only', ref, '--', ...folders))
          .split('\n')
          .filter(Boolean)
          .map((f) => posix.basename(f)),
      );
    try {
      const text = await git(
        'grep',
        '-h',
        '-E',
        '^#{2,4} [BF]-[0-9]{3}',
        main,
        '--',
        'docs/BACKLOG.md',
        ':(glob)docs/archive/*.md',
      );
      for (const m of text.matchAll(/^#{2,4} ([BF]-\d{3})\b/gm)) names.push(m[1]);
    } catch (e) {
      if (e.code !== 1) throw e; // 1: no heading matched
    }
    return names;
  });
}
