// F-036-T02: search matches every word on its own (punctuation ignored), each hit carries area, remaining hours and
// state as work_graph gives them, an optional kinds filter (records, steps, areas) and field scope (id, title,
// description), and a query of IDs lists each item (for 𖣂 NERV:F-169-T05). Invented local fixtures only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { write } from '../tools/backlog-index.mjs';
import { answer } from '../src/read-tools.mjs';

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
const task = (id, title, text) => `{\n  "id": "${id}",\n  "title": "${title}",\n  "goal": "${text}"\n}\n`;

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'search words '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const work = join(dir, 'work');
  const files = {
    'docs/work/records/F-010.md': '### F-010\n\n**Invented export**\n\nIt writes the order.json file.\n',
    'docs/work/records/F-011.md': '### F-011\n\n**Invented order view**\n\nOnly the order, as a table.\n',
    'docs/work/records/F-012.md':
      '### F-012\n\n**Invented fixed pack**\n\nRe-measure the fixed pack, showing the results.\n',
    'docs/work/records/F-013.md': '### F-013\n\n**Invented glider**\n\nA fixed wing with a wing-span of two metres.\n',
    'docs/ideas/README.md': '# Ideas\n\n- solar-glider.md, a kite\n',
    'docs/ideas/solar-glider.md':
      '# Invented solar glider\n\n**Added:** 2026-11-29. Evaluation: F-010-T02; see beta:F-020.\n\nA sailplane that rides on sunlight.\n',
    'docs/work/tasks/F-010-T01.json': task('F-010-T01', 'Write the draft', 'An order-draft in JSON'),
    'docs/work/tasks/F-010-T02.json': task('F-010-T02', 'Read the draft', 'Reads the order JSON back'),
    'docs/work/tasks/F-010-T03.json': task('F-010-T03', 'Publish it', 'Publishes the order as JSON'),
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
  execFileSync('git', ['clone', '-q', '--bare', work, join(data, 'clones', 'alpha.git')], { env });
  const db = join(data, 'index.sqlite');
  const record = (id, title) => ({
    repo: 'alpha',
    id,
    kind: 'F',
    title,
    status: 'Open',
    priority: 'P2',
    effort: 'Small',
    human_action: 'No',
    next: null,
    file: `docs/work/records/${id}.md`,
    archived: 0,
  });
  const step = (id, title, status, hours) => ({
    repo: 'alpha',
    id,
    parent: 'F-010',
    title,
    status,
    owner_kind: null,
    agent_hours: hours,
    owner_hours: null,
    file: `docs/work/tasks/${id}.json`,
    runner: null,
    areas: JSON.stringify(['data-flow']),
  });
  write(
    db,
    'alpha',
    {
      repo: 'alpha',
      owner_name: 'example/alpha',
      ref: 'main',
      commit_sha: sha,
      read_at: '2026-12-05T09:00:00.000Z',
      layout: 'source-owned',
    },
    {
      records: [
        record('F-010', 'Invented export'),
        record('F-011', 'Invented order view'),
        record('F-012', 'Invented fixed pack'),
        record('F-013', 'Invented glider'),
      ],
      steps: [
        step('F-010-T01', 'Write the draft', 'planned', 1.5),
        step('F-010-T02', 'Read the draft', 'implemented', 1),
        step('F-010-T03', 'Publish it', 'planned', 2),
      ],
      depends_on: [{ repo: 'alpha', item: 'F-010-T03', target: 'F-010-T01', file: 'docs/work/tasks/F-010-T03.json' }],
      prs: [],
      problems: [],
    },
  );
  const d = new DatabaseSync(db);
  // the areas tables come together, as addAreas writes them
  d.exec('CREATE TABLE areas (repo, rank, id, title, scope, acceptance)');
  d.exec('CREATE TABLE solution_areas (repo, file, rank, ref, note)');
  d.exec('CREATE TABLE area_problems (repo, file, message)');
  d.prepare("INSERT INTO areas VALUES ('alpha', 1, 'data-flow', 'Data flow', 'Invented scope', 'Invented')").run();
  d.close();
  return db;
}
const refs = (r) => r.hits.map((h) => h.ref);

test('search matches every word on its own, in any order, punctuation in the text ignored', (t) => {
  const db = fixture(t);
  const r = answer(db, 'search', { query: 'json order' });
  assert.deepEqual(refs(r), ['alpha:F-010', 'alpha:F-010-T01', 'alpha:F-010-T02', 'alpha:F-010-T03']);
  assert.match(r.hits[0].snippet, /order\.json/);
  assert.deepEqual(refs(answer(db, 'search', { query: 'order.json' })), refs(r), 'punctuation in the query too');
  assert.deepEqual(refs(answer(db, 'search', { query: 'order table' })), ['alpha:F-011']);
});

