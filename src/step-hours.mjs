// F-043-T04: each step's baseline and actual agent hours (effort.baselineAgentHours, effort.actualAgentHours), read
// from its task file at the cached commit in one `git cat-file --batch` (tools/backlog-index.mjs is a copied harness
// file and keeps no hours but the remaining ones). Kept in a `step_hours` table, rebuilt per repository on every
// refresh; a failed read is a problem row, never a throw.
// B-053-T02: `hours_from` is `samples` when the hours come from closed steps like it, which NERV's estimator says in
// the basis (nerv:F-258-T10). B-053-T03: with the first day it did so, and the hours left before it: the way of counting
// changed that day, so a lower figure is not work done.
import { spawn } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

const SHA = /^[a-f0-9]{40}$/;

// git cat-file --batch for the names given; resolves to its whole output.
const batch = (dir, names) =>
  new Promise((resolve, reject) => {
    const git = spawn('git', ['-C', dir, 'cat-file', '--batch']);
    const out = [],
      err = [];
    git.stdout.on('data', (b) => out.push(b));
    git.stderr.on('data', (b) => err.push(b));
    git.on('error', reject);
    // B-053: a git that ends before it has read every name breaks the write; its close then answers with the reason.
    let unread = null;
    git.stdin.on('error', (e) => (unread = e));
    git.on('close', (code) =>
      code === 0 && !unread
        ? resolve(Buffer.concat(out))
        : reject(Error(Buffer.concat(err).toString().trim() || unread?.message || `exit ${code}`)),
    );
    git.stdin.end(names.map((n) => `${n}\n`).join(''));
  });

// The objects in a batch answer, in order: a blob's text, or null for a missing one.
function blobs(buffer) {
  const found = [];
  let at = 0;
  while (at < buffer.length) {
    const end = buffer.indexOf(10, at);
    const header = buffer.toString('utf8', at, end).split(' ');
    at = end + 1;
    if (header.length !== 3) {
      found.push(null);
      continue;
    }
    const size = Number(header[2]);
    found.push(buffer.toString('utf8', at, at + size));
    at += size + 1;
  }
  return found;
}

const FROM_SAMPLES = /New hours from closed steps (\d{4}-\d{2}-\d{2}): (?:[^;.]*; (\d+(?:\.\d+)?) h before)?/;
const hours = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export async function addStepHours(db, repo, dir) {
  const d = new DatabaseSync(db);
  try {
    d.exec(
      'CREATE TABLE IF NOT EXISTS step_hours (repo, id, baseline_agent_hours, actual_agent_hours, PRIMARY KEY (repo, id))',
    );
    const columns = d.prepare('PRAGMA table_info(step_hours)').all();
    for (const column of ['hours_from', 'recounted_on', 'hours_before'])
      if (!columns.some((c) => c.name === column)) d.exec(`ALTER TABLE step_hours ADD COLUMN ${column}`);
    d.prepare('DELETE FROM step_hours WHERE repo = ?').run(repo);
    const sha = d.prepare('SELECT commit_sha FROM sources WHERE repo = ?').get(repo)?.commit_sha;
    const steps = d.prepare('SELECT id, file FROM steps WHERE repo = ? AND file IS NOT NULL').all(repo);
    if (!SHA.test(sha ?? '') || !steps.length) return;
    let found;
    try {
      found = blobs(
        await batch(
          dir,
          steps.map((s) => `${sha}:${s.file}`),
        ),
      );
    } catch (e) {
      d.prepare('INSERT INTO problems (repo, file, message) VALUES (?, ?, ?)').run(
        repo,
        steps[0].file,
        `step hours could not be read from git: ${e.message.split('\n')[0]}`,
      );
      return;
    }
    const put = d.prepare(
      'INSERT INTO step_hours (repo, id, baseline_agent_hours, actual_agent_hours, hours_from, recounted_on, hours_before) VALUES (?, ?, ?, ?, ?, ?, ?)',
    );
    steps.forEach((s, i) => {
      let effort;
      try {
        effort = JSON.parse(found[i] ?? 'null')?.effort;
      } catch {
        effort = null; // check:work reports a task file that is not JSON
      }
      const said = FROM_SAMPLES.exec(effort?.basis ?? '');
      put.run(
        repo,
        s.id,
        hours(effort?.baselineAgentHours),
        hours(effort?.actualAgentHours),
        said && 'samples',
        said?.[1] ?? null,
        said?.[2] ? Number(said[2]) : null,
      );
    });
  } finally {
    d.close();
  }
}
