// F-067-T04: a daily closing pull request with a conflict no longer stops the later ones. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyBotPrs, githubWriter } from '../src/derived-closing.mjs';
import { cache, task, fakeGitHub, LIST, fakeProof } from './derived-closing-fixtures.mjs';

test('an earlier bot PR with a conflict is made again from main, then closed; never the other way round', async (t) => {
  const db = cache(t);
  const gh = fakeGitHub({ openBot: ['example/alpha'], conflict: true });
  gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
  const lines = [];
  const out = await dailyBotPrs({
    db,
    list: LIST,
    github: gh,
    proof: fakeProof(),
    day: '2026-12-16',
    log: (l) => lines.push(l),
  });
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
  assert.deepEqual(
    await dailyBotPrs({ db, list: LIST, github: gh, proof: fakeProof(), day: '2026-12-16', log: () => {} }),
    [],
  );
  assert.deepEqual(
    gh.calls.closed.map((c) => c.ownerName),
    ['example/alpha', 'example/gamma'],
  );
});

test('without a conflict, or while GitHub has not said, the earlier one stays; so does one of the same day', async (t) => {
  for (const conflict of [false, null]) {
    const gh = fakeGitHub({ openBot: ['example/alpha'], conflict });
    gh.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
    assert.deepEqual(
      await dailyBotPrs({ db: cache(t), list: LIST, github: gh, proof: fakeProof(), day: '2026-12-16', log: () => {} }),
      [],
    );
    assert.deepEqual(gh.calls.closed, []);
  }
  const same = fakeGitHub({
    openBot: ['example/alpha'],
    conflict: true,
    existing: ['example/alpha:bot/close-steps-2026-12-15'],
  });
  same.files.set('example/alpha:docs/work/tasks/F-001-T01.json', task('F-001-T01'));
  await dailyBotPrs({ db: cache(t), list: LIST, github: same, proof: fakeProof(), day: '2026-12-15', log: () => {} });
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
  await dailyBotPrs({ db: cache(t), list: LIST, github: gh, proof: fakeProof(), day: '2026-12-16', log: () => {} });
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
