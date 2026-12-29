// B-055-T02: project_health names a running service older than main: the commit it started from, main's, and since when
// main has had newer code under src/ or tools/. Docs-only changes make no difference.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { write } from '../tools/backlog-index.mjs';
import { answer } from '../src/read-tools.mjs';

// The service's git reads and the fixture's never inherit the caller's repository variables (GIT_DIR and the like).
for (const k of Object.keys(process.env)) if (k.startsWith('GIT_')) delete process.env[k];
const own = process.env;
const identity = {
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
};

// An invented index with one repository whose clone has three commits: the service started at the first.
function service(t) {
  const dir = mkdtempSync(join(tmpdir(), 'service age '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const clone = join(dir, 'clones', 'alpha.git');
  mkdirSync(clone, { recursive: true });
  const git = (...args) => execFileSync('git', ['-C', clone, ...args], { encoding: 'utf8', env: own }).trim();
  git('init', '-q', '-b', 'main');
  const commit = (path, text, day) => {
    mkdirSync(join(clone, path, '..'), { recursive: true });
    writeFileSync(join(clone, path), text);
    git('add', '.');
    const date = `${day}T10:00:00Z`;
    execFileSync('git', ['-C', clone, 'commit', '-qm', `change ${path}`], {
      env: { ...own, ...identity, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
    });
    return git('rev-parse', 'HEAD');
  };
  const started = commit('src/a.mjs', 'one', '2026-12-01');
  const docs = commit('docs/a.md', 'text', '2026-12-02');
  const newer = commit('tools/b.mjs', 'two', '2026-12-03');
  const db = join(dir, 'index.sqlite');
  const index = (sha) =>
    write(
      db,
      'alpha',
      {
        repo: 'alpha',
        owner_name: 'example/alpha',
        ref: 'main',
        commit_sha: sha,
        read_at: '2026-12-04T09:00:00.000Z',
        layout: 'source-owned',
      },
      { records: [], steps: [], depends_on: [], prs: [], problems: [] },
    );
  return { db, started, docs, newer, index };
}
const now = new Date('2026-12-04T12:00:00Z');

test('a service that started before newer code under src/ or tools/ is named, with both commits and since when', (t) => {
  const s = service(t);
  s.index(s.newer);
  const out = answer(s.db, 'project_health', {}, now, { repo: 'alpha', commit: s.started });
  assert.deepEqual(out.service, { running: s.started, main: s.newer, since: '2026-12-03T10:00:00Z' });
});

test('a service at main, or behind it only by documents, is not named', (t) => {
  const s = service(t);
  s.index(s.newer);
  assert.equal(answer(s.db, 'project_health', {}, now, { repo: 'alpha', commit: s.newer }).service, null);
  s.index(s.docs);
  assert.equal(answer(s.db, 'project_health', {}, now, { repo: 'alpha', commit: s.started }).service, null);
});

test('without a known start commit, nothing is claimed', (t) => {
  const s = service(t);
  s.index(s.newer);
  assert.equal(answer(s.db, 'project_health', {}, now).service, null);
});
