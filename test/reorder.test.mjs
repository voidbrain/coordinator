// F-025-T03: the validated rewrite a reorder PR carries (decision b: NERV opens the PR).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { orderBase, parseOrder, proposeReorder } from '../src/reorder.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const CONTENT =
  '# Solution order\n\nProse before stays.\n\n<!-- order:start -->\n' +
  '1. coordinator:F-024 — live index\n' +
  '2. coordinator:F-025 — write path\n' +
  '3. coordinator:F-026 — work graph\n' +
  '<!-- order:end -->\n\nProse after stays.\n';
const REFS = ['coordinator:F-024', 'coordinator:F-025', 'coordinator:F-026'];
const REPOS = ['coordinator'];
const propose = (refs, base = orderBase(CONTENT), content = CONTENT) =>
  proposeReorder({ content, refs, base, repos: REPOS });

test('parse reads refs, notes and the base of the list block', () => {
  const p = parseOrder(CONTENT);
  assert.equal(p.problem, undefined);
  assert.deepEqual(
    p.items.map((i) => [i.ref, i.note]),
    [
      ['coordinator:F-024', 'live index'],
      ['coordinator:F-025', 'write path'],
      ['coordinator:F-026', 'work graph'],
    ],
  );
  assert.match(orderBase(CONTENT), /^[a-f0-9]{64}$/);
});

test('an accepted swap renumbers, keeps notes and touches only the list block', () => {
  const r = propose(['coordinator:F-026', 'coordinator:F-024', 'coordinator:F-025']);
  assert.equal(r.ok, true);
  assert.equal(
    r.content,
    '# Solution order\n\nProse before stays.\n\n<!-- order:start -->\n' +
      '1. coordinator:F-026 — work graph\n' +
      '2. coordinator:F-024 — live index\n' +
      '3. coordinator:F-025 — write path\n' +
      '<!-- order:end -->\n\nProse after stays.\n',
  );
  assert.deepEqual(
    r.moves.map((m) => [m.ref, m.from, m.to]),
    [
      ['coordinator:F-026', 3, 1],
      ['coordinator:F-024', 1, 2],
      ['coordinator:F-025', 2, 3],
    ],
  );
  assert.match(r.title, /coordinator:F-026/);
  assert.notEqual(r.base, orderBase(CONTENT));
});

test('the same order is accepted as a no-op without a PR title', () => {
  const r = propose(REFS);
  assert.equal(r.ok, true);
  assert.equal(r.content, CONTENT);
  assert.deepEqual(r.moves, []);
  assert.equal(r.title, null);
});

test('a stale base is refused with a message the card can show', () => {
  const r = propose(REFS, '0'.repeat(64));
  assert.equal(r.ok, false);
  assert.match(r.message, /changed since|reload/i);
});

test('an unknown item is refused by name', () => {
  const r = propose(['coordinator:F-024', 'coordinator:F-025', 'coordinator:F-099']);
  assert.equal(r.ok, false);
  assert.match(r.message, /coordinator:F-099/);
});

test('a duplicated item is refused', () => {
  const r = propose(['coordinator:F-024', 'coordinator:F-024', 'coordinator:F-025']);
  assert.equal(r.ok, false);
  assert.match(r.message, /twice/);
});

test('dropping an item is refused: a reorder keeps every item', () => {
  const r = propose(['coordinator:F-024', 'coordinator:F-025']);
  assert.equal(r.ok, false);
  assert.match(r.message, /coordinator:F-026/);
});

test('a malformed reference and an unknown repository are refused', () => {
  assert.equal(propose(['coordinator:F-24', 'coordinator:F-025', 'coordinator:F-026']).ok, false);
  const r = propose(['nerv:F-024', 'coordinator:F-025', 'coordinator:F-026']);
  assert.equal(r.ok, false);
  assert.match(r.message, /nerv/);
});

test('a malformed current list is refused, not rewritten', () => {
  const bad = CONTENT.replace('2. coordinator:F-025', '7. coordinator:F-025');
  const r = propose(REFS, orderBase(bad), bad);
  assert.equal(r.ok, false);
  assert.match(r.message, /number it 2/);
});

