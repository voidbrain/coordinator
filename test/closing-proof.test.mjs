/* global Response */
// B-056: what the derived closing may prove by itself, and what stays open with who checks it. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closable, dailyBotPrs, githubWriter } from '../src/derived-closing.mjs';
import { closingReader, landedAs, prove, readable } from '../src/closing-proof.mjs';
import { healthOf, localReader } from '../src/health.mjs';
import { cache, fakeGitHub, fakeProof, task } from './derived-closing-fixtures.mjs';

const TEST = 'test/invented.test.mjs';
const step = (extra = {}) => JSON.parse(task('F-001-T01', extra));
const read = (extra, priority = 'P2') => readable(step(extra), { priority });
const lines = (...acceptance) => ({ acceptance: [`A failing test first: ${TEST}`, ...acceptance] });

test('a step that names its test, on a P2 or P3 record, can be read by a script', () => {
  assert.deepEqual(read(lines()), { tests: [TEST] });
  assert.deepEqual(read(lines('The parser drops an empty row'), 'P3'), { tests: [TEST] });
});

test('the date of the owner’s request and the name of an automated browser test are no check by a person', () => {
  assert.deepEqual(read(lines('Owner 2026-12-20: "sort the invented table by name"')).tests, [TEST]);
  assert.deepEqual(read({ acceptance: ['Browser tests, failing first: `test/table.browser.mjs`'] }).tests, [
    'test/table.browser.mjs',
  ]);
});

test('a step a person must see, answer or use never closes, and the answer names who', () => {
  for (const line of [
    'Owner looks at the invented page',
    'The owner sees the picture before this lands',
    'The owner approves each wording',
    'Seen by the owner',
    '🧑 confirm the invented value',
    'Seen on a real iPhone',
  ])
    assert.equal(read(lines(line)).who, 'the owner', line);
  for (const line of [
    'Owner 2026-12-20: "show me a picture first"',
    'A side-by-side with the mock',
    'A look at the page at 390 px',
    'The page in a browser at 390 px',
    '2026-12-22, implemented. Left: a look at the line on a screen',
  ])
    assert.equal(read(lines(line)).who, 'an independent reader', line);
  assert.equal(readable(step({ ...lines(), ownerKind: 'decision' }), { priority: 'P3' }).who, 'the owner');
});

test('a P1 or a security step waits for an independent reader', () => {
  assert.match(read(lines(), 'P1').skip, /P1/);
  assert.equal(read(lines(), 'P1').who, 'an independent reader');
  assert.equal(readable(step(lines()), {}).who, 'an independent reader', 'a priority nobody can read is not low');
  for (const extra of [
    { title: 'Refuse an unsigned request (security)' },
    { goal: 'The access token never reaches the page' },
    { areas: ['security'] },
    lines('An unauthorized caller is refused'),
  ])
    assert.match(read({ ...lines(), ...extra }).skip, /security/, JSON.stringify(extra));
});

test('a note that nothing is left, or only CI, does not hold a step', () => {
  for (const line of [
    '2026-12-22, implemented. Nothing is left to check.',
    '2026-12-22, implemented. 0 h remain; left: merge on green CI',
    '2026-12-22, implemented. Left: CI',
  ])
    assert.deepEqual(read(lines(line)).tests, [TEST], line);
});

test('a step with no named test, or whose own note says something was not checked, stays open', () => {
  const none = read({ acceptance: ['The parser drops an empty row'] });
  assert.match(none.skip, /names no test/);
  assert.equal(none.who, 'an independent reader');
  for (const line of [
    '2026-12-22, implemented. Not checked: the installed build',
    '2026-12-22, implemented; the second half was not run here',
    '2026-12-22, implemented; still waits for the next release',
    '2026-12-22, built; the second half is missing',
  ])
    assert.match(read(lines(line)).skip, /not checked|left/, line);
});

const PR = { state: 'merged', ci: 'success', sha: 'a'.repeat(40), files: [TEST, 'src/x.mjs'] };
const github = (over = {}) => ({
  pr: async () => ({ ...PR, ...over.pr }),
  mainCi: async () => over.main ?? 'success',
});
const has = (...paths) => new Set(paths);
const go = (over, tree = has(TEST)) =>
  prove({ ownerName: 'example/alpha', prs: [{ number: 7 }], tests: [TEST], tree, github: github(over) });

test('proved: the test is on main, a pull request of the step wrote it, and main was green at the merge', async () => {
  assert.deepEqual(await go({}), { proved: [TEST] });
});

