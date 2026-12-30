// B-056, the review of #548: a step closes by script only when every line of its acceptance is matched by something the
// script itself can look at. Whatever it cannot match goes to a reader. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyBotPrs } from '../src/derived-closing.mjs';
import { cache, fakeGitHub, fakeProof, task } from './derived-closing-fixtures.mjs';

const TEST = 'test/invented.test.mjs';
const FILE = 'docs/work/tasks/F-001-T01.json';
const CLAIM = `An empty row is dropped: ${TEST}`;

/** Whether the daily closing closes F-001-T01 as given, and why not. */
async function closes(t, extra, { files = {}, proof = {} } = {}) {
  const gh = fakeGitHub();
  gh.files.set(`example/alpha:${FILE}`, task('F-001-T01', extra));
  for (const [path, text] of Object.entries(files)) gh.files.set(`example/alpha:${path}`, text);
  const said = [];
  await dailyBotPrs({
    db: cache(t),
    list: [{ repo: 'alpha', ownerName: 'example/alpha' }],
    github: gh,
    proof: fakeProof(proof),
    day: '2026-12-16',
    log: (line) => said.push(line),
  });
  return { closed: gh.calls.opened.length === 1, said: said.join('\n') };
}

test('a step closes when each line is the name of a test in a file it names, or only names files and checks', async (t) => {
  for (const acceptance of [
    [CLAIM],
    [`An empty row is dropped (\`${TEST}\`).`],
    [`An empty row is dropped. Test: ${TEST}`],
    ['An empty row is dropped', `Test: ${TEST}, committed failing first`],
    [CLAIM, `2026-12-14, implemented: ${TEST}`],
  ]) {
    const out = await closes(t, { acceptance });
    assert.ok(out.closed, `${acceptance.join(' | ')}: ${out.said}`);
  }
});

test('a line the script cannot match leaves the step to a reader, whatever its words', async (t) => {
  for (const line of [
    '2026-12-30, found by the review: the second acceptance is unmet',
    '2026-12-30, implemented except the Windows build',
    '2026-12-30, only the first half is built',
    '2026-12-30, reopened, the test proves only the first case',
    `2026-12-30, implemented: ${TEST}; reopened, the test proves only the first case`,
    'Not done yet: the second half',
    'A full row is kept',
    `A full row is kept: ${TEST}`,
    'He tries it on his printer',
    `He tries it on his printer: ${TEST}`,
    'The user says yes before it lands',
    'A leaked token is revoked',
    'CVE-2026-0001 is fixed',
    'Login is refused after five tries',
  ]) {
    const out = await closes(t, { acceptance: [CLAIM, line] });
    assert.ok(!out.closed, line);
    assert.match(out.said, /F-001-T01: left open for (?:an independent reader|the owner): /, line);
  }
});

test('the same for its checks, and for a step whose lines never say what the test proves', async (t) => {
  assert.ok(!(await closes(t, { acceptance: [CLAIM], validation: ['A week of use without a complaint'] })).closed);
  assert.ok(!(await closes(t, { acceptance: [`Test: ${TEST}`] })).closed);
  assert.ok(!(await closes(t, { acceptance: [] })).closed);
});

test('a test that is skipped, commented out or came after the merge matches no line', async (t) => {
  for (const text of [
    "test.skip('An empty row is dropped', () => {});",
    "test('An empty row is dropped', { skip: true }, () => {});",
    "// test('An empty row is dropped', () => {});",
    "/*\ntest('An empty row is dropped', () => {});\n*/",
    "describe.skip('table', () => {\n  test('An empty row is dropped', () => {});\n});",
  ])
    assert.ok(!(await closes(t, { acceptance: [CLAIM] }, { files: { [TEST]: text } })).closed, text);
  const gh = fakeGitHub();
  gh.files.set(`example/alpha:${FILE}`, task('F-001-T01', { acceptance: [CLAIM] }));
  const now = gh.readFile;
  gh.readFile = async (owner, path, sha) =>
    path === TEST && sha === 'e'.repeat(40) ? "test('Another', () => {});" : now(owner, path, sha);
  const list = [{ repo: 'alpha', ownerName: 'example/alpha' }];
  await dailyBotPrs({ db: cache(t), list, github: gh, proof: fakeProof(), day: '2026-12-16' });
  assert.equal(gh.calls.opened.length, 0, 'at the merge the file had no such test');
});

test('a security step is known by its record too, and by what its pull requests change', async (t) => {
  const record = 'docs/work/records/F-001';
  for (const files of [
    { [`${record}.json`]: JSON.stringify({ title: 'Two alerts: the pinned library is vulnerable' }) },
    { [`${record}.md`]: '# F-001\n\nAn advisory, CVE-2026-0001, names the inner copy.\n' },
  ]) {
    const out = await closes(t, { acceptance: [CLAIM] }, { files });
    assert.ok(!out.closed, JSON.stringify(files));
    assert.match(out.said, /for an independent reader: .*security/);
  }
  const unread = await closes(t, { acceptance: [CLAIM] }, { files: { [`${record}.md`]: '' } });
  assert.ok(!unread.closed, 'a record that cannot be read says nothing');
  const rights = await closes(
    t,
    { title: 'Releases are made by the workflow', acceptance: [CLAIM] },
    { proof: { pr: { files: [TEST, '.github/workflows/release.yml'] } } },
  );
  assert.ok(!rights.closed);
  assert.match(rights.said, /\.github\/workflows\/release\.yml/);
  for (const title of ['npm trusted publishing', 'Login is refused after five tries', 'A leaked token is revoked'])
    assert.ok(!(await closes(t, { title, acceptance: [CLAIM] })).closed, title);
});
