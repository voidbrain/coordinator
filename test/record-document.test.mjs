// F-031-T01: record_document answers a record's Markdown or a step's JSON from the live index's local clone at the
// commit the cache holds (nerv:F-164 hand-off). Local fixture repositories only, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { buildLocal, write } from '../tools/backlog-index.mjs';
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
  const dir = mkdtempSync(join(tmpdir(), 'record document '));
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

test('record_document is listed as a read-only tool taking one ref', () => {
  const tool = TOOLS.find((x) => x.name === 'record_document');
  assert.ok(tool);
  assert.deepEqual(tool.inputSchema.required, ['ref']);
  assert.equal(tool.annotations.readOnlyHint, true);
});

test("a record's Markdown and a step's JSON come from the clone at the cached commit", (t) => {
  const { db, sha } = fixture(t);
  const r = answer(db, 'record_document', { ref: 'alpha:F-001' });
  assert.equal(r.ref, 'alpha:F-001');
  assert.deepEqual(r.document, {
    kind: 'record',
    format: 'markdown',
    text: RECORD,
    truncated: false,
    source: {
      repo: 'alpha',
      file: 'docs/work/records/F-001.md',
      commit: sha,
      url: `https://github.com/example/alpha/blob/${sha}/docs/work/records/F-001.md`,
    },
  });
  const s = answer(db, 'record_document', { ref: 'alpha:F-001-T01' }).document;
  assert.deepEqual([s.kind, s.format, s.text], ['step', 'json', STEP]);
});

test('a record in an archive or ledger answers only its own section', (t) => {
  const { db } = fixture(t);
  const d = answer(db, 'record_document', { ref: 'alpha:B-001' }).document;
  assert.equal(d.text, '### B-001\n\n**Invented old bug**\n\nOld prose.\n\n---\n');
});

test('a long document is cut to 24,000 characters and marked truncated; the answer stays under 32 KB', (t) => {
  const { db } = fixture(t);
  const r = answer(db, 'record_document', { ref: 'alpha:F-002' });
  assert.equal(r.document.truncated, true);
  assert.equal(r.document.text.length, 24000);
  assert.ok(Buffer.byteLength(JSON.stringify(r)) < 32 * 1024);
});

test('unknown IDs answer null; unknown or unreadable repositories and a missing clone are errors', (t) => {
  const { db } = fixture(t);
  assert.equal(answer(db, 'record_document', { ref: 'alpha:F-099' }).document, null);
  assert.throws(() => answer(db, 'record_document', { ref: 'delta:F-001' }), /delta is not in the index/);
  assert.throws(() => answer(db, 'record_document', { ref: 'gamma:F-001' }), /gamma is unknown/);
  assert.throws(() => answer(db, 'record_document', { ref: 'alpha' }), /ref must be repo:ID/);
  assert.throws(() => answer(db, 'record_document', { ref: 'alpha:F-001', x: 1 }), /unknown argument x/);
  const bare = fixture(t, { clone: false });
  assert.throws(() => answer(bare.db, 'record_document', { ref: 'alpha:F-001' }), /no local clone of alpha/);
});

// B-032-T01: since 🦺 Harness 14.6.0 (B-189) a record's notes may be one file each under docs/work/notes/<ID>/. Built by
// the index from a fixture repository, record_document merges them into the record's ## Notes in the harness order:
// newest first by day, then time (an untimed note after the timed ones of its day), then file name; each before the
// first dated paragraph of the record's own notes older than it, the rest after them.
const PROSE =
  '# B-001\n\n## Issue\n\nAn invented issue.\n\n## Reproduce\n\nSteps.\n\n## Check\n\nA check.\n\n## Notes\n\n' +
  '2026-12-14: An inline note.\n';
const PROSE_PLAIN = PROSE.replace('B-001', 'B-002');
const PROSE_NO_NOTES = PROSE.replace('B-001', 'B-003').split('## Notes')[0];
const JSON_RECORD = (id) =>
  JSON.stringify({
    version: 1,
    id,
    kind: 'bug',
    title: `Invented ${id}`,
    priority: 'P2',
    opened: '2026-12-01',
    reviewed: '2026-12-01',
  });
