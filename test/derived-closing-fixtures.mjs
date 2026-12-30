// What the derived closing's tests share: an invented index cache, task files and a fake GitHub (no network).
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { dailyBotPrs as daily } from '../src/derived-closing.mjs';
import { write } from '../tools/backlog-index.mjs';

export const step = (repo, id, status, extra = {}) => ({
  repo,
  id,
  parent: id.slice(0, 5),
  title: `Invented ${id}`,
  status,
  owner_kind: null,
  agent_hours: 0,
  owner_hours: null,
  file: `docs/work/tasks/${id}.json`,
  category: 'code',
  ...extra,
});
export const pr = (repo, item, number, state, ci, merged_at = state === 'merged' ? '2026-12-14T10:00:00Z' : null) => ({
  repo,
  item,
  number,
  state,
  merged_at,
  ci,
  file: `docs/work/tasks/${item}.json`,
});
const record = (repo, id) => ({
  repo,
  id,
  kind: 'feature',
  title: `Invented ${id}`,
  status: 'open',
  priority: '🔶 P2',
  file: `docs/work/records/${id}.json`,
  archived: 0,
});
const source = (repo) => ({
  repo,
  owner_name: `example/${repo}`,
  ref: 'main',
  commit_sha: 'a'.repeat(40),
  read_at: '2026-12-15T09:00:00.000Z',
  layout: 'source-owned',
});

