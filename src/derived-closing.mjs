// F-034-T02 (S10): derived step closing. From the live index cache, a step that reads implemented, is no owner step,
// is agent work (code, docs, research or no category) and whose every named PR merged on green CI is proposed closed.
// Once a day the service opens one batched bot PR per repository that closes those steps in their task files; it
// never merges: the PR lands through the usual review and checks. The cache stays read-only; git stays the truth, so
// each task file is read again from main and left open when it changed. Writing needs the separate write token or
// GitHub App of the owner step F-034-T03: `githubWriter({ token })` is the only place that uses it.
import { DatabaseSync } from 'node:sqlite';
import { branchChanges, leftAlone, MADE_BY } from './closing-branch.mjs';
import { prove, readable } from './closing-proof.mjs';
import { lastOpen, recordsOfSteps } from './closing-record.mjs';

const AGENT_WORK = new Set(['code', 'docs', 'research']);
// A validation or acceptance line that needs a person, a device or a look is not automated acceptance (review of
// #435): leaning toward leaving a step open is fine, a sweep or a person closes it.
const MANUAL =
  /🧑|\b(owner|human|device|visual|manual|i?phone|ipad|android|pixel|real|screen|screenshots?|side-by-side|pointer|browser|mock|look|eyes?|by hand|hardware)\b/i;
