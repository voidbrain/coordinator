// F-030-T02: the live index builds from local clones updated by git fetch. Local bare fixture repositories stand in
// for GitHub (git's insteadOf points github.com at them; no network); the REST API is an invented fetch, asked only
// for PR state and CI. The read tools answer the same as from the builder's remote read of the same commit.
/* global Response */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { rebuild, rebuildOne } from '../src/live-index.mjs';
import { askpass, buildFromClone, clonePath, syncClone } from '../src/clones.mjs';
import { answer } from '../src/read-tools.mjs';
import { DatabaseSync } from 'node:sqlite';

const root = mkdtempSync(join(tmpdir(), 'clones '));
test.after(() => rmSync(root, { recursive: true, force: true }));
const remotes = join(root, 'remotes');
writeFileSync(join(root, 'gitconfig'), `[url "file://${remotes}/"]\n\tinsteadOf = https://github.com/\n`);
Object.assign(process.env, {
  GIT_CONFIG_GLOBAL: join(root, 'gitconfig'),
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
  GH_TOKEN: '',
  GITHUB_TOKEN: '',
});
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
const backlog = (title) =>
  '# Invented backlog\n\n## Work items\n\n' +
  `### F-002\n\n**${title}**\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔴 | 🔺 P1 | Open | 🟢 Small |\n\n` +
  '💻 **→ Human action required: Yes**<br />Next: an invented step.\n\n| Field | Value |\n|---|---|\n| PR / evidence | #7, #8 |\n\n---\n';

// A working copy pushed to a bare repository at remotes/example/<name>.git, as GitHub would hold it.
function repository(name) {
  const work = join(root, 'work', name);
  mkdirSync(join(work, 'docs'), { recursive: true });
  writeFileSync(join(work, 'docs/BACKLOG.md'), backlog('Invented feature'));
  git(work, 'init', '-q', '-b', 'main');
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'fixture');
  const bare = join(remotes, 'example', `${name}.git`);
  execFileSync('git', ['clone', '-q', '--bare', work, bare]);
  git(work, 'remote', 'add', 'origin', bare);
  return {
    s: { repo: name, ownerName: `example/${name}`, ref: 'main', checkout: work },
    bare,
    commit: (title) => {
      writeFileSync(join(work, 'docs/BACKLOG.md'), backlog(title));
      git(work, 'commit', '-qam', title);
      git(work, 'push', '-q', 'origin', 'main');
    },
  };
}

