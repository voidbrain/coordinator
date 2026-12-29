/* global Response */
// F-034-T02 (S10): derived step closing. From the live index cache, an implemented step whose PRs all merged on green
// CI and whose acceptance is automated is proposed closed; the service opens one batched bot PR per repository per
// day. GitHub is an injected fake client here (no token, no network, no real PR). Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { closable, closeStep, dailyBotPrs, githubWriter, localDay } from '../src/derived-closing.mjs';

const step = (repo, id, status, extra = {}) => ({
  repo,
  id,
  parent: id.slice(0, 5),
  title: `Invented ${id}`,
  status,
  owner_kind: null,
  agent_hours: 0,
  owner_hours: null,
  file: `docs/work/tasks/${id}.json`,
  category: 'code',
  ...extra,
});
const pr = (repo, item, number, state, ci, merged_at = state === 'merged' ? '2026-12-14T10:00:00Z' : null) => ({
  repo,
  item,
  number,
  state,
  merged_at,
  ci,
  file: `docs/work/tasks/${item}.json`,
});
const source = (repo) => ({
  repo,
  owner_name: `example/${repo}`,
  ref: 'main',
  commit_sha: 'a'.repeat(40),
  read_at: '2026-12-15T09:00:00.000Z',
  layout: 'source-owned',
});

