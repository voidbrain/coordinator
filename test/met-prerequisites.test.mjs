// F-067-T07: a prerequisite of another project that is closed there is recorded (externalMet) by the daily closing,
// and gap_review names each one that is left. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { dailyBotPrs } from '../src/derived-closing.mjs';
import { gapReview } from '../src/gap-review.mjs';
import { step, fakeGitHub, LIST, fakeProof } from './derived-closing-fixtures.mjs';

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
  const out = await dailyBotPrs({
    db: cache(t),
    list: LIST,
    github: gh,
    proof: fakeProof(),
    day: '2026-12-29',
    log: () => {},
  });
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

test('a prerequisite already recorded as met, or a file that changed on main, opens nothing', async (t) => {
  const recorded = fakeGitHub();
  recorded.files.set('example/alpha:docs/work/tasks/F-003-T01.json', taskFile({ externalMet: ['beta:B-002-T03'] }));
  assert.deepEqual(
    await dailyBotPrs({
      db: cache(t),
      list: LIST,
      github: recorded,
      proof: fakeProof(),
      day: '2026-12-29',
      log: () => {},
    }),
    [],
    'after one run the count is 0',
  );
  const moved = fakeGitHub();
  moved.files.set('example/alpha:docs/work/tasks/F-003-T01.json', taskFile({ status: 'implemented' }));
  assert.deepEqual(
    await dailyBotPrs({
      db: cache(t),
      list: LIST,
      github: moved,
      proof: fakeProof(),
      day: '2026-12-29',
      log: () => {},
    }),
    [],
  );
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
