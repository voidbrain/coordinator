// F-033-T11: the work_graph answer names each repository's icon and label from the coordinator's .solution.json
// (`repos`), so a consumer such as nerv shows "🚦 F-035-T03" without its own copy of the manifest. Neutral invented data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { cache } from './fixture-cache.mjs';
import { localReader } from '../src/health.mjs';
import { addAreas } from '../src/areas.mjs';
import { answer } from '../src/read-tools.mjs';

const NOW = new Date('2026-12-04T00:00:00Z');
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
function checkout(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'repo-labels '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, '..'), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'add', '.');
  git(dir, '-c', 'user.name=f', '-c', 'user.email=f@example.invalid', 'commit', '-qm', 'fixture');
  return { dir, sha: git(dir, 'rev-parse', 'HEAD') };
}
const json = (v) => JSON.stringify(v, null, 2) + '\n';

test('work_graph names each repository with the icon and label of the manifest', async (t) => {
  const db = cache(t);
  const a = checkout(t, {
    '.solution.json': json({
      id: 'alpha',
      emoji: '🚦',
      label: 'Alpha',
      repositories: [
        { id: 'beta', emoji: '𖣂', label: 'Beta' },
        { id: 'gamma', label: 'Gamma' },
        { id: 'delta', emoji: 'way too long for an icon', label: 'Delta' },
      ],
    }),
  });
  await addAreas(db, 'alpha', () => localReader(a.dir, a.sha));
  assert.deepEqual(answer(db, 'work_graph', {}, NOW).repos, [
    { id: 'alpha', emoji: '🚦', label: 'Alpha' },
    { id: 'beta', emoji: '𖣂', label: 'Beta' },
    { id: 'gamma', emoji: null, label: 'Gamma' },
    { id: 'delta', emoji: null, label: 'Delta' },
  ]);
  // A rebuild of a project repository keeps the coordinator's rows.
  const b = checkout(t, { 'docs/areas.json': json({ areas: [] }) });
  await addAreas(db, 'beta', () => localReader(b.dir, b.sha));
  assert.equal(answer(db, 'work_graph', {}, NOW).repos.length, 4);
});

test('a cache from before F-033-T11 answers with no repository names', (t) => {
  const db = cache(t);
  const d = new DatabaseSync(db);
  d.exec('DROP TABLE IF EXISTS solution_repos');
  d.close();
  assert.deepEqual(answer(db, 'work_graph', {}, NOW).repos, []);
});