const STEP_OF = (id) =>
  JSON.stringify({
    version: 1,
    id: `${id}-T01`,
    parent: id,
    title: 'Invented step',
    goal: 'An invented outcome',
    status: 'planned',
    acceptance: ['Observable result'],
    dependsOn: [],
    resources: ['src/a.txt'],
    capabilities: ['bounded-edit'],
    privacy: 'Invented fixture',
    validation: ['node --test'],
    escalation: ['Stop on ambiguity'],
    effort: { size: 'small', estimate: '1 h', basis: 'Fixture', reviewed: '2026-12-01', agentHours: 1 },
  });

async function built(t) {
  const dir = mkdtempSync(join(tmpdir(), 'record document build '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const work = join(dir, 'alpha');
  const files = {
    '.harness.json': JSON.stringify({
      workItems: {
        enabled: true,
        layout: 'docs/work/layout.json',
        records: 'docs/work/records',
        tasks: 'docs/work/tasks',
        profiles: 'docs/agents/model-profiles.json',
        featurePlans: true,
      },
    }),
    'docs/work/layout.json': JSON.stringify({
      version: 1,
      segments: [{ text: '# Invented\n\n## Work items\n\n' }, { records: 'all' }],
    }),
    'docs/agents/model-profiles.json': JSON.stringify({
      version: 1,
      profiles: [
        { id: 'fixture', model: 'invented', status: 'candidate', capabilities: ['bounded-edit'], evidence: [] },
      ],
    }),
    'docs/work/records/B-001.json': JSON_RECORD('B-001'),
    'docs/work/records/B-001.md': PROSE,
    'docs/work/records/B-002.json': JSON_RECORD('B-002'),
    'docs/work/records/B-002.md': PROSE_PLAIN,
    'docs/work/tasks/B-001-T01.json': STEP_OF('B-001'),
    'docs/work/tasks/B-002-T01.json': STEP_OF('B-002'),
    'docs/work/records/B-003.json': JSON_RECORD('B-003'),
    'docs/work/records/B-003.md': PROSE_NO_NOTES,
    'docs/work/tasks/B-003-T01.json': STEP_OF('B-003'),
    'docs/work/notes/B-003/2026-12-15-untimed.md': 'An untimed fragment.\n',
    'docs/work/notes/B-001/2026-12-13-0900-an-older-note.md': 'An older\nfragment.\n',
    'docs/work/notes/B-001/2026-12-15-1000-a-newer-note.md': 'A newer fragment.\n',
  };
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(dirname(join(work, f)), { recursive: true });
    writeFileSync(join(work, f), text);
  }
  git(work, 'init', '-q', '-b', 'main');
  git(work, 'remote', 'add', 'origin', 'https://github.com/example/alpha.git');
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'fixture');
  const data = join(dir, 'data');
  mkdirSync(join(data, 'clones'), { recursive: true });
  execFileSync('git', ['clone', '-q', '--bare', work, join(data, 'clones', 'alpha.git')], { env });
  const db = join(data, 'index.sqlite');
  await buildLocal(db, 'alpha', work);
  return db;
}

test('B-032-T01: a record built by the index answers with its note fragments merged in the harness order', async (t) => {
  const db = await built(t);
  const d = answer(db, 'record_document', { ref: 'alpha:B-001' }).document;
  assert.equal(d.source.file, 'docs/work/records/B-001.md');
  assert.equal(
    d.text,
    PROSE.replace(
      '2026-12-14: An inline note.\n',
      '2026-12-15: A newer fragment.\n\n2026-12-14: An inline note.\n\n2026-12-13: An older fragment.\n',
    ),
  );
  assert.equal(d.truncated, false);
});

test('B-032-T01: a record without a notes folder answers its file unchanged', async (t) => {
  const db = await built(t);
  assert.equal(answer(db, 'record_document', { ref: 'alpha:B-002' }).document.text, PROSE_PLAIN);
});

test('B-032-T01: a record with fragments and no ## Notes section gains one at its end', async (t) => {
  const db = await built(t);
  assert.equal(
    answer(db, 'record_document', { ref: 'alpha:B-003' }).document.text,
    `${PROSE_NO_NOTES}## Notes\n\n2026-12-15: An untimed fragment.\n`,
  );
});
