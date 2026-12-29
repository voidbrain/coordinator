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

// F-006-T04: grover:B-047, key stuck:<actuatorId> (an output that does not switch off), owner class as for timer:.
test('the grover night-class table classes a stuck:<actuatorId> alert as Serious', () => {
  const rows = groverRows().filter(([shape]) => shape.startsWith('`stuck:<actuatorId>`'));
  assert.equal(rows.length, 1, 'one stuck: row in the grover table');
  assert.deepEqual(rows[0].slice(1), ['`bad`', 'Serious']);
});

test('"How the producers map" names the stuck:<actuatorId> key and its bad level', () => {
  const map = solution.split('### How the producers map')[1]?.split('### Heartbeat')[0] ?? '';
  const row = (field) => map.split('\n').find((line) => line.startsWith(`| \`${field}\``)) ?? '';
  assert.match(row('key'), /`stuck:<actuatorId>`/);
  assert.match(row('level'), /`bad`:[^|]*output that does not switch off/);
});
