// B-056: what the derived closing (derived-closing.mjs) may prove by itself. A step closes by script only when its own
// text names a test and nothing in it asks for a person (readable), and GitHub shows that test on main, changed by a
// pull request of the step, with CI green on the pull request and on main at its merge (prove). Everything else stays
// open and says who checks it: the owner, or an independent reader. Leaning toward open is right; a false closing is not.
import { execFileSync } from 'node:child_process';

const OWNER = 'the owner';
const READER = 'an independent reader';

const TEST_FILE = /(?:[\w@.-]+\/)*[\w@.-]+\.(?:test|spec|browser|e2e)\.[cm]?[jt]sx?\b/g;
// The date of the owner's request says where a step comes from; what was asked stays and is read like any other line.
const ASKED = /^(?:The )?owner,? (?:on )?\d{4}-\d{2}-\d{2}(?: in chat)?(?=:)/i;
const AUTOMATED = /\b(?:unit and )?browser (?:tests?|jobs?|groups?|specs?)\b|\btest:browser\b|\bscreen readers?\b/gi;
const PERSON =
  /🧑|\b(?:owner|human|devices?|visual(?:ly)?|manual(?:ly)?|i?phones?|ipad|android|pixel|real|live|screen|screenshots?|pictures?|side-by-side|pointer|browser|mocks?|looks?|looked|eyes?|by hand|hardware|touch|person|someone|compar(?:e[ds]?|ing|isons?)|as before)\b/i;
