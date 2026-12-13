// F-043-T02: the solution's dated events a trend chart marks. docs/solution-events.json (the coordinator's) holds the
// ones written by hand, each naming the source of its date; Harness releases come by themselves: each release tag of
// the project-harness clone and each commit that changed a project's .harness.json version, read from the local clones
// at the indexed commit.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const EVENTS_FILE = 'docs/solution-events.json';
const KINDS = ['rule', 'format', 'process', 'release', 'tool'];
const HARNESS = 'project-harness'; // the solution's harness template repository

// The file's problems, one line each ([] when valid); `repos` are the solution's repository ids.
export function checkEvents(text, repos) {
  let file;
  try {
    file = JSON.parse(text);
  } catch {
    return ['the events file is not valid JSON'];
  }
  if (file?.version !== 1 || !Array.isArray(file.events)) return ['write {"version": 1, "events": [...]}'];
  const problems = [];
  file.events.forEach((e, i) => {
    const say = (m) => problems.push(`event ${i + 1}: ${m}`);
    const d =
      typeof e?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.date) ? new Date(`${e.date}T00:00:00Z`) : null;
    if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== e.date)
      say('date must be a real YYYY-MM-DD day');
    if (!KINDS.includes(e?.kind)) say(`kind must be one of ${KINDS.join(', ')}`);
    if (e?.repo !== 'all' && !repos.includes(e?.repo))
      say(`repo must be all or a solution repository (${repos.join(', ')})`);
    if (typeof e?.title !== 'string' || !e.title.trim()) say('title must be a non-empty string');
    if (e?.link !== null && !(typeof e?.link === 'string' && /^https:\/\/\S+$/.test(e.link)))
      say('link must be an https URL or null');
    if (typeof e?.source !== 'string' || !e.source.trim()) say('source must name where the date comes from');
  });
  return problems;
}

const git = (clone, args) => {
  try {
    return execFileSync('git', ['-C', clone, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
};

// Every event, oldest first, and the file's problems. `sources` are the cache's rows, `hub` the coordinator's repo id.
// They depend only on the indexed commits, so the last answer is kept until a commit changes (review of #376).
let memo = { key: null, value: null };
export function solutionEvents(clones, sources, hub) {
  const key = JSON.stringify([clones, hub, sources.map((s) => [s.repo, s.commit_sha])]);
  if (memo.key !== key) memo = { key, value: readEvents(clones, sources, hub) };
  return memo.value;
}
function readEvents(clones, sources, hub) {
  const events = [],
    problems = [];
  const cloneOf = (s) => {
    const dir = join(clones, `${s.repo}.git`);
    return s?.commit_sha && existsSync(dir) ? dir : null;
  };
  const home = sources.find((s) => s.repo === hub);
  const text = home && cloneOf(home) ? git(cloneOf(home), ['show', `${home.commit_sha}:${EVENTS_FILE}`]) : null;
  if (text === null) problems.push(`${EVENTS_FILE} could not be read from the coordinator clone`);
  else {
    const found = checkEvents(
      text,
      sources.map((s) => s.repo),
    );
    if (found.length) problems.push(...found);
    else
      for (const e of JSON.parse(text).events)
        events.push({ date: e.date, repo: e.repo, kind: e.kind, title: e.title, link: e.link, source: e.source });
  }
  const harness = sources.find((s) => s.repo === HARNESS);
  if (harness && cloneOf(harness))
    for (const line of (
      git(cloneOf(harness), [
        'for-each-ref',
        '--merged',
        harness.commit_sha,
        '--format=%(refname:short) %(creatordate:short)',
        'refs/tags/v*',
      ]) ?? ''
    ).split('\n')) {
      const [tag, date] = line.split(' ');
      if (!/^v\d+\.\d+\.\d+$/.test(tag ?? '')) continue;
      events.push({
        date,
        repo: HARNESS,
        kind: 'release',
        title: `Harness ${tag}`,
        link: `https://github.com/${harness.owner_name}/releases/tag/${tag}`,
        source: `${HARNESS} tag ${tag}`,
      });
    }
  for (const s of sources) {
    const clone = s.repo === HARNESS ? null : cloneOf(s); // the template's own version is its release, above
    if (!clone) continue;
    let at = null,
      was = null;
    for (const line of (
      git(clone, ['log', '-p', '-U0', '--format=@ %cs %H', s.commit_sha, '--', '.harness.json']) ?? ''
    ).split('\n')) {
      if (line.startsWith('@ ')) [at, was] = [line.slice(2).split(' '), null];
      // a commit that only moves or reformats the version line is no adoption
      was ??= /^- {2}"version": "([^"]+)"/.exec(line)?.[1] ?? null;
      const v = /^\+ {2}"version": "([^"]+)"/.exec(line)?.[1];
      if (v && at && v !== was)
        events.push({
          date: at[0],
          repo: s.repo,
          kind: 'release',
          title: `Adopts Harness ${v}`,
          link: `https://github.com/${s.owner_name}/commit/${at[1]}`,
          source: `${s.repo} .harness.json`,
        });
    }
  }
  const order = (e) => `${e.date} ${e.repo === 'all' ? '~' : e.repo} ${e.title}`;
  return { events: events.sort((a, b) => order(a).localeCompare(order(b))), problems };
}