test('each hit carries area, remaining hours and state as work_graph gives them', (t) => {
  const r = answer(fixture(t), 'search', { query: 'draft' });
  const by = Object.fromEntries(r.hits.map((h) => [h.ref, [h.area, h.remainingHours, h.state]]));
  assert.deepEqual(by['alpha:F-010-T01'], ['data-flow', 1.5, 'ready']);
  assert.deepEqual(by['alpha:F-010-T02'], ['data-flow', 0, 'to verify']);
  const all = answer(fixture(t), 'search', { query: 'publish' });
  assert.deepEqual(
    all.hits.map((h) => [h.ref, h.area, h.remainingHours, h.state]),
    [['alpha:F-010-T03', 'data-flow', 2, 'waiting']],
  );
  // a record with steps: its first step's area, the sum of its open steps' hours, its most advanced step's state
  const rec = answer(fixture(t), 'search', { query: 'export' }).hits[0];
  assert.deepEqual([rec.ref, rec.area, rec.remainingHours, rec.state], ['alpha:F-010', 'data-flow', 3.5, 'ready']);
});

test('kinds narrows the search to records, steps or areas; areas match by title', (t) => {
  const db = fixture(t);
  assert.deepEqual(refs(answer(db, 'search', { query: 'order json', kinds: ['records'] })), ['alpha:F-010']);
  assert.deepEqual(answer(db, 'search', { query: 'data flow', kinds: ['areas'] }).hits, [
    {
      ref: 'alpha:data-flow',
      kind: 'area',
      title: 'Data flow',
      snippet: 'Data flow',
      area: 'data-flow',
      remainingHours: 3.5,
      state: null,
    },
  ]);
  assert.throws(() => answer(db, 'search', { query: 'x y', kinds: ['files'] }), /kinds/);
});

test('fields scopes the words to the id, the title or the description', (t) => {
  const db = fixture(t);
  assert.deepEqual(refs(answer(db, 'search', { query: 'draft', fields: ['title'] })), [
    'alpha:F-010-T01',
    'alpha:F-010-T02',
  ]);
  assert.deepEqual(refs(answer(db, 'search', { query: 'table', fields: ['title'] })), []);
  assert.deepEqual(refs(answer(db, 'search', { query: 'f-011', fields: ['id'] })), ['alpha:F-011']);
  assert.throws(() => answer(db, 'search', { query: 'x y', fields: ['body'] }), /fields/);
});

test('a query of IDs separated by spaces, commas or semicolons lists each item in that order', (t) => {
  const r = answer(fixture(t), 'search', { query: 'F-010-T03, alpha:F-011; F-010' });
  assert.deepEqual(refs(r), ['alpha:F-010-T03', 'alpha:F-011', 'alpha:F-010']);
  assert.equal(r.hits[0].state, 'waiting');
});

// B-015 (𖣂 NERV owner 2026-12-05: "fixed wing" listed a step that only says "showing"): a query word matches where a
// word of the text starts; a quoted phrase matches its words next to each other, in that order.
test('a word matches only at the start of a word of the text', (t) => {
  const db = fixture(t);
  assert.deepEqual(refs(answer(db, 'search', { query: 'fixed wing' })), ['alpha:F-013']);
  assert.deepEqual(refs(answer(db, 'search', { query: 'wing' })), ['alpha:F-013']);
  assert.deepEqual(refs(answer(db, 'search', { query: 'span' })), ['alpha:F-013'], 'wing-span: punctuation ignored');
  assert.deepEqual(refs(answer(db, 'search', { query: 'show' })), ['alpha:F-012'], 'the start of a longer word');
  assert.match(answer(db, 'search', { query: 'fixed wing' }).hits[0].snippet, /^A fixed wing/);
});

test('a quoted phrase matches its words next to each other, in that order', (t) => {
  const db = fixture(t);
  assert.deepEqual(refs(answer(db, 'search', { query: '"fixed wing"' })), ['alpha:F-013']);
  assert.deepEqual(refs(answer(db, 'search', { query: '"wing fixed"' })), []);
  assert.deepEqual(refs(answer(db, 'search', { query: '"fixed pack" results' })), ['alpha:F-012']);
  assert.deepEqual(refs(answer(db, 'search', { query: '"the fixed" "wing span"' })), []);
});

// F-036-T03 (𖣂 NERV owner 2026-12-05: "fixed wing is one idea in coordinator ... evaluation was run on it"): search
// reads every indexed repository's docs/ideas/*.md as kind idea, with the records it names; kinds accepts ideas.
test('search finds ideas in docs/ideas, with the records they name', (t) => {
  const db = fixture(t);
  assert.deepEqual(answer(db, 'search', { query: 'sailplane' }).hits, [
    {
      ref: 'alpha:ideas/solar-glider.md',
      kind: 'idea',
      title: 'Invented solar glider',
      snippet: 'A sailplane that rides on sunlight.',
      records: ['F-010-T02', 'beta:F-020'],
      area: null,
      remainingHours: null,
      state: null,
    },
  ]);
  assert.deepEqual(refs(answer(db, 'search', { query: 'sailplane', kinds: ['ideas'] })), [
    'alpha:ideas/solar-glider.md',
  ]);
  assert.deepEqual(refs(answer(db, 'search', { query: 'sailplane', kinds: ['records', 'steps'] })), []);
  assert.deepEqual(refs(answer(db, 'search', { query: 'solar', fields: ['title'] })), ['alpha:ideas/solar-glider.md']);
  assert.deepEqual(refs(answer(db, 'search', { query: 'kite' })), [], 'the folder index is not an idea');
});
