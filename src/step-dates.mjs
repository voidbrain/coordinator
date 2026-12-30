// F-033-T28: the day each step first read implemented and first read closed on the default branch, from the git
// history at the cached commit (first parent only, so a merged PR counts on its merge day). A step whose task file
// left the tasks folder (the archive move) is closed that day. Days are in the solution's time zone: the local time
// zone of the host the index runs on. Kept in a `step_dates` table, rebuilt whole on every refresh; a failed read is
// a problem row, never a throw.
// F-033-T29: a step whose task file left the folder keeps, in `task`, the JSON that file last held (so a done node can
// still name it).
// B-053-T02: the first agent hours each step was planned with, `first_hours`: closing sets the hours left to 0.
import { execFile } from 'node:child_process';
import { dirname, basename } from 'node:path';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';

const run = promisify(execFile);
const SHA = /^[a-f0-9]{40}$/;
const CLOSED = new Set(['closed', 'verified', 'completed']);

export async function addStepDates(db, repo, dir) {
  const d = new DatabaseSync(db);
  try {
    d.exec('CREATE TABLE IF NOT EXISTS step_dates (repo, id, implemented_on, closed_on, PRIMARY KEY (repo, id))');
    // A cache from before F-033-T29 lacks the task column, one from before F-043-T04 the last close day,
    // one from before B-053-T02 the first hours.
    const columns = d
      .prepare('PRAGMA table_info(step_dates)')
      .all()
      .map((c) => c.name);
    for (const column of ['task', 'last_closed_on', 'first_hours'])
      if (!columns.includes(column)) d.exec(`ALTER TABLE step_dates ADD COLUMN ${column}`);
    d.prepare('DELETE FROM step_dates WHERE repo = ?').run(repo);
    const sha = d.prepare('SELECT commit_sha FROM sources WHERE repo = ?').get(repo)?.commit_sha;
    const file = d.prepare('SELECT file FROM steps WHERE repo = ? LIMIT 1').get(repo)?.file;
    const dates = new Map();
    if (!SHA.test(sha ?? '') || !file) return dates;
    let stdout;
    try {
      ({ stdout } = await run(
        'git',
        [
          '-C',
          dir,
          'log',
          '--first-parent',
          '-m',
          '--reverse',
          '-p',
          '-U0',
          '--no-renames',
          '--no-color',
          '--no-ext-diff',
          '--date=format-local:%Y-%m-%d',
          '--format=%x01%cd',
          sha,
          '--',
          dirname(file),
        ],
        { maxBuffer: 256 * 1024 * 1024 },
      ));
    } catch (e) {
      d.prepare('INSERT INTO problems (repo, file, message) VALUES (?, ?, ?)').run(
        repo,
        dirname(file),
        `step days could not be read from git history: ${
          String(e.stderr || e.message)
            .trim()
            .split('\n')[0]
        }`,
      );
      return dates;
    }
    let day = null,
      id = null,
      gone = null;
    const tasks = new Map();
    const firstHours = new Map();
    const of = (step) => {
      if (!dates.has(step)) dates.set(step, { implementedOn: null, closedOn: null, lastClosedOn: null });
      return dates.get(step);
    };
    for (const line of stdout.split('\n')) {
      if (gone && line.startsWith('@@')) continue;
      if (gone && line.startsWith('-') && !line.startsWith('--- ')) {
        gone.push(line.slice(1));
        continue;
      }
      if (gone) tasks.set(id, gone.join('\n'));
      gone = null;
      if (line.startsWith('\x01')) day = line.slice(1);
      else if (line.startsWith('--- a/')) id = basename(line.slice(6), '.json');
      else if (line.startsWith('+++ b/')) id = basename(line.slice(6), '.json');
      else if (line === '+++ /dev/null') {
        const s = of(id);
        s.closedOn ??= day;
        s.lastClosedOn ??= day; // the archive move of a closed step is not a new close
        gone = [];
      } else {
        const hours = Number(/^\+ {4}"agentHours": ([\d.]+)/.exec(line)?.[1] ?? 0);
        if (hours > 0 && id && !firstHours.has(id)) firstHours.set(id, hours);
        const status = /^\+ {2}"status": "([^"]+)"/.exec(line)?.[1];
        if (!status || !id) continue;
        const s = of(id);
        if (status === 'implemented') s.implementedOn ??= day;
        if (CLOSED.has(status)) {
          s.closedOn ??= day;
          s.lastClosedOn = day; // F-043-T04: a step closed, reopened and closed again counts in its last close week
        }
      }
    }
    if (gone) tasks.set(id, gone.join('\n'));
    const put = d.prepare(
      'INSERT INTO step_dates (repo, id, implemented_on, closed_on, task, last_closed_on, first_hours) VALUES (?, ?, ?, ?, ?, ?, ?)',
    );
    // A step still planned has hours and no days.
    for (const step of firstHours.keys()) of(step);
    for (const [step, s] of dates)
      put.run(
        repo,
        step,
        s.implementedOn,
        s.closedOn,
        tasks.get(step) ?? null,
        s.lastClosedOn,
        firstHours.get(step) ?? null,
      );
    return dates;
  } finally {
    d.close();
  }
}