// An invented GitHub REST API over the bare repository: commit, tarball, PRs #7 (merged) and #8 (open), check runs.
function fakeGitHub(bare) {
  const asked = [];
  const fetch = async (url) => {
    const path = String(url).replace(/^https:\/\/api\.github\.com\/repos\/example\/[^/]+\//, '');
    asked.push(path);
    const json = (body) => new Response(JSON.stringify(body), { status: 200 });
    if (path === 'commits/main') return json({ sha: git(bare, 'rev-parse', 'main') });
    if (path.startsWith('tarball/'))
      return new Response(
        execFileSync('git', ['-C', bare, 'archive', '--format=tar.gz', '--prefix=top/', path.slice(8)]),
        { status: 200 },
      );
    if (path === 'pulls/7')
      return json({ state: 'closed', merged_at: '2026-11-01T10:00:00Z', head: { sha: 'c'.repeat(40) } });
    if (path === 'pulls/8') return json({ state: 'open', merged_at: null, head: { sha: 'd'.repeat(40) } });
    if (path.includes('/check-runs'))
      return json({ total_count: 1, check_runs: [{ status: 'completed', conclusion: 'success' }] });
    return new Response('{}', { status: 404 });
  };
  return { fetch, asked };
}

// F-033-T23: the project_health reads beside the PR reads
// and (F-033-T24) the open and closed PR lists and the branches
const HEALTH = /^(actions\/runs|code-scanning\/alerts|dependabot\/alerts|pulls|branches)\?/;

const TOOLS = [
  ['record_lookup', { ref: 'hub:F-002' }],
  ['waiting_on_me', {}],
  ['blocked_by', { ref: 'hub:F-002' }],
  ['work_graph', {}],
];
const answers = (db) =>
  TOOLS.map(([name, args]) => {
    const { snapshot, updated, ...rest } = answer(db, name, args, new Date('2026-12-03T00:00:00Z'));
    assert.ok(snapshot && updated.length);
    return rest;
  });

test('a build from the local clone answers every read tool as the remote read of the same commit does', async () => {
  const { s, bare } = repository('hub');
  const gh = fakeGitHub(bare);
  const real = globalThis.fetch;
  globalThis.fetch = gh.fetch;
  const remoteDb = join(root, 'remote.sqlite');
  try {
    await rebuild(remoteDb, [s], { remote: true });
  } finally {
    globalThis.fetch = real;
  }
  const data = join(root, 'data-same');
  const sha = await syncClone(data, s);
  assert.equal(sha, git(bare, 'rev-parse', 'main'));
  gh.asked.length = 0;
  const db = join(data, 'index.sqlite');
  await rebuildOne(db, (file) => buildFromClone(file, s, clonePath(data, s), { fetch: gh.fetch }));
  // F-033-T23 (deliberate): the clone build also asks Actions runs and open alert counts for project_health
  assert.ok(
    gh.asked.every((p) => p.startsWith('pulls/') || p.includes('/check-runs') || HEALTH.test(p)),
    gh.asked.join(', '),
  );
  assert.deepEqual(answers(db), answers(remoteDb));
});

test('a new commit is fetched; a merged PR keeps its answer and only the open one is asked again', async () => {
  const { s, bare, commit } = repository('alpha');
  const gh = fakeGitHub(bare);
  const data = join(root, 'data-new');
  const db = join(data, 'index.sqlite');
  const build = () => rebuildOne(db, (file) => buildFromClone(file, s, clonePath(data, s), { fetch: gh.fetch }));
  await syncClone(data, s);
  await build();
  commit('Invented feature, renamed');
  assert.equal(await syncClone(data, s), git(bare, 'rev-parse', 'main'));
  gh.asked.length = 0;
  await build();
  assert.deepEqual(
    gh.asked.filter((p) => !HEALTH.test(p)),
    ['pulls/8', `commits/${'d'.repeat(40)}/check-runs?per_page=100`],
  );
  const { item } = answer(db, 'record_lookup', { ref: 'alpha:F-002' });
  assert.equal(item.title, 'Invented feature, renamed');
  assert.deepEqual(
    item.prs.map((p) => [p.number, p.state, p.ci]),
    [
      [7, 'merged', 'success'],
      [8, 'open', 'success'],
    ],
  );
});

test('a failed fetch throws a short reason and leaves the clone at its last good commit', async () => {
  const { s, bare } = repository('beta');
  const data = join(root, 'data-fail');
  const good = await syncClone(data, s);
  rmSync(bare, { recursive: true, force: true });
  await assert.rejects(syncClone(data, s), /^Error: git fetch failed: .+/);
  assert.equal(git(clonePath(data, s), 'rev-parse', 'refs/heads/main'), good);
});

test('the askpass helper answers the token from its environment and holds none itself', () => {
  const file = askpass(join(root, 'data-askpass'));
  const env = { ...process.env, COORDINATOR_GIT_TOKEN: 'invented-token' };
  assert.equal(
    execFileSync(file, ['Username for https://github.com: '], { env, encoding: 'utf8' }),
    'x-access-token\n',
  );
  assert.equal(
    execFileSync(file, ['Password for https://github.com: '], { env, encoding: 'utf8' }),
    'invented-token\n',
  );
  assert.doesNotMatch(readFileSync(resolve(file), 'utf8'), /invented-token/);
});

// F-032-T01: the clone build reads the solution order at the fetched commit (the join of clone, reader and tool).
test('a build from the local clone caches the solution order the manifest names', async () => {
  const { s } = repository('orders');
  const work = s.checkout;
  writeFileSync(join(work, '.solution.json'), JSON.stringify({ id: 'orders', order: 'docs/solution-order.json' }));
  writeFileSync(
    join(work, 'docs/solution-order.json'),
    JSON.stringify({ items: [{ ref: 'orders:F-002', note: 'invented' }] }, null, 2) + '\n',
  );
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'order');
  git(work, 'push', '-q', 'origin', 'main');
  const data = join(root, 'data-order');
  const sha = await syncClone(data, s);
  const db = join(data, 'index.sqlite');
  const gh = fakeGitHub(join(remotes, 'example', 'orders.git'));
  await rebuildOne(db, (file) => buildFromClone(file, s, clonePath(data, s), { fetch: gh.fetch }));
  const a = answer(db, 'solution_order', {}, new Date('2026-12-03T00:00:00Z'));
  assert.deepEqual(
    a.items.map((i) => [i.rank, i.ref, i.note, i.known]),
    [[1, 'orders:F-002', 'invented', true]],
  );
  assert.equal(a.source.commit, sha);
});

