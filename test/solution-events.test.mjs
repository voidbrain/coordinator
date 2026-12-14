// F-043-T02: the solution's dated events a trend chart marks: docs/solution-events.json (rule, format, process,
// release, tool), checked here, plus each Harness release tag and each project's adoption of a Harness version (the
// commit that changed its .harness.json version), served by trend_stats in its window. Invented data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { write } from '../tools/backlog-index.mjs';
import { answer, TOOLS } from '../src/read-tools.mjs';
import { checkEvents } from '../src/events.mjs';

const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
};
const git = (dir, args, when) =>
  execFileSync('git', ['-C', dir, ...args], {
    encoding: 'utf8',
    env: when ? { ...env, GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when } : env,
  }).trim();
const NOW = new Date('2026-12-10T12:00:00Z');
const event = (extra = {}) => ({
  date: '2026-12-09',
  repo: 'all',
  kind: 'process',
  title: 'Invented merge trains',
  link: null,
  source: 'alpha:docs/archive/reconciliation-2026.md',
  ...extra,
});

test('checkEvents accepts a valid file and names each wrong entry', () => {
  const repos = ['alpha', 'beta'];
  assert.deepEqual(checkEvents(JSON.stringify({ version: 1, events: [event()] }), repos), []);
  assert.deepEqual(
    checkEvents(
      JSON.stringify({
        version: 1,
        events: [
          event({ date: '2026-02-30' }),
          event({ kind: 'party' }),
          event({ repo: 'gamma' }),
          event({ title: '' }),
          event({ link: 'ftp://x' }),
          event({ source: undefined }),
        ],
      }),
      repos,
    ),
    [
      'event 1: date must be a real YYYY-MM-DD day',
      'event 2: kind must be one of rule, format, process, release, tool',
      'event 3: repo must be all or a solution repository (alpha, beta)',
      'event 4: title must be a non-empty string',
      'event 5: link must be an https URL or null',
      'event 6: source must name where the date comes from',
    ],
  );
  assert.deepEqual(checkEvents('{ no', repos), ['the events file is not valid JSON']);
  assert.deepEqual(checkEvents('{"version":1}', repos), ['write {"version": 1, "events": [...]}']);
});

test("the coordinator's docs/solution-events.json is valid", () => {
  const solution = JSON.parse(readFileSync(new URL('../.solution.json', import.meta.url), 'utf8'));
  const text = readFileSync(new URL('../docs/solution-events.json', import.meta.url), 'utf8');
  assert.deepEqual(checkEvents(text, [solution.id, ...solution.repositories.map((r) => r.id)]), []);
});

