// F-067-T03: what the formatter and the linter cover, and what is never committed (AGENTS.md: "Here the project's own tools
// and tests are formatted and linted, copied harness tools are not"; "docs/BACKLOG.md ... is never committed").
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import config from '../eslint.config.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const copied = Object.keys(JSON.parse(read('.harness.json')).copied ?? {});
const tracked = execFileSync('git', ['-C', root, 'ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean);

test('the linter skips exactly the copied harness files: the own tools, src and tests are linted', () => {
  const ignored = config.find((c) => c.ignores)?.ignores ?? [];
  for (const f of copied) assert.ok(ignored.includes(f), `${f} is copied and linted`);
  assert.deepEqual(
    ignored.filter((p) => !copied.includes(p)),
    ['node_modules/**', '.harness/**'],
    'the linter skips something that is not a copied file',
  );
  for (const own of tracked.filter(
    (f) => /^(?:src|test|service)\/.*\.mjs$/.test(f) || f === 'tools/solution-offline.mjs',
  ))
    assert.ok(!ignored.includes(own), `${own} is not linted`);
});

test('the formatter skips every copied tool and covers the own ones', () => {
  const lines = read('.prettierignore').split('\n');
  assert.ok(lines.includes('tools/*'), 'tools/ is skipped by default');
  for (const own of ['tools/with-gh-token.mjs', 'tools/solution-offline.mjs'])
    assert.ok(lines.includes(`!${own}`), `${own} is the project's own and is formatted`);
  for (const f of copied.filter((c) => /^tools\/.*\.mjs$/.test(c)))
    assert.ok(!lines.includes(`!${f}`), `${f} is copied and formatted`);
});

test('docs/BACKLOG.md, the generated ledger, is ignored and not committed', () => {
  assert.ok(read('.gitignore').split('\n').includes('docs/BACKLOG.md'));
  assert.ok(!tracked.includes('docs/BACKLOG.md'));
});
