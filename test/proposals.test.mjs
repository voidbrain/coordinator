// F-042-T01: proposals blocks (🦺 Harness 12.8.0, F-137) read and checked as check:backlog checks them: one fenced
// JSON list per file; a malformed block is a problem and serves nothing. Invented data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseProposals } from '../src/proposals.mjs';

const block = (list) => '# Notes\n\n```proposals\n' + JSON.stringify(list, null, 2) + '\n```\n';

test('a valid block gives its proposals; fields it does not have are null', () => {
  assert.deepEqual(
    parseProposals(
      block([
        { id: 'p1', title: 'Invented idea', status: 'open' },
        {
          id: 'p2',
          title: 'Invented choice',
          detail: 'Why',
          status: 'accepted',
          decided: '2026-12-09',
          evidence: 'ok',
        },
        { id: 'p3', title: 'Later', status: 'postponed', until: '2027-01-04' },
      ]),
    ),
    {
      proposals: [
        {
          id: 'p1',
          title: 'Invented idea',
          detail: null,
          doc: null,
          status: 'open',
          decided: null,
          until: null,
          evidence: null,
        },
        {
          id: 'p2',
          title: 'Invented choice',
          detail: 'Why',
          doc: null,
          status: 'accepted',
          decided: '2026-12-09',
          until: null,
          evidence: 'ok',
        },
        {
          id: 'p3',
          title: 'Later',
          detail: null,
          doc: null,
          status: 'postponed',
          decided: null,
          until: '2027-01-04',
          evidence: null,
        },
      ],
      problems: [],
    },
  );
  assert.deepEqual(parseProposals('No block here.\n'), { proposals: [], problems: [] });
});

test('a malformed block serves nothing and says why', () => {
  const bad = (list) => parseProposals(block(list));
  assert.match(bad([{ id: 'p1', title: 'x', status: 'maybe' }]).problems[0], /unknown status maybe/);
  assert.match(bad([{ id: 'p1', title: 'x', status: 'accepted' }]).problems[0], /accepted needs decided/);
  assert.match(bad([{ id: 'p1', title: 'x', status: 'postponed', until: '2026-02-31' }]).problems[0], /until/);
  assert.match(bad([{ id: 'p1', title: 'x', status: 'open', colour: 'red' }]).problems[0], /unknown field colour/);
  assert.match(
    bad([
      { id: 'p1', title: 'x', status: 'open' },
      { id: 'p1', title: 'y', status: 'open' },
    ]).problems[0],
    /repeated id/,
  );
  assert.match(bad([{ title: 'x', status: 'open' }]).problems[0], /missing id/);
  assert.match(parseProposals('```proposals\n{"id": 1}\n```\n').problems[0], /not a JSON list/);
  assert.match(parseProposals(block([]) + block([])).problems[0], /more than one/);
  for (const r of [bad([{ id: 'p1', title: 'x', status: 'maybe' }]), parseProposals(block([]) + block([]))])
    assert.deepEqual(r.proposals, []);
});
