// B-056: what the derived closing (derived-closing.mjs) may prove by itself. A step closes by script only when each line
// of its acceptance is matched by something the script can look at: the name of a test in a file the step names, or
// nothing but named files (readable), and GitHub shows those tests on main and in the step's own merge, green on the pull
// request and on main (prove). There is no list of words that keep a step open: a line nobody can match does. The rest
// stays open and says who checks it: the owner, or an independent reader.
import { execFileSync } from 'node:child_process';

const OWNER = 'the owner';
const READER = 'an independent reader';

const TEST_FILE = /(?:[\w@.-]+\/)*(?:[\w@.-]+\.(?:test|spec|browser|e2e)|test-[\w@.-]+)\.[cm]?[jt]sx?\b/g;
const FILES = String.raw`\x60?${TEST_FILE.source}\x60?(?:(?:, and |, | and )\x60?${TEST_FILE.source}\x60?)*`;
// A line that only names the step's tests: "Tests: a.test.mjs and b.test.mjs, committed failing first", also dated.
const NAMES = new RegExp(
  String.raw`^(?:\d{4}-\d{2}-\d{2}, (?:implemented|built)[:,]? )?(?:(?:a )?failing (?:browser )?tests? first:? |(?:(?:unit|browser) )?tests?(?:, failing first)?: )?\(?${FILES}\)?(?:, (?:committed )?failing first)?\.?$`,
  'i',
);
// A line that says what a test proves and where, as the harness writes it: "An empty row is dropped. Test: a.test.mjs".
const PLACED = new RegExp(String.raw`(?:\. Tests?: |: ?| \()${FILES}\)?\.?$`);
// The checks CI runs, which prove() reads.
const CHECK =
  /^(?:CI|npm test|npm run (?:build|lint|test|check:[\w:-]+|test:(?:tools|browser|e2e))|The checks in AGENTS\.md, "Checks before you finish"; CI)\.?$/;
// Two more reasons to ask a reader, and whom: they never let a step close, the lines above do.
const AUTOMATED = /\b(?:unit and )?browser (?:tests?|jobs?|groups?|specs?)\b|\btest:browser\b|\bscreen readers?\b/gi;
const PERSON =
  /🧑|\b(?:owner|human|devices?|visual(?:ly)?|manual(?:ly)?|i?phones?|ipad|android|pixel|real|live|screen|screenshots?|pictures?|side-by-side|pointer|browser|mocks?|looks?|looked|eyes?|by hand|hardware|touch|person|someone|compar(?:e[ds]?|ing|isons?)|as before)\b/i;
