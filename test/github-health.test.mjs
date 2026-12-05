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
        path.split('?')[0] + (path.includes('event=schedule') ? '#schedule' : path.includes('branch=') ? '#main' : '')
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
  assert.deepEqual(entries, [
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
  ]);
});

test('F-033-T23: a refused or unreachable API reads unknown, never fine', async () => {
  const entries = await ask({ 'actions/runs#main': 403, 'code-scanning/alerts': 404, 'dependabot/alerts': [] });
  assert.deepEqual(
    entries.map((e) => [e.kind, e.state, e.last]),
    [
      ['ci', 'unknown', null],
      ['flaky-tests', 'unknown', null],
      ['scheduled-workflows', 'unknown', null],
      ['security-alerts', 'unknown', null],
    ],
  );
  assert.deepEqual(
    entries.at(-1).codeScanning === null && entries.at(-1).dependabot,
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
    quiet.map((e) => [e.kind, e.state]),
    [
      ['ci', 'never run'],
      ['flaky-tests', 'never run'],
      ['security-alerts', 'fine'],
    ],
  );
});