// F-035-T02: the clone build reads the project's area list and the solution's area order (the join of clone, reader
// and tool).
test('a build from the local clone caches the area list and the area order', async () => {
  const { s } = repository('areas');
  const work = s.checkout;
  writeFileSync(join(work, '.solution.json'), JSON.stringify({ id: 'areas' }));
  writeFileSync(join(work, 'docs/areas.json'), JSON.stringify({ areas: [{ id: 'core', title: 'Invented core' }] }));
  writeFileSync(join(work, 'docs/solution-areas.json'), JSON.stringify({ items: [{ ref: 'areas:core' }] }));
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'areas');
  git(work, 'push', '-q', 'origin', 'main');
  const data = join(root, 'data-areas');
  await syncClone(data, s);
  const db = join(data, 'index.sqlite');
  const gh = fakeGitHub(join(remotes, 'example', 'areas.git'));
  await rebuildOne(db, (file) => buildFromClone(file, s, clonePath(data, s), { fetch: gh.fetch }));
  const a = answer(db, 'solution_areas', {}, new Date('2026-12-03T00:00:00Z'));
  assert.deepEqual(
    a.items.map((i) => [i.rank, i.ref, i.title, i.known]),
    [[1, 'areas:core', 'Invented core', true]],
  );
  assert.deepEqual(a.problems, []);
});

test('F-033-T23: a clone build adds the GitHub activities to the health row; a refused API reads unknown', async () => {
  const { s, bare } = repository('gamma');
  const gh = fakeGitHub(bare);
  const fetch = async (url) =>
    String(url).includes('/actions/runs?branch=main')
      ? new Response(
          JSON.stringify({
            workflow_runs: [
              {
                name: 'CI',
                path: '.github/workflows/ci.yml',
                status: 'completed',
                conclusion: 'success',
                run_attempt: 1,
                updated_at: '2026-12-04T10:00:00Z',
                html_url: 'https://github.com/example/gamma/actions/runs/1',
              },
            ],
          }),
          { status: 200 },
        )
      : gh.fetch(url);
  const data = join(root, 'data-health');
  const db = join(data, 'index.sqlite');
  await syncClone(data, s);
  await rebuildOne(db, (file) => buildFromClone(file, s, clonePath(data, s), { fetch }));
  const { projects } = answer(db, 'project_health', {});
  // F-033-T24 added more kinds (deliberate); this test keeps checking its own
  const kinds = projects
    .find((p) => p.repo === 'gamma')
    .activities.filter((a) => ['ci', 'flaky-tests', 'security-alerts'].includes(a.kind))
    .map((a) => [a.kind, a.state]);
  assert.deepEqual(kinds, [
    ['ci', 'fine'],
    ['flaky-tests', 'unknown'],
    ['security-alerts', 'unknown'],
  ]);
});

