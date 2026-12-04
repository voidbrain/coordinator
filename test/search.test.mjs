// F-036-T01: search finds text in every indexed repository's open records and steps at the cached commit, from the
// live index's local clones (nerv:F-169 hand-off). Local fixture repositories only, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { answer, TOOLS } from '../src/read-tools.mjs';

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

const RECORD = '### F-001\n\n**Invented record**\n\nInvented prose.\n';
const STEP = '{\n  "id": "F-001-T01",\n  "title": "Invented step"\n}\n';
const ARCHIVE =
  '# Invented archive\n\n### B-001\n\n**Invented old bug**\n\nOld prose.\n\n---\n\n### B-002\n\n**Another**\n\nOther prose.\n';
const BIG = `### F-002\n\n${'x'.repeat(30000)}\n`;

// A data folder with alpha's bare clone at clones/alpha.git and a cache whose rows name files at its commit.
function fixture(t, { clone = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'search records '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const work = join(dir, 'work');
  const files = {
    'docs/work/records/F-001.md': RECORD,
    'docs/work/records/F-002.md': BIG,
    'docs/work/tasks/F-001-T01.json': STEP,
    'docs/archive/backlog-2026.md': ARCHIVE,
  };
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(dirname(join(work, f)), { recursive: true });
    writeFileSync(join(work, f), text);
  }
  git(work, 'init', '-q', '-b', 'main');
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'fixture');
  const sha = git(work, 'rev-parse', 'HEAD');
  const data = join(dir, 'data');
  mkdirSync(join(data, 'clones'), { recursive: true });
  if (clone) execFileSync('git', ['clone', '-q', '--bare', work, join(data, 'clones', 'alpha.git')], { env });
  writeFileSync(join(work, 'docs/work/records/F-001.md'), 'changed after the commit\n');
  const db = join(data, 'index.sqlite');
  const record = (id, file, archived = 0) => ({
    repo: 'alpha',
    id,
    kind: id[0],
    title: `Invented ${id}`,
    status: archived ? 'Closed' : 'Open',
    priority: 'P2',
    effort: 'Small',
    human_action: 'No',
    next: null,
    file,
    archived,
  });
  const source = (repo, commit, layout = 'source-owned') => ({
    repo,
    owner_name: `example/${repo}`,
    ref: 'main',
    commit_sha: commit,
    read_at: '2026-12-03T09:00:00.000Z',
    layout,
  });
  write(db, 'alpha', source('alpha', sha), {
    records: [
      record('F-001', 'docs/work/records/F-001.md'),
      record('F-002', 'docs/work/records/F-002.md'),
      record('B-001', 'docs/archive/backlog-2026.md', 1),
    ],
    steps: [
      {
        repo: 'alpha',
        id: 'F-001-T01',
        parent: 'F-001',
        title: 'Invented step',
        status: 'planned',
        owner_kind: null,
        agent_hours: 1,
        owner_hours: null,
        file: 'docs/work/tasks/F-001-T01.json',
      },
    ],
    depends_on: [],
    prs: [],
    problems: [],
  });
  write(db, 'gamma', source('gamma', null, 'unreadable'), {
    records: [],
    steps: [],
    depends_on: [],
    prs: [],
    problems: [{ repo: 'gamma', file: null, message: 'unreadable repository: invented' }],
  });
  return { db, sha };
}

test('search is listed as a read-only tool taking a query', () => {
  const tool = TOOLS.find((x) => x.name === 'search');
  assert.ok(tool, 'search is a tool');
  assert.deepEqual(tool.inputSchema.required, ['query']);
  assert.equal(tool.annotations.readOnlyHint, true);
});

test('search finds a record and a step by their text at the cached commit, ignoring case', (t) => {
  const { db } = fixture(t);
  const r = answer(db, 'search', { query: 'INVENTED PROSE' });
  assert.deepEqual(
    r.hits.map((h) => [h.ref, h.kind, h.title]),
    [['alpha:F-001', 'record', 'Invented F-001']],
    'the edit after the commit is not read; the archive is not searched',
  );
  assert.match(r.hits[0].snippet, /Invented prose/);
  const step = answer(db, 'search', { query: 'invented step' });
  assert.ok(step.hits.some((h) => h.ref === 'alpha:F-001-T01' && h.kind === 'step'));
  assert.deepEqual(r.skipped, ['gamma']);
});

test('search refuses a query under two characters and caps its hits', (t) => {
  const { db } = fixture(t);
  assert.throws(() => answer(db, 'search', { query: 'x' }), /at least 2 characters/);
  const capped = answer(db, 'search', { query: 'invented', limit: 1 });
  assert.equal(capped.hits.length, 1);
  assert.equal(capped.truncated, true);
});

test('search refuses an unknown argument and a bad limit', (t) => {
  const { db } = fixture(t);
  assert.throws(() => answer(db, 'search', { query: 'invented', repo: 'alpha' }), /unknown argument repo/);
  assert.throws(() => answer(db, 'search', { query: 'invented', limit: 0 }), /limit must be an integer from 1 to 200/);
});

test('search leaves out closed work and matches a query that starts with a dash as text (review of #217)', (t) => {
  const { db } = fixture(t);
  assert.deepEqual(answer(db, 'search', { query: '--open-files-in-pager=x' }).hits, []);
  assert.deepEqual(answer(db, 'search', { query: 'Old prose' }).hits, [], 'archived records are not searched');
});

test('search maps hits through each row file and skips a record the index reads as closed', (t) => {
  const { db, sha } = fixture(t);
  const row = (id, file, status) => ({
    repo: 'alpha',
    id,
    kind: 'F',
    title: `Invented ${id}`,
    status,
    priority: 'P2',
    effort: 'Small',
    human_action: 'No',
    next: null,
    file,
    archived: 0,
  });
  const src = {
    repo: 'alpha',
    owner_name: 'example/alpha',
    ref: 'main',
    commit_sha: sha,
    read_at: '2026-12-03T09:00:00.000Z',
    layout: 'source-owned',
  };
  write(db, 'alpha', src, {
    records: [row('F-009', 'docs/work/records/F-001.md', 'Open'), row('F-002', 'docs/work/records/F-002.md', 'Closed')],
    steps: [],
    depends_on: [],
    prs: [],
    problems: [],
  });
  assert.deepEqual(
    answer(db, 'search', { query: 'invented prose' }).hits.map((h) => h.ref),
    ['alpha:F-009'],
    'the row whose file matched, not the file name',
  );
  assert.deepEqual(answer(db, 'search', { query: 'xxxx' }).hits, [], 'F-002 is closed');
});