export function cache(t) {
  const dir = mkdtempSync(join(tmpdir(), 'derived closing '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const db = join(dir, 'index.sqlite');
  write(db, 'alpha', source('alpha'), {
    records: [record('alpha', 'F-001')],
    steps: [
      step('alpha', 'F-001-T01', 'implemented'), // merged, green: closable
      step('alpha', 'F-001-T02', 'implemented'), // two PRs, both merged green: closable
      step('alpha', 'F-001-T03', 'planned'), // not implemented
      step('alpha', 'F-001-T04', 'implemented', { owner_kind: 'procedure' }), // the owner's
      step('alpha', 'F-001-T05', 'implemented', { category: 'owner-check' }),
      step('alpha', 'F-001-T06', 'implemented'), // CI failed
      step('alpha', 'F-001-T07', 'implemented'), // CI pending
      step('alpha', 'F-001-T08', 'implemented'), // one merged, one still open
      step('alpha', 'F-001-T09', 'implemented'), // no PR named
      step('alpha', 'F-001-T10', 'closed'),
      step('alpha', 'F-001-T11', 'implemented', { category: 'night-run' }),
      step('alpha', 'F-001-T12', 'implemented'), // CI unknown
      step('alpha', 'F-001-T13', 'implemented'), // its PR closed without merging
    ],
    depends_on: [],
    prs: [
      pr('alpha', 'F-001-T01', 7, 'merged', 'success'),
      pr('alpha', 'F-001-T02', 8, 'merged', 'success'),
      pr('alpha', 'F-001-T02', 9, 'merged', 'success', '2026-12-15T08:00:00Z'),
      pr('alpha', 'F-001-T04', 10, 'merged', 'success'),
      pr('alpha', 'F-001-T05', 11, 'merged', 'success'),
      pr('alpha', 'F-001-T06', 12, 'merged', 'failure'),
      pr('alpha', 'F-001-T07', 13, 'merged', 'pending'),
      pr('alpha', 'F-001-T08', 14, 'merged', 'success'),
      pr('alpha', 'F-001-T08', 15, 'open', null),
      pr('alpha', 'F-001-T10', 16, 'merged', 'success'),
      pr('alpha', 'F-001-T11', 17, 'merged', 'success'),
      pr('alpha', 'F-001-T12', 18, 'merged', null),
      pr('alpha', 'F-001-T13', 19, 'closed', 'success', null),
    ],
    problems: [],
  });
  write(db, 'beta', source('beta'), {
    records: [record('beta', 'B-002')],
    steps: [step('beta', 'B-002-T01', 'implemented'), step('beta', 'B-002-T02', 'planned')],
    depends_on: [],
    prs: [pr('beta', 'B-002-T01', 3, 'merged', 'success')],
    problems: [],
  });
  return db;
}

// The PRs each task file names on main, as the cache read them.
const NAMED = { 'F-001-T01': [7], 'F-001-T02': [8, 9], 'B-002-T01': [3] };
export const task = (id, extra = {}) =>
  JSON.stringify(
    {
      version: 1,
      id,
      parent: id.slice(0, 5),
      title: `Invented ${id}`,
      status: 'implemented',
      acceptance: ['Invented acceptance: test/invented.test.mjs', '2026-12-14, implemented: test/invented.test.mjs'],
      validation: ['npm run check:fast', 'npm test', 'CI'],
      effort: { size: 'small', estimate: '1 h', agentHours: 1 },
      category: 'code',
      prs: (NAMED[id] ?? [7]).map((n) => ({ pr: n, note: 'implements' })),
      ...extra,
    },
    null,
    2,
  ) + '\n';

// What main holds beside the task files: the test the steps name, and every step's record (its text and its title).
const MAIN = {
  'test/invented.test.mjs': [
    "test('Invented acceptance', () => {});",
    "test('An empty row is dropped', () => {});",
    '',
  ].join('\n'),
};
const onMain = (path) =>
  MAIN[path] ??
  (/^docs\/work\/records\/.*\.json$/.test(path)
    ? JSON.stringify({ title: 'An invented record' })
    : /^docs\/work\/records\/.*\.md$/.test(path)
      ? '# An invented record\n\n## Issue\n\nThe invented table keeps empty rows.\n'
      : null);

export function fakeGitHub({ existing = [], openBot = [], conflict = false } = {}) {
  const calls = { opened: [], read: [], pushed: [], closed: [], described: [] };
  const files = new Map();
  return {
    calls,
    files,
    head: async (ownerName) => `${ownerName.length}`.padStart(40, 'c'),
    readFile: async (ownerName, path, sha) => {
      if (!MAIN[path]) calls.read.push({ ownerName, path, sha }); // the test is also read at its merge
      return files.get(`${ownerName}:${path}`) ?? onMain(path);
    },
    findPr: async (ownerName, branch) =>
      existing.includes(`${ownerName}:${branch}`) ||
      calls.opened.some((o) => `${o.ownerName}:${o.branch}` === `${ownerName}:${branch}`)
        ? { number: 99, state: 'open' }
        : null,
    openBotPr: async (ownerName) =>
      openBot.includes(ownerName) ? { number: 98, branch: 'bot/close-steps-2026-12-15' } : null,
    conflicts: async () => conflict,
    // B-056: what an open closing branch holds beside main: the files it changes, and the commits the bot did not make.
    onBranch: async () => ({ files: [], others: [] }),
    describePr: async (input) => calls.described.push(input),
    closePr: async (input) => calls.closed.push({ ...input, after: calls.opened.length }),
    openPr: async (input) => {
      calls.opened.push(input);
      return { number: 100 + calls.opened.length, url: `https://example.invalid/pr/${100 + calls.opened.length}` };
    },
    // B-036: the client's second write, naming the opened PR on the bot branch.
    pushFiles: async (input) => calls.pushed.push(input),
  };
}
// B-056: the proof's reader: every pull request merged green with the named test in it, main green at its merge.
export const fakeProof = ({ main = 'success', pr: answer = {} } = {}) => ({
  tree: async () => new Set(['test/invented.test.mjs']),
  pr: async () => ({
    state: 'merged',
    ci: 'success',
    sha: 'e'.repeat(40),
    title: 'An invented change',
    files: ['test/invented.test.mjs'],
    ...answer,
  }),
  mainCi: async () => main,
});
/** The daily closing with a proof that finds everything (B-056), unless the test gives its own. */
export const dailyBotPrs = (o) => daily({ proof: fakeProof(), ...o });
export const LIST = [
  { repo: 'alpha', ownerName: 'example/alpha' },
  { repo: 'beta', ownerName: 'example/beta' },
  { repo: 'gamma', ownerName: 'example/gamma' },
];
