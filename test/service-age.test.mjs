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
  return { db, clone, git, commit, started, docs, newer, index };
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

test('a branch merged late counts from its merge into main, not from when its commits were made', (t) => {
  const s = service(t);
  s.git('switch', '-qc', 'work', s.docs);
  s.commit('src/late.mjs', 'late', '2026-12-02');
  s.git('switch', '-q', 'main');
  const started = s.commit('src/c.mjs', 'three', '2026-12-04');
  const date = '2026-12-05T10:00:00Z';
  execFileSync('git', ['-C', s.clone, 'merge', '-q', '--no-ff', '-m', 'Merge pull request #1', 'work'], {
    env: { ...own, ...identity, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
  });
  const merged = s.git('rev-parse', 'HEAD');
  s.index(merged);
  const out = answer(s.db, 'project_health', {}, now, { repo: 'alpha', commit: started });
  assert.deepEqual(out.service, { running: started, main: merged, since: '2026-12-05T10:00:00Z' });
});

test('what cannot be known is said as unknown, with its reason, never as null', (t) => {
  const s = service(t);
  s.index(s.newer);
  const serviceOf = (running) => answer(s.db, 'project_health', {}, now, running).service;
  const unknown = (running, reason) => {
    const got = serviceOf(running);
    assert.equal(got?.state, 'unknown', JSON.stringify(got));
    assert.match(got.reason, reason);
  };
  unknown(undefined, /did not record the commit it started from/);
  unknown({ repo: 'alpha', error: 'not a git repository' }, /started from: not a git repository/);
  unknown({ repo: 'beta', commit: s.started }, /beta is not in the index/);
  unknown({ repo: 'alpha', commit: 'f'.repeat(40) }, /fffffff is not in the index's clone/);
  s.git('switch', '-qc', 'aside', s.docs);
  const aside = s.commit('src/aside.mjs', 'aside', '2026-12-04');
  unknown({ repo: 'alpha', commit: aside }, /is not on main/);
  s.index(s.docs);
  assert.equal(serviceOf({ repo: 'alpha', commit: s.newer }), null, 'newer than what the index has read: not behind');
  rmSync(s.clone, { recursive: true });
  s.index(s.newer);
  unknown({ repo: 'alpha', commit: s.started }, /clone/);
});