// Three invented repositories with local clones: the hub holds the events file, project-harness two release tags,
// alpha two Harness adoptions.
function index(t) {
  const work = mkdtempSync(join(tmpdir(), 'solution events '));
  t.after(() => rmSync(work, { recursive: true, force: true }));
  mkdirSync(join(work, 'clones'));
  const repo = (name, commits) => {
    const dir = join(work, name);
    mkdirSync(dir);
    git(dir, ['init', '-q', '-b', 'main']);
    for (const [when, files, tag] of commits) {
      for (const [path, content] of Object.entries(files)) {
        mkdirSync(join(dir, path, '..'), { recursive: true });
        writeFileSync(join(dir, path), typeof content === 'string' ? content : JSON.stringify(content, null, 2));
      }
      git(dir, ['add', '-A']);
      git(dir, ['commit', '-qm', when], when);
      if (tag) git(dir, ['tag', tag]);
    }
    git(work, ['clone', '-q', '--bare', dir, join(work, 'clones', `${name}.git`)]);
    return git(dir, ['rev-parse', 'HEAD']);
  };
  const events = {
    version: 1,
    events: [event(), event({ date: '2026-09-01', title: 'Invented old rule', kind: 'rule' })],
  };
  const shas = {
    hub: repo('hub', [['2026-12-09T10:00:00Z', { 'docs/solution-events.json': events }]]),
    'project-harness': repo('project-harness', [
      ['2026-09-02T10:00:00Z', { 'a.txt': '1', '.harness.json': { version: '1.0.0' } }, 'v1.0.0'],
      ['2026-12-02T10:00:00Z', { 'a.txt': '2' }, 'v1.1.0'],
      ['2026-12-03T10:00:00Z', { 'a.txt': '3' }, 'nightly'],
    ]),
    alpha: repo('alpha', [
      ['2026-09-03T10:00:00Z', { '.harness.json': { version: '1.0.0' } }],
      ['2026-12-04T10:00:00Z', { '.harness.json': { version: '1.1.0' } }],
      [
        '2026-12-05T10:00:00Z',
        {
          '.harness.json': { version: '1.1.0', other: { version: '9' } },
          // F-043-T05: steps that carry marks (project-harness F-138)
          'docs/work/tasks/F-001-T01.json': { id: 'F-001-T01', marks: { kind: 'rule', label: 'Invented rule' } },
          'docs/work/tasks/F-001-T02.json': { id: 'F-001-T02', marks: { kind: 'mood', label: 'Invented' } },
          'docs/work/tasks/F-001-T03.json': { id: 'F-001-T03', marks: { kind: 'tool', label: 'Not closed yet' } },
          'docs/work/tasks/F-001-T05.json': { id: 'F-001-T05' },
        },
      ],
    ]),
  };
  const db = join(work, 'index.sqlite');
  for (const [name, sha] of Object.entries(shas))
    write(
      db,
      name,
      {
        repo: name,
        owner_name: `example/${name}`,
        ref: 'main',
        commit_sha: sha,
        read_at: '2026-12-10T09:00:00.000Z',
        layout: 'source-owned',
      },
      { records: [], steps: [], depends_on: [], prs: [], problems: [] },
    );
  const d = new DatabaseSync(db);
  d.exec('CREATE TABLE IF NOT EXISTS solution_order (repo, file, rank, ref, note)');
  d.prepare('INSERT INTO solution_order VALUES (?, ?, ?, ?, ?)').run('hub', 'docs/solution-order.json', 1, null, null);
  d.close();
  return { db };
}

test('trend_stats serves the events in its window: the file, Harness release tags and adoptions', async (t) => {
  const { db } = index(t);
  const alphaLog = (n) => git(join(db, '..', 'alpha'), ['log', '--format=%H', '--reverse']).split('\n')[n];
  const out = answer(db, 'trend_stats', {}, NOW);
  assert.deepEqual(out.events, [
    {
      date: '2026-12-02',
      repo: 'project-harness',
      kind: 'release',
      title: 'Harness v1.1.0',
      link: 'https://github.com/example/project-harness/releases/tag/v1.1.0',
      source: 'project-harness tag v1.1.0',
    },
    {
      date: '2026-12-04',
      repo: 'alpha',
      kind: 'release',
      title: 'Adopts Harness 1.1.0',
      link: `https://github.com/example/alpha/commit/${alphaLog(1)}`,
      source: 'alpha .harness.json',
    },
    event(),
  ]);
  const all = answer(db, 'trend_stats', { weeks: 'all' }, NOW).events;
  assert.deepEqual(
    all.map((e) => [e.date, e.title]),
    [
      ['2026-09-01', 'Invented old rule'],
      ['2026-09-02', 'Harness v1.0.0'],
      ['2026-09-03', 'Adopts Harness 1.0.0'],
      ['2026-12-02', 'Harness v1.1.0'],
      ['2026-12-04', 'Adopts Harness 1.1.0'],
      ['2026-12-09', 'Invented merge trains'],
    ],
  );
  // a repository filter keeps its own events and the solution-wide ones
  assert.deepEqual(
    answer(db, 'trend_stats', { repo: 'alpha' }, NOW).events.map((e) => e.repo),
    ['alpha', 'all'],
  );
});

