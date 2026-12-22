// F-061-T07: project_links answers what a project gives and takes and what does not work yet, from the links file at the
// commit the live index holds. The join is tested on the solution's own files, through the MCP server.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { labelsOf, LINKS_FILE } from '../src/ecosystem.mjs';
import { mcpServer } from '../src/mcp.mjs';
import { answer } from '../src/read-tools.mjs';
import { write } from '../tools/backlog-index.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
};
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', env }).trim();

/** An index whose one repository, the solution's, holds these files at the cached commit. */
function index(t, files, others = []) {
  const dir = mkdtempSync(join(tmpdir(), 'project links '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const work = join(dir, 'work');
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(dirname(join(work, f)), { recursive: true });
    writeFileSync(join(work, f), text);
  }
  git(work, 'init', '-q', '-b', 'main');
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'fixture');
  const sha = git(work, 'rev-parse', 'HEAD');
  const data = join(dir, 'data');
  mkdirSync(join(data, 'clones'), { recursive: true });
  execFileSync('git', ['clone', '-q', '--bare', work, join(data, 'clones', 'hub.git')], { env });
  const db = join(data, 'index.sqlite');
  write(
    db,
    'hub',
    {
      repo: 'hub',
      owner_name: 'example/hub',
      ref: 'main',
      commit_sha: sha,
      read_at: '2026-12-22T09:00:00.000Z',
      layout: 'source-owned',
    },
    { records: [], steps: [], depends_on: [], prs: [], problems: [] },
  );
  for (const repo of others)
    write(
      db,
      repo,
      {
        repo,
        owner_name: `example/${repo}`,
        ref: 'main',
        commit_sha: sha,
        read_at: '2026-12-22T09:00:00.000Z',
        layout: 'source-owned',
      },
      { records: [], steps: [], depends_on: [], prs: [], problems: [] },
    );
  return { db, sha };
}

const MANIFEST = JSON.stringify({
  id: 'hub',
  label: 'Hub',
  repositories: [
    { id: 'ant-hill', label: 'Ant' },
    { id: 'bee', label: 'Bee' },
    { id: 'cat', label: 'Cat' },
  ],
});
const LINKS = {
  version: 1,
  meanings: { rules: 'Ant gives its rules', asks: 'One asks another for data' },
  links: [
    { from: 'ant-hill', to: 'bee', meaning: 'rules', works: true, note: 'see [the page](#page)' },
    { from: 'ant-hill', to: 'cat', meaning: 'rules', works: false, needs: 'cat:F-001-T01' },
    { from: 'bee', to: 'ant-hill', meaning: 'asks', works: true },
    { from: 'cat', to: 'ant-hill', meaning: 'asks', works: false, note: 'no door' },
  ],
};
const files = (links = LINKS) => ({ '.solution.json': MANIFEST, [LINKS_FILE]: JSON.stringify(links) });

test('a project gives, takes and waits, in text and as data; who is asked is who gives', (t) => {
  const { db, sha } = index(t, files());
  const r = answer(db, 'project_links', { project: 'ant-hill' });
  assert.equal(r.project, 'ant-hill');
  assert.deepEqual(r.gives, [
    { to: 'bee', meaning: 'rules', works: true, note: 'see the page' },
    { to: 'cat', meaning: 'rules', works: false, needs: 'cat:F-001-T01' },
    { to: 'bee', meaning: 'asks', works: true },
    { to: 'cat', meaning: 'asks', works: false, note: 'no door' },
  ]);
  assert.deepEqual(r.takes, []);
  assert.equal(
    r.text,
    [
      'Ant (ant-hill)',
      'Gives, works today:',
      '- Ant gives its rules: Bee (see the page)',
      '- One asks another for data: Bee',
      'Takes, works today: nothing',
      'Does not work yet, do not build on it:',
      '- Ant gives its rules: to Cat (needs cat:F-001-T01)',
      '- One asks another for data: to Cat (no door)',
    ].join('\n'),
  );
  assert.equal(r.source.url, `https://github.com/example/hub/blob/${sha}/${LINKS_FILE}`);
  const cat = answer(db, 'project_links', { project: 'cat' });
  assert.deepEqual(cat.gives, []);
  assert.deepEqual(
    cat.takes.map((l) => [l.from, l.meaning, l.works]),
    [
      ['ant-hill', 'rules', false],
      ['ant-hill', 'asks', false],
    ],
  );
  assert.match(cat.text, /yet, do not build on it:\n- Ant gives its rules: from Ant \(needs cat:F-001-T01\)/);
});