// The rewrite must pass the committed checker: a fixture checkout with an authored
// backlog, checked offline before and after the proposed rewrite.
function fixture() {
  const dir = mkdtempSync(join(tmpdir(), 'reorder-'));
  mkdirSync(join(dir, 'docs'));
  const rec = (id, title) =>
    `### ${id}\n**${title}**\n\n| Signal | Priority | Status | Effort |\n|:---:|---|---|---|\n| 🔴 | 🔹 P3 | Open | 🟠 Large |\n`;
  writeFileSync(
    join(dir, 'docs/BACKLOG.md'),
    '# Backlog\n\n' + rec('F-024', 'Live index') + rec('F-025', 'Write path') + rec('F-026', 'Work graph'),
  );
  writeFileSync(join(dir, 'docs/solution-order.md'), CONTENT);
  writeFileSync(
    join(dir, '.solution.json'),
    JSON.stringify({
      schemaVersion: 1,
      name: 'fixture',
      id: 'coordinator',
      repository: 'voidbrain/coordinator',
      backlog: 'docs/BACKLOG.md',
      order: 'docs/solution-order.md',
      repositories: [],
    }),
  );
  writeFileSync(join(dir, '.harness.json'), '{}');
  const git = (...a) => execFileSync('git', ['-C', dir, ...a], { stdio: 'pipe' });
  git('init', '-q');
  git('remote', 'add', 'origin', 'https://github.com/voidbrain/coordinator');
  git('add', '-A');
  git('-c', 'user.email=fixture@example.com', '-c', 'user.name=fixture', 'commit', '-qm', 'fixture');
  return dir;
}
const check = (dir) =>
  execFileSync(process.execPath, [join(root, 'tools/solution.mjs'), 'check', '--manifest=.solution.json', '--json'], {
    cwd: dir,
    stdio: 'pipe',
  });

test('the proposed rewrite passes node tools/solution.mjs check', () => {
  const dir = fixture();
  check(dir);
  const r = propose(['coordinator:F-026', 'coordinator:F-025', 'coordinator:F-024']);
  assert.equal(r.ok, true);
  writeFileSync(join(dir, 'docs/solution-order.md'), r.content);
  check(dir);
});

test('the job shows the list and base, and refuses a stale propose with a message', () => {
  const dir = fixture();
  const job = (...a) =>
    execFileSync(process.execPath, [join(root, 'tools/reorder.mjs'), ...a, '--checkout', dir], { stdio: 'pipe' });
  const shown = JSON.parse(job('show'));
  assert.equal(shown.ok, true);
  assert.deepEqual(
    shown.refs.map((x) => x.ref),
    REFS,
  );
  const ok = JSON.parse(
    job('propose', '--refs', 'coordinator:F-026,coordinator:F-024,coordinator:F-025', '--base', shown.base),
  );
  assert.equal(ok.ok, true);
  assert.match(ok.title, /coordinator:F-026/);
  let stale;
  try {
    job('propose', '--refs', REFS.join(','), '--base', '0'.repeat(64));
    assert.fail('stale propose must exit non-zero');
  } catch (e) {
    stale = JSON.parse(e.stdout);
  }
  assert.equal(stale.ok, false);
  assert.match(stale.message, /changed since|reload/i);
  assert.equal(readFileSync(join(dir, 'docs/solution-order.md'), 'utf8'), CONTENT);
});

// F-026-T05: a move across a dependency is refused; independent moves stay accepted.
const DEPS = { 'coordinator:F-026': ['coordinator:F-024'] };
const proposeD = (refs, dependsOn = DEPS, base = orderBase(CONTENT)) =>
  proposeReorder({ content: CONTENT, refs, base, repos: REPOS, dependsOn });

test('a move that crosses a dependency is refused with "X depends on Y"', () => {
  const r = proposeD(['coordinator:F-026', 'coordinator:F-025', 'coordinator:F-024']);
  assert.equal(r.ok, false);
  assert.equal(r.message, 'coordinator:F-026 depends on coordinator:F-024');
});

test('the refusal holds whichever side of the edge moves', () => {
  const r = proposeD(['coordinator:F-026', 'coordinator:F-024', 'coordinator:F-025'], {
    'coordinator:F-024': ['coordinator:F-026'],
  });
  assert.equal(r.ok, false);
  assert.equal(r.message, 'coordinator:F-024 depends on coordinator:F-026');
});

test('a move between independent items is accepted with the edges present', () => {
  const r = proposeD(['coordinator:F-025', 'coordinator:F-024', 'coordinator:F-026']);
  assert.equal(r.ok, true);
  assert.match(r.title, /coordinator:F-025/);
});

