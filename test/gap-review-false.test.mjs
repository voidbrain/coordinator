// F-067-T08: gap_review stops repeating what a person read and refused by hand: a pack in evals/gauntlet/ is evaluation
// cases; "blocks" counts as the project Blocks only as 🧊, `blocks:` or voidbrain/blocks; a sentence about the past is
// no need; and a project that installs the shared UI library and imports none of it is named with its open step.
// Invented local fixture repositories only, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { answer } from '../src/read-tools.mjs';

// a worktree's own GIT_* variables must reach neither the fixture repositories nor the reads of their clones
for (const k of Object.keys(process.env)) if (k.startsWith('GIT_')) delete process.env[k];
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
const recordText = (id, prose) => `### ${id}\n\n**Invented ${id}**\n\n${prose}\n`;
const record = (repo, id) => ({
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
});

const REPOS = {
  hub: {
    '.solution.json': {
      id: 'hub',
      repositories: [],
      sharedAssets: [
        { id: 'kit', component: 'kit', kind: 'ui', package: '@example/kit' },
        { id: 'cases', component: 'cases', kind: 'evaluation', package: '@example/cases' },
      ],
    },
  },
  kit: { 'package.json': pkg('@example/kit') },
  cases: { 'package.json': pkg('@example/cases') },
  // MCP tools: a pack in evals/gauntlet/ counts as cases; none is a gap
  packed: {
    'package.json': pkg('packed', { '@modelcontextprotocol/sdk': '1' }),
    'evals/gauntlet/packed-v1.json': { cases: [] },
  },
  bare: { 'package.json': pkg('bare', { '@modelcontextprotocol/sdk': '1' }) },
  // the kit: one project imports it, one only installs it
  user: {
    'package.json': pkg('user', { '@example/kit': '1' }),
    'src/a.ts': "import { Button } from '@example/kit';\n",
  },
  idle: {
    'package.json': pkg('idle', { '@example/kit': '1' }),
    'src/a.ts': "import { x } from './x';\n",
    'docs/work/records/F-010.md': recordText('F-010', 'Invented screens.'),
    'docs/work/tasks/F-010-T02.json': { id: 'F-010-T02', parent: 'F-010', title: 'Use the kit', dependsOn: [] },
  },
  // prose: F-010 says "blocks" as a verb, F-011 names Blocks with 🧊, F-012 tells a past need of beta
  alpha: {
    'docs/work/records/F-010.md': recordText('F-010', 'It needs a change that blocks the queue.'),
    'docs/work/records/F-011.md': recordText('F-011', 'It needs 🧊 for the push code.'),
    'docs/work/records/F-012.md': recordText('F-012', 'Earlier: blocked on beta for the invented export.'),
  },
  beta: { 'docs/work/records/F-020.md': recordText('F-020', 'Invented export.') },
  blocks: { 'docs/work/records/F-030.md': recordText('F-030', 'Invented push code.') },
};
const RECORDS = { alpha: ['F-010', 'F-011', 'F-012'], beta: ['F-020'], blocks: ['F-030'], idle: ['F-010'] };

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'gap false '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const data = join(dir, 'data');
  mkdirSync(join(data, 'clones'), { recursive: true });
  const db = join(data, 'index.sqlite');
  for (const [repo, files] of Object.entries(REPOS)) {
    const work = join(dir, repo);
    for (const [f, content] of Object.entries(files)) {
      mkdirSync(dirname(join(work, f)), { recursive: true });
      writeFileSync(join(work, f), typeof content === 'string' ? content : JSON.stringify(content, null, 2) + '\n');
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
      read_at: '2026-12-29T09:00:00.000Z',
      layout: 'source-owned',
    };
    const steps =
      repo === 'idle'
        ? [
            {
              repo,
              id: 'F-010-T02',
              parent: 'F-010',
              title: 'Use the kit',
              status: 'planned',
              owner_kind: null,
              agent_hours: 1,
              owner_hours: null,
              file: 'docs/work/tasks/F-010-T02.json',
            },
          ]
        : [];
    write(db, repo, source, {
      records: (RECORDS[repo] ?? []).map((id) => record(repo, id)),
      steps,
      depends_on: [],
      prs: [],
      problems: [],
    });
  }
  return db;
}

const KINDS = [
  'Cross-repository need with no counterpart (text heuristic)',
  'Model-facing work without an evaluation case',
  'Shared UI library installed, not used',
];

test('gap_review does not repeat the false findings, and names a shared UI library installed and unused', (t) => {
  const r = answer(fixture(t), 'gap_review', {});
  assert.deepEqual(r.notServed, [], 'every repository is read');
  const found = r.gaps.filter((g) => KINDS.includes(g.kind)).map((g) => [g.kind, g.where]);
  assert.deepEqual(found, [
    ['Cross-repository need with no counterpart (text heuristic)', 'alpha:F-011'],
    ['Model-facing work without an evaluation case', 'bare'],
    ['Shared UI library installed, not used', 'idle'],
  ]);
  assert.match(r.gaps.find((g) => g.where === 'idle').evidence, /idle:F-010-T02/);
});