const HIS =
  /🧑|\bowner(?:'s|’s)? (?:\w+ ){0,3}?(?:looks?|sees?|checks?|confirms?|approves?|answers?|decides?|decision|question|runs?|tries|opens?|replies)\b|\b(?:seen|confirmed|approved|checked|tried) by the owner\b|\b(?:real|his) (?:i?phone|ipad|device|printer)\b|\bby hand\b/i;
const SECURITY =
  /\b(?:secur\w*|secrets?|credentials?|passwords?|encrypt\w*|(?:un)?auth(?:entic|ori[sz])\w*|oauth|log ?ins?|permissions?|rights|privacy|private data|sandbox\w*|vulnerab\w*|advisor(?:y|ies)|cve|ghsa|signatures?|unsigned|attack\w*|leak\w*|tokens?|trusted publishing|xss|csrf|csp)\b/i;

const text = (v) => (Array.isArray(v) ? v : [v]).filter((x) => typeof x === 'string');
const first = (lines, pattern) => lines.map((l) => pattern.exec(l)?.[0]).find(Boolean);
const plain = (name) => name.replaceAll('`', '').replace(/\s+/g, ' ').trim().replace(/\.$/, '').toLowerCase();

/**
 * What a task file says, with its record's priority and text: { tests, claims } when a script can check it (each claim
 * must be the name of a test in one of the files), else { skip, who }.
 */
export function readable(task, { priority, record } = {}) {
  // Evidence is read like acceptance: a dated line there can say what is left as well.
  const acceptance = [...text(task.acceptance), ...(task.evidence ?? []).map((e) => String(e?.text ?? ''))];
  const lines = [...acceptance, ...text(task.validation)];
  const kind = task.effort?.ownerKind ?? task.ownerKind;
  if (kind) return { skip: `an owner ${kind}`, who: OWNER };
  const said = [task.title, task.goal, ...lines]
    .filter(Boolean)
    .map((l) => l.replace(TEST_FILE, '').replace(AUTOMATED, ''));
  const person = first(said, PERSON) ?? first(said, HIS);
  if (person)
    return {
      skip: `its text names something a person sees, says or uses ("${person}")`,
      who: first(said, HIS) ? OWNER : READER,
    };
  if (!/^P[2-9]$/.test(priority ?? ''))
    return { skip: `its record is ${priority ?? 'of no known priority'}`, who: READER };
  if (!record) return { skip: 'its record could not be read', who: READER };
  const guarded = first([...said, ...text(task.areas), ...text(task.category), record], SECURITY);
  if (guarded) return { skip: `it or its record touches security ("${guarded}")`, who: READER };
  const tests = [...new Set(lines.flatMap((l) => l.match(TEST_FILE) ?? []))];
  if (!tests.length) return { skip: 'it names no test file', who: READER };
  const other = text(task.validation).find((l) => !NAMES.test(l) && !CHECK.test(l));
  if (other) return { skip: `a script cannot look at its check "${other}"`, who: READER };
  const claims = acceptance.filter((l) => !NAMES.test(l)).map((l) => l.replace(PLACED, ''));
  if (!claims.length) return { skip: 'no line of its acceptance says what its test proves', who: READER };
  return { tests, claims };
}

// A lock file decides what every install runs.
const LOCK =
  /(?:^|\/)(?:package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.ya?ml|bun\.lockb|go\.sum|Package\.resolved|[^/]*\.lock)$/;
/** A path as words, so that src/authToken.ts reads "src auth Token ts". */
const words = (path) => path.replace(/([a-z\d])(?=[A-Z])/g, '$1 ').replace(/[/._-]+/g, ' ');
const guardedPath = (path) => SECURITY.exec(words(path))?.[0] ?? /\bauth\b/i.exec(words(path))?.[0];

const SKIP = String.raw`(?:skip\w*|todo|fixme|runIf|only|x(?:it|test|describe))`;
const SKIPS = new RegExp(String.raw`[.{,(]\s*${SKIP}\s*[(:,}.]`);
const FUNCTION = String.raw`(?:async )?(?:function\b|\([^()]*\) =>|\w+ =>)`;
const TEST = new RegExp(String.raw`^( *)(?:test|it)\(\s*(['"])((?:\\.|(?!\2)[^\\\n])*)\2,\s*${FUNCTION}`, 'gm');
const GROUP = new RegExp(String.raw`^ *(?:test\.)?describe\((['"])(?:\\.|(?!\1)[^\\\n])*\1, ${FUNCTION} \{$`);

// Every line around the one that starts at `at` is the head of a plain group, and nothing decides before it there.
function always(code, at, indent) {
  const lines = code.slice(0, at).split('\n').slice(0, -1);
  let depth = indent;
  while (depth > 0) {
    const line = lines.pop();
    if (line === undefined) return false;
    if (!line.trim()) continue;
    const here = line.length - line.trimStart().length;
    if (here === depth && /^\s*(?:if|for|while|switch|return|throw|try|do)\b/.test(line)) return false;
    if (here >= depth) continue;
    if (!GROUP.test(line)) return false;
    depth = here;
  }
  const before = lines.findLast((line) => line.trim());
  return !before || /[;}]$|^import /.test(before.trimEnd()) || GROUP.test(before);
}

