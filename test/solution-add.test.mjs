// F-046-T01: node tools/solution-add.mjs <owner/name> writes the manifest's repositories entry (and a sharedAssets
// skip with its reason when asked), refuses an invalid or duplicate name, and node tools/solution.mjs check passes after it.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { addRepository } from '../src/solution-add.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const MANIFEST = {
  schemaVersion: 1,
  name: 'fixture',
  id: 'coordinator',
  repository: 'example/coordinator',
  backlog: 'docs/BACKLOG.md',
  repositories: [
    {
      id: 'alpha',
      repository: 'example/Alpha',
      path: '../Alpha',
      ref: 'main',
      backlog: 'docs/BACKLOG.md',
      archives: [],
      label: 'Alpha',
    },
  ],
  sharedAssets: [{ id: 'kit', component: 'alpha', kind: 'ui', package: '@example/kit', skips: [] }],
};

test('add writes the repositories entry: ID from the name, checkout beside the coordinator, main, the label', () => {
  const r = addRepository(MANIFEST, { repository: 'example/Widget-Box', emoji: '📦' });
  assert.equal(r.ok, true);
  assert.deepEqual(r.manifest.repositories.at(-1), {
    id: 'widget-box',
    repository: 'example/Widget-Box',
    path: '../Widget-Box',
    ref: 'main',
    backlog: 'docs/BACKLOG.md',
    archives: [],
    emoji: '📦',
    label: 'Widget-Box',
  });
  assert.deepEqual(r.manifest.repositories.slice(0, -1), MANIFEST.repositories);
  assert.deepEqual(r.manifest.sharedAssets, MANIFEST.sharedAssets);
  assert.equal(MANIFEST.repositories.length, 1, 'the input manifest is not changed');
});

test('without a top-level id the coordinator is solution, and that ID is taken', () => {
  const { id, ...manifest } = MANIFEST;
  assert.equal(id, 'coordinator');
  const r = addRepository(manifest, { repository: 'other/solution' });
  assert.equal(r.ok, false);
  assert.match(r.message, /ID solution is already/);
});

test('add with a skip records it on the shared asset with its reason', () => {
  const r = addRepository(MANIFEST, { repository: 'example/Widget', skip: 'kit', reason: 'no screens' });
  assert.equal(r.ok, true);
  assert.deepEqual(r.manifest.sharedAssets[0].skips, [{ component: 'widget', reason: 'no screens' }]);
  assert.equal(r.manifest.repositories.at(-1).emoji, undefined);
});

test('add refuses an invalid or duplicate name and a skip without its reason', () => {
  for (const [input, message] of [
    [{ repository: undefined }, /owner\/name/],
    [{ repository: 'Widget' }, /owner\/name/],
    [{ repository: 'example/Widget/extra' }, /owner\/name/],
    [{ repository: 'example/Wid get' }, /owner\/name/],
    [{ repository: 'example/9lives' }, /ID 9lives/],
    [{ repository: 'example/my_repo' }, /ID my_repo/],
    [{ repository: 'example/alpha' }, /already in the manifest/],
    [{ repository: 'other/Alpha' }, /ID alpha is already/],
    [{ repository: 'example/Coordinator' }, /already in the manifest/],
    [{ repository: 'other/coordinator' }, /ID coordinator is already/],
    [{ repository: `example/${'w'.repeat(41)}` }, /at most 40/],
    [{ repository: 'example/Widget', emoji: ' ' }, /emoji/],
    [{ repository: 'example/Widget', skip: 'kit' }, /--skip and --reason go together/],
    [{ repository: 'example/Widget', reason: 'none' }, /--skip and --reason go together/],
    [{ repository: 'example/Widget', skip: 'kit', reason: '  ' }, /reason/],
    [{ repository: 'example/Widget', skip: 'nope', reason: 'none' }, /unknown shared asset nope/],
  ]) {
    const r = addRepository(MANIFEST, input);
    assert.equal(r.ok, false, JSON.stringify(input));
    assert.match(r.message, message);
  }
});

// The join: the command's output passes the committed checker, offline, against a real (fixture) checkout.
function fixture() {
  const base = mkdtempSync(join(tmpdir(), 'solution-add-'));
  const repo = (dir, origin, files) => {
    mkdirSync(join(base, dir, 'docs'), { recursive: true });
    for (const [file, content] of Object.entries(files)) writeFileSync(join(base, dir, file), content);
    const git = (...a) => execFileSync('git', ['-C', join(base, dir), ...a], { stdio: 'pipe' });
    git('init', '-q', '-b', 'main');
    git('remote', 'add', 'origin', origin);
    git('add', '-A');
    git('-c', 'user.email=fixture@example.com', '-c', 'user.name=fixture', 'commit', '-qm', 'fixture');
  };
  const backlog = '# Backlog\n';
  repo('Widget', 'https://github.com/example/Widget', { 'docs/BACKLOG.md': backlog });
  repo('coordinator', 'https://github.com/example/coordinator', {
    'docs/BACKLOG.md': backlog,
    '.harness.json': '{}',
    '.solution.json': JSON.stringify({ ...MANIFEST, repositories: [] }, null, 2) + '\n',
  });
  return join(base, 'coordinator');
}
const run = (dir, tool, ...args) =>
  spawnSync(process.execPath, [join(root, 'tools', tool), ...args], { cwd: dir, encoding: 'utf8' });

test('the entry the command writes passes node tools/solution.mjs check', () => {
  const dir = fixture();
  const added = run(dir, 'solution-add.mjs', 'example/Widget', '--emoji=🔧');
  assert.equal(added.status, 0, added.stderr);
  assert.match(added.stdout, /Added widget/);
  const manifest = JSON.parse(readFileSync(join(dir, '.solution.json'), 'utf8'));
  assert.equal(manifest.repositories.at(-1).id, 'widget');
  const check = run(dir, 'solution.mjs', 'check', '--manifest=.solution.json');
  assert.equal(check.status, 0, check.stdout + check.stderr);
  assert.match(check.stdout, /0 source\/link problem/);
});

test('a refused command exits 1 and leaves the manifest as it was', () => {
  const dir = fixture();
  const before = readFileSync(join(dir, '.solution.json'), 'utf8');
  for (const args of [
    ['example/Widget', '--skip=kit'],
    ['example/coordinator'],
    [],
    ['example/Widget', '--colour=red'],
  ]) {
    const r = run(dir, 'solution-add.mjs', ...args);
    assert.notEqual(r.status, 0, args.join(' '));
    assert.ok(r.stderr.trim(), args.join(' '));
  }
  assert.equal(readFileSync(join(dir, '.solution.json'), 'utf8'), before);
});
