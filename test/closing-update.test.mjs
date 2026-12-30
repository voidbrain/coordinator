/* global Response */
// B-056: GitHub's own "Update branch" merges main into a closing branch. A clean one adds nothing, so it does not stop
// the bot; anything else does, and project_health says so. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { githubWriter } from '../src/derived-closing.mjs';
import { githubActivities } from '../src/health.mjs';

for (const k of Object.keys(process.env)) if (k.startsWith('GIT_')) delete process.env[k];

const at = { date: '2026-12-15T10:00:00Z' };
const commit = (sha, message, parents = ['p']) => ({
  sha,
  parents: parents.map((p) => ({ sha: p })),
  commit: { message, author: at, committer: at },
});
const UPDATE = "Merge branch 'main' into bot/close-steps-2026-12-15";
const compare = (...commits) => ({ total_commits: commits.length, commits, files: [] });

test('a clean update from main is no stranger; one that changed something is', async () => {
  const got = compare(commit('1', UPDATE, ['b', 'm']), commit('2', UPDATE, ['1', 'm']), commit('3', UPDATE, ['2']));
  const asked = [];
  const writer = githubWriter({
    token: 'invented',
    fetch: async () => new Response(JSON.stringify(got)),
    clean: async (ownerName, c) => {
      asked.push([ownerName, c.sha, c.parents]);
      return c.sha === '1';
    },
  });
  const { others } = await writer.onBranch('example/alpha', 'x');
  assert.deepEqual(
    others.map((c) => c.sha),
    ['2', '3'],
  );
  assert.deepEqual(asked, [
    ['example/alpha', '1', ['b', 'm']],
    ['example/alpha', '2', ['1', 'm']],
  ]);
});

test('clean means the tree git itself makes from the branch and a commit of main', async (t) => {
  const { cleanUpdate } = await import('../src/closing-branch.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'clean update '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const [work, bare] = [join(dir, 'work'), join(dir, 'clone.git')];
  const run = (cwd, ...args) =>
    execFileSync('git', ['-C', cwd, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  const git = (...args) => run(work, ...args);
  execFileSync('git', ['init', '-q', '-b', 'main', work]);
  git('config', 'uploadpack.allowAnySHA1InWant', 'true');
  const save = (file, text) => {
    writeFileSync(join(work, file), text);
    git('add', '.');
    git('commit', '-qm', `change ${file}`);
    return git('rev-parse', 'HEAD');
  };
  save('step.json', 'implemented\n');
  git('switch', '-qc', 'side');
  save('side.txt', 'not on main\n');
  git('switch', '-q', 'main');
  git('switch', '-qc', 'bot');
  const own = save('step.json', 'closed\n');
  git('switch', '-q', 'main');
  save('other.txt', 'newer\n');
  execFileSync('git', ['clone', '-q', '--bare', '--single-branch', '--branch', 'main', `file://${work}`, bare]);
  const merge = (from, edit) => {
    git('switch', '-q', '--detach', own);
    git('merge', '-q', '--no-ff', '--no-commit', from);
    if (edit) writeFileSync(join(work, 'step.json'), edit);
    git('add', '.');
    git('commit', '-qm', UPDATE);
    return { sha: git('rev-parse', 'HEAD'), parents: git('rev-parse', 'HEAD^1', 'HEAD^2').split('\n') };
  };
  const clean = cleanUpdate(bare);
  assert.equal(await clean(merge('main')), true);
  assert.equal(await clean(merge('main', 'implemented\n')), false, 'somebody changed a file in the merge');
  assert.equal(await clean(merge('side')), false, 'not a commit of main');
  assert.equal(await clean({ sha: 'f'.repeat(40), parents: [own, own] }), false, 'what cannot be read is not clean');
  assert.equal(await clean({ sha: own, parents: [git('rev-parse', `${own}^`)] }), false, 'no merge');
});

test('project_health says why a closing branch is left alone, not only that it is late', async () => {
  const branch = 'bot/close-steps-2026-12-03';
  const of = async (compared, clean = async () => false) => {
    const pull = {
      number: 6,
      created_at: '2026-12-03T08:00:00Z',
      html_url: 'https://example.invalid/pull/6',
      user: { login: 'example' },
      head: { ref: branch, sha: 'x', repo: { id: 1 } },
      base: { repo: { id: 1 } },
    };
    const entries = await githubActivities({
      read: async () => null,
      list: async () => [],
      ownerName: 'example/alpha',
      branch: 'main',
      today: '2026-12-05',
      clean,
      fetch: async (url) => {
        const answer = url.includes('/pulls?state=open') ? [pull] : url.includes('/compare/') ? compared : null;
        return new Response(JSON.stringify(answer), { status: answer ? 200 : 404 });
      },
    });
    return entries.find((e) => e.kind === 'closing-pull-request');
  };
  const read = commit('d'.repeat(40), 'F-001-T01 stays open: read by hand\n\nmore');
  assert.match(
    (await of(compare(read))).reason,
    /left alone: it holds a commit the bot did not make \(ddddddd "F-001-T01 stays open: read by hand"\)/,
  );
  assert.equal((await of(compare(commit('e', UPDATE, ['b', 'm'])), async () => true)).reason, null);
  assert.match((await of(null)).reason, /could not be read/);
});
