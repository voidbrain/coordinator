// F-033-T30: the claims a project records on its `harness/claims-v1` branch (project-harness docs/agents/claims.md),
// read from the clone into a `claims` table rebuilt whole on every refresh: only active claims not yet expired, each
// with who holds it, its branch, since when (the commit that first held its lease) and until when. A repository
// without the branch has none; an unreadable registry is a problem row, never a throw.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';

const run = promisify(execFile);
export const CLAIMS_REF = 'refs/heads/harness/claims-v1';
const FILE = '.harness-claims.json';

const git = async (dir, args) =>
  (await run('git', ['-C', dir, ...args], { maxBuffer: 16 * 1024 * 1024 })).stdout.trim();

export async function addClaims(db, repo, dir, { now = Date.now() } = {}) {
  const d = new DatabaseSync(db);
  try {
    d.exec('CREATE TABLE IF NOT EXISTS claims (repo, task, owner, branch, since, expires, PRIMARY KEY (repo, task))');
    d.prepare('DELETE FROM claims WHERE repo = ?').run(repo);
    let text;
    try {
      text = await git(dir, ['show', `${CLAIMS_REF}:${FILE}`]);
    } catch {
      return; // no claims branch: nothing is claimed
    }
    let claims;
    try {
      claims = JSON.parse(text).claims;
      if (!Array.isArray(claims)) throw Error('no claims list');
    } catch (e) {
      d.prepare('INSERT INTO problems (repo, file, message) VALUES (?, ?, ?)').run(
        repo,
        FILE,
        `claims registry unreadable: ${e.message}`.slice(0, 200),
      );
      return;
    }
    const put = d.prepare(
      'INSERT OR REPLACE INTO claims (repo, task, owner, branch, since, expires) VALUES (?, ?, ?, ?, ?, ?)',
    );
    for (const c of claims) {
      if (c?.state !== 'active' || !Number.isSafeInteger(c.expires) || c.expires <= now) continue;
      if (typeof c.task !== 'string' || typeof c.owner !== 'string' || typeof c.leaseId !== 'string') continue;
      // The oldest commit whose registry holds this lease is when the claim began.
      const since =
        (await git(dir, ['log', '--reverse', '--format=%cI', `-S${c.leaseId}`, CLAIMS_REF, '--', FILE]))
          .split('\n')[0]
          ?.trim() || null;
      put.run(
        repo,
        c.task,
        c.owner,
        typeof c.branch === 'string' ? c.branch : null,
        since,
        new Date(c.expires).toISOString(),
      );
    }
  } finally {
    d.close();
  }
}
