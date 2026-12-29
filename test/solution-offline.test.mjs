// F-067-T03: CI runs tools/solution-offline.mjs (the copied `solution.mjs check --offline`) and lets its exit status
// decide. A component with no checkout is not read there and is no problem; every other finding (the manifest, the
// order, a Components link) fails the check.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const MANIFEST = {
  schemaVersion: 1,
  name: 'fixture',
  id: 'coordinator',
  repository: 'example/coordinator',
  order: 'docs/solution-order.json',
  repositories: [{ id: 'widget', repository: 'example/Widget', path: '../Widget', ref: 'main' }],
};
// the fixture is its own repository: nothing of the repository that runs the tests (GIT_*) leaks into it
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const record = (components) =>
  [
    '# Backlog',
    '',
    '### F-001',
    '| 🟢 | S | Open | — |',
    '**Invented record**',
    `| Components | ${components} |`,
    '',
  ].join('\n');

// A coordinator checkout beside which there is no Widget checkout, as in CI.
function fixture(components, items, manifest = MANIFEST) {
  const dir = join(mkdtempSync(join(tmpdir(), 'solution-offline-')), 'coordinator');
  mkdirSync(join(dir, 'docs'), { recursive: true });
  writeFileSync(join(dir, 'docs/BACKLOG.md'), record(components));
  writeFileSync(join(dir, 'docs/solution-order.json'), JSON.stringify({ items }));
  writeFileSync(join(dir, '.harness.json'), '{}');
  writeFileSync(join(dir, '.solution.json'), JSON.stringify(manifest));
  const git = (...a) => execFileSync('git', ['-C', dir, ...a], { stdio: 'pipe', env });
  git('init', '-q', '-b', 'main');
  git('remote', 'add', 'origin', 'https://github.com/example/coordinator');
  git('add', '-A');
  git('-c', 'user.email=fixture@example.com', '-c', 'user.name=fixture', 'commit', '-qm', 'fixture');
  return dir;
}
// --offline is CI's command (tools/solution-offline.mjs); without it, the copied tool as it is
const check = (dir, ...flags) =>
  spawnSync(
    process.execPath,
    flags.includes('--offline')
      ? [join(root, 'tools/solution-offline.mjs'), '--manifest=.solution.json']
      : [join(root, 'tools/solution.mjs'), 'check', '--manifest=.solution.json', ...flags],
    { cwd: dir, encoding: 'utf8', env },
  );

test('offline, a component without a checkout is named as not read and the check passes', () => {
  const r = check(fixture('—', [{ ref: 'widget:F-002' }]), '--offline');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /0 problem\(s\); not read offline \(no checkout\): widget\./);
});

test('the same fixture without --offline still reports the missing checkout', () => {
  const r = check(fixture('—', []));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /widget: checkout unavailable/);
});

test('offline, an order problem fails the check', () => {
  const r = check(fixture('—', [{ ref: 'ghost:F-002' }]), '--offline');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /order: ghost:F-002: unknown repository ghost/);
  assert.doesNotMatch(r.stderr, /checkout unavailable/);
  // the order holds references only: a status beside one is refused
  const status = check(fixture('—', [{ ref: 'widget:F-002', status: 'Open' }]), '--offline');
  assert.equal(status.status, 1);
  assert.match(status.stderr, /order: item 1: write \{"ref"/);
});

test('offline, a "pending:" note on an item whose record exists fails the check; on one without a record it passes', () => {
  const r = check(fixture('—', [{ ref: 'coordinator:F-001', note: 'pending: PR 1' }]), '--offline');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /order: coordinator:F-001: its note says "pending:"/);
  const ok = check(fixture('—', [{ ref: 'coordinator:F-002', note: 'pending: PR 2' }]), '--offline');
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
});

// A cross-repository record holds references (`repo:ID`) only: never a status, a title or a step beside one.
test('offline, a Components entry that is not a bare repo:ID fails the check', () => {
  for (const [components, message] of [
    ['widget:F-001 (Open)', /Components entry "widget:F-001 \(Open\)" is not a repository-qualified record ID/],
    ['widget:F-001-T01', /lists the step widget:F-001-T01 where a record ID is expected/],
    ['widget:F-001, widget:F-001', /Components lists widget:F-001 twice/],
  ]) {
    const r = check(fixture(components, []), '--offline');
    assert.equal(r.status, 1, components);
    assert.match(r.stderr, message);
  }
});

test('offline, a manifest with a duplicate component or a repository named twice fails the check', () => {
  const widget = MANIFEST.repositories[0];
  const twice = check(fixture('—', [], { ...MANIFEST, repositories: [widget, widget] }), '--offline');
  assert.equal(twice.status, 1);
  assert.match(twice.stderr, /Invalid\/duplicate repository ID: widget/);
  const alias = { ...widget, id: 'gadget' };
  const same = check(fixture('—', [], { ...MANIFEST, repositories: [widget, alias] }), '--offline');
  assert.equal(same.status, 1);
  assert.match(same.stderr, /one unique ID/);
  const bad = check(fixture('—', [], { ...MANIFEST, repositories: [{ ...widget, id: 'Widget' }] }), '--offline');
  assert.match(bad.stderr, /Invalid\/duplicate repository ID: Widget/);
});

test('offline, a coordinator record that links an unknown component fails the check', () => {
  const r = check(fixture('ghost:F-001', []), '--offline');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /coordinator:F-001: unknown component ghost/);
});