test('without edges the same swap is accepted, and the old rejections still fire first', () => {
  assert.equal(propose(['coordinator:F-026', 'coordinator:F-025', 'coordinator:F-024']).ok, true);
  assert.equal(
    proposeD(['coordinator:F-026', 'coordinator:F-025', 'coordinator:F-024'], DEPS, '0'.repeat(64)).ok,
    false,
  );
});

test('the job refuses a crossing move from a deps file and writes nothing', () => {
  const dir = fixture();
  const depsFile = join(dir, 'deps.json');
  writeFileSync(depsFile, JSON.stringify(DEPS));
  const job = (...a) =>
    execFileSync(process.execPath, [join(root, 'tools/reorder.mjs'), ...a, '--checkout', dir], { stdio: 'pipe' });
  let refused;
  try {
    job(
      'propose',
      '--refs',
      'coordinator:F-026,coordinator:F-025,coordinator:F-024',
      '--base',
      orderBase(CONTENT),
      '--deps-file',
      depsFile,
    );
    assert.fail('crossing move must exit non-zero');
  } catch (e) {
    refused = JSON.parse(e.stdout);
  }
  assert.equal(refused.ok, false);
  assert.equal(refused.message, 'coordinator:F-026 depends on coordinator:F-024');
  const accepted = JSON.parse(
    job(
      'propose',
      '--refs',
      'coordinator:F-025,coordinator:F-024,coordinator:F-026',
      '--base',
      orderBase(CONTENT),
      '--deps-file',
      depsFile,
    ),
  );
  assert.equal(accepted.ok, true);
  assert.equal(readFileSync(join(dir, 'docs/solution-order.md'), 'utf8'), CONTENT);
});

// F-025-T05: new records added to the end of NERV's draft (nerv:B-197 hand-off).
test('a new reference named as added is placed and numbered, without a note', () => {
  const refs = [...REFS, 'coordinator:F-031'];
  const r = proposeReorder({
    content: CONTENT,
    refs,
    base: orderBase(CONTENT),
    repos: REPOS,
    added: ['coordinator:F-031'],
  });
  assert.equal(r.ok, true);
  assert.match(r.content, /\n4\. coordinator:F-031\n<!-- order:end -->/);
  assert.deepEqual(r.moves, [{ ref: 'coordinator:F-031', from: null, to: 4 }]);
  assert.match(r.title, /add coordinator:F-031 at 4/i);
});

test('an added reference may be placed anywhere and the others shift', () => {
  const refs = ['coordinator:F-031', ...REFS];
  const r = proposeReorder({
    content: CONTENT,
    refs,
    base: orderBase(CONTENT),
    repos: REPOS,
    added: ['coordinator:F-031'],
  });
  assert.equal(r.ok, true);
  assert.match(r.content, /1\. coordinator:F-031\n2\. coordinator:F-024 — live index\n/);
});

test('an added reference must be new, of a known repository and placed', () => {
  const base = orderBase(CONTENT);
  const run = (refs, added) => proposeReorder({ content: CONTENT, refs, base, repos: REPOS, added });
  assert.match(run(REFS, ['coordinator:F-024']).message, /coordinator:F-024 is already in the order/);
  assert.match(run([...REFS, 'other:F-001'], ['other:F-001']).message, /unknown repository other/);
  assert.match(run(REFS, ['coordinator:F-031']).message, /coordinator:F-031 is added but not placed/);
  assert.match(run([...REFS, 'coordinator:F-032'], ['coordinator:F-031']).message, /unknown item coordinator:F-032/);
  assert.equal(run([...REFS, 'coordinator:F-031'], 'coordinator:F-031').ok, false);
});

test('a stale base still refuses a proposal with an added reference', () => {
  const r = proposeReorder({
    content: CONTENT,
    refs: [...REFS, 'coordinator:F-031'],
    base: '0'.repeat(64),
    repos: REPOS,
    added: ['coordinator:F-031'],
  });
  assert.equal(r.ok, false);
  assert.match(r.message, /changed since|reload/i);
});

test('the job takes --added, and the rewrite with a new record passes node tools/solution.mjs check', () => {
  const dir = fixture();
  const job = (...a) =>
    execFileSync(process.execPath, [join(root, 'tools/reorder.mjs'), ...a, '--checkout', dir], { stdio: 'pipe' });
  const { base } = JSON.parse(job('show'));
  const r = JSON.parse(
    job('propose', '--refs', [...REFS, 'coordinator:F-031'].join(','), '--added', 'coordinator:F-031', '--base', base),
  );
  assert.equal(r.ok, true);
  writeFileSync(join(dir, 'docs/solution-order.md'), r.content);
  check(dir);
});
