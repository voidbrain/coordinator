// F-033-T17: the shared-asset kinds of gap_review (owner decision F-033-T26, option A): the shared assets and each
// component's skips are declared in the coordinator's .solution.json (sharedAssets); each component's package.json,
// web/package.json and .harness.json are read from the index's local clones at the cached commit. Invented local
// fixture repositories only, no network. Gaps come declaration problems first, then by component.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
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
const pkg = (name, dependencies = {}) => ({ name, dependencies });

const SHARED = [
  {
    id: 'kit',
    component: 'kit',
    kind: 'ui',
    package: '@example/kit',
    skips: [
      { component: 'legacy', reason: 'Invented: retired next quarter' },
      { component: 'nameless', reason: '' },
    ],
  },
  { id: 'shared', component: 'shared', kind: 'logic', package: '@example/shared' },
  { id: 'cases', component: 'cases', kind: 'evaluation', package: '@example/cases' },
  { id: 'ghost', component: 'nowhere', kind: 'colour', package: '@example/ghost' },
];
const REPOS = {
  hub: { '.solution.json': { id: 'hub', repositories: [], sharedAssets: SHARED } },
  kit: { 'package.json': pkg('@example/kit', { '@angular/core': '1' }) },
  shared: { 'package.json': pkg('@example/shared') },
  cases: { 'package.json': pkg('@example/cases') },
  // UI without the kit; UI in web/ with it; UI with a recorded skip; a skip with no reason does not count
  plain: { 'package.json': pkg('plain', { react: '1' }) },
  styled: {
    'package.json': pkg('styled'),
    'web/package.json': pkg('styled-web', { '@angular/core': '1', '@example/kit': '1' }),
  },
  legacy: { 'package.json': pkg('legacy', { vue: '1' }) },
  nameless: { 'package.json': pkg('nameless', { svelte: '1' }) },
  // imports another component's package instead of the shared logic package; the shared one is fine
  borrower: {
    'package.json': pkg('borrower', { '@example/lender': '1', '@example/shared': '1', '@example/cases': '1' }),
  },
  lender: { 'package.json': pkg('@example/lender') },
  // exposes MCP tools without evaluation cases; with them
  tools: { 'package.json': pkg('tools', { '@modelcontextprotocol/server': '1' }) },
  evaluated: {
    'package.json': pkg('evaluated', { '@modelcontextprotocol/sdk': '1' }),
    '.harness.json': { evaluations: [{ id: 'invented', command: 'npm run eval' }] },
  },
};

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'gap shared '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const data = join(dir, 'data');
  mkdirSync(join(data, 'clones'), { recursive: true });
  const db = join(data, 'index.sqlite');
  for (const [repo, files] of Object.entries(REPOS)) {
    const work = join(dir, repo);
    for (const [f, content] of Object.entries(files)) {
      mkdirSync(dirname(join(work, f)), { recursive: true });
      writeFileSync(join(work, f), JSON.stringify(content, null, 2) + '\n');
    }
    git(work, 'init', '-q', '-b', 'main');
    git(work, 'add', '.');
    git(work, 'commit', '-qm', 'fixture');
    execFileSync('git', ['clone', '-q', '--bare', work, join(data, 'clones', `${repo}.git`)], { env });
    const source = {
      repo,
      owner_name: `example/${repo}`,
      ref: 'main',
      commit_sha: git(work, 'rev-parse', 'HEAD'),
      read_at: '2026-12-05T09:00:00.000Z',
      layout: 'source-owned',
    };
    write(db, repo, source, { records: [], steps: [], depends_on: [], prs: [], problems: [] });
  }
  return db;
}

const KINDS = [
  'Shared-asset declaration invalid',
  'Shared UI library not used',
  'Shared logic bypassed',
  'Model-facing work without an evaluation case',
];

test('gap_review finds work that bypasses a shared asset without a recorded skip', (t) => {
  const r = answer(fixture(t), 'gap_review', {});
  const found = r.gaps.filter((g) => KINDS.includes(g.kind)).map((g) => [g.kind, g.where, g.evidence, g.proposal]);
  assert.deepEqual(found, [
    [
      'Shared-asset declaration invalid',
      'hub .solution.json',
      'sharedAssets kit: the skip for nameless gives no reason',
      'hub: give the reason for the skip, or remove it',
    ],
    [
      'Shared-asset declaration invalid',
      'hub .solution.json',
      'sharedAssets ghost: component nowhere is not in the manifest; kind colour is not ui, logic or evaluation',
      'hub: correct sharedAssets ghost',
    ],
    [
      'Shared logic bypassed',
      'borrower',
      'borrower imports @example/lender from lender, not from @example/shared, and records no skip',
      'shared: a package for what borrower imports from lender, or hub: record a skip with its reason in .solution.json sharedAssets',
    ],
    [
      'Shared UI library not used',
      'nameless',
      'nameless depends on svelte but not on @example/kit, and records no skip',
      'nameless: build its screens with @example/kit, or hub: record a skip with its reason in .solution.json sharedAssets',
    ],
    [
      'Shared UI library not used',
      'plain',
      'plain depends on react but not on @example/kit, and records no skip',
      'plain: build its screens with @example/kit, or hub: record a skip with its reason in .solution.json sharedAssets',
    ],
    [
      'Model-facing work without an evaluation case',
      'tools',
      'tools exposes MCP tools (@modelcontextprotocol/server) and declares no evaluations in .harness.json, and records no skip',
      'tools: write its evaluation cases for cases, or hub: record a skip with its reason in .solution.json sharedAssets',
    ],
  ]);
});
