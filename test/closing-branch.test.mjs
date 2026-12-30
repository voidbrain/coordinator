/* global Response */
// B-056, the review of #548: an open closing pull request is checked again with today's rules, and a branch somebody
// else committed to is left alone. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyBotPrs, githubWriter } from '../src/derived-closing.mjs';
import { cache, fakeGitHub, fakeProof, task } from './derived-closing-fixtures.mjs';

const T1 = 'docs/work/tasks/F-001-T01.json';
const T2 = 'docs/work/tasks/F-001-T02.json';
const UNMET = { acceptance: ['Invented acceptance: test/invented.test.mjs', 'The second half is unmet'] };
const [MAIN, BRANCH] = ['a'.repeat(40), 'b'.repeat(40)];

/** One daily run over an open closing pull request (#98): `main` and `branch` are the task files on each. */
async function run(t, { main, branch, others = [], conflict = false }) {
  const gh = fakeGitHub({ openBot: ['example/alpha'], conflict });
  const plain = gh.readFile;
  gh.head = async (owner, ref) => (ref === 'main' ? MAIN : BRANCH);
  gh.readFile = async (owner, path, sha) => (sha === BRANCH ? branch : main)[path] ?? plain(owner, path, sha);
  gh.onBranch = async () => ({ files: Object.keys(branch).filter((p) => branch[p] !== main[p]), others });
  const said = [];
  await dailyBotPrs({
    db: cache(t),
    list: [{ repo: 'alpha', ownerName: 'example/alpha' }],
    github: gh,
    proof: fakeProof(),
    day: '2026-12-16',
    log: (line) => said.push(line),
  });
  return { ...gh.calls, said: said.join('\n') };
}

test('a branch with a commit the bot did not make is left alone, and the log says so', async (t) => {
  const main = { [T1]: task('F-001-T01'), [T2]: task('F-001-T02') };
  const branch = { ...main, [T2]: task('F-001-T02', { status: 'closed' }) };
  const others = [{ sha: 'd'.repeat(40), message: 'F-001-T01 stays open: read by hand' }];
  for (const conflict of [false, true]) {
    const out = await run(t, { main, branch, others, conflict });
    assert.deepEqual([out.pushed, out.described, out.closed, out.opened], [[], [], [], []], `conflict ${conflict}`);
    assert.match(out.said, /#98 .*holds a commit the bot did not make \(ddddddd.*\); left alone/);
  }
});

test('a closing already in the open pull request is taken out when today’s rules refuse it', async (t) => {
  const main = { [T1]: task('F-001-T01', UNMET), [T2]: task('F-001-T02') };
  const closed = { status: 'closed' };
  const branch = { [T1]: task('F-001-T01', { ...UNMET, ...closed }), [T2]: task('F-001-T02', closed) };
  const out = await run(t, { main, branch });
  assert.equal(out.pushed.length, 1);
  assert.deepEqual([out.pushed[0].parent, out.pushed[0].main], [BRANCH, MAIN], 'main’s files, so the closing is gone');
  assert.deepEqual(
    out.pushed[0].files.map((f) => f.path),
    [T2],
  );
  assert.match(out.described[0].title, /^Close 1 step /);
  assert.match(out.said, /#98 .*taken out: F-001-T01/);
});

test('a closing the index no longer proposes is taken out too', async (t) => {
  const T5 = 'docs/work/tasks/F-001-T05.json';
  const main = { [T1]: task('F-001-T01'), [T5]: task('F-001-T05') };
  const branch = { [T1]: task('F-001-T01', { status: 'closed' }), [T5]: task('F-001-T05', { status: 'closed' }) };
  const out = await run(t, { main, branch });
  assert.equal(out.pushed[0]?.main, MAIN, 'main’s files, so the closing is gone');
  assert.deepEqual(
    out.pushed[0].files.map((f) => f.path),
    [T1],
  );
});

test('when nothing in it may close any more, the pull request is closed with its reason', async (t) => {
  const main = { [T1]: task('F-001-T01', UNMET) };
  const branch = { [T1]: task('F-001-T01', { ...UNMET, status: 'closed' }) };
  const out = await run(t, { main, branch });
  assert.deepEqual([out.pushed, out.opened], [[], []]);
  assert.equal(out.closed[0]?.number, 98);
  assert.match(out.closed[0].comment, /F-001-T01/);
});

test('the writer tells the bot’s own commits from anybody else’s', async () => {
  const at = { date: '2026-12-15T10:00:00Z' };
  const commit = (sha, message, committer = at) => ({ sha, commit: { message, author: at, committer } });
  const sent = [];
  const reply = {};
  const fetch = async (url, { method, body }) => {
    if (method === 'POST' && url.endsWith('/git/commits')) sent.push(JSON.parse(body).message);
    return new Response(JSON.stringify(url.includes('/compare/') ? reply : { sha: 'n', tree: { sha: 't' } }));
  };
  const writer = githubWriter({ token: 'invented', fetch });
  await writer.pushFiles({ ownerName: 'example/alpha', branch: 'b', parent: 'p', message: 'records: x', files: [] });
  const own = commit('1', sent[0]);
  Object.assign(reply, { total_commits: 1, commits: [own], files: [{ filename: T1 }] });
  assert.deepEqual(await writer.onBranch('example/alpha', 'p'), { files: [T1], others: [] });
  Object.assign(reply, {
    total_commits: 3,
    commits: [own, commit('2', 'records: x'), commit('3', sent[0], { date: '2026-12-15T11:00:00Z' })],
  });
  const seen = await writer.onBranch('example/alpha', 'p');
  assert.deepEqual(
    seen.others.map((c) => c.sha),
    ['2', '3'],
    'another’s commit, and one of the bot’s that was amended',
  );
  reply.total_commits = 400;
  await assert.rejects(writer.onBranch('example/alpha', 'p'), /too many/, 'a list that is not whole proves nothing');
});
