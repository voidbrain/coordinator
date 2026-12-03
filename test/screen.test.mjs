// F-024-T05: the live index's screen, rendered from the invented fixture cache with bricks tokens and foundations:
// its snapshot time, sources, per-repository summary, the owner's turn, open work and problems.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { write } from '../tools/backlog-index.mjs';
import { A, cache } from './fixture-cache.mjs';
import { bricksCss, screen } from '../src/screen.mjs';
import { mcpServer } from '../src/mcp.mjs';
import { addOrder } from '../src/order.mjs';
import { addAreas } from '../src/areas.mjs';

const row = (html, text) => html.split('<tr').find((r) => r.includes(text)) ?? '';

test('the screen shows the snapshot time, every source, unreadable ones as unknown, with bricks styles', (t) => {
  const html = screen(cache(t), '/* bricks */');
  assert.match(html, /^<!doctype html>/);
  assert.match(html, /<style>\/\* bricks \*\/<\/style>/);
  assert.match(html, /<body data-bx-theme="base">/);
  assert.match(html, /Snapshot <time datetime="2026-11-27T09:05:00.000Z">2026-11-27 09:05 UTC<\/time>/);
  assert.match(row(html, '>alpha<'), new RegExp(`https://github.com/example/alpha/commit/${A}">aaaaaaaaaaaa<`));
  assert.match(row(html, '>gamma<'), /unknown: unreadable repository: HTTP 404/);
});

test('the summary counts open records and the hours of open steps; an unreadable repository is unknown', (t) => {
  const html = screen(cache(t), '');
  const summary = html.slice(html.indexOf('<h2>Summary'), html.indexOf('<h2>Waiting'));
  // alpha: F-001 open (B-002 archived); owner 0.5 + 0.25 (T04 verified); beta: F-003-T02 1 h agent.
  assert.match(row(summary, '>alpha<'), /<td>1<\/td><td>0<\/td><td>0.75<\/td>/);
  assert.match(row(summary, '>beta<'), /<td>1<\/td><td>1<\/td><td>0<\/td>/);
  assert.match(row(summary, '>gamma<'), /<td>unknown<\/td><td>unknown<\/td><td>unknown<\/td>/);
});

test("the owner's turn and the open work link each item to its file at the commit", (t) => {
  const html = screen(cache(t), '');
  const waiting = html.slice(html.indexOf('<h2>Waiting'), html.indexOf('<h2>Open work'));
  assert.match(
    waiting,
    new RegExp(`href="https://github.com/example/alpha/blob/${A}/docs/work/tasks/F-001-T02.json">alpha:F-001-T02<`),
  );
  assert.doesNotMatch(waiting, /F-001-T03/);
  const open = html.slice(html.indexOf('<h2>Open work'));
  assert.match(open, /alpha:F-001<\/a><\/td><td>Invented F-001<\/td><td>Open<\/td>/);
  assert.doesNotMatch(open, /B-002/);
});

test('text from a backlog is escaped', (t) => {
  const db = cache(t);
  write(
    db,
    'delta',
    { repo: 'delta', owner_name: 'example/delta', ref: 'main', commit_sha: A, read_at: 'x' },
    {
      records: [
        {
          repo: 'delta',
          id: 'F-004',
          kind: 'F',
          title: '<img src=x onerror=alert(1)> & "q"',
          status: 'Open',
          archived: 0,
          file: 'f.md',
        },
      ],
      steps: [],
      depends_on: [],
      prs: [],
      problems: [],
    },
  );
  const html = screen(db, '');
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt; &amp; &quot;q&quot;/);
});

test('without a cache the screen says so; without bricks styles it says where it looked', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'screen '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  assert.match(screen(join(dir, 'index.sqlite'), ''), /no cache yet/);
  assert.equal(bricksCss(dir), null);
  for (const f of ['tokens.css', 'themes/base.css', 'foundations.css']) {
    mkdirSync(join(dir, 'projects/bricks/styles/themes'), { recursive: true });
    writeFileSync(join(dir, 'projects/bricks/styles', f), `/* ${f} */`);
  }
  assert.equal(bricksCss(dir), '/* tokens.css */\n/* themes/base.css */\n/* foundations.css */');
});

test('the server answers the screen at / beside the MCP tools', async (t) => {
  const s = mcpServer(cache(t), () => '<!doctype html><p>screen</p>');
  await new Promise((resolve) => s.listen(0, '127.0.0.1', resolve));
  t.after(() => s.close());
  const r = await fetch(`http://127.0.0.1:${s.address().port}/`);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /^text\/html; charset=utf-8/);
  assert.equal(await r.text(), '<!doctype html><p>screen</p>');
});

// F-032-T02: the solution order on the screen, from the cache: rank, the item linked to its file, live status, note.
const ordered = async (t, files) => {
  const db = cache(t);
  await addOrder(db, 'alpha', () => ({ read: async (path) => files[path] ?? null }));
  return db;
};
const ORDER_FILES = {
  '.solution.json': JSON.stringify({ order: 'docs/solution-order.json' }),
  'docs/solution-order.json': JSON.stringify({
    items: [{ ref: 'alpha:F-001-T02', note: 'owner <first>' }, { ref: 'beta:F-003' }, { ref: 'alpha:F-009' }],
  }),
};

