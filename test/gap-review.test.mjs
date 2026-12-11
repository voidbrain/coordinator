// F-033-T10: the dashboard's Gap review served as the `gap_review` read tool, from the invented fixture cache: the kinds
// the cache can show (a missing or unreadable prerequisite, no next step, no estimate, an order item not in its backlog,
// a project behind the harness), each a proposal naming the repository that would own the fix.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { A, B, cache } from './fixture-cache.mjs';
import { answer } from '../src/read-tools.mjs';

function withGaps(t) {
  const db = cache(t);
  const d = new DatabaseSync(db);
  const step = d.prepare(
    "INSERT INTO steps (repo, id, parent, title, status, owner_kind, agent_hours, owner_hours, file) VALUES (?, ?, ?, 'Invented', ?, NULL, ?, NULL, 'x')",
  );
  const record = d.prepare(
    "INSERT INTO records (repo, id, kind, title, status, priority, effort, human_action, next, file, archived) VALUES (?, ?, 'F', 'Invented', 'Open', 'P2', 'Small', 'No', ?, 'x', 0)",
  );
  // beta:F-004 has only done steps; beta:F-005 has no steps and no next action; beta:F-006-T01 has no estimate and
  // waits on a step no backlog holds and on the unreadable gamma.
  record.run('beta', 'F-004', null);
  step.run('beta', 'F-004-T01', 'F-004', 'closed', 1);
  record.run('beta', 'F-005', null);
  record.run('beta', 'F-006', 'Next: F-006-T01');
  step.run('beta', 'F-006-T01', 'F-006', 'planned', null);
  const dep = d.prepare("INSERT INTO depends_on (repo, item, target, file) VALUES ('beta', 'F-006-T01', ?, 'x')");
  dep.run('F-099-T01');
  dep.run('gamma:F-001');
  d.exec('CREATE TABLE solution_order (repo, file, rank, ref, note)');
  const order = d.prepare("INSERT INTO solution_order VALUES ('alpha', 'docs/solution-order.json', ?, ?, '')");
  order.run(1, 'beta:F-003');
  order.run(2, 'beta:F-777');
  d.exec('CREATE TABLE health (repo, commit_sha, harness_version, last_audit, template, reviews)');
  d.prepare("INSERT INTO health VALUES ('alpha', ?, '10.27.0', NULL, 'example/beta', '[]')").run(A);
  d.prepare("INSERT INTO health VALUES ('beta', ?, '11.0.0', NULL, NULL, '[]')").run(B);
  d.close();
  return db;
}

test('gap_review lists each gap the cache shows, with the repository that would own the fix', (t) => {
  const r = answer(withGaps(t), 'gap_review', {});
  const at = (where) => r.gaps.filter((g) => g.where === where).map((g) => [g.kind, g.proposal]);
  assert.deepEqual(at('beta:F-006-T01'), [
    ['Prerequisite missing or unknown', 'beta: correct the prerequisites of F-006-T01'],
    ['Prerequisite missing or unknown', 'beta: correct the prerequisites of F-006-T01'],
  ]);
  assert.match(r.gaps.find((g) => g.where === 'beta:F-006-T01').evidence, /F-099-T01, which is not in this backlog/);
  assert.match(
    r.gaps.filter((g) => g.where === 'beta:F-006-T01')[1].evidence,
    /gamma:F-001, which is in a source the index could not read/,
  );
  assert.deepEqual(at('beta:F-004'), [['No next step', 'beta: add the next step to F-004, or verify and close it']]);
  assert.deepEqual(at('beta:F-005'), [['No next step', 'beta: add the next step to F-005, or verify and close it']]);
  assert.deepEqual(at('beta:F-006'), [['No estimate', 'beta: estimate F-006-T01']]);
  assert.deepEqual(at('solution order'), [
    [
      'Order item not in its backlog',
      'alpha: remove beta:F-777 from the order, or beta: create the record the owner meant',
    ],
  ]);
  assert.deepEqual(at('alpha .harness.json'), [
    ['Behind the harness', 'alpha: a record "Reconcile to harness v11.0.0", done in a session of that repository'],
  ]);
  // F-033-T14 (deliberate change): every gap kind is served now; notServed names the repositories whose record text
  // could not be read (here no local clone), where it named the three kinds that need record text before.
  assert.deepEqual(r.notServed, [
    'alpha: no local clone, so the kinds that read record text skip it',
    'beta: no local clone, so the kinds that read record text skip it',
  ]);
  assert.throws(() => answer(withGaps(t), 'gap_review', { repo: 'beta' }), /gap_review takes no arguments/);
});

test('gap_review on a cache with no gaps answers an empty list', (t) => {
  assert.deepEqual(answer(cache(t), 'gap_review', {}).gaps, []);
});
