// B-017: the index reads a step with the fields harness 12.x added (category, F-127; relates, F-129). With the reader
// copied from harness 11.0.0 one such step made the whole repository index with no steps. The repository is this one's
// committed files, with one invented step added.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execSync } from 'node:child_process';
import { readSnapshot } from '../tools/backlog-index.mjs';

test('B-017: a step with category and relates is indexed, with no problem row', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness-fields-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execSync(`git archive HEAD | tar -x -C "${dir}"`);
  const before = readSnapshot(dir, 'invented').rows.steps.length;
  const step = {
    ...JSON.parse(readFileSync(join(dir, 'docs/work/tasks/B-018-T01.json'), 'utf8')),
    id: 'B-018-T09',
    title: 'Invented step with the harness 12.x fields',
    category: 'code',
    relates: [{ step: 'other:F-001-T01', kind: 'distinct', why: 'Invented: a step in another repository.' }],
  };
  delete step.prs;
  writeFileSync(join(dir, 'docs/work/tasks/B-018-T09.json'), JSON.stringify(step, null, 2) + '\n');
  const { layout, rows } = readSnapshot(dir, 'invented');
  assert.deepEqual(rows.problems, []);
  assert.equal(layout, 'source-owned');
  assert.equal(rows.steps.length, before + 1);
  assert.ok(rows.steps.some((s) => Object.values(s).includes('B-018-T09')));
});

// The Harness fields evidence, results (14.12.0) and history (14.13.0): no project writes one before the index reads it.
test('F-062: a step with evidence, results and history is indexed with all three, and no problem row', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'harness-fields-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execSync(`git archive HEAD | tar -x -C "${dir}"`);
  const date = '2026-12-01';
  const fields = {
    evidence: [{ date, text: 'Invented evidence.', link: 'docs/invented.md' }],
    results: [{ date, by: 'invented', kind: 'live', result: 'Invented result.' }],
    history: [{ date, text: 'Invented landing.', pr: 7, train: 8, commit: 'abcdef1' }],
  };
  const step = { ...JSON.parse(readFileSync(join(dir, 'docs/work/tasks/B-018-T01.json'), 'utf8')), ...fields };
  Object.assign(step, { id: 'B-018-T09', title: 'Invented step with the harness 14.13 fields' });
  delete step.prs;
  writeFileSync(join(dir, 'docs/work/tasks/B-018-T09.json'), JSON.stringify(step, null, 2) + '\n');
  const { rows } = readSnapshot(dir, 'invented');
  assert.deepEqual(rows.problems, []);
  const row = rows.steps.find((s) => Object.values(s).includes('B-018-T09'));
  for (const [name, value] of Object.entries(fields)) assert.deepEqual(JSON.parse(row[name]), value, name);
});
