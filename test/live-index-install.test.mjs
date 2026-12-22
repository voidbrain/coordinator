// B-040: the owner pages that pick repositories for a GitHub token name every repository the live index reads,
// voidbrain/coordinator and those of .solution.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const solution = JSON.parse(read('.solution.json'));
const names = [solution, ...solution.repositories].map((r) => r.repository.split('/')[1]);
const ids = [solution, ...solution.repositories].map((r) => r.id);
const quoted = (text) => [...text.replace(/^```[\s\S]*?^```/gm, '').matchAll(/`([^`]+)`/g)].map((m) => m[1]);
const guide = read('docs/live-index-install.md');
const section = (n) => guide.split(/^## /m).find((s) => s.startsWith(`${n}. `));
const step3 = (n) => section(n).match(/^3\. [\s\S]*?(?=^4\. )/m)[0];
const words = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen'.split(
  ' ',
);
const count = words[names.length] ?? String(names.length);

for (const n of [1, 8])
  test(`install guide, section ${n} step 3: the token covers every repository the live index reads`, () => {
    const named = quoted(step3(n));
    assert.deepEqual(
      names.filter((name) => !named.includes(name)),
      [],
    );
    assert.match(step3(n), new RegExp(`\\b${count}\\b`));
  });

test('install guide, section 3: the check loop asks for every repository and expects as many lines', () => {
  assert.deepEqual(
    section(3)
      .match(/for r in (.+); do/)[1]
      .split(' '),
    names,
  );
  assert.match(section(3), new RegExp(`Expected: ${count} lines`));
});

test('install guide, sections 4 and 6: the first poll and the Sources rows count every repository', () => {
  assert.deepEqual(
    section(4)
      .match(/`rebuilt (.+?) from local clones`/)[1]
      .split(', '),
    ids,
  );
  assert.match(section(6), new RegExp(`\\b${count} rows under Sources`));
});

test("the bot's GitHub App page names every repository the live index reads", () => {
  const named = quoted(read('docs/acceptance/bot-github-app.md'));
  assert.deepEqual(
    names.filter((name) => !named.includes(name)),
    [],
  );
});
