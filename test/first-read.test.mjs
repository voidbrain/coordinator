// B-055: a project whose settings cannot be read keeps its last good rows and says so; many pull requests nobody knows
// yet are read as a list, never one by one.
/* global Response */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { rebuildOne } from '../src/live-index.mjs';
import { buildFromClone } from '../src/clones.mjs';
import { poller } from '../src/poller.mjs';

const root = mkdtempSync(join(tmpdir(), 'first-read-'));
test.after(() => rmSync(root, { recursive: true, force: true }));
const git = (dir, ...args) =>
  execFileSync('git', ['-C', dir, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', ...args], {
    encoding: 'utf8',
  });
function project(name, prs) {
  const dir = join(root, name);
  mkdirSync(join(dir, 'docs'), { recursive: true });
  writeFileSync(
    join(dir, 'docs/BACKLOG.md'),
    '# Invented\n\n## Work items\n\n### F-002\n\n**Invented**\n\n| Signal | Priority | Status | Effort |\n|---|---|---|---|\n| 🔴 | 🔺 P1 | Open | 🟢 Small |\n\n' +
      `💻 **→ Human action required: Yes**<br />Next: a step.\n\n| Field | Value |\n|---|---|\n| PR / evidence | ${prs.map((n) => `#${n}`).join(', ')} |\n\n---\n`,
  );
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'add', '.');
  git(dir, 'commit', '-qm', 'fixture');
  return { dir, s: { repo: name, ownerName: `example/${name}`, ref: 'main' } };
}
const rows = (db, sql) => {
  const d = new DatabaseSync(db, { readOnly: true });
  try {
    return d.prepare(sql).all();
  } finally {
    d.close();
  }
};

test('two hundred unknown pull requests are read as pages of a list, and only the open one is asked by itself', async () => {
  const numbers = Array.from({ length: 200 }, (_, i) => i + 1);
  const { dir, s } = project('many', numbers);
  const asked = [];
  const fetch = async (url) => {
    const path = String(url).replace(/^https:\/\/api\.github\.com\/repos\/example\/many\//, '');
    const json = (body) => new Response(JSON.stringify(body), { status: 200 });
    if (path.startsWith('pulls') || path.includes('check-runs')) asked.push(path);
    const page = /^pulls\?state=all&per_page=100&page=(\d+)$/.exec(path)?.[1];
    if (page)
      return json(
        numbers.slice((page - 1) * 100, page * 100).map((number) => ({
          number,
          state: number === 200 ? 'open' : 'closed',
          merged_at: number < 199 ? '2026-11-01T10:00:00Z' : null,
        })),
      );
    if (path === 'pulls/200') return json({ state: 'open', merged_at: null, head: { sha: 'd'.repeat(40) } });
    if (path.includes('check-runs'))
      return json({ total_count: 1, check_runs: [{ status: 'completed', conclusion: 'success' }] });
    return new Response('{}', { status: 404 });
  };
  const db = join(root, 'many.sqlite');
  await rebuildOne(db, (file) => buildFromClone(file, s, dir, { fetch }));
  assert.deepEqual(
    asked.filter((p) => !/^pulls\?(?!state=all&per_page=100&page)/.test(p)),
    [
      'pulls?state=all&per_page=100&page=1',
      'pulls?state=all&per_page=100&page=2',
      'pulls/200',
      `commits/${'d'.repeat(40)}/check-runs?per_page=100`,
    ],
  );
  const state = Object.fromEntries(rows(db, 'SELECT number, state FROM prs').map((r) => [r.number, r.state]));
  assert.equal(state[1], 'merged');
  assert.equal(state[199], 'closed');
  assert.equal(state[200], 'open');
});

test('a project whose settings cannot be read keeps its last good rows, and the reason is noted', async () => {
  const { dir, s } = project('kept', []);
  const db = join(root, 'kept.sqlite');
  const fetch = async () => new Response('{}', { status: 404 });
  const build = () => rebuildOne(db, (file) => buildFromClone(file, s, dir, { fetch }));
  await build();
  const before = rows(db, 'SELECT id, title FROM records');
  assert.equal(before.length, 1);
  writeFileSync(join(dir, '.harness.json'), JSON.stringify({ workItems: { enabled: true, order: 'nonsense' } }));
  git(dir, 'add', '.');
  git(dir, 'commit', '-qm', 'a setting this version does not know');
  await assert.rejects(build, /kept: its settings cannot be read: Invalid workItems\.order/);
  assert.deepEqual(rows(db, 'SELECT id, title FROM records'), before);

  const notes = [];
  const poll = poller({
    list: [s],
    token: 'invented',
    sync: async () => 'a'.repeat(40),
    note: (repo, error) => notes.push([repo, error]),
    rebuildOne: async () => {
      throw Error('its settings cannot be read');
    },
    fetch: async () => new Response('[]', { status: 200 }),
  });
  await poll();
  assert.deepEqual(notes.at(-1), ['kept', 'its settings cannot be read']);
});