test('what cannot be proved stays open with its reason', async () => {
  assert.match((await go({}, has('src/x.mjs'))).skip, /test\/invented\.test\.mjs is not on main/);
  assert.match((await go({}, null)).skip, /could not be read/);
  assert.match((await go({ pr: { files: ['src/x.mjs'] } })).skip, /none of its pull requests changed/);
  assert.match((await go({ pr: { ci: 'failure' } })).skip, /#7 .*failure/);
  assert.match((await go({ pr: { ci: null } })).skip, /#7 .*no CI result/);
  assert.match((await go({ pr: { state: 'closed' } })).skip, /#7 is not merged/);
  for (const main of ['failure', 'pending', 'none'])
    assert.match((await go({ main })).skip, /CI on main at the merge of #7/, main);
});

test('where main ran no browser tests, a step that names one stays open', async () => {
  const main = 'without browser tests';
  assert.ok((await go({ main })).proved);
  const tests = read({ acceptance: ['Tests: e2e/space.e2e.ts and src/space.spec.ts'] }).tests;
  assert.deepEqual(tests, ['e2e/space.e2e.ts', 'src/space.spec.ts']);
  const out = await prove({
    ownerName: 'example/alpha',
    prs: [{ number: 7 }],
    tests,
    tree: has(...tests),
    github: github({ main, pr: { files: tests } }),
  });
  assert.match(out.skip, /without browser tests/);
});

test('the reader asks GitHub for the merge, its files, its CI and main’s CI, and a records-only green counts for nothing', async () => {
  const sha = 'b'.repeat(40);
  const asked = [];
  const answers = {
    'pulls/7': {
      state: 'closed',
      merged_at: '2026-12-20T10:00:00Z',
      merge_commit_sha: sha,
      head: { sha: 'c'.repeat(40) },
    },
    'pulls/7/files?per_page=100&page=1': [{ filename: TEST }],
    [`commits/${'c'.repeat(40)}/check-runs?per_page=100&page=1`]: {
      total_count: 1,
      check_runs: [{ status: 'completed', conclusion: 'success' }],
    },
    [`actions/runs?head_sha=${sha}&event=push&branch=main&per_page=100`]: {
      workflow_runs: [{ path: '.github/workflows/ci.yml', status: 'completed', conclusion: 'success' }],
    },
  };
  const fresh = () =>
    closingReader({
      token: 'invented',
      fetch: async (url) => {
        const path = String(url).replace('https://api.github.com/repos/example/alpha/', '');
        asked.push(path);
        return answers[path] ? new Response(JSON.stringify(answers[path])) : new Response('{}', { status: 404 });
      },
    });
  const reader = fresh();
  assert.deepEqual(await reader.pr('example/alpha', 7), { state: 'merged', ci: 'success', sha, files: [TEST] });
  assert.equal(await reader.mainCi('example/alpha', sha), 'success');
  const run = (path, conclusion) => ({ path: `.github/workflows/${path}.yml`, status: 'completed', conclusion });
  const key = `actions/runs?head_sha=${sha}&event=push&branch=main&per_page=100`;
  answers[key] = { workflow_runs: [run('backlog-views', 'success')] };
  assert.equal(await fresh().mainCi('example/alpha', sha), 'none', 'ci.yml did not run');
  answers[key] = { workflow_runs: [run('ci', 'success'), run('native', 'failure')] };
  assert.equal(await fresh().mainCi('example/alpha', sha), 'failure');
  answers[key] = { workflow_runs: [] };
  assert.equal(await fresh().mainCi('example/alpha', sha), 'none');
});

test('a pull request whose CI the index never read is asked for, not taken as failed', (t) => {
  const db = cache(t);
  assert.ok(!closable(db).some((s) => s.id === 'F-001-T12'));
  assert.ok(closable(db, { unread: true }).some((s) => s.id === 'F-001-T12'));
  assert.ok(!closable(db, { unread: true }).some((s) => s.id === 'F-001-T06'), 'a red one is never asked again');
});

test('the daily pull request closes only what is proved and names who checks the rest', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub();
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01', lines()));
  gh.files.set('example/alpha:docs/work/tasks/F-001-T02.json', task('F-001-T02', lines('The owner looks at the page')));
  const list = [{ repo: 'alpha', ownerName: 'example/alpha' }];
  await dailyBotPrs({ db, list, github: gh, proof: fakeProof(), day: '2026-12-16' });
  const [pr] = gh.calls.opened;
  assert.deepEqual(
    pr.files.map((f) => f.path),
    ['docs/work/tasks/F-001-T01.json'],
  );
  assert.match(JSON.parse(pr.files[0].content).acceptance.at(-1), /test\/invented\.test\.mjs on main, green there/);
  assert.match(pr.body, /F-001-T02: left open for the owner: /);
  const none = fakeGitHub();
  none.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01', lines()));
  await dailyBotPrs({ db, list, github: none, proof: fakeProof({ main: 'failure' }), day: '2026-12-16' });
  assert.equal(none.calls.opened.length, 0);
});

test('a history longer than one megabyte is read, and what cannot be read says why', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'long history '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (args, input) => execFileSync('git', ['-C', dir, ...args], { input, encoding: 'utf8' });
  git(['init', '-q', '-b', 'main']);
  const text = JSON.stringify({ id: 'F-001-T01', status: 'implemented', prs: [{ pr: 1 }] });
  let stream = '';
  for (let i = 1; i <= 1200; i++) {
    const subject = `Merge pull request #${i} from example/${'x'.repeat(1000)}`;
    stream += `commit refs/heads/main\ncommitter Fixture <fixture@example.invalid> ${1_796_000_000 + i} +0000\ndata ${subject.length}\n${subject}\n`;
    if (i === 1) stream += `M 100644 inline docs/work/tasks/F-001-T01.json\ndata ${text.length}\n${text}\n`;
  }
  git(['fast-import', '--quiet'], stream);
  const reader = localReader(dir, git(['rev-parse', 'main']).trim());
  assert.equal(reader.merged().size, 1200);
  const of = async (r) => JSON.parse((await healthOf(r)).activities).find((a) => a.kind === 'backlog-freshness');
  const harness = { ...reader, read: async (p) => (p === '.harness.json' ? '{"workItems":{"enabled":true}}' : null) };
  assert.deepEqual((await of(harness)).behind.steps, ['F-001-T01']);
  const blind = await of({ ...harness, merged: () => null });
  assert.equal(blind.state, 'unknown');
  assert.match(blind.reason, /history/);
});

test('an open closing pull request takes in what became closable since, and holds nothing back', async (t) => {
  const file = 'docs/work/tasks/F-001-T01.json';
  const gh = fakeGitHub({ openBot: ['example/alpha'] });
  gh.head = async (ownerName, ref) => (ref === 'main' ? 'a' : 'b').repeat(40);
  const main = { [file]: task('F-001-T01', lines()), 'docs/work/tasks/F-001-T02.json': task('F-001-T02', lines()) };
  const branch = { ...main, [file]: task('F-001-T01', { ...lines(), status: 'closed' }) };
  gh.readFile = async (ownerName, path, sha) => (sha[0] === 'a' ? main : branch)[path] ?? null;
  const run = () =>
    dailyBotPrs({
      db: cache(t),
      list: [{ repo: 'alpha', ownerName: 'example/alpha' }],
      github: gh,
      proof: fakeProof(),
      day: '2026-12-16',
    });
  await run();
  assert.deepEqual([gh.calls.opened, gh.calls.closed], [[], []]);
  const [push] = gh.calls.pushed;
  assert.deepEqual([push.parent, push.main], ['b'.repeat(40), 'a'.repeat(40)], 'joined to main, never forced');
  assert.deepEqual(
    push.files.map((f) => [
      JSON.parse(f.content).id,
      JSON.parse(f.content).status,
      JSON.parse(f.content).prs.at(-1).pr,
    ]),
    [
      ['F-001-T01', 'closed', 98],
      ['F-001-T02', 'closed', 98],
    ],
  );
  assert.match(gh.calls.described[0].title, /^Close 2 steps/);
  for (const f of push.files) branch[f.path] = f.content;
  await run();
  assert.equal(gh.calls.pushed.length, 1, 'nothing new: its checks are left alone');
});

test('the writer stands the files on main and joins both, without force', async () => {
  const calls = [];
  const fetch = async (url, { method, body }) => {
    calls.push([method, url.split('/alpha/')[1], body && JSON.parse(body)]);
    return new Response(JSON.stringify({ sha: 'n', tree: { sha: 't' } }));
  };
  const writer = githubWriter({ token: 'invented', fetch });
  const push = { ownerName: 'example/alpha', branch: 'bot/close-steps-2026-12-15', message: 'm', files: [] };
  await writer.pushFiles({ ...push, parent: 'p', main: 'm' });
  assert.equal(calls[0][1], 'git/commits/m', "main's tree");
  assert.deepEqual(calls[2][2].parents, ['p', 'm']);
  assert.equal(calls[3][2].force, false);
});

test('a pull request that landed in a train is read at the commit that brought the train to main', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'train '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) =>
    execFileSync('git', ['-C', dir, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', ...args], {
      encoding: 'utf8',
    }).trim();
  git('init', '-q', '-b', 'main');
  git('commit', '-q', '--allow-empty', '-m', 'first');
  git('switch', '-qc', 'train');
  git('commit', '-q', '--allow-empty', '-m', 'Merge PR #1 (merge train)');
  const member = git('rev-parse', 'HEAD');
  git('switch', '-q', 'main');
  git('merge', '-q', '--no-ff', '-m', 'Merge pull request #2', 'train');
  const landed = git('rev-parse', 'HEAD');
  git('commit', '-q', '--allow-empty', '-m', 'later');
  assert.equal(landedAs(dir, member), landed);
  assert.equal(landedAs(dir, landed), landed);
});
