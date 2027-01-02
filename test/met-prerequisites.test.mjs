// F-067-T07: a prerequisite of another project that is closed there is recorded (externalMet) by the daily closing,
// and gap_review names each one that is left. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { gapReview } from '../src/gap-review.mjs';
import { step, dailyBotPrs, fakeGitHub, LIST } from './derived-closing-fixtures.mjs';

const source = (repo) => ({
  repo,
  owner_name: `example/${repo}`,
  ref: 'main',
  commit_sha: 'a'.repeat(40),
  read_at: '2026-12-29T09:00:00.000Z',
  layout: 'source-owned',
});
const dep = (item, target) => ({ repo: 'alpha', item, target, file: `docs/work/tasks/${item}.json` });

// alpha:F-003-T01 waits on beta:B-002-T03 (closed) and beta:B-002-T02 (planned); F-003-T02 waits on a step of its own.
function cache(t) {
  const dir = mkdtempSync(join(tmpdir(), 'met prerequisites '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const db = join(dir, 'index.sqlite');
  write(db, 'alpha', source('alpha'), {
    records: [],
    steps: [step('alpha', 'F-003-T01', 'planned'), step('alpha', 'F-003-T02', 'planned')],
    depends_on: [dep('F-003-T01', 'beta:B-002-T03'), dep('F-003-T01', 'beta:B-002-T02'), dep('F-003-T02', 'F-003-T01')],
    prs: [],
    problems: [],
  });
  write(db, 'beta', source('beta'), {
    records: [],
    steps: [step('beta', 'B-002-T02', 'planned'), step('beta', 'B-002-T03', 'closed')],
    depends_on: [],
    prs: [],
    problems: [],
  });
  return db;
}

const taskFile = (extra = {}) =>
  JSON.stringify({
    version: 1,
    id: 'F-003-T01',
    parent: 'F-003',
    title: 'Invented',
    status: 'planned',
    dependsOn: ['beta:B-002-T03', 'beta:B-002-T02'],
    ...extra,
  });

test('the daily closing records a met prerequisite of another project in the same pull request', async (t) => {
  const gh = fakeGitHub();
  gh.files.set('example/alpha:docs/work/tasks/F-003-T01.json', taskFile());
  const out = await dailyBotPrs({ db: cache(t), list: LIST, github: gh, day: '2026-12-29', log: () => {} });
  assert.deepEqual(
    out.map((o) => [o.repo, o.number]),
    [['alpha', 101]],
  );
  const [opened] = gh.calls.opened;
  assert.deepEqual(
    opened.files.map((f) => f.path),
    ['docs/work/tasks/F-003-T01.json'],
  );
  const data = JSON.parse(opened.files[0].content);
  assert.deepEqual(data.externalMet, ['beta:B-002-T03'], 'only the one that is closed');
  assert.equal(data.status, 'planned');
  assert.match(opened.body, /F-003-T01/);
});

// The daily closing's PR of 2026-12-30 only recorded met prerequisites in seven repositories, and none of its steps
// named it, so check:pr-record refused each of them.
const FILE = 'docs/work/tasks/F-003-T01.json';
/** Every task file as the pull request leaves it, by repository. */
const left = (gh) =>
  new Map(
    [...gh.calls.opened, ...gh.calls.pushed].flatMap((c) =>
      c.files.map((f) => [`${c.ownerName}:${f.path}`, JSON.parse(f.content)]),
    ),
  );

test('B-057: a pull request that only records met prerequisites names itself in each step, in every repository', async (t) => {
  const db = cache(t);
  // beta and gamma each have a step that waits on what is closed in another repository.
  for (const [repo, target] of [
    ['beta', 'alpha:F-009-T01'],
    ['gamma', 'beta:B-002-T03'],
  ])
    write(db, repo, source(repo), {
      records: [],
      steps: [step(repo, 'F-003-T01', 'planned'), ...(repo === 'beta' ? [step('beta', 'B-002-T03', 'closed')] : [])],
      depends_on: [{ ...dep('F-003-T01', target), repo }],
      prs: [],
      problems: [],
    });
  write(db, 'alpha', source('alpha'), {
    records: [],
    steps: [step('alpha', 'F-003-T01', 'planned'), step('alpha', 'F-009-T01', 'closed')],
    depends_on: [dep('F-003-T01', 'beta:B-002-T03')],
    prs: [],
    problems: [],
  });
  const gh = fakeGitHub();
  gh.files.set(`example/alpha:${FILE}`, taskFile({ prs: [{ pr: 7, note: 'planned' }] }));
  gh.files.set(`example/beta:${FILE}`, taskFile({ dependsOn: ['alpha:F-009-T01'] })); // no pull request named yet
  gh.files.set(`example/gamma:${FILE}`, taskFile());
  const out = await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-29', log: () => {} });
  assert.deepEqual(
    out.map((o) => o.repo),
    ['alpha', 'beta', 'gamma'],
  );
  const files = left(gh);
  for (const { repo, number } of out) {
    const { prs, status, externalMet } = files.get(`example/${repo}:${FILE}`);
    assert.deepEqual(prs.at(-1), { pr: number, note: 'derived closing 2026-12-29' }, repo);
    assert.deepEqual([status, externalMet.length], ['planned', 1]);
  }
  assert.deepEqual(files.get(`example/alpha:${FILE}`).prs[0], { pr: 7, note: 'planned' }, 'what it named stays');
});

test('B-057: one still open names itself in what it records now, and in what it recorded before without its number', async (t) => {
  const added = fakeGitHub({ openBot: ['example/alpha'] });
  added.files.set(`example/alpha:${FILE}`, taskFile());
  await dailyBotPrs({ db: cache(t), list: LIST, github: added, day: '2026-12-29', log: () => {} });
  assert.deepEqual(
    left(added)
      .get(`example/alpha:${FILE}`)
      .prs.map((p) => p.pr),
    [98],
  );

  const before = fakeGitHub({ openBot: ['example/alpha'] });
  before.onBranch = async (ownerName) => ({ files: ownerName === 'example/alpha' ? [FILE] : [], others: [] });
  before.files.set(`example/alpha:${FILE}`, taskFile({ externalMet: ['beta:B-002-T03'] }));
  const look = () => dailyBotPrs({ db: cache(t), list: LIST, github: before, day: '2026-12-29', log: () => {} });
  await look();
  assert.equal(before.calls.pushed.length, 1);
  const [file] = before.calls.pushed[0].files;
  assert.deepEqual(
    JSON.parse(file.content).prs.map((p) => p.pr),
    [98],
  );
  before.files.set(`example/alpha:${FILE}`, file.content);
  await look();
  assert.equal(before.calls.pushed.length, 1, 'named once');
});

test('a prerequisite already recorded as met, or a file that changed on main, opens nothing', async (t) => {
  const recorded = fakeGitHub();
  recorded.files.set('example/alpha:docs/work/tasks/F-003-T01.json', taskFile({ externalMet: ['beta:B-002-T03'] }));
  assert.deepEqual(
    await dailyBotPrs({ db: cache(t), list: LIST, github: recorded, day: '2026-12-29', log: () => {} }),
    [],
    'after one run the count is 0',
  );
  const moved = fakeGitHub();
  moved.files.set('example/alpha:docs/work/tasks/F-003-T01.json', taskFile({ status: 'implemented' }));
  assert.deepEqual(
    await dailyBotPrs({ db: cache(t), list: LIST, github: moved, day: '2026-12-29', log: () => {} }),
    [],
  );
});

test('an implemented step also has its met prerequisite recorded (audit:count named four such on 2026-12-31)', async (t) => {
  const db = cache(t);
  write(db, 'alpha', source('alpha'), {
    records: [],
    steps: [step('alpha', 'F-003-T01', 'implemented')],
    depends_on: [dep('F-003-T01', 'beta:B-002-T03')],
    prs: [],
    problems: [],
  });
  const gh = fakeGitHub();
  gh.files.set(`example/alpha:${FILE}`, taskFile({ status: 'implemented', dependsOn: ['beta:B-002-T03'] }));
  await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-31', log: () => {} });
  const data = left(gh).get(`example/alpha:${FILE}`);
  assert.deepEqual(data.externalMet, ['beta:B-002-T03']);
  assert.equal(data.status, 'implemented');
});

test('gap_review names each met prerequisite not recorded, also when the step waits on something else', () => {
  const c = {
    records: [],
    steps: [
      { repo: 'alpha', id: 'F-003-T01', parent: 'F-003', status: 'planned' },
      { repo: 'alpha', id: 'F-003-T02', parent: 'F-003', status: 'planned' },
    ],
    repoNames: [{ id: 'coordinator' }],
    sources: [],
    order: [],
  };
  const graph = { gaps: { danglingPrerequisites: [], brokenChains: [], missingEstimate: [] } };
  const tasks = new Map([
    ['alpha:F-003-T01', { dependsOn: ['beta:B-002-T03', 'beta:B-002-T02'] }],
    ['alpha:F-003-T02', { dependsOn: ['beta:B-002-T03'], externalMet: ['beta:B-002-T03'] }],
  ]);
  const gaps = gapReview(c, graph, [], (k) => k === 'beta:B-002-T03', { read: new Set(), prose: new Map(), tasks });
  assert.deepEqual(
    gaps.map((g) => [g.kind, g.where]),
    [['Met prerequisite not recorded', 'alpha:F-003-T01']],
  );
  assert.match(gaps[0].evidence, /beta:B-002-T03/);
  assert.doesNotMatch(gaps[0].evidence, /B-002-T02/);
});
