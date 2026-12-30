// F-033-T23: project_health activities read from GitHub (read-only): CI on the default branch, reruns (flaky-test
// evidence), scheduled workflows against their cron, and open code-scanning and Dependabot alerts (counts only). A
// refused or unreachable API reads unknown, never fine. Responses are invented.
/* global Response */
import test from 'node:test';
import assert from 'node:assert/strict';
import { githubActivities } from '../src/health.mjs';

const run = (name, path, day, conclusion, attempt = 1, event = 'push') => ({
  name,
  path,
  event,
  status: 'completed',
  conclusion,
  run_attempt: attempt,
  updated_at: `${day}T10:00:00Z`,
  html_url: `https://github.com/example/alpha/actions/runs/${name}-${day}-${attempt}`,
});
const CI = '.github/workflows/ci.yml';
const NIGHTLY = '.github/workflows/nightly.yml';
const WEEKLY = '.github/workflows/weekly.yml';
function github(answers) {
  const asked = [];
  const fetch = async (url) => {
    const path = String(url).replace('https://api.github.com/repos/example/alpha/', '');
    asked.push(path);
    const a =
      answers[
        path.split('?')[0] +
          (path.includes('event=schedule')
            ? '#schedule'
            : path.includes('branch=')
              ? '#main'
              : path.includes('state=closed')
                ? '#closed'
                : '')
      ];
    if (a === undefined) throw Error('unreachable');
    return typeof a === 'number' ? new Response('{}', { status: a }) : new Response(JSON.stringify(a), { status: 200 });
  };
  return { fetch, asked };
}
const files = {
  [CI]: 'on:\n  push:\n',
  [NIGHTLY]: "on:\n  schedule:\n    - cron: '17 3 * * *'\n",
  [WEEKLY]: 'on:\n  schedule:\n    - cron: "0 6 * * 1"\n',
};
const reader = {
  read: async (p) => files[p] ?? null,
  list: async (d) => (d === '.github/workflows' ? ['ci.yml', 'nightly.yml', 'weekly.yml'] : []),
};
// F-033-T24 added dependency-currency and housekeeping (deliberate); the F-033-T23 tests check their own kinds
const T23 = ['ci', 'flaky-tests', 'scheduled-workflows', 'security-alerts'];
const ask = (answers) =>
  githubActivities({
    ...reader,
    ownerName: 'example/alpha',
    branch: 'main',
    token: '',
    fetch: github(answers).fetch,
    today: '2026-12-05',
  });

test('F-033-T23: CI, reruns, scheduled workflows and alert counts from GitHub', async () => {
  const entries = await ask({
    'actions/runs#main': {
      workflow_runs: [
        run('CI', CI, '2026-12-04', 'failure'),
        run('Lint', '.github/workflows/lint.yml', '2026-12-04', 'success'),
        run('CI', CI, '2026-12-03', 'success'),
      ],
    },
    'actions/runs': {
      workflow_runs: [
        run('CI', CI, '2026-12-04', 'success', 2, 'pull_request'),
        run('CI', CI, '2026-12-03', 'success'),
      ],
    },
    'actions/runs#schedule': {
      workflow_runs: [
        run('Nightly', NIGHTLY, '2026-12-05', 'success', 1, 'schedule'),
        run('Weekly', WEEKLY, '2026-11-20', 'success', 1, 'schedule'),
      ],
    },
    'code-scanning/alerts': [{ number: 1 }, { number: 2 }],
    'dependabot/alerts': [],
  });
  assert.deepEqual(
    entries.filter((e) => T23.includes(e.kind)),
    [
      {
        kind: 'ci',
        trigger: 'event',
        last: '2026-12-04',
        next: null,
        state: 'overdue',
        evidence: 'https://github.com/example/alpha/actions/runs/CI-2026-12-04-1',
        failing: ['CI'],
      },
      {
        kind: 'flaky-tests',
        trigger: 'event',
        last: '2026-12-04',
        next: null,
        state: 'due',
        evidence: 'https://github.com/example/alpha/actions/runs/CI-2026-12-04-2',
        reruns: 1,
        runs: 2,
      },
      {
        kind: 'scheduled-workflows',
        trigger: 'event',
        last: '2026-11-20',
        next: null,
        state: 'overdue',
        evidence: 'https://github.com/example/alpha/actions',
        workflows: [
          { path: NIGHTLY, days: 1, last: '2026-12-05', conclusion: 'success', state: 'fine' },
          { path: WEEKLY, days: 7, last: '2026-11-20', conclusion: 'success', state: 'overdue' },
        ],
      },
      {
        kind: 'security-alerts',
        trigger: 'event',
        last: '2026-12-05',
        next: null,
        state: 'due',
        evidence: 'https://github.com/example/alpha/security',
        codeScanning: 2,
        dependabot: 0,
      },
    ],
  );
});

test('F-033-T23: a refused or unreachable API reads unknown, never fine', async () => {
  const entries = await ask({ 'actions/runs#main': 403, 'code-scanning/alerts': 404, 'dependabot/alerts': [] });
  assert.deepEqual(
    entries.filter((e) => T23.includes(e.kind)).map((e) => [e.kind, e.state, e.last]),
    [
      ['ci', 'unknown', null],
      ['flaky-tests', 'unknown', null],
      ['scheduled-workflows', 'unknown', null],
      ['security-alerts', 'unknown', null],
    ],
  );
  assert.deepEqual(
    entries.find((e) => e.kind === 'security-alerts').codeScanning === null &&
      entries.find((e) => e.kind === 'security-alerts').dependabot,
    0,
    'a count that was read is kept beside the unread one',
  );
  // all green and no runs at all: fine and never run; no scheduled workflow: no scheduled entry
  const quiet = await githubActivities({
    read: async () => null,
    list: async () => [],
    ownerName: 'example/alpha',
    branch: 'main',
    token: '',
    fetch: github({
      'actions/runs#main': { workflow_runs: [] },
      'actions/runs': { workflow_runs: [] },
      'code-scanning/alerts': [],
      'dependabot/alerts': [],
    }).fetch,
    today: '2026-12-05',
  });
  assert.deepEqual(
    quiet.filter((e) => T23.includes(e.kind)).map((e) => [e.kind, e.state]),
    [
      ['ci', 'never run'],
      ['flaky-tests', 'never run'],
      ['security-alerts', 'fine'],
    ],
  );
});