test('trend_stats names a malformed events file as a problem and serves the rest', async (t) => {
  const { db } = index(t);
  const hub = join(db, '..', 'hub');
  writeFileSync(join(hub, 'docs/solution-events.json'), '{"version":1,"events":[{"date":"nope"}]}');
  git(hub, ['commit', '-qam', 'broken'], '2026-12-09T11:00:00Z');
  git(join(db, '..', 'clones', 'hub.git'), ['fetch', '-q', hub, '+main:main']);
  const d = new DatabaseSync(db);
  d.prepare('UPDATE sources SET commit_sha = ? WHERE repo = ?').run(git(hub, ['rev-parse', 'HEAD']), 'hub');
  d.close();
  const out = answer(db, 'trend_stats', {}, NOW);
  assert.ok(out.eventProblems.some((p) => /^event 1: date/.test(p)));
  assert.deepEqual(
    out.events.map((e) => e.title),
    ['Harness v1.1.0', 'Adopts Harness 1.1.0'],
  );
});

test('trend_stats describes its events', () => {
  const tool = TOOLS.find((x) => x.name === 'trend_stats');
  assert.match(tool.description, /F-043-T02: events/);
  assert.match(tool.description, /docs\/solution-events\.json/);
});

test('trend_stats says when the events file cannot be read', async (t) => {
  const { db } = index(t);
  const d = new DatabaseSync(db);
  d.prepare('DELETE FROM solution_order').run();
  d.close();
  assert.deepEqual(answer(db, 'trend_stats', {}, NOW).eventProblems, [
    'docs/solution-events.json could not be read from the coordinator clone',
  ]);
});

// F-043-T05: a closed step that carries marks is an event on the day it closed, the step its source; an archived
// step's marks come from the JSON its file last held; an open step's marks wait; a wrong marks is a problem line.
test('trend_stats serves an event for each closed step that carries marks', async (t) => {
  const { db } = index(t);
  const d = new DatabaseSync(db);
  d.exec('CREATE TABLE step_dates (repo, id, implemented_on, closed_on, task, last_closed_on)');
  const put = d.prepare('INSERT INTO step_dates VALUES (?, ?, ?, ?, ?, ?)');
  put.run('alpha', 'F-001-T01', null, '2026-12-06', null, '2026-12-07');
  put.run('alpha', 'F-001-T02', null, '2026-12-06', null, null);
  put.run('alpha', 'F-001-T03', '2026-12-06', null, null, null);
  put.run(
    'alpha',
    'F-001-T04',
    null,
    '2026-12-08',
    JSON.stringify({ id: 'F-001-T04', marks: { kind: 'format', label: 'Invented archived format' } }),
    '2026-12-08',
  );
  put.run('alpha', 'F-001-T05', null, '2026-12-08', null, '2026-12-08');
  d.close();
  const sha = git(join(db, '..', 'alpha'), ['rev-parse', 'HEAD']);
  const out = answer(db, 'trend_stats', { weeks: 'all' }, NOW);
  assert.deepEqual(
    out.events.filter((e) => e.source.startsWith('alpha:F-')),
    [
      {
        date: '2026-12-07',
        repo: 'alpha',
        kind: 'rule',
        title: 'Invented rule',
        link: `https://github.com/example/alpha/blob/${sha}/docs/work/tasks/F-001-T01.json`,
        source: 'alpha:F-001-T01',
      },
      {
        date: '2026-12-08',
        repo: 'alpha',
        kind: 'format',
        title: 'Invented archived format',
        link: null,
        source: 'alpha:F-001-T04',
      },
    ],
  );
  assert.deepEqual(
    out.eventProblems.filter((p) => p.startsWith('alpha:')),
    [
      'alpha:F-001-T02: marks must be {"kind": rule, format, process, release or tool, "label": one line of at most 120 characters}',
    ],
  );
});

test("the coordinator's events file back-fills past rule and process changes, each naming its source", () => {
  const file = JSON.parse(readFileSync(new URL('../docs/solution-events.json', import.meta.url), 'utf8'));
  const titles = file.events.map((e) => e.title);
  for (const t of [
    'Closed batches: each queue freezes its next 10 ready steps',
    'Every batch ends with a closing sweep',
  ])
    assert.ok(titles.includes(t), t);
  assert.ok(file.events.every((e) => e.source.trim()));
});
