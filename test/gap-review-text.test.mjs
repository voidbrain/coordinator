// F-033-T14: the three gap kinds that read record text (a cross-repository need with no counterpart, a step that still
// waits on done work, the owner's turn without a page), answered by gap_review from the index's local clones at the
// cached commit. Invented local fixture repositories only, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { answer, cloneReads } from '../src/read-tools.mjs';

const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
};
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', env }).trim();
const recordText = (id, prose) => `### ${id}\n\n**Invented ${id}**\n\n${prose}\n`;
const task = (id, extra = {}) => ({ id, parent: id.slice(0, 5), title: `Invented ${id}`, dependsOn: [], ...extra });

// Commits `files` to a new repository and leaves its bare clone at <data>/clones/<repo>.git; answers the commit.
function repository(dir, data, repo, files) {
  const work = join(dir, repo);
  for (const [f, content] of Object.entries(files)) {
    mkdirSync(dirname(join(work, f)), { recursive: true });
    writeFileSync(join(work, f), typeof content === 'string' ? content : JSON.stringify(content, null, 2) + '\n');
  }
  git(work, 'init', '-q', '-b', 'main');
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'fixture');
  execFileSync('git', ['clone', '-q', '--bare', work, join(data, 'clones', `${repo}.git`)], { env });
  return git(work, 'rev-parse', 'HEAD');
}

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'gap text '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const data = join(dir, 'data');
  mkdirSync(join(data, 'clones'), { recursive: true });
  const db = join(data, 'index.sqlite');
  const source = (repo, commit) => ({
    repo,
    owner_name: `example/${repo}`,
    ref: 'main',
    commit_sha: commit,
    read_at: '2026-12-05T09:00:00.000Z',
    layout: 'source-owned',
  });
  const record = (repo, id, extra = {}) => ({
    repo,
    id,
    kind: id[0],
    title: `Invented ${id}`,
    status: 'Open',
    priority: 'P2',
    effort: 'Small',
    human_action: 'No',
    next: 'Next: from tasks.',
    file: `docs/work/records/${id}.md`,
    archived: 0,
    ...extra,
  });
  const step = (repo, t, status, ownerKind = null) => ({
    repo,
    id: t.id,
    parent: t.parent,
    title: t.title,
    status,
    owner_kind: ownerKind,
    agent_hours: ownerKind ? 0 : 1,
    owner_hours: ownerKind ? 0.25 : null,
    file: `docs/work/tasks/${t.id}.json`,
  });
  const deps = (repo, t) =>
    t.dependsOn.map((target) => ({ repo, item: t.id, target, file: `docs/work/tasks/${t.id}.json` }));

  // alpha: F-010 needs beta in prose and beta names alpha nowhere; F-011 names a beta record that exists; F-012's
  // steps: T01 waits on a closed beta step not recorded as met, T02 records it met, T03 is the owner's decision with no
  // page, T04 a procedure with its page, T05 an owner step still waiting on T03; F-013 waits on the owner's decision
  // with no command or link, F-014 gives a command.
  const a = {
    t01: task('F-012-T01', { dependsOn: ['beta:F-020-T01'] }),
    t02: task('F-012-T02', { dependsOn: ['beta:F-020-T01'], externalMet: ['beta:F-020-T01'] }),
    t03: task('F-012-T03', { effort: { ownerKind: 'decision', ownerHours: 0.25 } }),
    t04: task('F-012-T04', { effort: { ownerKind: 'procedure', ownerHours: 0.25 }, ownerLink: 'docs/invented.md' }),
    t05: task('F-012-T05', { dependsOn: ['F-012-T03'], effort: { ownerKind: 'decision', ownerHours: 0.25 } }),
  };
  const alphaSha = repository(dir, data, 'alpha', {
    'docs/work/records/F-010.md': recordText('F-010', 'Invented feed. It waits on beta for the invented export.'),
    'docs/work/records/F-011.md': recordText('F-011', 'It needs beta:F-020 first.'),
    'docs/work/records/F-012.md': recordText('F-012', 'Invented steps.'),
    'docs/work/records/F-013.md': recordText('F-013', 'Invented decision.'),
    'docs/work/records/F-014.md': recordText('F-014', 'Invented procedure.'),
    ...Object.fromEntries(Object.values(a).map((x) => [`docs/work/tasks/${x.id}.json`, x])),
  });
  write(db, 'alpha', source('alpha', alphaSha), {
    records: [
      record('alpha', 'F-010'),
      record('alpha', 'F-011'),
      record('alpha', 'F-012'),
      record('alpha', 'F-013', { human_action: 'Decision', next: '🧑 → Human action required: Decision Decide it.' }),
      record('alpha', 'F-014', { human_action: 'Procedure', next: 'Run `npm run invented`.' }),
    ],
    steps: [
      step('alpha', a.t01, 'planned'),
      step('alpha', a.t02, 'planned'),
      step('alpha', a.t03, 'planned', 'decision'),
      step('alpha', a.t04, 'planned', 'procedure'),
      step('alpha', a.t05, 'planned', 'decision'),
    ],
    depends_on: Object.values(a).flatMap((x) => deps('alpha', x)),
    prs: [],
    problems: [],
  });
  const b1 = task('F-020-T01'),
    b2 = task('F-020-T02', { dependsOn: ['F-020-T01'] });
  const betaSha = repository(dir, data, 'beta', {
    'docs/work/records/F-020.md': recordText('F-020', 'Invented export.'),
    'docs/work/tasks/F-020-T01.json': b1,
    'docs/work/tasks/F-020-T02.json': b2,
  });
  write(db, 'beta', source('beta', betaSha), {
    records: [record('beta', 'F-020')],
    steps: [step('beta', b1, 'closed'), step('beta', b2, 'planned')],
    depends_on: deps('beta', b2),
    prs: [],
    problems: [],
  });
  // gamma has rows but no local clone.
  write(db, 'gamma', source('gamma', 'c'.repeat(40)), {
    records: [record('gamma', 'F-030')],
    steps: [],
    depends_on: [],
    prs: [],
    problems: [],
  });
  return db;
}

