import test from 'node:test';
import assert from 'node:assert/strict';
import { checkProposals, proposalNumbers, validOutcome } from '../tools/check-proposals.mjs';

const table =
  '# R\n\n## Proposals\n\n| # | Repo | Text |\n|---|---|---|\n| 1 | a | x |\n| 2 | b | y |\n\n## Limits\n\n| 9 | no |\n';
const bold = '# R\n\n## Proposed steps\n\n**1. a: x**\n- Why\n\n**2. b: y**\n';

test('proposal numbers come from the table or the bold lines of the proposals section only', () => {
  assert.deepEqual(proposalNumbers(table), [1, 2]);
  assert.deepEqual(proposalNumbers(bold), [1, 2]);
  assert.deepEqual(proposalNumbers('# R\n\n## In short\n\n| 1 | x |\n'), []);
});

test('an outcome is a repo:ID or a declined with a reason', () => {
  assert.equal(validOutcome('nerv:F-175-T04'), true);
  assert.equal(validOutcome('grover:B-1'), true);
  assert.equal(validOutcome({ declined: 'not worth it' }), true);
  assert.equal(validOutcome({ declined: ' ' }), false);
  assert.equal(validOutcome('later'), false);
  assert.equal(validOutcome(undefined), false);
});

test('an earlier report with a proposal that has no outcome fails the check', () => {
  const reports = [
    { name: '2027-01-05-cross-project', text: table },
    { name: '2027-01-12-cross-project', text: table },
  ];
  const ledger = { '2027-01-05-cross-project': { 1: 'nerv:F-1' } };
  const { problems } = checkProposals(reports, ledger);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /2027-01-05-cross-project, proposal 2/);
});

test('the newest report is not checked yet', () => {
  assert.deepEqual(checkProposals([{ name: '2027-01-05-cross-project', text: table }], {}), {
    problems: [],
    warnings: [],
  });
});

test('a complete ledger passes', () => {
  const reports = [
    { name: '2027-01-05-gap-review', text: bold },
    { name: '2027-01-12-gap-review', text: bold },
  ];
  const ledger = { '2027-01-05-gap-review': { 1: 'nerv:F-1', 2: { declined: 'owner said no' } } };
  assert.deepEqual(checkProposals(reports, ledger).problems, []);
});

test('a report before the first enforced date only warns', () => {
  const reports = [
    { name: '2026-12-21-cross-project', text: table },
    { name: '2026-12-29-cross-project', text: table },
  ];
  const { problems, warnings } = checkProposals(reports, {});
  assert.deepEqual(problems, []);
  assert.equal(warnings.length, 2);
});