test('the screen lists the solution order with rank, linked item, live status and note', async (t) => {
  const html = screen(await ordered(t, ORDER_FILES), '');
  const order = html.slice(html.indexOf('<h2>Solution order'), html.indexOf('<h2>Sources'));
  assert.ok(
    html.indexOf('<h2>Solution order') >= 0 && html.indexOf('<h2>Solution order') < html.indexOf('<h2>Sources'),
  );
  assert.match(
    row(order, 'alpha:F-001-T02'),
    new RegExp(
      `<td>1</td><td><a href="https://github.com/example/alpha/blob/${A}/docs/work/tasks/F-001-T02.json">alpha:F-001-T02</a></td><td>Invented F-001-T02</td><td>planned</td><td>owner &lt;first&gt;</td>`,
    ),
  );
  assert.match(row(order, 'beta:F-003'), /<td>2<\/td>.*<td>Open<\/td>/);
  assert.match(
    row(order, 'alpha:F-009'),
    /<td>3<\/td><td>alpha:F-009<\/td><td>—<\/td><td><span class="bad">not in any backlog<\/span><\/td>/,
  );
  assert.match(order, /docs\/solution-order\.json/);
});

test('a malformed order shows its problem; no order says so', async (t) => {
  const bad = screen(await ordered(t, { ...ORDER_FILES, 'docs/solution-order.json': '1. alpha:F-001' }), '');
  assert.match(bad.slice(bad.indexOf('<h2>Solution order')), /<p class="bad">[^<]*not valid JSON/);
  const none = screen(cache(t), '');
  assert.match(
    none.slice(none.indexOf('<h2>Solution order')),
    /^<h2>Solution order<\/h2><p>No solution order in the index\.<\/p>/,
  );
});

// F-035-T02: the areas in the solution's order, after the solution order, with progress and their problems.
test('the screen lists the areas in order with title, progress and problems', async (t) => {
  const db = cache(t);
  const files = {
    '.solution.json': JSON.stringify({ id: 'alpha' }),
    'docs/areas.json': JSON.stringify({
      areas: [
        { id: 'core', title: 'Invented <core>' },
        { id: 'extras', title: 'X' },
      ],
    }),
    'docs/solution-areas.json': JSON.stringify({ items: [{ ref: 'alpha:core', note: 'first' }] }),
  };
  await addAreas(db, 'alpha', () => ({ read: async (path) => files[path] ?? null }));
  const html = screen(db, '');
  const areas = html.slice(html.indexOf('<h2>Areas'), html.indexOf('<h2>Sources'));
  assert.ok(html.indexOf('<h2>Solution order') < html.indexOf('<h2>Areas'));
  assert.match(
    row(areas, 'alpha:core'),
    /<td>1<\/td><td>alpha:core<\/td><td>Invented &lt;core&gt;<\/td><td>0 done · 0 open · 0 h<\/td><td>first<\/td>/,
  );
  assert.match(areas, /<p class="bad">[^<]*alpha:extras is not in the order/);
  const none = screen(cache(t), '');
  assert.match(none.slice(none.indexOf('<h2>Areas')), /^<h2>Areas<\/h2><p>No areas in the index\.<\/p>/);
});

// F-033-T02: the owner view on the live page: doable agent hours in the summary, the agent runway, blocked work,
// projects with nothing to do, and each order item's state with ▶ on the first Ready one.
test('the screen shows the agent runway, nothing to do and each order item state with the next pick marked', async (t) => {
  const html = screen(await ordered(t, ORDER_FILES), '');
  const section = (name, next) => html.slice(html.indexOf(`<h2>${name}`), html.indexOf(`<h2>${next}`));
  const summary = section('Summary', 'Critical path');
  assert.match(summary, /<th>Doable agent h<\/th>/);
  assert.match(row(summary, '>beta<'), /<td>1<\/td><\/tr>/);
  const runway = section('Agent runway', 'Blocked');
  assert.match(row(runway, '>beta<'), /<td>beta<\/td><td>1<\/td>/);
  assert.match(row(runway, '>alpha<'), /<td>alpha<\/td><td>0<\/td>/);
  assert.match(section('Nothing to do', 'Waiting'), /alpha.*no open agent work/s);
  const order = section('Solution order', 'Areas');
  assert.match(row(order, 'alpha:F-001-T02'), /<td>Owner<\/td><\/tr>/);
  assert.match(row(order, 'beta:F-003'), /<td>▶ Ready<\/td><\/tr>/);
  const open = section('Open work', 'Source problems');
  assert.match(row(open, 'alpha:F-001'), /<td>Owner<\/td><\/tr>/);
  assert.match(row(open, 'beta:F-003'), /<td>Ready<\/td><\/tr>/);
});
