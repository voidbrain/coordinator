// F-067-T12: the countable part of the cross-project audit, on invented projects.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { auditCount } from '../src/audit-count.mjs';

const manifest = {
  id: 'hub',
  label: 'Hub',
  sharedAssets: [{ component: 'ui', kind: 'ui', package: '@acme/ui' }],
};
const all = {
  secretScanning: 'on',
  pushProtection: 'on',
  dependabotAlerts: 'on',
  securityFixes: 'on',
  codeScanning: 'on',
};
const project = (id, read) => ({ id, label: id.toUpperCase(), read });
const base = { harness: '2.0.0', pkgs: [], tasks: [], settings: all, runs: [], bots: [] };

test('a prerequisite that is done in another project and not recorded is listed', () => {
  const projects = [
    project('app', {
      ...base,
      tasks: [
        {
          id: 'F-001-T01',
          status: 'planned',
          dependsOn: ['ui:F-002-T01', 'ui:F-002-T02', 'ui:F-002-T03', 'ui:F-002-T04', 'ui:F-002-T05'],
          externalMet: ['ui:F-002-T02'],
        },
      ],
    }),
    project('ui', {
      ...base,
      tasks: [
        { id: 'F-002-T01', status: 'closed' },
        { id: 'F-002-T02', status: 'closed' },
        { id: 'F-002-T03', status: 'planned' },
        // built, not yet checked by another: still to wait for, as the live index counts it
        { id: 'F-002-T04', status: 'implemented' },
        { id: 'F-002-T05', status: 'verified' },
      ],
    }),
  ];
  const { text, found } = auditCount({ manifest, projects });
  assert.deepEqual(found.prerequisites, [
    'app:F-001-T01 waits on ui:F-002-T01, done and not recorded',
    'app:F-001-T01 waits on ui:F-002-T05, done and not recorded',
  ]);
  assert.match(text, /app:F-001-T01 waits on ui:F-002-T01/);
  assert.doesNotMatch(text, /F-002-T02, done/);
});

test('versions behind the newest are listed, and an unread project is unknown', () => {
  const projects = [
    project('app', { ...base, harness: '2.0.0', pkgs: [{ dependencies: { '@acme/ui': '^1.9.0' } }] }),
    project('old', { ...base, harness: '1.10.0', pkgs: [{ devDependencies: { '@acme/ui': '1.2.0' } }] }),
    project('ui', { ...base, pkgs: [{ name: '@acme/ui', version: '1.10.0' }] }),
    project('gone', null),
  ];
  const { text, found } = auditCount({ manifest, projects });
  assert.deepEqual(found.versions, [
    'old: Harness 1.10.0, newest 2.0.0',
    'app: @acme/ui ^1.9.0, newest 1.10.0',
    'old: @acme/ui 1.2.0, newest 1.10.0',
  ]);
  assert.match(text, /GONE \(gone\): unknown/);
});

test('the five security settings: off is a gap, unreadable says unknown', () => {
  const projects = [project('app', { ...base, settings: { ...all, pushProtection: 'off', codeScanning: null } })];
  const { found, text } = auditCount({ manifest, projects });
  assert.deepEqual(found.settings, ['app: push protection off', 'app: CodeQL unknown']);
  assert.match(text, /app: push protection off/);
});

test('failed scheduled runs and the bot pull requests; unreadable ones are unknown', () => {
  const projects = [
    project('app', {
      ...base,
      runs: [
        { workflow: 'maintenance', conclusion: 'failure' },
        { workflow: 'ecosystem', conclusion: 'success' },
      ],
      bots: [{ number: 7, title: 'Close steps' }],
    }),
    project('ui', { ...base, runs: null, bots: null }),
  ];
  const { found } = auditCount({ manifest, projects });
  assert.deepEqual(found.runs, ['app: scheduled run of maintenance failed', 'ui: scheduled runs unknown']);
  assert.deepEqual(found.bots, ['app#7: Close steps', 'ui: bot pull requests unknown']);
});

test('nothing to report says so, never an empty section', () => {
  const { text } = auditCount({ manifest, projects: [project('app', base)] });
  for (const heading of ['Prerequisites', 'Versions', 'Security settings', 'Scheduled runs', 'Bot pull requests'])
    assert.match(text, new RegExp(`${heading}[^\\n]*\\n- none`));
});