// B-014-T01: the clone holds the history project_health reads, so coverage and backlog freshness answer the same as
// a local checkout of the same commit; a clone left shallow by an earlier version is deepened once.
test('B-014-T01: a clone build answers coverage and backlog freshness as the local checkout does', async () => {
  const { s, bare, commit } = repository('history');
  const work = s.checkout;
  commit('Invented feature, later');
  const first = git(work, 'rev-parse', 'HEAD');
  mkdirSync(join(work, 'docs/agents'), { recursive: true });
  writeFileSync(join(work, '.harness.json'), JSON.stringify({ coverage: { summary: 'coverage/summary.json' } }));
  writeFileSync(join(work, 'docs/agents/coverage.json'), '{}\n');
  writeFileSync(
    join(work, 'docs/BACKLOG.md'),
    `Current work ledger, reviewed 1 January 2026 against main \`${first.slice(0, 7)}\`.\n\n` +
      readFileSync(join(work, 'docs/BACKLOG.md'), 'utf8'),
  );
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'Merge pull request #9 from example/coverage');
  writeFileSync(join(work, 'docs/notes.md'), 'Invented notes.\n');
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'Merge pull request #10 from example/notes');
  git(work, 'push', '-q', 'origin', 'main');
  const data = join(root, 'data-history');
  const dir = clonePath(data, s);
  mkdirSync(join(data, 'clones'), { recursive: true });
  execFileSync('git', ['clone', '-q', '--bare', '--depth', '1', `file://${bare}`, dir]);
  git(dir, 'remote', 'set-url', 'origin', `https://github.com/${s.ownerName}.git`);
  assert.equal(await syncClone(data, s), git(bare, 'rev-parse', 'main'));
  assert.equal(git(dir, 'rev-parse', '--is-shallow-repository'), 'false');
  const gh = fakeGitHub(bare);
  const health = async (db, from) => {
    await rebuildOne(db, (file) => buildFromClone(file, s, from, { fetch: gh.fetch }));
    return answer(db, 'project_health', {})
      .projects.find((p) => p.repo === 'history')
      .activities.filter((a) => ['coverage', 'backlog-freshness'].includes(a.kind));
  };
  const fromClone = await health(join(data, 'index.sqlite'), dir);
  const fromCheckout = await health(join(root, 'history-local.sqlite'), work);
  assert.deepEqual(fromClone, fromCheckout);
  assert.deepEqual(
    fromClone.map((a) => [a.kind, a.state === 'unknown']),
    [
      ['coverage', false],
      ['backlog-freshness', false],
    ],
  );
});

// F-033-T31: the clone fetches the release tags, so the health row knows the newest one.
test('F-033-T31: a clone build records the newest release tag', async () => {
  const { s, bare } = repository('tagged');
  for (const tag of ['v0.9.2', 'v0.10.0']) git(bare, 'tag', tag, 'main');
  const data = join(root, 'data-tags');
  const db = join(data, 'index.sqlite');
  await syncClone(data, s);
  await rebuildOne(db, (file) => buildFromClone(file, s, clonePath(data, s), { fetch: fakeGitHub(bare).fetch }));
  const d = new DatabaseSync(db, { readOnly: true });
  try {
    assert.equal(d.prepare('SELECT release_tag FROM health WHERE repo = ?').get('tagged').release_tag, 'v0.10.0');
  } finally {
    d.close();
  }
});

// F-033-T30: the clone fetches the project's claims branch when it has one, and the build keeps its active claims.
test('the claims branch is fetched with the clone and its active claims reach the cache; gone upstream, gone here', async () => {
  const { s, bare } = repository('claimed');
  const work = s.checkout;
  git(work, 'checkout', '-q', '-b', 'harness/claims-v1');
  const claim = {
    task: 'F-002-T01',
    owner: 'agent-a',
    baseline: git(work, 'rev-parse', 'main'),
    branch: 'feat/f-002-t01',
    fence: 1,
    resources: ['docs/BACKLOG.md'],
    leaseId: '00000001-0000-4000-8000-000000000000',
    expires: Date.now() + 3600000,
    state: 'active',
    profile: null,
  };
  writeFileSync(join(work, '.harness-claims.json'), JSON.stringify({ version: 1, fence: 1, claims: [claim] }));
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'claim');
  git(work, 'push', '-q', 'origin', 'harness/claims-v1');
  git(work, 'checkout', '-q', 'main');
  const gh = fakeGitHub(bare);
  const data = join(root, 'data-claims');
  const db = join(data, 'index.sqlite');
  const claims = () => {
    const d = new DatabaseSync(db, { readOnly: true });
    try {
      return d
        .prepare('SELECT repo, task, owner, branch FROM claims')
        .all()
        .map((r) => ({ ...r }));
    } finally {
      d.close();
    }
  };
  await syncClone(data, s);
  await rebuildOne(db, (file) => buildFromClone(file, s, clonePath(data, s), { fetch: gh.fetch }));
  assert.deepEqual(claims(), [{ repo: 'claimed', task: 'F-002-T01', owner: 'agent-a', branch: 'feat/f-002-t01' }]);
  git(bare, 'branch', '-q', '-D', 'harness/claims-v1');
  await syncClone(data, s);
  await rebuildOne(db, (file) => buildFromClone(file, s, clonePath(data, s), { fetch: gh.fetch }));
  assert.deepEqual(claims(), []);
});