function cache(t) {
  const dir = mkdtempSync(join(tmpdir(), 'derived closing '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const db = join(dir, 'index.sqlite');
  write(db, 'alpha', source('alpha'), {
    records: [],
    steps: [
      step('alpha', 'F-001-T01', 'implemented'), // merged, green: closable
      step('alpha', 'F-001-T02', 'implemented'), // two PRs, both merged green: closable
      step('alpha', 'F-001-T03', 'planned'), // not implemented
      step('alpha', 'F-001-T04', 'implemented', { owner_kind: 'procedure' }), // the owner's
      step('alpha', 'F-001-T05', 'implemented', { category: 'owner-check' }),
      step('alpha', 'F-001-T06', 'implemented'), // CI failed
      step('alpha', 'F-001-T07', 'implemented'), // CI pending
      step('alpha', 'F-001-T08', 'implemented'), // one merged, one still open
      step('alpha', 'F-001-T09', 'implemented'), // no PR named
      step('alpha', 'F-001-T10', 'closed'),
      step('alpha', 'F-001-T11', 'implemented', { category: 'night-run' }),
      step('alpha', 'F-001-T12', 'implemented'), // CI unknown
      step('alpha', 'F-001-T13', 'implemented'), // its PR closed without merging
    ],
    depends_on: [],
    prs: [
      pr('alpha', 'F-001-T01', 7, 'merged', 'success'),
      pr('alpha', 'F-001-T02', 8, 'merged', 'success'),
      pr('alpha', 'F-001-T02', 9, 'merged', 'success', '2026-12-15T08:00:00Z'),
      pr('alpha', 'F-001-T04', 10, 'merged', 'success'),
      pr('alpha', 'F-001-T05', 11, 'merged', 'success'),
      pr('alpha', 'F-001-T06', 12, 'merged', 'failure'),
      pr('alpha', 'F-001-T07', 13, 'merged', 'pending'),
      pr('alpha', 'F-001-T08', 14, 'merged', 'success'),
      pr('alpha', 'F-001-T08', 15, 'open', null),
      pr('alpha', 'F-001-T10', 16, 'merged', 'success'),
      pr('alpha', 'F-001-T11', 17, 'merged', 'success'),
      pr('alpha', 'F-001-T12', 18, 'merged', null),
      pr('alpha', 'F-001-T13', 19, 'closed', 'success', null),
    ],
    problems: [],
  });
  write(db, 'beta', source('beta'), {
    records: [],
    steps: [step('beta', 'B-002-T01', 'implemented'), step('beta', 'B-002-T02', 'planned')],
    depends_on: [],
    prs: [pr('beta', 'B-002-T01', 3, 'merged', 'success')],
    problems: [],
  });
  return db;
}

// The PRs each task file names on main, as the cache read them.
const NAMED = { 'F-001-T01': [7], 'F-001-T02': [8, 9], 'B-002-T01': [3] };
const task = (id, extra = {}) =>
  JSON.stringify(
    {
      version: 1,
      id,
      parent: id.slice(0, 5),
      title: `Invented ${id}`,
      status: 'implemented',
      acceptance: ['Invented acceptance', '2026-12-14, implemented: invented evidence'],
      validation: ['npm run check:fast', 'npm test', 'CI'],
      effort: { size: 'small', estimate: '1 h', agentHours: 1 },
      category: 'code',
      prs: (NAMED[id] ?? [7]).map((n) => ({ pr: n, note: 'implements' })),
      ...extra,
    },
    null,
    2,
  ) + '\n';

test('proposes closed only implemented, automated steps whose every named PR merged on green CI', (t) => {
  const db = cache(t);
  const out = closable(db);
  assert.deepEqual(
    out.map((s) => `${s.repo}:${s.id}`),
    ['alpha:F-001-T01', 'alpha:F-001-T02', 'beta:B-002-T01'],
  );
  assert.deepEqual(out[1].prs, [
    { number: 8, merged_at: '2026-12-14T10:00:00Z' },
    { number: 9, merged_at: '2026-12-15T08:00:00Z' },
  ]);
  assert.equal(out[0].file, 'docs/work/tasks/F-001-T01.json');
});

test('closing a step rewrites only its status, remaining hours and a dated acceptance entry', () => {
  const before = task('F-001-T02', { effort: { size: 'small', estimate: '1 h', agentHours: 1, days: 0.25 } });
  const out = closeStep(before, {
    id: 'F-001-T02',
    prs: [
      { number: 8, merged_at: '2026-12-14T10:00:00Z' },
      { number: 9, merged_at: '2026-12-15T08:00:00Z' },
    ],
    day: '2026-12-16',
  });
  const was = JSON.parse(before);
  const now = JSON.parse(out.content);
  assert.equal(now.status, 'closed');
  assert.equal(now.effort.agentHours, 0);
  assert.equal(now.effort.days, 0);
  assert.deepEqual(now.acceptance.slice(0, 2), was.acceptance);
  assert.equal(
    now.acceptance[2],
    '2026-12-16, closed (derived closing, F-034-T02): #8 merged 2026-12-14 and #9 merged 2026-12-15, on green CI; validation automated',
  );
  assert.deepEqual({ ...now, status: was.status, effort: was.effort, acceptance: was.acceptance }, was);
  assert.ok(out.content.endsWith('}\n'));
  assert.ok(out.content.includes('\n  "status": "closed",\n'));
});

test('a step whose file is no longer implemented, has a manual check, or is not its JSON is left open', () => {
  const args = { id: 'F-001-T01', prs: [{ number: 7, merged_at: '2026-12-14T10:00:00Z' }], day: '2026-12-16' };
  assert.match(closeStep(task('F-001-T01', { status: 'closed' }), args).skip, /status is closed/);
  assert.match(closeStep(task('F-001-T01', { status: 'planned' }), args).skip, /status is planned/);
  for (const v of [
    'Owner check, recorded in F-001 Verification',
    'Visual check on the screen',
    'Device run on the phone',
    'Manual test by a human',
    'Side-by-side screenshot',
  ])
    assert.match(closeStep(task('F-001-T01', { validation: ['npm test', v] }), args).skip, /not automated/, v);
  assert.match(closeStep('{ not json', args).skip, /not valid JSON/);
  assert.match(closeStep(task('F-001-T09'), args).skip, /names F-001-T09/);
  assert.match(closeStep(null, args).skip, /no task file/);
});

// B-045-T01: a merge proves only what a merge can show; an acceptance that names a run of each kind, a note that says
// "Open:", "Left open:" or "Still to show", or a live or owner check keeps the step open. Wording invented after
// blueprints F-027-T01 and NERV #2585.
test('a step whose acceptance names something a merge cannot prove is left open', () => {
  const args = { id: 'F-001-T01', prs: [{ number: 7, merged_at: '2026-12-14T10:00:00Z' }], day: '2026-12-16' };
  const open = (acceptance) => closeStep(task('F-001-T01', { acceptance }), args);
  const base = '2026-12-14, implemented: invented evidence';
  for (const acceptance of [
    [
      'Shown by one CI run of each: a records-only PR and a code PR',
      base,
      '2026-12-14, implemented: Open: one CI run of each kind',
    ],
    ['Invented acceptance', '2026-12-14, implemented: Open: one reused and one full run on main'],
    ['Invented acceptance', '2026-12-14, implemented: Open: the check runs only after a fresh dry run'],
    ['Invented acceptance', '2026-12-14, implemented: Left open: the second run'],
    ['Invented acceptance', '2026-12-14, implemented: Still to show: a full Windows run'],
    ['Checked on the running service after the install', base],
    ['The owner confirms the install', base],
  ])
    assert.ok(open(acceptance).skip, acceptance.join(' | '));
  // Still to show, then a later line that gives it: the step closes.
  assert.ok(
    open([
      'Invented acceptance',
      '2026-12-14, implemented: Still to show: a full Windows run',
      '2026-12-15, shown: the full Windows run passed on #7',
    ]).content,
  );
  // The steps the tests above close still close.
  assert.ok(open(['Invented acceptance', base]).content);
});

// B-045-T01, review of #510: the real notes of these steps, and what a later line may and may not settle.
test('a note that something is left keeps the step open until a later line gives it', () => {
  const args = { id: 'F-001-T01', prs: [{ number: 7, merged_at: '2026-12-14T10:00:00Z' }], day: '2026-12-16' };
  const closed = (...notes) =>
    closeStep(task('F-001-T01', { acceptance: ['Invented acceptance', ...notes] }), args).content !== undefined;
  const note = '2026-12-14, implemented: Still to show: a full Windows run';
  for (const open of [
    ['2026-12-14, implemented: the test fails before. Left: the queue asks once more'],
    ['2026-12-14, implemented. Left to check: a second run'],
    ['2026-12-14, implemented. Still to do: run the pack once and compare'],
    ['2026-12-14, implemented. Not done, left open for a later step: the log'],
    ['2026-12-14, read on main: the step stays open. The case with dust is not met'],
    ["After the service's update the tool answers hours"],
    ["After the live base's update, a new page shows its steps."],
    // A later line that says it was not shown, or speaks of another thing seen, gives nothing.
    [note, '2026-12-15, no full Windows run has been shown'],
    [note, '2026-12-15, the full Windows run is not shown yet'],
    [note, '2026-12-15, a warning was seen in another job'],
    [note, '2026-12-15, the full Windows run that was still to show: not shown yet, the runner was full'],
    // Two things were left and one was given.
    [note, '2026-12-14, Still to show: a full macOS run', '2026-12-15, shown: the full Windows run passed on #7'],
    // Given first, then something new is left.
    [note, '2026-12-15, shown: the full Windows run passed on #7', '2026-12-15, Open: one full macOS run'],
  ])
    assert.equal(closed(...open), false, open.join(' | '));
  for (const done of [
    [note, '2026-12-15, the full Windows runs that were still to show: 1644, 1211 and 1241 seconds'],
    [note, '2026-12-15, #7 landed. The Windows time that was still to show: 5.4 s in windows-1'],
    ['2026-12-14, implemented. Open: one CI run', '2026-12-15, shown: the run passed'],
    ['2026-12-14, implemented. Nothing is left to check.'],
    ['2026-12-14, implemented. Left: nothing.'],
    ['2026-12-14, implemented. Left out: the old page, which has a step of its own'],
  ])
    assert.equal(closed(...done), true, done.join(' | '));
});

function fakeGitHub({ existing = [], openBot = [], conflict = false } = {}) {
  const calls = { opened: [], read: [], pushed: [], closed: [] };
  const files = new Map();
  return {
    calls,
    files,
    head: async (ownerName) => `${ownerName.length}`.padStart(40, 'c'),
    readFile: async (ownerName, path, sha) => {
      calls.read.push({ ownerName, path, sha });
      return files.get(`${ownerName}:${path}`) ?? null;
    },
    findPr: async (ownerName, branch) =>
      existing.includes(`${ownerName}:${branch}`) ||
      calls.opened.some((o) => `${o.ownerName}:${o.branch}` === `${ownerName}:${branch}`)
        ? { number: 99, state: 'open' }
        : null,
    openBotPr: async (ownerName) =>
      openBot.includes(ownerName) ? { number: 98, branch: 'bot/close-steps-2026-12-15' } : null,
    conflicts: async () => conflict,
    closePr: async (input) => calls.closed.push({ ...input, after: calls.opened.length }),
    openPr: async (input) => {
      calls.opened.push(input);
      return { number: 100 + calls.opened.length, url: `https://example.invalid/pr/${100 + calls.opened.length}` };
    },
    // B-036: the client's second write, naming the opened PR on the bot branch.
    pushFiles: async (input) => calls.pushed.push(input),
  };
}
const LIST = [
  { repo: 'alpha', ownerName: 'example/alpha' },
  { repo: 'beta', ownerName: 'example/beta' },
  { repo: 'gamma', ownerName: 'example/gamma' },
];

test('opens one batched bot PR per repository per day, from main, and never merges', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub();
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
  gh.files.set('example/alpha:docs/work/tasks/F-001-T02.json', task('F-001-T02', { status: 'closed' })); // closed meanwhile
  gh.files.set('example/beta:docs/work/tasks/B-002-T01.json', task('B-002-T01'));
  const lines = [];
  const out = await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-16', log: (l) => lines.push(l) });
  assert.deepEqual(
    out.map((o) => [o.repo, o.number, o.steps]),
    [
      ['alpha', 101, ['F-001-T01']],
      ['beta', 102, ['B-002-T01']],
    ],
  );
  const [a, b] = gh.calls.opened;
  assert.equal(a.ownerName, 'example/alpha');
  assert.equal(a.branch, 'bot/close-steps-2026-12-16');
  assert.equal(a.base, 'main');
  assert.equal(a.parent, await gh.head('example/alpha'));
  assert.deepEqual(
    a.files.map((f) => f.path),
    ['docs/work/tasks/F-001-T01.json'],
  );
  assert.equal(JSON.parse(a.files[0].content).status, 'closed');
  assert.match(a.title, /^Close 1 step on green merges \(derived closing, 2026-12-16\)$/);
  assert.match(a.body, /F-001-T01: #7 merged 2026-12-14/);
  assert.match(a.body, /F-001-T02: left open: status is closed/);
  assert.match(a.body, /never merges/);
  assert.equal(b.files.length, 1);
  assert.ok(gh.calls.read.every((r) => r.sha === `${r.ownerName.length}`.padStart(40, 'c')));
  assert.ok(lines.some((l) => /alpha: opened bot PR #101 closing 1 step/.test(l)));

  // The same day again: each repository already has its PR, so none is opened and no file is read.
  const reads = gh.calls.read.length;
  assert.deepEqual(await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-16', log: () => {} }), []);
  assert.equal(gh.calls.opened.length, 2);
  assert.equal(gh.calls.read.length, reads);
});

test('a repository whose PR for the day exists, or whose every step is left open, gets no new PR', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub({ existing: ['example/alpha:bot/close-steps-2026-12-17'] });
  gh.files.set('example/beta:docs/work/tasks/B-002-T01.json', task('B-002-T01', { validation: ['Owner check'] }));
  const lines = [];
  const out = await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-17', log: (l) => lines.push(l) });
  assert.deepEqual(out, []);
  assert.equal(gh.calls.opened.length, 0);
  assert.ok(lines.some((l) => /beta: no step to close: B-002-T01: left open: validation is not automated/.test(l)));
});

test('one repository failing does not stop the others', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub();
  gh.files.set('example/beta:docs/work/tasks/B-002-T01.json', task('B-002-T01'));
  const failing = {
    ...gh,
    head: async (o) => (o === 'example/alpha' ? Promise.reject(Error('HTTP 502')) : gh.head(o)),
  };
  const lines = [];
  const out = await dailyBotPrs({ db, list: LIST, github: failing, day: '2026-12-16', log: (l) => lines.push(l) });
  assert.deepEqual(
    out.map((o) => o.repo),
    ['beta'],
  );
  assert.ok(lines.includes('alpha: derived closing failed: HTTP 502'));
});

test('the GitHub writer commits every file on the parent in one commit, then opens the PR; it never merges', async () => {
  const sent = [];
  const replies = {
    'POST repos/example/alpha/git/trees': { sha: 't'.repeat(40) },
    'POST repos/example/alpha/git/commits': { sha: 'n'.repeat(40) },
    'POST repos/example/alpha/git/refs': { ref: 'refs/heads/bot/close-steps-2026-12-16' },
    'POST repos/example/alpha/pulls': { number: 41, html_url: 'https://example.invalid/pull/41' },
    'GET repos/example/alpha/git/ref/heads/main': { object: { sha: 'p'.repeat(40) } },
    [`GET repos/example/alpha/git/commits/${'p'.repeat(40)}`]: { tree: { sha: 'b'.repeat(40) } },
    'GET repos/example/alpha/pulls?state=all&head=example%3Abot%2Fclose-steps-2026-12-16&per_page=1': [
      { number: 41, state: 'open' },
    ],
    [`GET repos/example/alpha/contents/docs/work/tasks/F-001-T01.json?ref=${'p'.repeat(40)}`]: {
      content: Buffer.from('{"id":"F-001-T01"}\n').toString('base64'),
    },
  };
  const fetch = async (url, init = {}) => {
    const key = `${init.method ?? 'GET'} ${url.replace('https://api.github.com/', '')}`;
    sent.push({ key, init });
    if (key.includes('/contents/docs/work/tasks/F-404'))
      return new Response('{"message":"Not Found"}', { status: 404 });
    if (!(key in replies)) return new Response('{}', { status: 500 });
    return new Response(JSON.stringify(replies[key]), { status: 200 });
  };
  const gh = githubWriter({ token: 'invented-write-token', fetch });
  assert.equal(await gh.head('example/alpha'), 'p'.repeat(40));
  assert.equal(
    await gh.readFile('example/alpha', 'docs/work/tasks/F-001-T01.json', 'p'.repeat(40)),
    '{"id":"F-001-T01"}\n',
  );
  assert.equal(await gh.readFile('example/alpha', 'docs/work/tasks/F-404-T01.json', 'p'.repeat(40)), null);
  assert.deepEqual(await gh.findPr('example/alpha', 'bot/close-steps-2026-12-16'), { number: 41, state: 'open' });
  const opened = await gh.openPr({
    ownerName: 'example/alpha',
    parent: 'p'.repeat(40),
    base: 'main',
    branch: 'bot/close-steps-2026-12-16',
    title: 'Close 1 step',
    body: 'Invented body',
    message: 'records: close 1 step',
    files: [{ path: 'docs/work/tasks/F-001-T01.json', content: '{}\n' }],
  });
  assert.deepEqual(opened, { number: 41, url: 'https://example.invalid/pull/41', commit: 'n'.repeat(40) });
  const writes = sent.filter((s) => s.init.method === 'POST');
  assert.deepEqual(
    writes.map((s) => s.key),
    [
      'POST repos/example/alpha/git/trees',
      'POST repos/example/alpha/git/commits',
      'POST repos/example/alpha/git/refs',
      'POST repos/example/alpha/pulls',
    ],
  );
  assert.deepEqual(JSON.parse(writes[0].init.body), {
    base_tree: 'b'.repeat(40),
    tree: [{ path: 'docs/work/tasks/F-001-T01.json', mode: '100644', type: 'blob', content: '{}\n' }],
  });
  assert.deepEqual(JSON.parse(writes[1].init.body).parents, ['p'.repeat(40)]);
  assert.deepEqual(JSON.parse(writes[3].init.body), {
    title: 'Close 1 step',
    head: 'bot/close-steps-2026-12-16',
    base: 'main',
    body: 'Invented body',
  });
  assert.ok(sent.every((s) => s.init.headers.Authorization === 'Bearer invented-write-token'));
  assert.ok(!sent.some((s) => /merge/.test(s.key)));
  await assert.rejects(
    gh.head('example/beta'),
    (e) => /HTTP 500/.test(e.message) && !/invented-write-token/.test(e.message),
  );
});

test('the day is the base clock’s local calendar day', () => {
  assert.match(localDay(new Date()), /^\d{4}-\d{2}-\d{2}$/);
  const d = new Date(2026, 11, 16, 23, 59);
  assert.equal(localDay(d), '2026-12-16');
});

test('review of #435: a PR closed without merging leaves its step open', (t) => {
  const db = cache(t);
  assert.ok(!closable(db).some((s) => s.id === 'F-001-T13'));
});

test('review of #435: a repository with an open bot PR from an earlier day gets no new one', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub({ openBot: ['example/alpha'] });
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
  gh.files.set('example/beta:docs/work/tasks/B-002-T01.json', task('B-002-T01'));
  const lines = [];
  const out = await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-16', log: (l) => lines.push(l) });
  assert.deepEqual(
    out.map((o) => o.repo),
    ['beta'],
  );
  assert.ok(lines.includes('alpha: bot PR #98 (bot/close-steps-2026-12-15) is still open; none opened'));
});

test('review of #435: the writer finds an open PR on any bot/close-steps- branch', async () => {
  const fetch = async (url) => {
    const key = url.replace('https://api.github.com/', '');
    if (key === 'repos/example/alpha/pulls?state=open&per_page=100')
      return new Response(
        JSON.stringify([
          { number: 5, head: { ref: 'feature/x' } },
          { number: 6, head: { ref: 'bot/close-steps-2026-12-14', repo: { id: 1 } }, base: { repo: { id: 1 } } },
        ]),
      );
    if (key === 'repos/example/beta/pulls?state=open&per_page=100')
      return new Response(JSON.stringify([{ number: 7, head: { ref: 'feature/bot/close-steps-x' } }]));
    return new Response('{}', { status: 500 });
  };
  const gh = githubWriter({ token: 'invented-write-token', fetch });
  assert.deepEqual(await gh.openBotPr('example/alpha'), { number: 6, branch: 'bot/close-steps-2026-12-14' });
  assert.equal(await gh.openBotPr('example/beta'), null);
});

test('review of #435: a step whose PRs on main differ from the ones the cache judged stays open', () => {
  const args = { id: 'F-001-T01', prs: [{ number: 7, merged_at: '2026-12-14T10:00:00Z' }], day: '2026-12-16' };
  const linked = [7, 20].map((n) => ({ pr: n, note: 'implements' }));
  assert.match(closeStep(task('F-001-T01', { prs: linked }), args).skip, /PRs on main/);
  assert.match(closeStep(task('F-001-T01', { prs: [] }), args).skip, /PRs on main/);
  assert.match(closeStep(task('F-001-T01', { prs: undefined }), args).skip, /PRs on main/);
  assert.ok(closeStep(task('F-001-T01'), args).content);
});

test('review of #435: a manual check in validation or acceptance, or a 🧑 cue, leaves the step open', () => {
  const args = { id: 'F-001-T01', prs: [{ number: 7, merged_at: '2026-12-14T10:00:00Z' }], day: '2026-12-16' };
  for (const v of [
    'Real iPhone run',
    'Pixel 8 run',
    'Screenshots compared',
    'Check in the browser against the mock',
    '🧑 check on screen',
  ]) {
    assert.match(closeStep(task('F-001-T01', { validation: ['npm test', v] }), args).skip, /not automated/, v);
    const acceptance = ['Invented acceptance', v];
    assert.match(closeStep(task('F-001-T01', { acceptance }), args).skip, /not automated/, v);
  }
});

test('B-035: an acceptance that is a later measure or a live check leaves the step open with its reason', () => {
  const args = { id: 'F-001-T01', prs: [{ number: 7, merged_at: '2026-12-14T10:00:00Z' }], day: '2026-12-16' };
  for (const line of [
    'Success, measured 7 days after the release: fewer invented retries',
    'The invented count drops a week after the release',
    'Measured 3 days after 1.2.0',
  ])
    assert.match(
      closeStep(task('F-001-T01', { acceptance: ['Invented acceptance', line] }), args).skip,
      /later measure/,
      line,
    );
  for (const line of [
    'The live folder holds no invented leftovers',
    'A live rerun shows the invented fix',
    'No invented warning in the live log',
  ])
    assert.match(
      closeStep(task('F-001-T01', { acceptance: ['Invented acceptance', line] }), args).skip,
      /live check/,
      line,
    );
  // Plain wording near those words still closes: a step about the live index is not a live check.
  for (const line of ['The invented rows show in the live index', 'Retries stop after a day of backoff in tests'])
    assert.ok(closeStep(task('F-001-T01', { acceptance: ['Invented acceptance', line] }), args).content, line);
});

test('B-035: a step a sweep kept implemented with a dated note is not proposed until a newer PR merges', () => {
  const kept = '2026-12-16, kept implemented (closing sweep): #7 merged on green CI, but the invented check fails';
  const acceptance = ['Invented acceptance', kept];
  const args = { id: 'F-001-T01', prs: [{ number: 7, merged_at: '2026-12-14T10:00:00Z' }], day: '2026-12-17' };
  assert.match(closeStep(task('F-001-T01', { acceptance }), args).skip, /kept implemented on 2026-12-16/);
  // The condition changed: a PR named on main merged after the note, so the step is judged again.
  const newer = {
    ...args,
    prs: [...args.prs, { number: 21, merged_at: '2026-12-17T09:00:00Z' }],
  };
  const prs = [7, 21].map((n) => ({ pr: n, note: 'implements' }));
  assert.ok(closeStep(task('F-001-T01', { acceptance, prs }), newer).content);
});

test('B-036: after opening the PR, the bot names it in each closed step’s prs on its branch and pushes', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub();
  const pushed = [];
  gh.pushFiles = async (input) => pushed.push(input);
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
  gh.files.set('example/alpha:docs/work/tasks/F-001-T02.json', task('F-001-T02'));
  gh.files.set('example/beta:docs/work/tasks/B-002-T01.json', task('B-002-T01', { status: 'closed' }));
  const out = await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-16', log: () => {} });
  assert.deepEqual(
    out.map((o) => [o.repo, o.number]),
    [['alpha', 101]],
  );
  assert.equal(pushed.length, 1);
  const [push] = pushed;
  assert.equal(push.ownerName, 'example/alpha');
  assert.equal(push.branch, 'bot/close-steps-2026-12-16');
  assert.match(push.message, /#101/);
  assert.deepEqual(
    push.files.map((f) => f.path),
    ['docs/work/tasks/F-001-T01.json', 'docs/work/tasks/F-001-T02.json'],
  );
  const [one, two] = push.files.map((f) => JSON.parse(f.content));
  assert.equal(one.status, 'closed');
  assert.deepEqual(one.prs, [
    { pr: 7, note: 'implements' },
    { pr: 101, note: 'derived closing 2026-12-16' },
  ]);
  assert.deepEqual(
    two.prs.map((p) => p.pr),
    [8, 9, 101],
  );
  // Everything else is what the PR's first commit wrote.
  const first = gh.calls.opened[0].files.map((f) => JSON.parse(f.content));
  assert.deepEqual({ ...one, prs: first[0].prs }, first[0]);
  assert.ok(push.files.every((f) => f.content.endsWith('}\n')));
});

const ARGS = { id: 'F-001-T01', prs: [{ number: 7, merged_at: '2026-12-14T10:00:00Z' }], day: '2026-12-17' };

test('B-037: a later poll names its number in an open bot PR whose steps lack it, and says so', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub();
  gh.openBotPr = async (o) => (o === 'example/alpha' ? { number: 98, branch: 'bot/close-steps-2026-12-15' } : null);
  const closed = closeStep(task('F-001-T01'), { ...ARGS, day: '2026-12-15' }).content;
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', closed);
  gh.files.set('example/alpha:docs/work/tasks/F-001-T02.json', task('F-001-T02')); // left open by the bot: untouched
  const pushed = [];
  gh.pushFiles = async (input) => pushed.push(input);
  const lines = [];
  await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-16', log: (l) => lines.push(l) });
  assert.equal(pushed.length, 1);
  assert.equal(pushed[0].branch, 'bot/close-steps-2026-12-15');
  assert.equal(pushed[0].parent, await gh.head('example/alpha', 'bot/close-steps-2026-12-15'));
  assert.deepEqual(
    pushed[0].files.map((f) => f.path),
    ['docs/work/tasks/F-001-T01.json'],
  );
  assert.ok(JSON.parse(pushed[0].files[0].content).prs.some((p) => p.pr === 98));
  assert.ok(lines.some((l) => /alpha: .*#98/.test(l)));
  // Already named: the next poll pushes nothing.
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', pushed[0].files[0].content);
  await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-17', log: () => {} });
  assert.equal(pushed.length, 1);
});

test('B-037: the failure log names the bot PR when the second push throws after it opened', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub();
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
  gh.pushFiles = async () => Promise.reject(Error('HTTP 502'));
  const lines = [];
  await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-16', log: (l) => lines.push(l) });
  assert.ok(
    lines.some((l) => /alpha: derived closing failed/.test(l) && /#101/.test(l) && /HTTP 502/.test(l)),
    lines.join('\n'),
  );
});

test('B-037: pushFiles gets the commit openPr made as its expected parent', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub();
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
  const openPr = gh.openPr;
  gh.openPr = async (input) => ({ ...(await openPr(input)), commit: 'k'.repeat(40) });
  const pushed = [];
  gh.pushFiles = async (input) => pushed.push(input);
  await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-16', log: () => {} });
  assert.equal(pushed[0].parent, 'k'.repeat(40));
});

test('B-037: the writer returns the commit openPr made and pushes on that parent, not on a re-read head', async () => {
  const sent = [];
  const replies = {
    'GET repos/example/alpha/git/ref/heads/bot/close-steps-2026-12-16': { object: { sha: 'm'.repeat(40) } },
    [`GET repos/example/alpha/git/commits/${'h'.repeat(40)}`]: { tree: { sha: 'b'.repeat(40) } },
    'POST repos/example/alpha/git/trees': { sha: 't'.repeat(40) },
    'POST repos/example/alpha/git/commits': { sha: 'n'.repeat(40) },
    'POST repos/example/alpha/git/refs': {},
    'POST repos/example/alpha/pulls': { number: 41, html_url: 'https://example.invalid/pull/41' },
    'PATCH repos/example/alpha/git/refs/heads/bot/close-steps-2026-12-16': { object: { sha: 'n'.repeat(40) } },
  };
  const fetch = async (url, init = {}) => {
    const key = `${init.method ?? 'GET'} ${url.replace('https://api.github.com/', '')}`;
    sent.push({ key, init });
    return key in replies ? new Response(JSON.stringify(replies[key])) : new Response('{}', { status: 500 });
  };
  const gh = githubWriter({ token: 'invented-write-token', fetch });
  const files = [{ path: 'docs/work/tasks/F-001-T01.json', content: '{}\n' }];
  const opened = await gh.openPr({
    ownerName: 'example/alpha',
    parent: 'h'.repeat(40),
    base: 'main',
    branch: 'bot/close-steps-2026-12-16',
    title: 'T',
    body: 'B',
    message: 'M',
    files,
  });
  assert.equal(opened.commit, 'n'.repeat(40));
  replies[`GET repos/example/alpha/git/commits/${'n'.repeat(40)}`] = { tree: { sha: 'b'.repeat(40) } };
  await gh.pushFiles({
    ownerName: 'example/alpha',
    branch: 'bot/close-steps-2026-12-16',
    parent: opened.commit,
    message: 'records: name #41',
    files,
  });
  const commits = sent.filter((s) => s.key === 'POST repos/example/alpha/git/commits');
  assert.deepEqual(JSON.parse(commits[1].init.body).parents, ['n'.repeat(40)]);
});

test('B-037: the kept-note variant "(closing sweep #N): kept implemented" is matched', () => {
  const kept = '2026-12-16 (closing sweep #12): kept implemented: #7 merged on green CI, but the invented check fails';
  assert.match(
    closeStep(task('F-001-T01', { acceptance: ['Invented acceptance', kept] }), ARGS).skip,
    /kept implemented on 2026-12-16/,
  );
});

test('B-037: "live checkout" is not a live check', () => {
  const acceptance = ['Invented acceptance', 'The invented live checkout stays on main'];
  assert.ok(closeStep(task('F-001-T01', { acceptance }), ARGS).content);
});

test('B-037: a later measure or live check in validation leaves the step open too', () => {
  const later = closeStep(task('F-001-T01', { validation: ['npm test', 'Measured 3 days after 1.2.0'] }), ARGS);
  assert.match(later.skip, /later measure/);
  const live = closeStep(task('F-001-T01', { validation: ['npm test', 'A live rerun shows the invented fix'] }), ARGS);
  assert.match(live.skip, /live check/);
});

test('B-037: a PR merged later on the same UTC day as a kept note counts', () => {
  const kept = '2026-12-16, kept implemented (closing sweep): #7 merged on green CI, but the invented check fails';
  const acceptance = ['Invented acceptance', kept];
  const prs = [
    { number: 7, merged_at: '2026-12-14T10:00:00Z' },
    { number: 21, merged_at: '2026-12-16T18:00:00Z' },
  ];
  const named = [7, 21].map((n) => ({ pr: n, note: 'implements' }));
  assert.ok(closeStep(task('F-001-T01', { acceptance, prs: named }), { ...ARGS, prs }).content);
  // The PR the note names, merged that day, does not.
  const same = [{ number: 7, merged_at: '2026-12-16T08:00:00Z' }];
  assert.match(closeStep(task('F-001-T01', { acceptance }), { ...ARGS, prs: same }).skip, /kept implemented/);
});

test('B-038: the sweep number in "(closing sweep #N)" does not make a note name other PRs', () => {
  const kept = '2026-12-16 (closing sweep #12): kept implemented: the invented check fails';
  const acceptance = ['Invented acceptance', kept];
  const same = [{ number: 7, merged_at: '2026-12-16T08:00:00Z' }];
  assert.match(closeStep(task('F-001-T01', { acceptance }), { ...ARGS, prs: same }).skip, /kept implemented/);
});

test('B-038: the sweep PR a kept note carries in "(closing sweep #N)" never counts as merged since the note', () => {
  const kept =
    '2026-12-12 (closing sweep #278): kept implemented: #275 merged on green CI, but the invented check fails';
  const acceptance = ['Invented acceptance', kept];
  const named = [
    { pr: 275, note: 'implements' },
    { pr: 278, note: 'closing sweep: kept' },
  ];
  const prs = [
    { number: 275, merged_at: '2026-12-12T09:00:00Z' },
    { number: 278, merged_at: '2026-12-12T20:00:00Z' },
  ];
  assert.match(
    closeStep(task('F-001-T01', { acceptance, prs: named }), { ...ARGS, prs }).skip,
    /kept implemented on 2026-12-12/,
  );
});

test('B-036: the GitHub writer pushes a commit on top of the bot branch, never forced', async () => {
  const sent = [];
  const replies = {
    'GET repos/example/alpha/git/ref/heads/bot/close-steps-2026-12-16': { object: { sha: 'h'.repeat(40) } },
    [`GET repos/example/alpha/git/commits/${'h'.repeat(40)}`]: { tree: { sha: 'b'.repeat(40) } },
    'POST repos/example/alpha/git/trees': { sha: 't'.repeat(40) },
    'POST repos/example/alpha/git/commits': { sha: 'n'.repeat(40) },
    'PATCH repos/example/alpha/git/refs/heads/bot/close-steps-2026-12-16': { object: { sha: 'n'.repeat(40) } },
  };
  const fetch = async (url, init = {}) => {
    const key = `${init.method ?? 'GET'} ${url.replace('https://api.github.com/', '')}`;
    sent.push({ key, init });
    if (!(key in replies)) return new Response('{}', { status: 500 });
    return new Response(JSON.stringify(replies[key]), { status: 200 });
  };
  const gh = githubWriter({ token: 'invented-write-token', fetch });
  await gh.pushFiles({
    ownerName: 'example/alpha',
    branch: 'bot/close-steps-2026-12-16',
    parent: 'h'.repeat(40),
    message: 'records: name #41',
    files: [{ path: 'docs/work/tasks/F-001-T01.json', content: '{}\n' }],
  });
  const writes = sent.filter((s) => s.init.method && s.init.method !== 'GET');
  assert.deepEqual(
    writes.map((s) => s.key),
    [
      'POST repos/example/alpha/git/trees',
      'POST repos/example/alpha/git/commits',
      'PATCH repos/example/alpha/git/refs/heads/bot/close-steps-2026-12-16',
    ],
  );
  assert.equal(JSON.parse(writes[0].init.body).base_tree, 'b'.repeat(40));
  assert.deepEqual(JSON.parse(writes[1].init.body).parents, ['h'.repeat(40)]);
  assert.deepEqual(JSON.parse(writes[2].init.body), { sha: 'n'.repeat(40), force: false });
  assert.ok(!sent.some((s) => /merge/.test(s.key)));
});

test("B-052: only the repository's own PR counts as the open bot PR, on whatever page it is", async () => {
  const pr = (number, ref, repo) => ({ number, head: { ref, repo }, base: { repo: { id: 1 } } });
  const others = Array.from({ length: 98 }, (_, i) => pr(i + 1, `feature/${i}`, { id: 1 }));
  const pages = {
    'repos/example/alpha/pulls?state=open&per_page=100': [
      pr(99, 'bot/close-steps-2026-12-14', { id: 2 }),
      pr(100, 'bot/close-steps-2026-12-14', null), // its repository is gone
      ...others,
    ],
    'repos/example/alpha/pulls?state=open&per_page=100&page=2': [pr(101, 'bot/close-steps-2026-12-15', { id: 1 })],
    'repos/example/beta/pulls?state=open&per_page=100': [pr(7, 'bot/close-steps-2026-12-14', { id: 2 })],
  };
  const fetch = async (url) => {
    const page = pages[url.replace('https://api.github.com/', '')];
    return new Response(JSON.stringify(page ?? {}), { status: page ? 200 : 500 });
  };
  const gh = githubWriter({ token: 'invented-write-token', fetch });
  assert.deepEqual(await gh.openBotPr('example/alpha'), { number: 101, branch: 'bot/close-steps-2026-12-15' });
  assert.equal(await gh.openBotPr('example/beta'), null);
});

test('an earlier bot PR with a conflict is made again from main, then closed; never the other way round', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub({ openBot: ['example/alpha'], conflict: true });
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
  const lines = [];
  const out = await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-16', log: (l) => lines.push(l) });
  assert.deepEqual(
    out.map((o) => [o.repo, o.number]),
    [['alpha', 101]],
  );
  assert.equal(gh.calls.closed.length, 1);
  const [c] = gh.calls.closed;
  assert.deepEqual(
    [c.ownerName, c.number, c.after],
    ['example/alpha', 98, 1],
    'the new one is open before the old one closes',
  );
  assert.match(c.comment, /#101/);
  assert.ok(lines.some((l) => /alpha: closed bot PR #98, which had a conflict/.test(l)));
});

test('one with a conflict and nothing left to close is only closed, also when the cache names no step', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub({ openBot: ['example/alpha', 'example/gamma'], conflict: true });
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01', { status: 'closed' }));
  assert.deepEqual(await dailyBotPrs({ db, list: LIST, github: gh, day: '2026-12-16', log: () => {} }), []);
  assert.deepEqual(
    gh.calls.closed.map((c) => c.ownerName),
    ['example/alpha', 'example/gamma'],
  );
});

test('without a conflict, or while GitHub has not said, the earlier one stays; so does one of the same day', async (t) => {
  for (const conflict of [false, null]) {
    const gh = fakeGitHub({ openBot: ['example/alpha'], conflict });
    gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
    assert.deepEqual(await dailyBotPrs({ db: cache(t), list: LIST, github: gh, day: '2026-12-16', log: () => {} }), []);
    assert.deepEqual(gh.calls.closed, []);
  }
  const same = fakeGitHub({
    openBot: ['example/alpha'],
    conflict: true,
    existing: ['example/alpha:bot/close-steps-2026-12-15'],
  });
  same.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
  await dailyBotPrs({ db: cache(t), list: LIST, github: same, day: '2026-12-15', log: () => {} });
  assert.deepEqual(
    [same.calls.closed, same.calls.opened],
    [[], []],
    'its branch name is taken: it waits for the next day',
  );
});

test('when the new one cannot be opened the old one stays open', async (t) => {
  const gh = fakeGitHub({ openBot: ['example/alpha'], conflict: true });
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
  gh.openPr = () => Promise.reject(Error('HTTP 502'));
  await dailyBotPrs({ db: cache(t), list: LIST, github: gh, day: '2026-12-16', log: () => {} });
  assert.deepEqual(gh.calls.closed, []);
});

test('the real client reads a conflict and closes with a comment, and has no merge call', async () => {
  const asked = [];
  let mergeable = false;
  const w = githubWriter({
    token: 'x',
    fetch: async (url, o) => {
      asked.push([o.method, url.replace('https://api.github.com/', ''), o.body && JSON.parse(o.body)]);
      return { ok: true, status: 200, json: async () => ({ mergeable }) };
    },
  });
  assert.equal(await w.conflicts('o/r', 7), true);
  mergeable = null;
  assert.equal(await w.conflicts('o/r', 7), null);
  mergeable = true;
  assert.equal(await w.conflicts('o/r', 7), false);
  await w.closePr({ ownerName: 'o/r', number: 7, comment: 'why' });
  assert.deepEqual(asked.slice(-2), [
    ['POST', 'repos/o/r/issues/7/comments', { body: 'why' }],
    ['PATCH', 'repos/o/r/pulls/7', { state: 'closed' }],
  ]);
  assert.ok(asked.every(([, path]) => !/merge$/.test(path)));
});
