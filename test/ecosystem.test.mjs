// F-061-T02, T03: how the projects are connected is written once (docs/design/ecosystem/links.json); the chapter's
// table in docs/SOLUTION.md comes from it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { labelsOf, linksTable, parseLinks, withTable } from '../src/ecosystem.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const LABELS = { ant: 'Ant', bee: 'Bee', cat: 'Cat', dog: 'Dog' };
const file = (links) =>
  JSON.stringify({ version: 1, meanings: { feeds: 'Ant feeds the project', asks: 'One asks another' }, links });
const link = (from, to, meaning, more = { works: true }) => ({ from, to, meaning, ...more });

test('a links file is refused with every reason', () => {
  const r = parseLinks(
    file([
      link('ant', 'bee', 'feeds'),
      link('ant', 'bee', 'feeds'),
      link('ant', 'fox', 'feeds'),
      link('ant', 'cat', 'sings'),
      link('ant', 'ant', 'feeds'),
      link('ant', 'dog', 'feeds', {}),
      link('bee', 'cat', 'asks', { works: false }),
      link('bee', 'dog', 'asks', { works: false, needs: 'soon' }),
      link('cat', 'dog', 'asks', { works: true, needs: 'dog:F-001-T01' }),
      link('dog', 'cat', 'asks', { works: true, colour: 'red' }),
    ]),
    LABELS,
  );
  assert.deepEqual(r.problems, [
    'link 2 (ant to bee, feeds): written twice',
    'link 3 (ant to fox, feeds): unknown project fox',
    'link 4 (ant to cat, sings): unknown meaning sings',
    'link 5 (ant to ant, feeds): a project is not linked to itself',
    'link 6 (ant to dog, feeds): works must be true or false',
    'link 7 (bee to cat, asks): does not work yet, so it needs a step or a note',
    'link 8 (bee to dog, asks): needs must be a step, repo:F-001-T01',
    'link 9 (cat to dog, asks): works, so it needs no step',
    'link 10 (dog to cat, asks): unknown field colour',
  ]);
  assert.deepEqual(parseLinks('{', LABELS).problems, ['the links file is not valid JSON']);
  assert.deepEqual(parseLinks('{"version":2}', LABELS).problems, [
    'the links file needs version 1, meanings and links',
  ]);
});

test('the table says what works today and what does not yet', () => {
  const r = parseLinks(
    file([
      link('ant', 'bee', 'feeds'),
      link('ant', 'cat', 'feeds'),
      link('ant', 'dog', 'feeds'),
      link('bee', 'cat', 'asks', { works: true, note: 'on Mondays' }),
      link('bee', 'dog', 'asks', { works: false, needs: 'dog:F-001-T01', note: 'no door' }),
      link('cat', 'dog', 'asks', { works: false, note: 'nobody asked' }),
    ]),
    LABELS,
  );
  assert.deepEqual(r.problems, []);
  assert.equal(
    linksTable(r, LABELS),
    [
      '| Link | Works today | Not yet |',
      '|---|---|---|',
      '| Ant feeds the project | all 3 other projects | — |',
      '| One asks another | Bee to Cat (on Mondays) | Bee to Dog (no door; needs dog:F-001-T01); Cat to Dog (nobody asked) |',
    ].join('\n'),
  );
});

test('a link that is not an object is refused by its number, and a pipe in a note keeps the table whole', () => {
  assert.deepEqual(parseLinks(file([null, 'ant']), LABELS).problems, ['link 1: not a link', 'link 2: not a link']);
  const r = parseLinks(file([link('ant', 'bee', 'feeds', { works: true, note: 'a | b' })]), LABELS);
  assert.match(linksTable(r, LABELS), /\| Ant to Bee \(a \\\| b\) \| — \|/);
});

test("the solution's links: the picture's 57 links and five made since, 11 meanings, 6 not working yet", () => {
  const labels = labelsOf(JSON.parse(read('.solution.json')));
  const r = parseLinks(read('docs/design/ecosystem/links.json'), labels);
  assert.deepEqual(r.problems, []);
  assert.equal(Object.keys(r.meanings).length, 11);
  assert.equal(r.links.length, 62);
  assert.deepEqual(
    r.links.filter((l) => !l.works).map((l) => `${l.from} ${l.meaning} ${l.to}`),
    [
      'nerv codes jf-sebastian-army',
      'bricks screens hobo',
      'nerv asks hobo',
      'nerv asks jf-sebastian-army',
      'grover warns nerv',
      'clay draws nerv',
    ],
  );
  // every project has a link; 👺 J. F. Sebastian Army joined after the picture and has no card there yet
  assert.deepEqual(
    Object.keys(labels).filter((id) => !r.links.some((l) => l.from === id || l.to === id)),
    [],
  );
  assert.equal(withTable(read('docs/SOLUTION.md'), linksTable(r, labels)), read('docs/SOLUTION.md'));
});
