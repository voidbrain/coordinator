// B-019-T01: a record whose prose mentions a details tag as inline code is read as prose. With the reader copied from
// harness 12.3.0, one such record (Harness F-125) made the whole repository index with no steps. The repository is this
// one's committed files, with one invented record added as JSON and prose.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execSync } from 'node:child_process';
import { readSnapshot } from '../tools/backlog-index.mjs';

test('B-019: a record naming `<details>` in inline code is indexed, with no problem row', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'inline-details-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execSync(`git archive HEAD | tar -x -C "${dir}"`);
  const before = readSnapshot(dir, 'invented').rows.steps.length;
  const records = join(dir, 'docs/work/records');
  const json = {
    version: 1,
    id: 'B-998',
    kind: 'bug',
    title: 'Invented record',
    priority: 'P3',
    opened: '2026-12-08',
    reviewed: '2026-12-08',
  };
  writeFileSync(join(records, 'B-998.json'), JSON.stringify(json, null, 2) + '\n');
  const prose =
    '# B-998\n\n## Issue\n\nInvented: the folded block is written as `<details>` in the template.\n\n## Reproduce\n\nInvented.\n\n## Check\n\nInvented.\n\n## Notes\n\n2026-12-08: opened.\n';
  writeFileSync(join(records, 'B-998.md'), prose);
  const step = {
    ...JSON.parse(readFileSync(join(dir, 'docs/work/tasks/B-018-T01.json'), 'utf8')),
    id: 'B-998-T01',
    parent: 'B-998',
    title: 'Invented step',
  };
  delete step.prs;
  writeFileSync(join(dir, 'docs/work/tasks/B-998-T01.json'), JSON.stringify(step, null, 2) + '\n');
  const { rows } = readSnapshot(dir, 'invented');
  assert.deepEqual(rows.problems, []);
  assert.equal(rows.steps.length, before + 1);
});
