// F-018-T07: the grover night-class table in docs/SOLUTION.md, which nerv:F-122-T04 reads, classes a switch-timer
// alert (grover:F-028-T02, key timer:<actuatorId>) as the owner chose on 2026-12-14 (F-018-T06): "Serious".
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const solution = readFileSync(new URL('../docs/SOLUTION.md', import.meta.url), 'utf8');

function groverRows() {
  const section = solution.split('### Night classes per producer')[1]?.split('**fpvbuddy**')[0] ?? '';
  return section
    .split('\n')
    .filter((line) => line.startsWith('| `'))
    .map((line) =>
      line
        .split('|')
        .map((cell) => cell.trim())
        .slice(1, 4),
    );
}

test('the grover night-class table classes a timer:<actuatorId> alert as Serious', () => {
  const rows = groverRows().filter(([shape]) => shape.startsWith('`timer:<actuatorId>`'));
  assert.equal(rows.length, 1, 'one timer: row in the grover table');
  assert.deepEqual(rows[0].slice(1), ['`warn`', 'Serious']);
});
