// B-056: a test counts as run only when that is plain from its file, and a pull request that touches security or a lock
// file leaves the step to a reader. When in doubt the step stays open. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { closingReader, prove, readable, testNames } from '../src/closing-proof.mjs';
import { task } from './derived-closing-fixtures.mjs';

const TEST = 'test/invented.test.mjs';
const NAME = 'an empty row is dropped';
const has = (source) => testNames(source).has(NAME);

test('a test plainly run is found, alone, in a group and with a long call', () => {
  for (const source of [
    `test('${NAME}', () => {});`,
    `test("${NAME}", async (t) => {\n  t.after(() => {});\n});`,
    `import test from 'node:test';\n// it doesn't matter\ntest(\n  '${NAME}',\n  async () => {},\n);`,
    `describe('table', () => {\n  const rows = [];\n\n  describe('rows', () => {\n    it('${NAME}', () => {\n      if (rows) return;\n    });\n  });\n});`,
    `test('${NAME}', async ({ page }) => {});`,
    `test('only one row is left to skip', () => {});\ntest('${NAME}', () => {});`,
  ])
    assert.ok(has(source), source);
});

test('any form of skip, condition or built name is a doubt', () => {
  for (const source of [
    `const skip = !gpu;\ntest('${NAME}', { skip }, () => {});`,
    `test('${NAME}', { skip: 'no gpu' }, () => {});`,
    `test('${NAME}', { ...options }, () => {});`,
    `test('${NAME}', options, () => {});`,
    `test('${NAME}');`,
    `if (gpu) {\n  test('${NAME}', () => {});\n}`,
    `if (gpu)\n  test('${NAME}', () => {});`,
    `gpu &&\n  test('${NAME}', () => {});`,
    `for (const x of []) {\n  test('${NAME}', () => {});\n}`,
    `describe('table', () => {\n  if (!gpu) return;\n  test('${NAME}', () => {});\n});`,
    `describe('table', { skip }, () => {\n  test('${NAME}', () => {});\n});`,
    `describe.skip('table', () => {\n  test('${NAME}', () => {});\n});`,
    `test('${NAME}', (t) => {\n  t.skip('no gpu');\n});`,
    `test('${NAME}', (t) => {\n  const { skip } = t;\n  skip();\n});`,
    `test('${NAME}', () => {});\ntest.only('another', () => {});`,
    `test.beforeEach(() => test.skip(!gpu));\ntest('${NAME}', () => {});`,
    `if (!gpu) process.exit(0);\ntest('${NAME}', () => {});`,
    `test(\`${NAME}\`, () => {});`,
    'test(`an empty ${thing} is dropped`, () => {});',
    `const source = \`\ntest('${NAME}', () => {});\n\`;`,
    `// test('${NAME}', () => {});`,
    `/*\ntest('${NAME}', () => {});\n*/`,
    `xtest('${NAME}', () => {});`,
    `function later() {\n  test('${NAME}', () => {});\n}`,
  ])
    assert.ok(!has(source), source);
});

const go = (pr) =>
  prove({
    ownerName: 'example/alpha',
    prs: [{ number: 7 }],
    tests: [TEST],
    claims: [NAME],
    tree: new Set([TEST]),
    read: async () => `test('${NAME}', () => {});`,
    github: {
      pr: async () => ({
        state: 'merged',
        ci: 'success',
        sha: 'e'.repeat(40),
        title: 'Rows',
        files: [TEST, 'src/table.mjs'],
        ...pr,
      }),
      mainCi: async () => 'success',
    },
  });

test('the pull request’s own title and paths are read for security, and a lock file is one of them', async () => {
  assert.deepEqual(await go({}), { proved: [TEST] });
  assert.match((await go({ title: 'Refuse a leaked token' })).skip, /#7 .*security \("leaked"\)/);
  assert.match((await go({ title: undefined })).skip, /title .*could not be read/);
  for (const path of ['src/authToken.ts', 'src/user_permissions.mjs', 'src/auth/form.mjs', 'src/login-form.mjs'])
    assert.match((await go({ files: [TEST, path] })).skip, /#7 .*security/, path);
  for (const path of ['package-lock.json', 'web/pnpm-lock.yaml', 'yarn.lock', 'Cargo.lock', 'mac/Package.resolved'])
    assert.match((await go({ files: [TEST, path] })).skip, /#7 changed .*lock file/, path);
});

test('the reader gives the title, and both names of a moved file', async () => {
  const answers = {
    'pulls/7': { state: 'closed', merged_at: 'x', merge_commit_sha: 'm', title: 'Rows', head: { sha: 'h' } },
    'pulls/7/files': [{ filename: 'src/b.mjs', previous_filename: 'src/secret.mjs' }],
    'commits/h/check-runs': { check_runs: [] },
  };
  const reader = closingReader({
    fetch: async (url) => ({
      ok: true,
      json: async () => answers[String(url).split('/alpha/')[1].split('?')[0]],
    }),
  });
  const pr = await reader.pr('example/alpha', 7);
  assert.equal(pr.title, 'Rows');
  assert.deepEqual(pr.files, ['src/b.mjs', 'src/secret.mjs']);
});

test('a step’s evidence is read like its acceptance', () => {
  const read = (evidence) =>
    readable(JSON.parse(task('F-001-T01', { evidence })), { priority: 'P2', record: 'An invented record' });
  const said = (text) => [{ date: '2026-12-15', text }];
  assert.ok(read(said(`Test: ${TEST}`)).tests);
  assert.ok(read(said('The second half is unmet')).claims.includes('The second half is unmet'));
});

test('the harness’s test files, tools/test-….mjs, are test files here too', () => {
  const file = 'tools/test-table.mjs';
  const acceptance = [`An empty row is dropped. Test: ${file}`];
  const got = readable(JSON.parse(task('F-001-T01', { acceptance })), { priority: 'P2', record: 'An invented record' });
  assert.deepEqual(got, { tests: [file], claims: ['An empty row is dropped'] });
});
