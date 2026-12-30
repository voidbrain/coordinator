// B-056-T05: whoever closes the last open step of a record decides on the record in the same change. A script cannot
// read a record's Check, so it leaves that step to a reader. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cache, dailyBotPrs, fakeGitHub, task } from './derived-closing-fixtures.mjs';

const T01 = 'docs/work/tasks/B-002-T01.json';
const T02 = 'docs/work/tasks/B-002-T02.json';
const proved = { acceptance: ['An empty row is dropped: test/invented.test.mjs'] };
const beta = [{ repo: 'beta', ownerName: 'example/beta' }];
const alpha = [{ repo: 'alpha', ownerName: 'example/alpha' }];
const github = (files) => {
  const gh = fakeGitHub();
  for (const [path, text] of Object.entries(files)) gh.files.set(path, text);
  return gh;
};
const run = async (t, list, gh) => {
  const said = [];
  await dailyBotPrs({ db: cache(t), list, github: gh, day: '2026-12-16', log: (line) => said.push(line) });
  return said.join('\n');
};

test('the last open step of a record is not closed by the script, and the log says who decides', async (t) => {
  const gh = github({
    [`example/beta:${T01}`]: task('B-002-T01', proved),
    [`example/beta:${T02}`]: task('B-002-T02', { status: 'closed' }),
  });
  const said = await run(t, beta, gh);
  assert.equal(gh.calls.opened.length, 0);
  assert.match(said, /B-002-T01.*last open step of B-002.*work:close/);
});

test('a step whose record has other open steps still closes', async (t) => {
  const gh = github({
    [`example/beta:${T01}`]: task('B-002-T01', proved),
    [`example/beta:${T02}`]: task('B-002-T02', { status: 'planned' }),
  });
  await run(t, beta, gh);
  assert.deepEqual(
    gh.calls.opened[0].files.map((f) => f.path),
    [T01],
  );
});

test('of two steps that would close a record together one stays, and the pull request names it', async (t) => {
  const file = (n) => `example/alpha:docs/work/tasks/F-001-T${String(n).padStart(2, '0')}.json`;
  const files = { [file(1)]: task('F-001-T01', proved), [file(2)]: task('F-001-T02', proved) };
  for (let n = 3; n <= 13; n++) files[file(n)] = task(`F-001-T${String(n).padStart(2, '0')}`, { status: 'closed' });
  const gh = github(files);
  await run(t, alpha, gh);
  const [pr] = gh.calls.opened;
  assert.deepEqual(
    pr.files.map((f) => f.path),
    ['docs/work/tasks/F-001-T01.json'],
  );
  assert.match(pr.body, /F-001-T02: left open for an independent reader: .*last open step of F-001/);
});