// B-035: an acceptance line measured after a date or release, or checked in the live folder or service, is not
// proven by a green merge; a step a closing sweep kept implemented waits for a PR merged after that dated note.
const LATER = /\bSuccess,|\b(?:a|one|two|three|\d+) (?:days?|weeks?|months?) after\b/i;
const LIVE =
  /\blive (?:folder|rerun|check)\b|\bin the live\b(?! index)|\b(?:live|running|installed) service\b|\bafter the (?:live \w+|service|app|base)['’]s (?:update|restart|install)/i;
// B-045: a run of each kind is an open condition a merge cannot prove. A note that something is left is one too, until
// a later line gives it: "2026-12-15, shown: …" or "…, the full run that was still to show: …".
const EACH = /\bCI runs? of each\b/i;
const LEFT =
  /\b(?:left open|open|left):(?! nothing\b)|(?<!\bnothing (?:is )?)\b(?:still|left) to (?:show|check|do)\b|\bleft open for\b|\bstays open\b|\b(?:not|no\b[^.:;]*) (?:yet )?(?:been )?(?:shown|seen)\b/i;
const GIVEN = /^\d{4}-\d{2}-\d{2}, shown:|\bthat (?:was|were) still to show:/i;
/** True when more was left than later lines gave, read in order. */
const somethingLeft = (lines) =>
  lines.reduce((left, line) => {
    if (LEFT.test(line.replace(GIVEN, ''))) return left + 1;
    return GIVEN.test(line) ? Math.max(0, left - 1) : left;
  }, 0) > 0;
const KEPT = /^(\d{4}-\d{2}-\d{2})(?:, | \(closing sweep #\d+\): )kept implemented\b/;
const BOT = 'bot/close-steps-';
const day = (iso) => String(iso ?? '').slice(0, 10);
const list = (words) => new Intl.ListFormat('en', { type: 'conjunction' }).format(words);
const plural = (n) => `${n} step${n === 1 ? '' : 's'}`;

/**
 * The steps the cache proposes closed: [{ repo, id, file, prs: [{ number, merged_at }] }], by repository and id. B-056:
 * `unread` takes in those with a merged PR whose CI the index never read, which the proof asks for, and gives each its
 * record's priority and file.
 */
export function closable(db, { unread = false } = {}) {
  const d = new DatabaseSync(db, { readOnly: true });
  try {
    const steps = d
      .prepare("SELECT repo, id, file, category FROM steps WHERE status = 'implemented' AND owner_kind IS NULL")
      .all()
      .filter((s) => s.category === null || AGENT_WORK.has(s.category));
    const prs = d.prepare('SELECT number, state, merged_at, ci FROM prs WHERE repo = ? AND item = ? ORDER BY number');
    const record = d.prepare(
      'SELECT r.priority, r.file FROM steps s JOIN records r ON r.repo = s.repo AND r.id = s.parent WHERE s.repo = ? AND s.id = ?',
    );
    const recordOf = (r) => ({ priority: /P\d/.exec(r?.priority)?.[0], record: r?.file });
    const green = (p) => p.state === 'merged' && (p.ci === 'success' || (unread && p.ci === null));
    return steps
      .map((s) => ({ ...s, rows: prs.all(s.repo, s.id) }))
      .filter((s) => s.rows.length && s.rows.every(green))
      .map((s) => ({
        repo: s.repo,
        id: s.id,
        file: s.file,
        prs: s.rows.map((p) => ({ number: p.number, merged_at: p.merged_at })),
        ...(unread ? recordOf(record.get(s.repo, s.id)) : {}),
      }))
      .sort((a, b) => (a.repo === b.repo ? a.id.localeCompare(b.id) : a.repo.localeCompare(b.repo)));
  } finally {
    d.close();
  }
}

/**
 * F-067-T07: the planned, ready or implemented steps that wait on a step of another repository the cache reads as closed or
 * verified there: [{ repo, id, file, met: ['repo:ID', …] }]. Whether a step already records it is read from main.
 */
export function metExternal(db) {
  const d = new DatabaseSync(db, { readOnly: true });
  try {
    const status = d.prepare('SELECT status FROM steps WHERE repo = ? AND id = ?');
    const found = new Map();
    for (const s of d
      .prepare("SELECT repo, id, file FROM steps WHERE status IN ('planned', 'ready', 'implemented')")
      .all()) {
      const rows = d.prepare('SELECT target FROM depends_on WHERE repo = ? AND item = ?').all(s.repo, s.id);
      const met = rows
        .map((r) => r.target)
        .filter((target) => {
          const [repo, id] = target.split(':');
          return id && repo !== s.repo && ['closed', 'verified'].includes(status.get(repo, id)?.status);
        });
      if (met.length) found.set(`${s.repo}:${s.id}`, { ...s, met });
    }
    return [...found.values()].sort((a, b) =>
      a.repo === b.repo ? a.id.localeCompare(b.id) : a.repo.localeCompare(b.repo),
    );
  } finally {
    d.close();
  }
}

/** A task file's text with its met prerequisites recorded: { content }, or { skip } when main has nothing to add. */
export function recordMet(text, { id, met }) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { skip: 'no readable task file on main' };
  }
  if (data?.id !== id || !['planned', 'ready', 'implemented'].includes(data.status))
    return { skip: 'it changed on main' };
  const have = Array.isArray(data.externalMet) ? data.externalMet : [];
  const add = met.filter((m) => Array.isArray(data.dependsOn) && data.dependsOn.includes(m) && !have.includes(m));
  if (!add.length) return { skip: 'already recorded' };
  data.externalMet = [...have, ...add];
  return { content: JSON.stringify(data, null, 2) + '\n', added: add };
}

/**
 * A task file's text closed: { content }, or { skip: reason } when the file on main does not allow it. B-056: `proved`,
 * the tests the proof found on main, takes the place of the look for words that need a person: the proof reads them.
 */
export function closeStep(text, { id, prs, day: today, proved }) {
  if (typeof text !== 'string') return { skip: 'no task file on main' };
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { skip: 'the task file is not valid JSON' };
  }
  if (data?.id !== id) return { skip: `the task file names ${data?.id}` };
  if (data.status !== 'implemented') return { skip: `status is ${data.status}` };
  // Review of #435: main must name exactly the PRs the cache judged, so a stale cache cannot close a step that main
  // has since linked to another PR.
  const named = Array.isArray(data.prs) ? data.prs.map((p) => p?.pr) : [];
  const judged = prs.map((p) => p.number);
  if (named.length !== new Set(named).size || named.length !== judged.length || judged.some((n) => !named.includes(n)))
    return { skip: `its PRs on main (${named.map((n) => `#${n}`).join(', ') || 'none'}) differ from the merged ones` };
  const lines = [data.validation, data.acceptance].flatMap((l) => (Array.isArray(l) ? l : []));
  if (lines.some((v) => typeof v !== 'string' || (!proved && MANUAL.test(v))))
    return { skip: 'validation is not automated' };
  const note = lines
    .filter((v) => KEPT.test(v))
    .sort()
    .at(-1);
  const kept = note?.match(KEPT)[1];
  // A note carries a date, not a time: a PR merged on that day counts only when the note names other PRs and not this one.
  // B-038: "(closing sweep #N)" names the sweep's own PR, which the step may list: it never counts as merged since the
  // note, and it does not make the note name other PRs.
  const sweep = Number(note?.match(/\(closing sweep #(\d+)\)/)?.[1]);
  const names = note?.replace(/\(closing sweep #\d+\)/g, '');
  const since = (p) =>
    p.number !== sweep &&
    (day(p.merged_at) > kept ||
      (day(p.merged_at) === kept && /#\d+/.test(names) && !new RegExp(`#${p.number}\\b`).test(names)));
  if (kept && !prs.some(since)) return { skip: `a closing sweep kept implemented on ${kept}; no PR merged since` };
  if (lines.some((v) => LATER.test(v))) return { skip: 'its acceptance is a later measure' };
  if (lines.some((v) => LIVE.test(v))) return { skip: 'its acceptance is a live check' };
  if (lines.some((v) => EACH.test(v))) return { skip: 'its acceptance asks for a CI run of each kind' };
  if (somethingLeft(lines)) return { skip: 'a note says that something is left to show or do' };
  data.status = 'closed';
  if (data.effort && typeof data.effort === 'object') {
    if ('agentHours' in data.effort) data.effort.agentHours = 0;
    if ('days' in data.effort) data.effort.days = 0;
  }
  const merged = list(prs.map((p) => `#${p.number} merged ${day(p.merged_at)}`));
  data.acceptance = [
    ...(Array.isArray(data.acceptance) ? data.acceptance : []),
    `${today}, closed (derived closing, F-034-T02): ${merged}, on green CI; ${proved ? `${list(proved)} on main, green there at the merge` : 'validation automated'}`,
  ];
  return { content: JSON.stringify(data, null, 2) + '\n' };
}

// A task file's text with the bot PR added to its prs; a planned step may name none yet.
function namePr(content, number, today) {
  const data = JSON.parse(content);
  data.prs = [...(data.prs ?? []), { pr: number, note: `derived closing ${today}` }];
  return JSON.stringify(data, null, 2) + '\n';
}

// Every step the PR changes, closed or with a met prerequisite recorded, with the PR's number in it (B-057).
const named = ({ closed, recorded }, number, today) =>
  [...closed, ...recorded].map((s) => ({ path: s.file, content: namePr(s.content, number, today) }));

/** The base's calendar day (YYYY-MM-DD) in its own time zone, as the step days are. */
export function localDay(now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

// The PR's headline: the steps it closes and the ones whose met prerequisites it records.
const what = (closed, recorded) =>
  [
    closed.length && `close ${plural(closed.length)} on green merges`,
    recorded.length && `record the met prerequisites of ${plural(recorded.length)}`,
  ]
    .filter(Boolean)
    .join(' and ');

// The PR body: what closes, what stays open and why, and that the bot never merges.
function body(closed, open, today, recorded) {
  return [
    `Derived step closing (coordinator F-034-T02), ${today}: each step below read implemented on main, is agent work on a P2 or lower record outside security, and every line of its acceptance is the name of a test it names, on main and in its own merge, green on the PR and on main (B-056).`,
    '',
    ...closed.map((s) => `- ${s.id}: ${s.prs.map((p) => `#${p.number} merged ${day(p.merged_at)}`).join(', ')}`),
    ...(recorded.length
      ? [
          '',
          'Met prerequisites of other repositories, recorded in externalMet (F-067-T07; each is closed there):',
          ...recorded.map((r) => `- ${r.id}: ${r.met.join(', ')}`),
        ]
      : []),
    ...(open.length
      ? ['', 'Left open:', ...open.map((s) => `- ${s.id}: left open${s.who ? ` for ${s.who}` : ''}: ${s.skip}`)]
      : []),
    '',
    // harness 18.6.0: every pull request says what it repairs (check:pr-record)
    'No repair: it only closes steps that were finished before and records met prerequisites; it closes no record.',
    '',
    'Opened by the live index once a day for this repository; it never merges. Review and land it like any records PR.',
  ].join('\n');
}

/** The PR's title, body and commit message for what `derive` found. */
const words = ({ closed, open, recorded }, today) => ({
  title: `${what(closed, recorded).replace(/^./, (c) => c.toUpperCase())} (derived closing, ${today})`,
  text: body(closed, open, today, recorded),
  message: `records: ${what(closed, recorded)} (derived closing, ${today})`,
});

/** A record's title and text on main, or null when either is not there (an archived record is one row of a long file). */
async function recordText(read, file) {
  const [, base] = /^(.*\/records\/[^/]+)\.(?:md|json)$/.exec(file ?? '') ?? [];
  if (!base) return null;
  const text = await read(`${base}.md`);
  const fields = await read(`${base}.json`);
  return text && fields ? `${fields}\n${text}` : null;
}

/**
 * What one repository's main at `parent` allows: the steps closed and the ones that record a met prerequisite, each with
 * its file's new text, and the steps left open with the reason and who checks them (B-056).
 */
async function derive({ ownerName, steps, records, waiting, github, proof, parent, day: today }) {
  const closed = [];
  const open = [];
  const recorded = [];
  let tree;
  const read = (path, sha = parent) => github.readFile(ownerName, path, sha);
  for (const step of steps) {
    const text = await github.readFile(ownerName, step.file, parent);
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      // closeStep says what is wrong with the file
    }
    let out = closeStep(text, { ...step, day: today });
    if (data?.status === 'implemented') out = readable(data, { ...step, record: await recordText(read, step.record) });
    if (out.tests) {
      tree ??= await proof.tree(ownerName, parent);
      out = await prove({ ownerName, prs: step.prs, ...out, tree, github: proof, read });
    }
    if (out.proved)
      out = { who: 'an independent reader', ...closeStep(text, { ...step, day: today, proved: out.proved }) };
    if (out.skip) open.push({ id: step.id, skip: out.skip, who: out.who });
    else closed.push({ ...step, content: out.content });
  }
  // B-056-T05: a record's last open step waits for the reader who decides on the record.
  for (const { step, skip } of await lastOpen(closed, records, read)) {
    closed.splice(closed.indexOf(step), 1);
    open.push({ id: step.id, skip, who: 'an independent reader' });
  }
  // F-067-T07: a prerequisite closed in another repository is recorded in the same pull request.
  for (const step of waiting) {
    const out = recordMet(await github.readFile(ownerName, step.file, parent), step);
    if (out.content) recorded.push({ id: step.id, file: step.file, met: out.added, content: out.content });
  }
  return { closed, open, recorded };
}

/**
 * Opens at most one bot PR per repository for `day`, on branch bot/close-steps-<day>. `github` is the injected client
 * ({ head, readFile, onBranch, openBotPr, conflicts, closePr, findPr, openPr, pushFiles, describePr }; githubWriter below is the
 * real one), `proof` the read-only one (closingReader in closing-proof.mjs). Resolves to the PRs opened.
 */
export async function dailyBotPrs({ db, list: sources, github, proof, day, log = () => {} }) {
  const byRepo = Map.groupBy(closable(db, { unread: true }), (s) => s.repo);
  const metByRepo = Map.groupBy(metExternal(db), (s) => s.repo);
  const opened = [];
  for (const s of sources) {
    const steps = byRepo.get(s.repo) ?? [];
    const waiting = metByRepo.get(s.repo) ?? [];
    const branch = `${BOT}${day}`;
    const records = recordsOfSteps(db, s.repo);
    const from = (parent) => derive({ ownerName: s.ownerName, steps, records, waiting, github, proof, parent, day });
    let pr;
    try {
      // Review of #435: an earlier day's bot PR still open blocks a new one, so open PRs never pile up.
      const earlier = await github.openBotPr(s.ownerName);
      // F-067-T04: one with a conflict never lands and would block every later one. It is made again from today's main
      // on a branch of its own day, and closed only once the new one is open or nothing is left to close.
      // B-056: a commit the bot did not make is a reader's answer; a branch that holds one is left as it is.
      const parentOf = earlier && (await github.head(s.ownerName, earlier.branch));
      const there = earlier && (await github.onBranch(s.ownerName, parentOf));
      if (there?.others.length) {
        log(`${s.repo}: bot PR #${earlier.number} (${earlier.branch}): ${leftAlone(there.others)}; left alone`);
        continue;
      }
      const stuck = earlier && earlier.branch !== branch && (await github.conflicts(s.ownerName, earlier.number));
      const drop = async (why) => {
        if (!stuck) return;
        await github.closePr({ ownerName: s.ownerName, number: earlier.number, comment: why });
        log(`${s.repo}: closed bot PR #${earlier.number}, which had a conflict`);
      };
      if (earlier && !stuck) {
        const parent = parentOf;
        // B-056: what became closable since goes into the open one, which holds nothing back, and a closing today's
        // rules refuse is taken out. Its branch is then today's main with everything it closes, joined to what it was,
        // so nothing is forced and main's newer files stay.
        const main = await github.head(s.ownerName, 'main');
        const now = await from(main);
        const at = async (path, sha) => JSON.parse((await github.readFile(s.ownerName, path, sha)) ?? '{}');
        const added = { closed: [], recorded: [] };
        for (const c of now.closed) if ((await at(c.file, parent)).status !== 'closed') added.closed.push(c);
        for (const r of now.recorded) {
          const have = (await at(r.file, parent)).externalMet ?? [];
          if (r.met.some((m) => !have.includes(m))) added.recorded.push(r);
        }
        const out = [];
        for (const path of there.files.filter((f) => /\/tasks\/[^/]+\.json$/.test(f))) {
          if (now.closed.some((c) => c.file === path)) continue;
          const was = await at(path, parent);
          if (was.status !== 'closed' || (await at(path, main)).status === 'closed') continue;
          out.push(`${was.id} (${now.open.find((o) => o.id === was.id)?.skip ?? 'the index no longer proposes it'})`);
        }
        if (out.length && !now.closed.length && !now.recorded.length) {
          const comment = `Today's rules let none of its steps close by script: ${out.join('; ')}. A reader checks them. Closed by the live index.`;
          await github.closePr({ ownerName: s.ownerName, number: earlier.number, comment });
          log(`${s.repo}: closed bot PR #${earlier.number}; taken out: ${out.join('; ')}`);
          continue;
        }
        if (added.closed.length || added.recorded.length || out.length) {
          const { title, text, message } = words(now, day);
          await github.pushFiles({
            ownerName: s.ownerName,
            branch: earlier.branch,
            parent,
            main,
            message,
            files: named(now, earlier.number, day),
          });
          await github.describePr({ ownerName: s.ownerName, number: earlier.number, title, body: text });
          const news = [
            what(added.closed, added.recorded) && `added: ${what(added.closed, added.recorded)}`,
            out.length && `taken out: ${out.join('; ')}`,
          ];
          log(`${s.repo}: bot PR #${earlier.number} was still open; ${news.filter(Boolean).join('; ')}`);
          continue;
        }
        log(`${s.repo}: bot PR #${earlier.number} (${earlier.branch}) is still open; nothing to add to it`);
        // B-037: a second push that failed left its steps without the number; name it now.
        const files = [];
        const changed = there.files.filter((f) => /\/tasks\/[^/]+\.json$/.test(f));
        for (const path of new Set([...steps.map((step) => step.file), ...changed])) {
          const text = await github.readFile(s.ownerName, path, parent);
          const data = text && JSON.parse(text);
          if (!data || (data.status !== 'closed' && !changed.includes(path))) continue;
          if (!data.prs?.some((p) => p?.pr === earlier.number))
            files.push({ path, content: namePr(text, earlier.number, day) });
        }
        if (files.length) {
          await github.pushFiles({
            ownerName: s.ownerName,
            branch: earlier.branch,
            parent,
            message: `records: name #${earlier.number} in the ${plural(files.length)} it changes`,
            files,
          });
          log(`${s.repo}: named bot PR #${earlier.number} in ${plural(files.length)}`);
        }
        continue;
      }
      if (!steps.length && !waiting.length) {
        await drop('It has a conflict with main, and none of its steps is still to close. Closed by the live index.');
        continue;
      }
      if (await github.findPr(s.ownerName, branch)) continue;
      const parent = await github.head(s.ownerName, 'main');
      const today = await from(parent);
      const { closed, open, recorded } = today;
      if (!closed.length && !recorded.length) {
        log(
          `${s.repo}: no step to close: ${open.map((o) => `${o.id}: left open${o.who ? ` for ${o.who}` : ''}: ${o.skip}`).join('; ')}`,
        );
        await drop('It has a conflict with main, and none of its steps is still to close. Closed by the live index.');
        continue;
      }
      const { title, text, message } = words(today, day);
      pr = await github.openPr({
        ownerName: s.ownerName,
        parent,
        base: 'main',
        branch,
        title,
        body: text,
        message,
        files: [...closed, ...recorded].map((f) => ({ path: f.file, content: f.content })),
      });
      // B-036, B-057: the PR number exists only now; check:pr-record wants it in each step the PR changes.
      await github.pushFiles({
        ownerName: s.ownerName,
        branch,
        parent: pr.commit,
        message: `records: name #${pr.number} in the ${plural(closed.length + recorded.length)} it changes`,
        files: named(today, pr.number, day),
      });
      log(
        `${s.repo}: opened bot PR #${pr.number} closing ${plural(closed.length)}` +
          (recorded.length ? `, recording the met prerequisites of ${plural(recorded.length)}` : ''),
      );
      opened.push({
        repo: s.repo,
        number: pr.number,
        url: pr.url,
        steps: closed.map((c) => c.id),
        met: recorded.map((r) => r.id),
      });
      await drop(`It has a conflict with main. #${pr.number} closes today's steps instead. Closed by the live index.`);
    } catch (e) {
      log(`${s.repo}: derived closing failed${pr ? ` after opening bot PR #${pr.number}` : ''}: ${e.message}`);
    }
  }
  return opened;
}

/**
 * The real client, with the write token of F-034-T03 (Contents and Pull requests: read and write on the selected
 * repositories). One commit of every file on the parent, a new branch, then the PR. It has no merge call. `clean(ownerName,
 * commit)` tells a clean update from main (cleanUpdate in closing-branch.mjs).
 */
export function githubWriter({ token, fetch = globalThis.fetch, clean = async () => false }) {
  const call = async (method, path, payload, { missing = false } = {}) => {
    const response = await fetch(`https://api.github.com/${path}`, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        ...(payload ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
      signal: AbortSignal.timeout(60000),
    });
    if (missing && response.status === 404) return null;
    if (!response.ok) throw Error(`GitHub returned HTTP ${response.status} for ${method} ${path.split('?')[0]}`);
    return response.json();
  };
  const path = (p) => p.split('/').map(encodeURIComponent).join('/');
  // One commit of every file on the parent; resolves to its sha. With `main`, the files stand on main's tree and the
  // commit joins both (B-056).
  const commit = async (ownerName, parent, message, files, main) => {
    const tree = (await call('GET', `repos/${ownerName}/git/commits/${main ?? parent}`)).tree.sha;
    const next = await call('POST', `repos/${ownerName}/git/trees`, {
      base_tree: tree,
      tree: files.map((f) => ({ path: f.path, mode: '100644', type: 'blob', content: f.content })),
    });
    return (
      await call('POST', `repos/${ownerName}/git/commits`, {
        message: `${message}\n\n${MADE_BY}`,
        tree: next.sha,
        parents: [parent, ...(main ? [main] : [])],
      })
    ).sha;
  };
  return {
    head: async (ownerName, ref = 'main') => (await call('GET', `repos/${ownerName}/git/ref/heads/${ref}`)).object.sha,
    readFile: async (ownerName, file, sha) => {
      const got = await call('GET', `repos/${ownerName}/contents/${path(file)}?ref=${sha}`, null, { missing: true });
      return got ? Buffer.from(got.content, 'base64').toString('utf8') : null;
    },
    // What a branch at `sha` holds beside main: the files, and the commits that are not the bot's as it made them.
    onBranch: async (ownerName, sha) =>
      branchChanges(await call('GET', `repos/${ownerName}/compare/main...${sha}`), (c) => clean(ownerName, c)),
    openBotPr: async (ownerName) => {
      // B-052: the head's repository is this one, compared by id (a repository keeps its id when it is renamed).
      const own = (p) => p.head?.ref?.startsWith(BOT) && p.head.repo && p.head.repo.id === p.base?.repo?.id;
      for (let page = 1; ; page++) {
        const open = await call(
          'GET',
          `repos/${ownerName}/pulls?state=open&per_page=100${page > 1 ? `&page=${page}` : ''}`,
        );
        const pr = open.find(own);
        if (pr) return { number: pr.number, branch: pr.head.ref };
        if (open.length < 100) return null;
      }
    },
    // true or false once GitHub has compared the branch with main, null while it has not
    conflicts: async (ownerName, number) => {
      const { mergeable } = await call('GET', `repos/${ownerName}/pulls/${number}`);
      return typeof mergeable === 'boolean' ? !mergeable : null;
    },
    closePr: async ({ ownerName, number, comment }) => {
      await call('POST', `repos/${ownerName}/issues/${number}/comments`, { body: comment });
      await call('PATCH', `repos/${ownerName}/pulls/${number}`, { state: 'closed' });
    },
    describePr: ({ ownerName, number, title, body: text }) =>
      call('PATCH', `repos/${ownerName}/pulls/${number}`, { title, body: text }),
    findPr: async (ownerName, branch) => {
      const head = encodeURIComponent(`${ownerName.split('/')[0]}:${branch}`);
      const [pr] = await call('GET', `repos/${ownerName}/pulls?state=all&head=${head}&per_page=1`);
      return pr ? { number: pr.number, state: pr.state } : null;
    },
    openPr: async ({ ownerName, parent, base, branch, title, body: text, message, files }) => {
      const sha = await commit(ownerName, parent, message, files);
      await call('POST', `repos/${ownerName}/git/refs`, { ref: `refs/heads/${branch}`, sha });
      const pr = await call('POST', `repos/${ownerName}/pulls`, { title, head: branch, base, body: text });
      return { number: pr.number, url: pr.html_url, commit: sha };
    },
    // B-036: one more commit on `parent`, the commit the caller last saw on the bot branch (B-037: not a re-read
    // head); a moved branch fails the non-forced update rather than being overwritten.
    pushFiles: async ({ ownerName, branch, parent, main, message, files }) => {
      const sha = await commit(ownerName, parent, message, files, main);
      await call('PATCH', `repos/${ownerName}/git/refs/heads/${branch}`, { sha, force: false });
    },
  };
}