const TEXT_KINDS = [
  'Cross-repository need with no counterpart (text heuristic)',
  'Waits on work that is done',
  "Owner's turn without a page",
];

test('gap_review answers the kinds that read record text, from the clones at the cached commit', (t) => {
  const r = answer(fixture(t), 'gap_review', {});
  const found = r.gaps.filter((g) => TEXT_KINDS.includes(g.kind)).map((g) => [g.kind, g.where, g.proposal]);
  assert.deepEqual(found, [
    [
      'Cross-repository need with no counterpart (text heuristic)',
      'alpha:F-010',
      'beta: a record for what alpha:F-010 needs from it, or alpha: drop the dependency',
    ],
    [
      'Waits on work that is done',
      'alpha:F-012-T01',
      'alpha: record the met prerequisites of other repositories (externalMet) so F-012-T01 can start',
    ],
    [
      "Owner's turn without a page",
      'alpha:F-012-T03',
      'alpha: write the page for F-012-T03 (the commands or text to paste and the expected result) and link it',
    ],
    [
      "Owner's turn without a page",
      'alpha:F-013',
      'alpha: add the exact commands or text to paste, and the expected result, to F-013',
    ],
  ]);
  assert.match(r.gaps.find((g) => g.where === 'alpha:F-010').evidence, /^"It waits on beta for the invented export\."/);
  // a repository whose record text the index could not read is named, never read as no gaps
  assert.deepEqual(r.notServed, ['gamma: no local clone, so the kinds that read record text skip it']);
});

// B-030-T07: gap_review, project_health and trend_stats read the clones once per index snapshot, not on every call.
test('the clones are read once per snapshot: a second call reads no git and answers the same', (t) => {
  const db = fixture(t);
  const now = new Date('2026-12-05T12:00:00Z');
  const tools = ['gap_review', 'project_health', 'trend_stats'];
  const first = tools.map((n) => answer(db, n, {}, now));
  const read = cloneReads;
  assert.ok(read > 0, 'the first answers read the clones');
  assert.deepEqual(
    tools.map((n) => answer(db, n, {}, now)),
    first,
  );
  assert.equal(cloneReads, read, 'no git read on the second call');
  // a rebuild (a new cache file) is a new snapshot: the clones are read again
  write(
    db,
    'gamma',
    {
      repo: 'gamma',
      owner_name: 'example/gamma',
      ref: 'main',
      commit_sha: 'c'.repeat(40),
      read_at: '2026-12-05T10:00:00.000Z',
      layout: 'source-owned',
    },
    { records: [], steps: [], depends_on: [], prs: [], problems: [] },
  );
  answer(db, 'gap_review', {}, now);
  assert.ok(cloneReads > read);
});