// Among those, what only the owner can give: his word or his hands. The rest an independent reader can look at.
const HIS =
  /🧑|\bowner(?:'s|’s)? (?:\w+ ){0,3}?(?:looks?|sees?|checks?|confirms?|approves?|answers?|decides?|decision|question|runs?|tries|opens?|replies)\b|\b(?:seen|confirmed|approved|checked|tried) by the owner\b|\b(?:real|his) (?:i?phone|ipad|device|printer)\b|\bby hand\b/i;
const SECURITY =
  /\b(?:secur\w*|secrets?|credentials?|passwords?|encrypt\w*|(?:un)?auth(?:entic|ori[sz])\w*|oauth|permissions?|privacy|private data|sandbox\w*|vulnerab\w*|signatures?|unsigned|attack\w*|(?:access|api|bot|write|read|session|index|bearer|github) tokens?|xss|csrf|csp)\b/i;
// What a note says is finished, or is left to CI, which prove() reads.
const FINISHED =
  /\bnothing is left to (?:check|do|show)\b|\b0 h remain\b|\bleft: (?:the )?(?:merge(?: on green CI)?|CI)\.?$/gi;
// A dated note is the builder's or a reader's own word on what was and was not done.
const DATED = /^\d{4}-\d{2}-\d{2}/;
const UNDONE =
  /\b(?:not|never|nobody|no one|unverified|untested|missing|pending|remains?|remaining|still|left|later|waits?|waiting|needs?|open|partly|partial|blocked|reverted|superseded|replaced|failed|until|once|follow-up|to be)\b/i;

/** A line without the words that say it is finished, or that only CI is left. */
export const unfinished = (line) => line.replace(FINISHED, '');
const text = (v) => (Array.isArray(v) ? v : [v]).filter((x) => typeof x === 'string');
const first = (lines, pattern) => lines.map((l) => pattern.exec(l)?.[0]).find(Boolean);

/** What a task file says, for its record's priority: { tests } when a script can check it, else { skip, who }. */
export function readable(task, { priority } = {}) {
  const lines = [...text(task.validation), ...text(task.acceptance)];
  const plain = [task.title, task.goal, ...lines]
    .filter(Boolean)
    .map((l) => l.replace(ASKED, '').replace(TEST_FILE, '').replace(AUTOMATED, ''));
  if (task.ownerKind) return { skip: `an owner ${task.ownerKind}`, who: OWNER };
  const person = first(plain, PERSON);
  if (person)
    return {
      skip: `its text names something a person sees, says or uses ("${person}")`,
      who: first(plain, HIS) ? OWNER : READER,
    };
  if (!/^P[2-9]$/.test(priority ?? ''))
    return { skip: `its record is ${priority ?? 'of no known priority'}`, who: READER };
  const guarded = first([...plain, ...text(task.areas), ...text(task.category)], SECURITY);
  if (guarded) return { skip: `it touches security ("${guarded}")`, who: READER };
  const undone = first(lines.filter((l) => DATED.test(l)).map(unfinished), UNDONE);
  if (undone) return { skip: `a note may say something was not checked or is left ("${undone}")`, who: READER };
  const tests = [...new Set(lines.flatMap((l) => l.match(TEST_FILE) ?? []))];
  return tests.length ? { tests } : { skip: 'it names no test file', who: READER };
}

const same = (path, file) => path === file || (!file.includes('/') && path.endsWith(`/${file}`));

/** Whether GitHub shows what the step's text promises: { proved: tests }, else { skip, who }. `tree` is main's files. */
export async function prove({ ownerName, prs, tests, tree, github }) {
  const open = (skip) => ({ skip, who: READER });
  if (!tree) return open('the files on main could not be read');
  const gone = tests.find((f) => ![...tree].some((path) => same(path, f)));
  if (gone) return open(`${gone} is not on main`);
  const changed = [];
  for (const { number } of prs) {
    const pr = await github.pr(ownerName, number);
    if (pr.state !== 'merged') return open(`#${number} is not merged`);
    if (pr.ci !== 'success') return open(`#${number} merged with ${pr.ci ? `its CI at ${pr.ci}` : 'no CI result'}`);
    const main = await github.mainCi(ownerName, pr.sha);
    const enough = main === 'without browser tests' && !tests.some((f) => /\bbrowser\b|\be2e\b/.test(f));
    if (main !== 'success' && !enough) return open(`CI on main at the merge of #${number}: ${main}`);
    changed.push(...pr.files);
  }
  if (!tests.some((f) => changed.some((path) => same(path, f))))
    return open(`none of its pull requests changed ${tests.length > 1 ? 'the tests' : 'the test'} it names`);
  return { proved: tests };
}

const BAD = new Set(['failure', 'timed_out', 'action_required', 'startup_failure']);
const CI = '.github/workflows/ci.yml';

/** The commit that brought `sha` to main in a clone: itself, or the train's merge, which is the one CI ran on. */
export function landedAs(clone, sha) {
  const commits = (...args) =>
    execFileSync('git', ['-C', clone, 'rev-list', ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
      .trim()
      .split('\n');
  const main = new Set(commits('--first-parent', 'main'));
  if (main.has(sha)) return sha;
  return commits('--ancestry-path', `${sha}..main`).findLast((c) => main.has(c)) ?? sha;
}

/**
 * The proof's reads of GitHub, with the read-only token: each pull request and commit asked once. `landed(ownerName,
 * sha)` gives the commit of main a merge arrived with (landedAs, from the service's clone).
 */
export function closingReader({ token, fetch = globalThis.fetch, landed = (ownerName, sha) => sha }) {
  const get = async (ownerName, path) => {
    const response = await fetch(`https://api.github.com/repos/${ownerName}/${path}`, {
      headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      signal: AbortSignal.timeout(60000),
    });
    if (!response.ok) throw Error(`GitHub returned HTTP ${response.status} for GET ${path.split('?')[0]}`);
    return response.json();
  };
  const kept = new Map();
  const once = (key, read) => {
    if (!kept.has(key)) kept.set(key, read());
    return kept.get(key);
  };
  const pages = async (ownerName, path, rows) => {
    const all = [];
    for (let page = 1; ; page++) {
      const got = rows(await get(ownerName, `${path}?per_page=100&page=${page}`)) ?? [];
      all.push(...got);
      if (got.length < 100) return all;
    }
  };
  return {
    tree: async (ownerName, sha) => {
      const got = await get(ownerName, `git/trees/${sha}?recursive=1`);
      return got.truncated ? null : new Set(got.tree.filter((f) => f.type === 'blob').map((f) => f.path));
    },
    pr: (ownerName, number) =>
      once(`${ownerName}#${number}`, async () => {
        const pr = await get(ownerName, `pulls/${number}`);
        if (!pr.merged_at) return { state: pr.state, ci: null, sha: null, files: [] };
        const runs = await pages(ownerName, `commits/${pr.head.sha}/check-runs`, (b) => b.check_runs);
        const files = await pages(ownerName, `pulls/${number}/files`, (b) => b);
        const bad = runs.find((r) => BAD.has(r.conclusion) || r.conclusion === 'cancelled')?.conclusion;
        const running = runs.some((r) => r.status !== 'completed') && 'pending';
        const ci = runs.length ? running || bad || 'success' : null;
        return {
          state: 'merged',
          ci,
          sha: landed(ownerName, pr.merge_commit_sha),
          files: files.map((f) => f.filename),
        };
      }),
    // The run the merge itself started: a later one may have had only records to check.
    mainCi: (ownerName, sha) =>
      once(`${ownerName}@${sha}`, async () => {
        const { workflow_runs: runs } = await get(
          ownerName,
          `actions/runs?head_sha=${sha}&event=push&branch=main&per_page=100`,
        );
        const own = runs.filter((r) => r.path?.split('@')[0] === CI);
        const called = runs.filter((r) => r.referenced_workflows?.some((w) => w.path?.includes(`/${CI}@`)));
        const ci = own.length ? own : called;
        if (!ci.length) return 'none';
        if (ci.some((r) => r.status !== 'completed')) return 'pending';
        if (ci.some((r) => r.conclusion !== 'success') || runs.some((r) => BAD.has(r.conclusion))) return 'failure';
        return own.length ? 'success' : 'without browser tests';
      }),
  };
}