/**
 * The names of the tests a file plainly runs, as `plain` writes them (B-056): a literal name followed by its function,
 * at the top or in plain groups. A file with any form of skip, a way out, or text that cannot be told from code gives none.
 */
export function testNames(source) {
  let odd = false;
  // comments go, and so does what stands in a template; the names in plain quotes stay
  const code = (source ?? '').replace(
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|`/g,
    (part) => {
      if (part === '`') odd = true;
      return /^['"]/.test(part) ? part : part[0] === '`' ? '``' : '';
    },
  );
  const bare = code.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''");
  const skipped = SKIPS.test(source ?? '') || new RegExp(String.raw`\b${SKIP}\b`).test(bare);
  if (odd || skipped || /\bprocess\s*\.\s*exit\b/.test(bare)) return new Set();
  const found = [...code.matchAll(TEST)].filter((m) => always(code, m.index, m[1].length));
  return new Set(found.map((m) => plain(m[3].replace(/\\(.)/g, '$1'))));
}

const same = (path, file) => path === file || (!file.includes('/') && path.endsWith(`/${file}`));

/**
 * Whether GitHub shows what the step's text promises: { proved: tests }, else { skip, who }. `tree` is main's files,
 * `read(path, sha)` a file's text at main (no sha) or at a commit.
 */
export async function prove({ ownerName, prs, tests, claims, tree, github, read }) {
  const open = (skip) => ({ skip, who: READER });
  if (!tree) return open('the files on main could not be read');
  const paths = tests.map((f) => [...tree].filter((path) => same(path, f)));
  const gone = tests.find((f, i) => !paths[i].length);
  if (gone) return open(`${gone} is not on main`);
  const several = tests.find((f, i) => paths[i].length > 1);
  if (several) return open(`more than one file on main is called ${several}`);
  const merged = new Set();
  let changed = false;
  for (const { number } of prs) {
    const pr = await github.pr(ownerName, number);
    if (pr.state !== 'merged') return open(`#${number} is not merged`);
    if (pr.ci !== 'success') return open(`#${number} merged with ${pr.ci ? `its CI at ${pr.ci}` : 'no CI result'}`);
    const rights = pr.files.find((f) => f.startsWith('.github/'));
    if (rights) return open(`#${number} changed ${rights}, which runs with the repository's rights`);
    const lock = pr.files.find((f) => LOCK.test(f));
    if (lock) return open(`#${number} changed ${lock}, a lock file`);
    if (!pr.title) return open(`the title of #${number} could not be read`);
    const guarded = SECURITY.exec(pr.title)?.[0] ?? pr.files.map(guardedPath).find(Boolean);
    if (guarded) return open(`#${number} touches security ("${guarded}")`);
    const main = await github.mainCi(ownerName, pr.sha);
    const enough = main === 'without browser tests' && !tests.some((f) => /\bbrowser\b|\be2e\b/.test(f));
    if (main !== 'success' && !enough) return open(`CI on main at the merge of #${number}: ${main}`);
    // The tests this merge brought or changed, as they were when main ran them.
    for (const [path] of paths)
      if (pr.files.includes(path)) for (const name of testNames(await read(path, pr.sha))) merged.add(name);
    if (paths.some(([path]) => pr.files.includes(path))) changed = true;
  }
  if (!changed)
    return open(`none of its pull requests changed ${tests.length > 1 ? 'the tests' : 'the test'} it names`);
  const now = new Set();
  for (const [path] of paths) for (const name of testNames(await read(path))) now.add(name);
  const unmatched = claims.find((c) => !now.has(plain(c)) || !merged.has(plain(c)));
  if (unmatched) return open(`no test it names is called "${unmatched}"`);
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
          title: pr.title,
          files: files.flatMap((f) => [f.filename, f.previous_filename]).filter(Boolean),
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