test('bad input is refused by name, and a broken or missing links file is never read as no links', (t) => {
  const { db } = index(t, files());
  const known = /fox is not a project of the solution; known: hub, ant-hill, bee, cat/;
  assert.throws(() => answer(db, 'project_links', { project: 'fox' }), known);
  // a name every object has is no project
  assert.throws(() => answer(db, 'project_links', { project: 'constructor' }), /constructor is not a project/);
  for (const args of [{}, { project: 7 }, { project: 'Ant Hill' }, { project: 'a'.repeat(41) }])
    assert.throws(() => answer(db, 'project_links', args), /project must be a lowercase kebab label/);
  assert.throws(() => answer(db, 'project_links', { project: 'bee', deep: true }), /unknown argument deep/);
  const broken = index(t, files({ ...LINKS, links: [{ from: 'bee', to: 'fox', meaning: 'asks', works: true }] }));
  assert.throws(() => answer(broken.db, 'project_links', { project: 'bee' }), /unknown project fox/);
  const none = index(t, { '.solution.json': MANIFEST });
  assert.throws(() => answer(none.db, 'project_links', { project: 'bee' }), /no repository of the index holds/);
});

test("over MCP, every project of the solution's own files gets its links in under 4 KB", async (t) => {
  const ids = Object.keys(labelsOf(JSON.parse(read('.solution.json'))));
  // every project is in the index, as on the base: the update times are part of each answer
  const { db } = index(t, { '.solution.json': read('.solution.json'), [LINKS_FILE]: read(LINKS_FILE) }, ids);
  const s = mcpServer(db, undefined, 'invented-token');
  await new Promise((resolve) => s.listen(0, '127.0.0.1', resolve));
  t.after(() => s.close());
  const ask = async (project) => {
    const r = await fetch(`http://127.0.0.1:${s.address().port}/mcp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer invented-token' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'project_links', arguments: { project } },
      }),
    });
    return (await r.json()).result;
  };
  const { links } = JSON.parse(read(LINKS_FILE));
  for (const id of ids) {
    const r = await ask(id);
    assert.equal(r.isError, undefined, r.content[0].text);
    const a = r.structuredContent;
    assert.equal(a.gives.length + a.takes.length, links.filter((l) => l.from === id || l.to === id).length, id);
    assert.ok(Buffer.byteLength(r.content[0].text) < 4096, `${id}: ${Buffer.byteLength(r.content[0].text)} bytes`);
  }
  // "What does Hobo use, and what does not work yet?"
  const hobo = (await ask('hobo')).structuredContent;
  assert.deepEqual(
    hobo.takes.filter((l) => !l.works).map((l) => [l.from, l.meaning, l.needs]),
    [['bricks', 'screens', 'hobo:F-010-T02']],
  );
  assert.deepEqual(
    hobo.gives.filter((l) => !l.works).map((l) => [l.to, l.meaning]),
    [['nerv', 'asks']],
  );
  // "Se cambio i Bricks, chi li usa?"
  const bricks = (await ask('bricks')).structuredContent;
  assert.deepEqual(
    bricks.gives.filter((l) => l.meaning === 'screens' && l.works).map((l) => l.to),
    ['nerv', 'coordinator', 'clay', 'blueprints', 'fpvbuddy', 'grover'],
  );
  const bad = await ask('fox');
  assert.equal(bad.isError, true);
  assert.match(bad.content[0].text, /fox is not a project of the solution; known: coordinator, nerv,/);
});
