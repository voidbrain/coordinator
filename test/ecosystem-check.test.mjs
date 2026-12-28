// F-061-T05: the links file against each project's own files, on invented repositories.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ecosystemDifferences } from '../src/ecosystem.mjs';

const manifest = {
  id: 'hub',
  label: 'Hub',
  repositories: [
    { id: 'rules', label: 'Rules' },
    { id: 'ui', label: 'Ui' },
    { id: 'app', label: 'App' },
    { id: 'tool', label: 'Tool' },
  ],
  sharedAssets: [{ id: 'ui', component: 'ui', kind: 'ui', package: '@x/ui', skips: [] }],
};
const meanings = { rules: 'Rules gives its rules', screens: 'Ui builds the screens', asks: 'One asks another' };
const link = (from, to, meaning, more = { works: true }) => ({ from, to, meaning, ...more });
const repo = ({ harness = true, deps = {} } = {}) => ({
  harness: harness ? '{"version":"1.0.0"}' : null,
  pkgs: [JSON.stringify({ dependencies: deps })],
});
const diff = (links, files) => ecosystemDifferences({ manifest, links: { meanings, links }, files });
const all = {
  hub: repo(),
  rules: repo(),
  ui: repo(),
  app: repo({ deps: { '@x/ui': '1.0.0' } }),
  tool: repo({ deps: { '@x/ui': '1.0.0' } }),
};
const agreed = [
  ...['hub', 'ui', 'app', 'tool'].map((p) => link('rules', p, 'rules')),
  link('ui', 'app', 'screens'),
  link('ui', 'tool', 'screens'),
  link('app', 'tool', 'asks'),
];

test('files that agree with the links give no difference', () => {
  assert.deepEqual(diff(agreed, all), []);
});

test('a link said to work that the files do not show is named', () => {
  const files = { ...all, tool: repo({ harness: false, deps: { '@x/ui': '1' } }), app: repo() };
  assert.deepEqual(diff(agreed, files), [
    "rules to tool, rules: the link works, but Tool's .harness.json does not show it",
    "ui to app, screens: the link works, but App's package.json does not show it",
  ]);
});

test('what the files show that is missing or still planned is named', () => {
  const links = [
    link('rules', 'hub', 'rules'),
    link('rules', 'ui', 'rules'),
    link('rules', 'app', 'rules'),
    link('rules', 'tool', 'rules', { works: false, needs: 'tool:F-001-T01' }),
    link('ui', 'app', 'screens', { works: false, note: 'later' }),
  ];
  assert.deepEqual(diff(links, all), [
    "rules to tool, rules: Tool's .harness.json shows it, but the link is still planned",
    "ui to app, screens: App's package.json shows it, but the link is still planned",
    "ui to tool, screens: Tool's package.json shows it, but the links file does not have it",
  ]);
});

test('a package that only a part of the project depends on counts (review of #520)', () => {
  const app = { ...repo(), pkgs: ['{"workspaces":["apps/*"]}', '{"devDependencies":{"@x/ui":"1.0.0"}}'] };
  assert.deepEqual(diff(agreed, { ...all, app }), []);
});

test('a package file that is not valid JSON leaves the project unknown', () => {
  const files = { ...all, app: { ...repo(), pkgs: ['{'] } };
  assert.deepEqual(diff(agreed, files), ['App could not be read, so its links are unknown']);
});

test('a planned link may say that the package is already installed, and is held to it', () => {
  const planned = { works: false, needs: 'app:F-001-T01', installed: true };
  const links = agreed.map((l) =>
    l.to === 'app' && l.meaning === 'screens' ? link('ui', 'app', 'screens', planned) : l,
  );
  assert.deepEqual(diff(links, all), []);
  assert.deepEqual(diff(links, { ...all, app: repo() }), [
    "ui to app, screens: the link says it is installed, but App's package.json does not show it",
  ]);
});

test('an unreadable repository is unknown, never fine', () => {
  const files = { ...all, app: null };
  assert.deepEqual(diff(agreed, files), ['App could not be read, so its links are unknown']);
});

test('a project and the file must list each other', () => {
  const out = diff(
    agreed.filter((l) => l.from !== 'app' && l.to !== 'app'),
    all,
  );
  assert.ok(out.includes('App is in .solution.json but in no link'));
});
