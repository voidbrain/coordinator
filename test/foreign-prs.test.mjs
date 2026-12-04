// B-011-T01: a step's `prs` are this repository's PRs; the index asks GitHub for each one here, so another repository's
// PR written there answers 404 (F-035-T05 listed NERV #974 and Harness #350). Another repository's PR is cited in the
// step's text instead.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const OTHER = /^\s*(?!coordinator\b)[A-Za-z][\w.-]*\s*#\d+/i;

test("no step lists another repository's PR among its own", () => {
  const dir = 'docs/work/tasks';
  const foreign = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const t = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
    for (const p of t.prs ?? []) if (OTHER.test(p.note ?? '')) foreign.push(`${t.id} #${p.pr}: ${p.note}`);
  }
  assert.deepEqual(foreign, []);
});