// F-033-T24: dependency currency (open Dependabot PRs, the record GitHub keeps of an outdated dependency) and
// housekeeping (merged PR branches still on the remote at the merged commit).
test('F-033-T24: open Dependabot PRs and merged branches left on the remote', async () => {
  const pr = (number, login, ref, sha, created, merged = null) => ({
    number,
    user: { login },
    created_at: `${created}T08:00:00Z`,
    merged_at: merged,
    head: { ref, sha, repo: { full_name: 'example/alpha' } },
  });
  const entries = await ask({
    pulls: [
      pr(4, 'dependabot[bot]', 'dependabot/npm/x', 'a1', '2026-11-28'),
      pr(5, 'someone', 'feat/y', 'b1', '2026-12-01'),
    ],
    'pulls#closed': [
      pr(2, 'someone', 'feat/left', 'c1', '2026-11-20', '2026-11-21T10:00:00Z'),
      pr(3, 'someone', 'feat/moved-on', 'd1', '2026-11-20', '2026-11-21T10:00:00Z'),
      pr(6, 'someone', 'feat/gone', 'e1', '2026-11-20', '2026-11-21T10:00:00Z'),
      pr(7, 'someone', 'feat/closed', 'f1', '2026-11-20'),
    ],
    branches: [
      { name: 'main', commit: { sha: 'm1' } },
      { name: 'feat/left', commit: { sha: 'c1' } },
      { name: 'feat/moved-on', commit: { sha: 'd2' } },
      { name: 'feat/closed', commit: { sha: 'f1' } },
    ],
  });
  const pick = (kind) => entries.find((e) => e.kind === kind);
  assert.deepEqual(pick('dependency-currency'), {
    kind: 'dependency-currency',
    trigger: 'event',
    last: '2026-12-05',
    next: null,
    state: 'due',
    evidence: 'https://github.com/example/alpha/pulls/app%2Fdependabot',
    openPrs: 1,
    oldest: '2026-11-28',
  });
  assert.deepEqual(pick('housekeeping'), {
    kind: 'housekeeping',
    trigger: 'event',
    last: '2026-12-05',
    next: null,
    state: 'due',
    evidence: 'https://github.com/example/alpha/branches',
    branches: ['feat/left'],
  });
  // unreadable: unknown, never fine
  const none = await ask({});
  assert.deepEqual(
    none.filter((e) => ['dependency-currency', 'housekeeping'].includes(e.kind)).map((e) => [e.kind, e.state]),
    [
      ['dependency-currency', 'unknown'],
      ['housekeeping', 'unknown'],
    ],
  );
});

// B-056: a person reads which run failed and where, and how long a closing pull request has waited to land.
test('a failed weekly run is named with its job and step', async () => {
  const failed = { ...run('Weekly', WEEKLY, '2026-12-04', 'failure'), id: 41, html_url: 'https://example.invalid/41' };
  const entries = await ask({
    'actions/runs#schedule': { workflow_runs: [failed, run('Nightly', NIGHTLY, '2026-12-05', 'success')] },
    'actions/runs/41/jobs': {
      jobs: [
        { name: 'plan', conclusion: 'success', steps: [] },
        { name: 'scan', conclusion: 'cancelled', steps: [] },
        { name: 'review', conclusion: 'failure', steps: [{ name: 'Audit evidence', conclusion: 'failure' }] },
      ],
    },
  });
  const { workflows } = entries.find((e) => e.kind === 'scheduled-workflows');
  assert.deepEqual(workflows.find((w) => w.path === WEEKLY).failed, {
    run: 'https://example.invalid/41',
    jobs: [
      { name: 'scan', conclusion: 'cancelled', step: null },
      { name: 'review', conclusion: 'failure', step: 'Audit evidence' },
    ],
  });
  assert.ok(!('failed' in workflows.find((w) => w.path === NIGHTLY)));
});

test('a closing pull request is named while it is open, and is overdue after a day', async () => {
  const pull = (number, ref, created_at, id = 1) => ({
    number,
    created_at,
    html_url: `https://example.invalid/pull/${number}`,
    user: { login: 'example' },
    head: { ref, repo: { id } },
    base: { repo: { id: 1 } },
  });
  const of = async (...open) => (await ask({ pulls: open })).find((e) => e.kind === 'closing-pull-request');
  assert.equal(await of(pull(3, 'feature/x', '2026-12-01T08:00:00Z')), undefined);
  assert.equal(await of(pull(4, 'bot/close-steps-2026-12-01', '2026-12-01T08:00:00Z', 2)), undefined, 'a fork');
  const today = await of(pull(5, 'bot/close-steps-2026-12-05', '2026-12-05T08:00:00Z'));
  assert.deepEqual([today.state, today.number, today.since], ['due', 5, '2026-12-05']);
  const old = await of(pull(6, 'bot/close-steps-2026-12-03', '2026-12-03T08:00:00Z'));
  assert.deepEqual([old.state, old.evidence], ['overdue', 'https://example.invalid/pull/6']);
});
