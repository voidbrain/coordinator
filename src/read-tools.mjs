// F-024-T04: the live index's read tools, answered from the cache: record lookup by `repo:ID`, "waiting on me" (open
// owner steps whose prerequisites are all done) and "blocked by X" (open items whose prerequisites name X). Each row
// names the file and commit it came from. The cache is opened read-only for one answer and closed at once, so a
// rebuild can move a new cache over it between answers.
import { execFileSync } from 'node:child_process';
import { closeSync, existsSync, fstatSync, openSync, readSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { buildWorkGraph, groupBy, isImplementedStep, localDay, remainingOfStep } from './work-graph.mjs';
import { ownerView } from './owner-view.mjs';
import { loadHealth } from './health.mjs';
import { itemsBase } from './reorder.mjs';
import { placeNodes } from './positions.mjs';
import { gapReview } from './gap-review.mjs';
import { solutionEvents } from './events.mjs';
import { labelsOf, LINKS_FILE, parseLinks, projectLinks } from './ecosystem.mjs';

export const VERSION = 1;
const REF = /^([a-z][a-z0-9-]*):([A-Z]+-\d+(?:-T\d+)?)$/;
const LABEL = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const MAX_TEXT = 24000; // NERV's tools process drops structured answers above about 32 KB
const DONE_STEPS = new Set(['closed', 'verified', 'completed']);
const PAGE = 1000; // B-030-T02: nodes in one work_graph page
// B-030-T05: work_graph graph builds, counted so a test can tell a reused graph from a rebuilt one.
export let graphBuilds = 0;
// B-030-T05: the one unfiltered work_graph, { key, value }, reused for every part and page until
// the snapshot or the local day changes. One graph for every caller: a new key replaces it.
let graphCache = null;
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const ref = {
  type: 'string',
  pattern: REF.source,
  description: 'repository id and record or step id, as in nerv:F-147 or coordinator:F-024-T04',
};
const label = (description) => ({ type: 'string', pattern: LABEL.source, maxLength: 40, description });

export const TOOLS = [
  {
    name: 'record_lookup',
    description:
      "A record or step by repo:ID: title, status, prerequisites, PRs (a record also lists its steps), with the file and commit it was read from, and (F-042-T01) its proposals: a step's from the document its proposals field names, else its record's block, each with id, title, detail, doc, status, decided, until, evidence and the file it came from (read from local checkouts and clones; a malformed block is a problem row and serves none).",
    inputSchema: { type: 'object', properties: { ref }, required: ['ref'], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: 'record_document',
    description:
      "One record's Markdown (its own section of a ledger or archive) or one step's JSON by repo:ID, from the index's local clone at the commit it was read from (B-032: a record's note files, docs/work/notes/<ID>/, merged into its ## Notes, their relative links pointing from the record; a misnamed or empty note file is named in unknown); text is cut at 24,000 characters (truncated).",
    inputSchema: { type: 'object', properties: { ref }, required: ['ref'], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: 'search',
    description:
      'Search, ignoring case and punctuation, over every indexed repository\'s open records and steps (docs/work/records and docs/work/tasks) at the commit the index read, and its areas by title: an item matches when it holds every word of the query, in any order, each at the start of a word of its text, and every "quoted phrase" as written (F-036-T02, B-015). A query of IDs only (F-033-T14, nerv:F-169; spaces, commas or semicolons between) lists each item in that order. Each hit gives repo:ID, kind, title, the first matching line, and the area, remaining hours and state (ready, to verify, waiting, blocked, done) as work_graph gives them. Ideas too: every docs/ideas/*.md but its README, as kind idea with the records it names (F-036-T03). Optional kinds (records, steps, areas, ideas) and fields (id, title, description) narrow it; limit defaults to 50.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', minLength: 2, maxLength: 200 },
        limit: { type: 'integer', minimum: 1, maximum: 200 },
        kinds: {
          type: 'array',
          items: { enum: ['records', 'steps', 'areas', 'ideas'] },
          minItems: 1,
          uniqueItems: true,
        },
        fields: { type: 'array', items: { enum: ['id', 'title', 'description'] }, minItems: 1, uniqueItems: true },
      },
      required: ['query'],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: 'waiting_on_me',
    description:
      "The owner's turn: open owner steps (procedure or decision) whose prerequisites are all done, across every repository.",
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: 'blocked_by',
    description: 'Open records and steps, in any repository, whose prerequisites name repo:ID.',
    inputSchema: { type: 'object', properties: { ref }, required: ['ref'], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: 'work_graph',
    description:
      "Dependency graph of open work across repositories: nodes, edges, critical path, slack, lanes, areas, reorder constraints, gaps and problems (B-019-T02: a record the index could not read is one unreadable-record problem, its waiting steps broken chains), each node's macroArea (the solution macro-area its first area maps to in the coordinator's docs/macro-areas.json; null without the file or a mapping, which is then a problem), each step node's category (code, docs, research, evaluation, owner-check, night-run, purchase or hardware; null when the step names none), agentReady (an agent can start it now: available, not the owner's, and code, docs, research or unset) and claim (the active claim the project records on its harness/claims-v1 branch: owner, branch, since, expires; null when none), each node's PRs (number, state, CI), each node's queue (1, 2, … from the queues in docs/solution-positions.json; null when none) and parked (true when that file parks it; a step takes its record's), each step node's implementedOn and closedOn (the day, in the index host's time zone, it first read implemented or closed on the default branch; null when unknown or not yet), the steps closed in the last 7 days as done nodes, each repository's icon and label (repos), and (F-033-T34) records: each unarchived record of the repositories answered for, with id, repo, recordId, title, kind (B or F), priority, status, steps and stepsDone (its steps implemented, verified or closed). Optional filters: repo, lane, area, target. B-030-T02: part open (every node not done) or done (the done nodes) answers that part only, in pages of at most 1000 nodes by id: nextCursor (null on the last page) is passed back as cursor for the next; total counts the part's nodes; a page's edges are those into its nodes (none in the done part), each with met (its prerequisite is done) and, when met, the prerequisite's title; records come on the first open page only; critical path, slack, lanes and states are computed on the whole graph. Each page is read from the cache as it is then: a rebuild between pages can move a node from one part to the other, so a reader whose updated changed starts again. Without part the open part's first page (B-030-T04): the whole graph never comes at once.",
    inputSchema: {
      type: 'object',
      properties: {
        repo: label('optional repository id filter, as in nerv or coordinator'),
        lane: label('optional runner/lane filter, as in owner, agent, night, codex or gemini'),
        area: label('optional project area filter from step areas, as in frontend or mcp'),
        target: ref,
        part: { enum: ['open', 'done'], description: 'open or done work only, in pages of at most 1000 nodes' },
        cursor: { ...ref, description: "the previous page's nextCursor (needs part)" },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: 'work_stats',
    description:
      'Compact counts for charts: every open record id by status, open steps per status, and merged PRs per day and per week (week = its Monday, UTC), per repository. Optional filters: repo, days (default 28, at most 92). merged.from is the oldest merge the index has seen.',
    inputSchema: {
      type: 'object',
      properties: {
        repo: label('optional repository id filter, as in nerv or coordinator'),
        days: { type: 'integer', minimum: 1, maximum: 92, description: 'merged PRs of the last N days (default 28)' },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: 'trend_stats',
    description:
      'Weekly trends per repository (F-043-T01), per ISO week (key = its Monday, UTC): steps closed (in the week of their last close; a reopened step is out), hours (their baseline agent hours; unestimated counts closed steps without one), accuracy (median of actual against baseline, over the steps that recorded an actual), prs (merged) and leadHours (median open-to-merge hours), and ci (runs on the default branch and on PRs, the share of finished ones that failed, and reruns). A week or a field with no data is absent, never zero; from gives the day each series starts (steps, actual, prs, lead, ci). F-043-T03: audits lists each audit in range from docs/audits/*.audit.json (date, kind, report, areas by result, findings: count, from manifest or report, byClass: confirmed bug, incomplete agreed work, documentation, drift, annotation or other, matched on the class words in the report table), and due each time an area of an enforced audit went past its interval before a report covered it again (landed null while still due); both null without a local clone. F-043-T02: events, oldest first, the dated changes of the solution in range (date, repo or all, kind: rule, format, process, release or tool, title, link, source): docs/solution-events.json of the coordinator, each Harness release tag (project-harness clone) and each commit that changed the .harness.json version of a project (Adopts Harness x) and (F-043-T05) each closed step that carries marks (project-harness F-138), on the day it last closed, the step its source; eventProblems names a malformed file, whose entries are then left out, and a step whose marks has the wrong shape. Optional filters: repo (its events and the solution-wide ones), weeks (a number, default 12, or all).',
    inputSchema: {
      type: 'object',
      properties: {
        repo: label('optional repository id filter, as in nerv or coordinator'),
        weeks: {
          oneOf: [{ type: 'integer', minimum: 1 }, { const: 'all' }],
          description: 'the last N weeks, this one included (default 12), or all',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: 'solution_order',
    description:
      "The owner's solution order across repositories (F-032): items in rank order with their note and whether a backlog holds them (known), plus the order file, commit and link it was read from, base (the hash a reorder proposal is checked against), queues (each queue's refs in order) and parked (refs), both from docs/solution-positions.json (F-040-T03); problem names a malformed order.",
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: 'runway',
    description:
      'Agent runway per repository (F-033-T08): agent hours that can run before work reaches a block (atLeast when some steps are not estimated, listed in unestimated), the blocks the rest reaches (kind owner, unknown, unavailable, cycle or record-blocked, with the id), the owner hours that unblock the next layer, and the repositories with nothing to do and why.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: 'project_health',
    description:
      "Each repository's harness version and newest audit date (F-033-T08), and (F-033-T09) the latest release of the template it follows and each periodic review (audit, maintenance, token, architecture, skills…) with its newest evidence date, interval in days, due date and overdue, and (F-033-T16) result: the repository path of the document its last run wrote, null when none, and (F-033-T36) guide: the repository path of the review's guide (reviews.<kind>.doc, else the template's page) and guideSentence: its first sentence, null when the guide cannot be read, and (F-033-T32) runs: each run oldest first with its date, result, skills (the list its manifest or receipt recorded, null when none), findings (F-033-T33: the items its manifest lists, each id, text and evidence, null when none) and openFindings (active records that still name its document, null when unreadable), never tokens; read at the commit the backlog rows come from, null when unknown or read from another commit. F-033-T35: harnessOptIns, each harness opt-in read from the project's .harness.json at the indexed commit (builtViews, jsonRecords, axePerRoute from tools/axe-routes.mjs among its harness files, entities from docs/entities.json, auditEnforced, coverageEnforced, pinnedCiActions, workOrder, estimates): on, off, or absent when the file does not name it; null for a cache from before it.",
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: 'solution_areas',
    description:
      "Areas across repositories (F-035): each project's ordered area list (docs/areas.json) in the solution's area order (docs/solution-areas.json), with scope, acceptance and progress (steps done, implemented and waiting for verification, open, and hours left as work_graph counts them: none for an implemented step); unordered lists areas missing from the order; problems names wrong tags, unknown or unordered areas and malformed files.",
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: 'gap_review',
    description:
      "The dashboard's gap review (F-033-T10): proposals only, each with kind, where, evidence and the repository that would own the fix: a prerequisite missing or in an unreadable source, an open record with no next step, steps without an estimate, an order item not in its backlog, a project behind its template's latest release, and (F-033-T14, from the local clones) a cross-repository need with no counterpart, a step that waits on done work and the owner's turn without a page; notServed names the repositories whose record text could not be read.",
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: 'project_links',
    description:
      'What one project gives to the others and takes from them (F-061-T07), and which links do not work yet, with the step or the reason they wait for. Ask before changing a part another project uses, or building on another project. `text` says it in short, with the notes; `gives` and `takes` are the links as data. A link that is only planned may be missing.',
    inputSchema: {
      type: 'object',
      properties: { project: label('a project id of the solution, as in nerv or project-harness') },
      required: ['project'],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
];

function parse(name, args) {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) throw Error(`unknown tool ${name}`);
  const keys = Object.keys(args ?? {});
  if (name === 'work_graph') {
    const allowed = new Set(['repo', 'lane', 'area', 'target', 'part', 'cursor']);
    const extra = keys.find((k) => !allowed.has(k));
    if (extra) throw Error(`unknown argument ${extra}`);
    const out = {};
    for (const k of ['repo', 'lane', 'area']) {
      if (args?.[k] !== undefined) {
        if (typeof args[k] !== 'string' || !LABEL.test(args[k]) || args[k].length > 40)
          throw Error(`${k} must be a lowercase kebab label (up to 40 characters)`);
        out[k] = args[k];
      }
    }
    if (args?.target !== undefined) {
      if (typeof args.target !== 'string' || !REF.test(args.target))
        throw Error('target must be repo:ID, as in nerv:F-160-T02');
      out.target = args.target;
    }
    if (args?.part !== undefined) {
      if (args.part !== 'open' && args.part !== 'done') throw Error('part must be open or done');
    }
    if (args?.cursor !== undefined) {
      if (args?.part === undefined) throw Error('cursor needs part');
      if (typeof args.cursor !== 'string' || !REF.test(args.cursor))
        throw Error("cursor must be a page's nextCursor, as in nerv:F-160-T02");
      out.cursor = args.cursor;
    }
    // B-030-T04: without part, the open part's first page.
    out.part = args?.part ?? 'open';
    return out;
  }
  if (name === 'project_links') {
    const extra = keys.find((k) => k !== 'project');
    if (extra) throw Error(`unknown argument ${extra}`);
    return { project: args?.project }; // checked where the known names are read, so a refusal can list them
  }
  if (name === 'work_stats') {
    const extra = keys.find((k) => k !== 'repo' && k !== 'days');
    if (extra) throw Error(`unknown argument ${extra}`);
    if (args?.repo !== undefined && (typeof args.repo !== 'string' || !LABEL.test(args.repo) || args.repo.length > 40))
      throw Error('repo must be a lowercase kebab label (up to 40 characters)');
    const days = args?.days ?? 28;
    if (!Number.isInteger(days) || days < 1 || days > 92) throw Error('days must be an integer from 1 to 92');
    return { repo: args?.repo, days };
  }
  if (name === 'trend_stats') {
    const extra = keys.find((k) => k !== 'repo' && k !== 'weeks');
    if (extra) throw Error(`unknown argument ${extra}`);
    if (args?.repo !== undefined && (typeof args.repo !== 'string' || !LABEL.test(args.repo) || args.repo.length > 40))
      throw Error('repo must be a lowercase kebab label (up to 40 characters)');
    const weeks = args?.weeks ?? 12;
    if (weeks !== 'all' && (!Number.isInteger(weeks) || weeks < 1))
      throw Error('weeks must be a positive integer or all');
    return { repo: args?.repo, weeks };
  }
  if (name === 'search') {
    const extra = keys.find((k) => !['query', 'limit', 'kinds', 'fields'].includes(k));
    if (extra) throw Error(`unknown argument ${extra}`);
    const query = typeof args?.query === 'string' ? args.query.trim() : '';
    if (query.length < 2 || query.length > 200)
      throw Error('search needs a query of at least 2 characters (at most 200)');
    const limit = args?.limit ?? 50;
    if (!Number.isInteger(limit) || limit < 1 || limit > 200) throw Error('limit must be an integer from 1 to 200');
    // F-036-T02: optional lists, each a non-empty set of known names
    const list = (k, known) => {
      const v = args?.[k] ?? known;
      if (!Array.isArray(v) || !v.length || new Set(v).size !== v.length || v.some((x) => !known.includes(x)))
        throw Error(`${k} must be a list of distinct ${known.join(', ')}`);
      return v;
    };
    return {
      query,
      limit,
      kinds: list('kinds', ['records', 'steps', 'areas', 'ideas']),
      fields: list('fields', ['id', 'title', 'description']),
    };
  }
  if (!tool.inputSchema.required) {
    if (keys.length) throw Error(`${name} takes no arguments`);
    return null;
  }
  const extra = keys.find((k) => k !== 'ref');
  if (extra) throw Error(`unknown argument ${extra}`);
  const m = typeof args.ref === 'string' ? REF.exec(args.ref) : null;
  if (!m) throw Error('ref must be repo:ID, as in nerv:F-147 or coordinator:F-024-T04');
  return { repo: m[1], id: m[2] };
}

// B-030-T07: git reads of the local clones, counted so a test can tell a kept read from a new one, and kept until the
// cache's snapshot changes. Every read names a commit, whose files never change; the snapshot only bounds the memo.
export let cloneReads = 0;
let cloneMemo = { snapshot: null, out: new Map() };
function cloneGit(clone, args, input = '') {
  const key = JSON.stringify([clone, args, input]);
  if (!cloneMemo.out.has(key)) {
    cloneReads++;
    cloneMemo.out.set(
      key,
      execFileSync('git', ['-C', clone, ...args], {
        input,
        stdio: ['pipe', 'pipe', 'ignore'],
        maxBuffer: 256 * 1024 * 1024,
      }),
    );
  }
  return cloneMemo.out.get(key);
}

// Every row the tools read, in one pass over the small cache.
// F-033-T14: files of one clone at one commit, by path, in one `git cat-file --batch`; a path not there is left out.
function filesAt(clone, commit, paths) {
  const out = cloneGit(clone, ['cat-file', '--batch'], paths.map((p) => `${commit}:${p}\n`).join(''));
  const files = new Map();
  let at = 0;
  for (const p of paths) {
    const end = out.indexOf(10, at);
    const size = / blob (\d+)$/.exec(out.subarray(at, end).toString())?.[1];
    at = end + 1;
    if (size === undefined) continue;
    files.set(p, out.subarray(at, at + Number(size)).toString('utf8'));
    at += Number(size) + 1;
  }
  return files;
}

// F-036-T03: the ideas of one clone at one commit (docs/ideas/*.md, not its README), by path.
function ideaFiles(clone, commit) {
  const names = cloneGit(clone, ['ls-tree', '--name-only', commit, 'docs/ideas/'])
    .toString('utf8')
    .split('\n')
    .filter((n) => n.endsWith('.md') && n !== 'docs/ideas/README.md');
  return filesAt(clone, commit, names);
}

// B-032-T01: 🦺 Harness 14.6.0 (B-189-T03) keeps a record's notes one file each, <notes>/<ID>/<YYYY-MM-DD>-<HHMM>-<slug>.md
// (time optional), the notes folder beside the records folder. They join the record's ## Notes as the harness's record
// view merges them (work-items.mjs noteFragments, mergedNotes): newest first by day, then time (an untimed note after
// the timed ones of its day), then file name; each before the first dated paragraph of the record's own notes older
// than it, the rest after them; one "<date>: <text>" paragraph each. A record without a notes folder is unchanged.
const NOTE_FILE = /^(\d{4}-\d{2}-\d{2})-(?:(\d{4})-)?[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
// B-032-T02: a relative inline link outside code (fenced blocks tracked line by line, code spans of any backtick
// length) is rewritten from the note's folder to the record's, as the harness's relocateLinks does; a link with a
// scheme or from the root is kept. A link that rule refuses (a space, <, >, \\ or parentheses in the URL; a relative
// reference definition) is kept as written and named in refused.
function relocated(text, from, to, refused) {
  const change = (whole, label, url) => {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url) || url.startsWith('/')) return whole;
    if (/[\s<>\\()]/.test(url)) return refused.push(`link ${url} cannot be relocated`) && whole;
    const [, path, suffix] = /^([^?#]*)(.*)$/.exec(url);
    const target = path ? posix.join(posix.dirname(from), path) : from;
    return `[${label}](${target === to ? '' : posix.relative(posix.dirname(to), target)}${suffix})`;
  };
  const links = (chunk) => {
    if (/^ {0,3}\[[^\]]+\]:\s*(?![a-zA-Z][a-zA-Z0-9+.-]*:|\/)[^\n]+/m.test(chunk))
      refused.push('a relative reference definition cannot be relocated');
    return chunk.replace(/\[([^\]]+)\]\(([\s\S]*?)\)/g, change);
  };
  const prose = (part) => {
    const code = /(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/g;
    let out = '',
      cursor = 0;
    for (const match of part.matchAll(code)) {
      out += links(part.slice(cursor, match.index)) + match[0];
      cursor = match.index + match[0].length;
    }
    return out + links(part.slice(cursor));
  };
  let out = '',
    pending = '',
    fence = null;
  for (const line of text.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*?)\n?$/.exec(line);
    if (fence) {
      out += line;
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
    } else if (marker) {
      out += prose(pending) + line;
      pending = '';
      fence = marker[1];
    } else pending += line;
  }
  return out + prose(pending);
}
// The merged text and the note files skipped (B-032-T02: each named, never dropped silently; a dotfile is no note).
function withNotes(clone, commit, file, id, text) {
  const folder = `${dirname(dirname(file))}/notes/${id}/`;
  const listed = cloneGit(clone, ['ls-tree', '--name-only', commit, folder])
    .toString('utf8')
    .split('\n')
    .filter((path) => path && !path.slice(folder.length).startsWith('.'));
  const names = listed.filter((path) => NOTE_FILE.test(path.slice(folder.length))); // a subfolder or misnamed file is no note
  const skipped = listed
    .filter((path) => !names.includes(path))
    .map((path) => `${path}: not a note file (<YYYY-MM-DD>-<HHMM>-<slug>.md), skipped`);
  const files = filesAt(clone, commit, names);
  const notes = names
    .map((path) => {
      const [, date, time = ''] = NOTE_FILE.exec(path.slice(folder.length)) ?? [];
      const refused = [];
      const note = relocated(files.get(path)?.trim() ?? '', path, file, refused).replace(/\s*\n\s*/g, ' ');
      if (!note) skipped.push(`${path}: the note is empty, skipped`);
      skipped.push(...refused.map((why) => `${path}: ${why}, kept unchanged`));
      return date && note ? { date, key: `${date} ${time}`, path, text: `${date}: ${note}` } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (a.key === b.key ? (a.path < b.path ? -1 : 1) : a.key < b.key ? 1 : -1));
  skipped.sort();
  if (!notes.length) return { text, skipped };
  const HEAD = /^## Notes\s*$/;
  const lines = (text.split('\n').some((l) => HEAD.test(l)) ? text : `${text.trimEnd()}\n\n## Notes\n`).split('\n');
  const at = lines.findIndex((l) => HEAD.test(l));
  const end = lines.findIndex((l, i) => i > at && /^#{1,2} /.test(l));
  const body = lines
    .slice(at + 1, end < 0 ? undefined : end)
    .join('\n')
    .trim();
  const out = [];
  for (const paragraph of body ? body.split(/\n\s*\n/) : []) {
    const date = /^\**(\d{4}-\d{2}-\d{2})/.exec(paragraph)?.[1];
    while (date && notes.length && notes[0].date > date) out.push(notes.shift().text);
    out.push(paragraph);
  }
  out.push(...notes.map((n) => n.text));
  const after = end < 0 ? [] : ['', ...lines.slice(end)];
  return { text: [...lines.slice(0, at + 1), '', out.join('\n\n'), ...after].join('\n').trimEnd() + '\n', skipped };
}

// F-033-T14: the record text the gap review reads, from <data>/clones/<repo>.git at the cached commit: each open
// record's Markdown and its open steps' JSON. A repository without a clone or with an authored ledger is named in
// notServed, never read as having no gaps; an unreadable one is already in the answer's unknown.
const META = ['.solution.json', 'package.json', 'web/package.json', '.harness.json'];
// F-067-T08: of the shared UI packages the manifest declares, those a project's source files mention (`imports` in its
// meta); a project that installs one and mentions it nowhere is named by the gap review. `where(repo)` gives the
// clone and the commit.
function importsOf(meta, where) {
  const assets = [...meta.values()].find((m) => Array.isArray(m['.solution.json']?.sharedAssets))?.['.solution.json']
    .sharedAssets;
  for (const a of (assets ?? []).filter((x) => x.kind === 'ui' && x.package)) {
    for (const [repo, m] of meta) {
      const installed = ['package.json', 'web/package.json'].some(
        (f) => a.package in { ...m[f]?.dependencies, ...m[f]?.devDependencies },
      );
      if (!installed) continue;
      const [clone, commit] = where(repo);
      let used = false;
      try {
        used =
          cloneGit(clone, [
            'grep',
            '-l',
            '-F',
            a.package,
            commit,
            '--',
            '*.ts',
            '*.js',
            '*.mjs',
            '*.html',
            '*.css',
            '*.scss',
          ]).length > 0;
      } catch {
        // git grep exits 1 when nothing matches
      }
      (m.imports ??= []).push(...(used ? [a.package] : []));
    }
  }
}

function recordTexts(db, c) {
  const read = new Set(),
    prose = new Map(),
    tasks = new Map(),
    meta = new Map(),
    notServed = [];
  for (const s of c.sources.filter((x) => x.layout !== 'unreadable')) {
    const clone = join(dirname(db), 'clones', `${s.repo}.git`);
    if (s.layout !== 'source-owned' || !s.commit_sha || !existsSync(clone)) {
      notServed.push(
        `${s.repo}: ${s.layout === 'source-owned' ? 'no local clone' : `${s.layout} ledger`}, so the kinds that read record text skip it`,
      );
      continue;
    }
    const records = c.records.filter(
      (r) => r.repo === s.repo && r.archived !== 1 && !['Closed', 'Verified'].includes(r.status),
    );
    const parents = new Set(records.map((r) => r.id));
    const steps = c.steps.filter(
      (x) => x.repo === s.repo && parents.has(x.parent) && !DONE_STEPS.has(x.status.toLowerCase()),
    );
    const files = filesAt(clone, s.commit_sha, [...records, ...steps].map((x) => x.file).concat(META));
    for (const r of records) prose.set(`${s.repo}:${r.id}`, files.get(r.file) ?? '');
    for (const x of steps) if (files.has(x.file)) tasks.set(`${s.repo}:${x.id}`, JSON.parse(files.get(x.file)));
    // F-033-T17: the files the shared-asset kinds read; one that does not parse counts as absent
    meta.set(
      s.repo,
      Object.fromEntries(
        META.filter((f) => files.has(f)).flatMap((f) => {
          try {
            return [[f, JSON.parse(files.get(f))]];
          } catch {
            return [];
          }
        }),
      ),
    );
    // F-067-T08: the packs of evaluation cases in evals/gauntlet/, by name
    meta.get(s.repo).packs = cloneGit(clone, ['ls-tree', '--name-only', s.commit_sha, 'evals/gauntlet/'])
      .toString('utf8')
      .split('\n')
      .filter((n) => n.endsWith('.json'));
    read.add(s.repo);
  }
  importsOf(meta, (repo) => [
    join(dirname(db), 'clones', `${repo}.git`),
    c.sources.find((s) => s.repo === repo).commit_sha,
  ]);
  return { read, prose, tasks, meta, notServed };
}

export function load(db) {
  if (!existsSync(db)) throw Error('the live index has no cache yet: it is still building, or serve has not started');
  const d = new DatabaseSync(db, { readOnly: true });
  try {
    const all = (sql) => d.prepare(sql).all();
    return {
      sources: all('SELECT * FROM sources ORDER BY repo'),
      records: all('SELECT * FROM records ORDER BY repo, id'),
      steps: all('SELECT * FROM steps ORDER BY repo, id'),
      depends: all('SELECT * FROM depends_on ORDER BY repo, item, rowid'),
      prs: all('SELECT * FROM prs ORDER BY repo, item, number'),
      problems: all('SELECT * FROM problems ORDER BY repo, rowid'),
      fetches: (() => {
        try {
          return all('SELECT * FROM fetches ORDER BY repo');
        } catch {
          return []; // a cache from before F-030-T03 has no table yet
        }
      })(),
      order: (() => {
        try {
          return all('SELECT * FROM solution_order ORDER BY repo, rank');
        } catch {
          return []; // a cache from before F-032 has no table yet
        }
      })(),
      ...(() => {
        try {
          return {
            areas: all('SELECT * FROM areas ORDER BY repo, rank'),
            solutionAreas: all('SELECT * FROM solution_areas ORDER BY repo, rank'),
            areaProblems: all('SELECT * FROM area_problems ORDER BY repo, rowid'),
            positions: (() => {
              try {
                return JSON.parse(all('SELECT content FROM solution_positions LIMIT 1')[0]?.content ?? 'null');
              } catch {
                return null; // a cache from before F-035-T06 has no table yet
              }
            })(),
            macroAreas: (() => {
              try {
                return JSON.parse(all('SELECT content FROM solution_macro_areas LIMIT 1')[0]?.content ?? 'null');
              } catch {
                return null; // a cache from before F-038-T01 has no table yet
              }
            })(),
          };
        } catch {
          return { areas: [], solutionAreas: [], areaProblems: [], positions: null, macroAreas: null }; // a cache from before F-035
        }
      })(),
      repoNames: (() => {
        try {
          return all('SELECT id, emoji, label FROM solution_repos ORDER BY repo, rank');
        } catch {
          return []; // a cache from before F-033-T11 has no table yet
        }
      })(),
      health: loadHealth(d),
      claims: (() => {
        try {
          return all('SELECT * FROM claims ORDER BY repo, task');
        } catch {
          return []; // a cache from before F-033-T30 has no table yet
        }
      })(),
      proposals: (() => {
        try {
          return all('SELECT * FROM proposals ORDER BY rowid');
        } catch {
          return []; // a cache from before F-042-T01 has no table yet
        }
      })(),
      stepDates: (() => {
        try {
          return all('SELECT * FROM step_dates');
        } catch {
          return []; // a cache from before F-033-T28 has no table yet
        }
      })(),
      merged: (() => {
        try {
          return all('SELECT * FROM merged_prs ORDER BY repo, merged_at');
        } catch {
          return []; // a cache from before F-029 has no table yet
        }
      })(),
      runs: (() => {
        try {
          return all('SELECT * FROM runs ORDER BY repo, id');
        } catch {
          return []; // a cache from before F-043-T04 has no table yet
        }
      })(),
      stepHours: (() => {
        try {
          return all('SELECT * FROM step_hours');
        } catch {
          return []; // a cache from before F-043-T04 has no table yet
        }
      })(),
    };
  } finally {
    d.close();
  }
}

// B-030-T05: the cache file's snapshot: its identity (a rebuild moves a new file over it) and its SQLite change
// counter (header bytes 24-27, raised by every write transaction, as noteFetch's in-place write). Read from one open
// file, before load(): a write that lands between them leaves the cached graph under a key no later read gives.
// It relies on the default rollback journal (nothing sets journal_mode; WAL does not raise the counter reliably), and
// it reads the header without a lock: a rolled-back write or a reused inode with a matching counter (not on APFS)
// could serve a stale graph until the next write, accepted as very unlikely.
function snapshotOf(db) {
  const fd = openSync(db, 'r');
  try {
    const { dev, ino } = fstatSync(fd);
    const counter = Buffer.alloc(4);
    readSync(fd, counter, 0, 4, 24);
    return `${dev}:${ino}:${counter.readUInt32BE(0)}`;
  } finally {
    closeSync(fd);
  }
}

const NONE = Object.freeze([]);

const deepFreeze = (v) => {
  if (v && typeof v === 'object' && !Object.isFrozen(v)) {
    Object.freeze(v);
    for (const x of Object.values(v)) deepFreeze(x);
  }
  return v;
};

export function answer(db, name, args, now = new Date()) {
  const want = parse(name, args);
  const snapshot = existsSync(db) ? snapshotOf(db) : null;
  // B-030-T07: a new snapshot starts the clone reads afresh.
  if (snapshot !== cloneMemo.snapshot) cloneMemo = { snapshot, out: new Map() };
  // B-030-T05: an unfiltered work_graph is answered from the graph built for this snapshot and day, when there is one.
  const cacheKey =
    name === 'work_graph' && !want.repo && !want.lane && !want.area && !want.target && snapshot
      ? `${snapshot}|${localDay(now)}`
      : null;
  if (cacheKey && graphCache?.key === cacheKey) return workGraphPart(graphCache.value, want);
  const c = load(db);
  const source = new Map(c.sources.map((s) => [s.repo, s]));
  const unknown = c.sources
    .filter((s) => s.layout === 'unreadable')
    .map((s) => ({ repo: s.repo, message: c.problems.find((p) => p.repo === s.repo)?.message ?? 'unreadable' }));
  const from = (row) => {
    const s = source.get(row.repo);
    const url =
      s?.owner_name && s.commit_sha && row.file
        ? `https://github.com/${s.owner_name}/blob/${s.commit_sha}/${row.file}`
        : null;
    return { repo: row.repo, file: row.file, commit: s?.commit_sha ?? null, url };
  };
  const key = (repo, target) => (target.includes(':') ? target : `${repo}:${target}`);
  // B-030-T06: prerequisites, PRs and a record's steps by repo:ID, grouped once per answer, never scanned per node.
  const dependsByItem = groupBy(c.depends, (d) => `${d.repo}:${d.item}`);
  const prsByItem = groupBy(c.prs, (p) => `${p.repo}:${p.item}`);
  const stepsByParent = groupBy(c.steps, (s) => `${s.repo}:${s.parent}`);
  const dependsOn = (row) => (dependsByItem.get(`${row.repo}:${row.id}`) ?? NONE).map((d) => d.target);
  const prs = (row) =>
    (prsByItem.get(`${row.repo}:${row.id}`) ?? NONE).map((p) => ({ number: p.number, state: p.state, ci: p.ci }));
  const stepOut = (s) => ({
    kind: 'step',
    repo: s.repo,
    id: s.id,
    parent: s.parent,
    title: s.title,
    status: s.status,
    ownerKind: s.owner_kind,
    agentHours: s.agent_hours,
    ownerHours: s.owner_hours,
    dependsOn: dependsOn(s),
    prs: prs(s),
    source: from(s),
  });
  const recordOut = (r) => ({
    kind: 'record',
    repo: r.repo,
    id: r.id,
    title: r.title,
    status: r.status,
    priority: r.priority,
    humanAction: r.human_action,
    next: r.next,
    archived: r.archived === 1,
    dependsOn: dependsOn(r),
    prs: prs(r),
    source: from(r),
  });
  const steps = new Map(c.steps.map((s) => [`${s.repo}:${s.id}`, s]));
  const records = new Map(c.records.map((r) => [`${r.repo}:${r.id}`, r]));
  // the owner steps whose prerequisites are all done (waiting_on_me; F-033-T24 the owner queue)
  const ownerTurn = () =>
    c.steps.filter(
      (s) => s.owner_kind && !done(`${s.repo}:${s.id}`) && dependsOn(s).every((t) => done(key(s.repo, t))),
    );
  const done = (k) => {
    const s = steps.get(k),
      r = records.get(k);
    if (s) return DONE_STEPS.has(s.status.toLowerCase());
    return r ? r.archived === 1 || r.status === 'Closed' : false;
  };
  // F-030-T03: a repository is current as of its last successful fetch, or its last read when newer; the snapshot is
  // the newest of these, and each repository's time and failed-fetch reason are beside it.
  const fetched = new Map(c.fetches.map((f) => [f.repo, f]));
  const updated = c.sources.map((s) => ({
    repo: s.repo,
    at: [s.read_at, fetched.get(s.repo)?.fetched_at].filter(Boolean).sort().at(-1) ?? null,
    error: fetched.get(s.repo)?.error ?? null,
  }));
  const head = {
    version: VERSION,
    snapshot:
      updated
        .map((u) => u.at)
        .filter(Boolean)
        .sort()
        .at(-1) ?? null,
    updated,
    unknown,
  };

  if (name === 'record_lookup') {
    const s = source.get(want.repo);
    if (!s) throw Error(`${want.repo} is not in the index`);
    const bad = unknown.find((u) => u.repo === want.repo);
    if (bad) throw Error(`${want.repo} is unknown: ${bad.message}`);
    const k = `${want.repo}:${want.id}`;
    const item = steps.has(k) ? stepOut(steps.get(k)) : records.has(k) ? recordOut(records.get(k)) : null;
    // F-042-T01: a step's proposals are its own document's, else its record's; a record's are its block's.
    const of = (id) =>
      c.proposals.filter((p) => p.repo === want.repo && p.item === id).map(({ repo: _repo, item: _item, ...p }) => p);
    if (item) item.proposals = item.kind === 'step' && of(item.id).length ? of(item.id) : of(item.parent ?? item.id);
    const children = item?.kind === 'record' ? (stepsByParent.get(k) ?? NONE).map(stepOut) : [];
    return { ...head, ref: k, item, steps: children };
  }
  // F-031-T01: the document itself, read from <data>/clones/<repo>.git (F-030) at the cached commit.
  if (name === 'record_document') {
    if (!source.has(want.repo)) throw Error(`${want.repo} is not in the index`);
    const bad = unknown.find((u) => u.repo === want.repo);
    if (bad) throw Error(`${want.repo} is unknown: ${bad.message}`);
    const k = `${want.repo}:${want.id}`;
    const row = steps.get(k) ?? records.get(k);
    if (!row) return { ...head, ref: k, document: null };
    const clone = join(dirname(db), 'clones', `${want.repo}.git`);
    if (!existsSync(clone)) throw Error(`no local clone of ${want.repo} in the index data folder`);
    let text = execFileSync(
      'git',
      ['-C', clone, 'cat-file', 'blob', `${source.get(want.repo).commit_sha}:${row.file}`],
      {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      },
    );
    const own = row.file.endsWith(`/${want.id}.md`) || row.file.endsWith(`/${want.id}.json`);
    let skipped = [];
    if (own && !steps.has(k))
      ({ text, skipped } = withNotes(clone, source.get(want.repo).commit_sha, row.file, want.id, text));
    if (!own) {
      const lines = text.split('\n');
      const at = lines.indexOf(`### ${want.id}`);
      const end = lines.findIndex((l, i) => i > at && l.startsWith('### '));
      text =
        at < 0
          ? ''
          : `${lines
              .slice(at, end < 0 ? undefined : end)
              .join('\n')
              .trimEnd()}\n`;
    }
    const truncated = text.length > MAX_TEXT;
    return {
      ...head,
      unknown: [...unknown, ...skipped.map((message) => ({ repo: want.repo, message }))],
      ref: k,
      document: {
        kind: steps.has(k) ? 'step' : 'record',
        format: row.file.endsWith('.json') ? 'json' : 'markdown',
        text: truncated ? text.slice(0, MAX_TEXT) : text,
        truncated,
        source: from(row),
      },
    };
  }
  // F-036-T01: search open records and steps in each local clone at the cached commit (nerv:F-169 hand-off). F-036-T02:
  // every word on its own, punctuation ignored, read from the files (one git cat-file per repository); each hit with
  // the area, remaining hours and state work_graph gives; a query of IDs lists each item.
  if (name === 'search') {
    const { query, limit, kinds, fields } = want;
    const hits = [],
      skipped = [];
    const graph = buildWorkGraph(c, { today: localDay(now) });
    const nodes = new Map((graph.nodes ?? []).map((n) => [n.id, n]));
    const STATES = ['ready', 'to verify', 'waiting', 'blocked', 'done'];
    const stateOf = (n) =>
      n.state === 'done'
        ? 'done'
        : n.state === 'blocked'
          ? 'blocked'
          : n.state === 'locked'
            ? 'waiting'
            : String(n.status).toLowerCase() === 'implemented'
              ? 'to verify'
              : 'ready';
    const areaOf = (n) => n.areas?.[0] ?? 'misc';
    // a record with steps: its first step's area, its open steps' hours, its most advanced step's state
    const facts = (repo, id) => {
      const own = nodes.get(`${repo}:${id}`);
      const parts = own ? [own] : (graph.nodes ?? []).filter((n) => n.repo === repo && n.parent === id);
      if (!parts.length) return { area: null, remainingHours: null, state: null };
      const states = parts.map(stateOf);
      return {
        area: areaOf(parts[0]),
        remainingHours: parts.some((n) => n.state !== 'done' && n.remainingHours === null)
          ? null
          : parts.filter((n) => n.state !== 'done').reduce((h, n) => h + n.remainingHours, 0),
        state: STATES.find((x) => states.includes(x)),
      };
    };
    const hit = (row, snippet) => {
      const k = `${row.repo}:${row.id}`;
      return {
        ref: k,
        kind: steps.has(k) ? 'step' : 'record',
        title: row.title,
        snippet: snippet.trim().slice(0, 200),
        ...facts(row.repo, row.id),
      };
    };
    const tokens = query.split(/[\s,;]+/).filter(Boolean);
    const ID = /^(?:([a-z][a-z0-9-]*):)?([BF]-\d+(?:-T\d+)?)$/;
    if (tokens.every((x) => ID.test(x))) {
      for (const x of tokens) {
        const [, repo, id] = ID.exec(x);
        for (const row of [...c.records, ...c.steps].filter((r) => r.id === id && (!repo || r.repo === repo)))
          if (!hits.some((h) => h.ref === `${row.repo}:${row.id}`)) hits.push(hit(row, row.title));
      }
      return { ...head, query, hits: hits.slice(0, limit), truncated: hits.length > limit, skipped };
    }
    // B-015: each word matches where a word of the text starts; a "quoted phrase" matches its words next to each
    // other, in that order. A lone word is a phrase of one.
    const split = (text) =>
      text
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter(Boolean);
    const phrases = [...query.matchAll(/"([^"]*)"|[^"]+/g)]
      .flatMap((m) => (m[1] !== undefined ? [split(m[1])] : split(m[0]).map((w) => [w])))
      .filter((p) => p.length);
    const words = phrases.flat();
    if (!words.length) throw Error('search needs a word: letters or digits');
    const at = (ws, p, i) => p.every((w, j) => ws[i + j]?.startsWith(w));
    const holds = (text) => {
      const ws = split(text);
      return phrases.every((p) => ws.some((_, i) => at(ws, p, i)));
    };
    for (const s of c.sources) {
      const clone = join(dirname(db), 'clones', `${s.repo}.git`);
      if (!s.commit_sha || !existsSync(clone)) {
        skipped.push(s.repo);
        continue;
      }
      const rows = [...(kinds.includes('records') ? c.records : []), ...(kinds.includes('steps') ? c.steps : [])]
        .filter((r) => r.repo === s.repo && !r.archived && !/^closed$/i.test(r.status ?? ''))
        .sort((a, b) => a.file.localeCompare(b.file) || a.id.localeCompare(b.id));
      let files, ideas;
      try {
        files = fields.includes('description')
          ? filesAt(clone, s.commit_sha, [...new Set(rows.map((r) => r.file))])
          : new Map();
        // F-036-T03: every docs/ideas/*.md but the folder's README, read whole: its title is the first heading
        ideas = kinds.includes('ideas') ? ideaFiles(clone, s.commit_sha) : new Map();
      } catch {
        skipped.push(s.repo); // a git error: unread, never no hits
        continue;
      }
      for (const row of rows) {
        const text = files.get(row.file) ?? '';
        const hay = [
          fields.includes('id') ? `${row.repo}:${row.id}` : '',
          fields.includes('title') ? row.title : '',
          text,
        ]
          .join('\n')
          .toLowerCase();
        if (!holds(hay)) continue;
        const lines = text.split('\n');
        const any = (l) => split(l).some((x) => words.some((w) => x.startsWith(w)));
        hits.push(hit(row, lines.find(holds) ?? lines.find(any) ?? row.title));
      }
      for (const [file, text] of ideas) {
        const ref = `${s.repo}:ideas/${file.slice('docs/ideas/'.length)}`;
        const lines = text.split('\n');
        const title = (lines.find((l) => /^#\s/.test(l)) ?? file).replace(/^#\s+/, '').trim();
        const hay = [
          fields.includes('id') ? ref : '',
          fields.includes('title') ? title : '',
          fields.includes('description') ? text : '',
        ].join('\n');
        if (!holds(hay)) continue;
        const any = (l) => split(l).some((x) => words.some((w) => x.startsWith(w)));
        const body = fields.includes('description') ? lines : [];
        hits.push({
          ref,
          kind: 'idea',
          title,
          snippet: (
            body.find((l) => !/^#\s/.test(l) && holds(l)) ??
            body.find((l) => !/^#\s/.test(l) && any(l)) ??
            title
          )
            .trim()
            .slice(0, 200),
          records: [...new Set(text.match(/(?:\b[a-z][a-z0-9-]*:)?\b[BF]-\d+(?:-T\d+)?\b/g) ?? [])],
          area: null,
          remainingHours: null,
          state: null,
        });
      }
      if (kinds.includes('areas'))
        for (const a of c.areas.filter((x) => x.repo === s.repo)) {
          const hay = [fields.includes('id') ? a.id : '', a.title].join('\n').toLowerCase();
          if (!holds(hay)) continue;
          const open = (graph.nodes ?? []).filter((n) => n.repo === a.repo && n.state !== 'done' && areaOf(n) === a.id);
          hits.push({
            ref: `${a.repo}:${a.id}`,
            kind: 'area',
            title: a.title,
            snippet: a.title,
            area: a.id,
            remainingHours: open.some((n) => n.remainingHours === null)
              ? null
              : open.reduce((h, n) => h + n.remainingHours, 0),
            state: null,
          });
        }
    }
    return { ...head, query, hits: hits.slice(0, limit), truncated: hits.length > limit, skipped };
  }
  if (name === 'waiting_on_me') return { ...head, steps: ownerTurn().map(stepOut) };
  if (name === 'work_graph') {
    if (want.repo && !source.has(want.repo)) throw Error(`${want.repo} is not in the index`);
    if (want.repo) {
      const bad = unknown.find((u) => u.repo === want.repo);
      if (bad) throw Error(`${want.repo} is unknown: ${bad.message}`);
    }
    // F-032-T01: a node's rank is its own place in the order, else its record's, else null.
    const rank = new Map(c.order.filter((o) => o.rank !== null).map((o) => [o.ref, o.rank]));
    // F-033-T29: the steps closed in the last 7 days (today and the 6 before, in the index host's time zone)
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    const doneSince = new Date(local.getTime() - 6 * 86400000).toISOString().slice(0, 10);
    const graph = buildWorkGraph(c, { ...want, doneSince, today: localDay(now) });
    for (const n of graph.nodes ?? [])
      n.rank = rank.get(n.id) ?? (n.parent ? rank.get(`${n.repo}:${n.parent}`) : undefined) ?? null;
    // F-040-T01: a node's queue (1, 2, …) and parked come from its own ref, else its record's, like rank.
    // F-040-T03: both from the positions file.
    const sets = new Map([
      ...(c.positions?.queues ?? []).flatMap((refs, q) => refs.map((ref) => [ref, q + 1])),
      ...(c.positions?.parked ?? []).map((ref) => [ref, null]),
    ]);
    for (const n of graph.nodes ?? []) {
      const key = sets.has(n.id)
        ? n.id
        : n.parent && sets.has(`${n.repo}:${n.parent}`)
          ? `${n.repo}:${n.parent}`
          : null;
      n.queue = key ? sets.get(key) : null;
      n.parked = key !== null && sets.get(key) === null;
    }
    // F-035-T02: a node's area is its first tag (misc when untagged), ranked by the solution's area order.
    const areaRank = new Map(c.solutionAreas.filter((o) => o.rank !== null).map((o) => [o.ref, o.rank]));
    for (const n of graph.nodes ?? []) {
      n.area = n.areas?.[0] ?? 'misc';
      n.areaRank = areaRank.get(`${n.repo}:${n.area}`) ?? null;
    }
    // F-035-T06: one placement per node: Now pins, then area by area with their positions, then the rest;
    // unpositioned work by priority (B-012: rank, dependencies, ID); an open blocker before what waits on it (B-020).
    placeNodes(
      graph.nodes ?? [],
      c.positions,
      c.solutionAreas.filter((o) => o.rank !== null).map((o) => o.ref),
    );
    // F-033-T08: each node's state and block, from the whole graph so a filter never hides a block's cause.
    const view = ownerView(buildWorkGraph(c, { today: localDay(now) }), localDay(now));
    // F-033-T28: the day a step first read implemented and closed on the default branch (null when unknown or not yet).
    const days = new Map(c.stepDates.map((r) => [`${r.repo}:${r.id}`, r]));
    for (const n of graph.nodes ?? []) {
      n.implementedOn = days.get(n.id)?.implemented_on ?? null;
      n.closedOn = days.get(n.id)?.closed_on ?? null;
      const s = view.states.get(n.id);
      n.ownerState = s?.state ?? (n.state === 'done' ? 'Done' : null);
      n.block = s?.block ?? null;
      // F-033-T13: the PRs the step or record lists, as the other tools' items carry them.
      n.prs = prs({ repo: n.repo, id: n.id.slice(n.repo.length + 1) });
    }
    const sourceProblems = c.problems.map((p) => ({ repo: p.repo, message: p.message }));
    // F-033-T11: each repository's icon and label from the manifest.
    const repos = c.repoNames.map((r) => ({ id: r.id, emoji: r.emoji ?? null, label: r.label }));
    // F-033-T34: each unarchived record of the repositories answered for, for a project's backlog by priority.
    const finished = new Set(['implemented', 'verified', 'closed', 'completed']);
    const records = c.records
      .filter((r) => r.archived !== 1 && (!want.repo || r.repo === want.repo))
      .map((r) => {
        const own = stepsByParent.get(`${r.repo}:${r.id}`) ?? NONE;
        return {
          id: `${r.repo}:${r.id}`,
          repo: r.repo,
          recordId: r.id,
          title: r.title,
          kind: r.id[0],
          priority: r.priority ?? null,
          status: r.status,
          steps: own.length,
          stepsDone: own.filter((s) => finished.has(String(s.status).toLowerCase())).length,
        };
      });
    graphBuilds++;
    const value = { head, graph, sourceProblems, repos, records };
    if (cacheKey) graphCache = { key: cacheKey, value: deepFreeze(value) };
    return workGraphPart(value, want);
  }
  if (name === 'runway') {
    const view = ownerView(buildWorkGraph(c, { today: localDay(now) }), localDay(now));
    return {
      ...head,
      runway: [...view.runway].map(([repo, w]) => ({
        repo,
        agentHours: w.agent,
        atLeast: w.unestimated.length > 0,
        unestimated: w.unestimated,
        blocks: w.blocks,
        unblockOwnerHours: w.unblockOwnerHours,
      })),
      nothingToDo: view.nothingToDo,
    };
  }
  if (name === 'project_health') {
    const projects = healthOfProjects(c, now, ownerTurn(), prsByItem);
    // F-033-T25: one solution row: the coordinator's stored entries, the gap review's count and the snapshot's age
    const today = now.toISOString().slice(0, 10);
    const entry = (kind, last, state, more = {}) => ({
      kind,
      trigger: 'event',
      last,
      next: null,
      state,
      evidence: null,
      ...more,
    });
    const row = c.health.find((h) => {
      const s = c.sources.find((x) => x.repo === h.repo);
      return h.solution && s?.commit_sha && h.commit_sha === s.commit_sha;
    });
    let stored = null;
    try {
      stored = JSON.parse(row?.solution ?? 'null');
    } catch {
      // unreadable: unknown
    }
    const days = (d) => Math.floor((Date.parse(today) - Date.parse(d)) / 86400000);
    const gaps = gapReview(c, buildWorkGraph(c, { today: localDay(now) }), projects, done, recordTexts(db, c)).length;
    // B-054-T02: snapshot-age uses the oldest repository update and names every stale one; snapshot stays the newest
    const aged = updated
      .map((u) => ({ repo: u.repo, at: u.at, ms: u.at ? Date.parse(u.at) : NaN }))
      .filter((u) => !Number.isNaN(u.ms));
    const oldest = aged.reduce((a, b) => (!a || b.ms < a.ms ? b : a), null);
    const hours = oldest ? Math.floor((now - oldest.ms) / 3600000) : null;
    const repos = aged.filter((u) => Math.floor((now - u.ms) / 3600000) >= 24).map((u) => u.repo);
    // F-033-T31: the newest Bricks release, from the bricks source's row at its cached commit
    const bricks = c.health.find((h) => {
      const s = c.sources.find((x) => x.repo === h.repo);
      return h.repo === 'bricks' && s?.commit_sha && h.commit_sha === s.commit_sha;
    });
    return {
      ...head,
      projects,
      latestBricks: bricks?.release_tag ?? null,
      solution: {
        repo: Array.isArray(stored) ? row.repo : null,
        activities: [
          ...(Array.isArray(stored)
            ? stored.map((a) => (a.kind === 'order-age' && a.last ? { ...a, days: days(a.last) } : a))
            : ['order-age', 'contract-versions', 'cross-project-audit'].map((k) => entry(k, null, 'unknown'))),
          entry('gap-review', today, gaps ? 'due' : 'fine', { gaps }),
          hours === null
            ? entry('snapshot-age', null, 'unknown')
            : entry('snapshot-age', oldest.at.slice(0, 10), hours < 24 ? 'fine' : 'overdue', { hours, repos }),
        ],
      },
    };
  }
  // F-061-T07: the links file of the repository that holds it (the solution's), at the cached commit.
  if (name === 'project_links') {
    for (const s of c.sources) {
      const clone = join(dirname(db), 'clones', `${s.repo}.git`);
      if (s.layout === 'unreadable' || !s.commit_sha || !existsSync(clone)) continue;
      const files = filesAt(clone, s.commit_sha, ['.solution.json', LINKS_FILE]);
      if (files.size < 2) continue;
      const labels = labelsOf(JSON.parse(files.get('.solution.json')));
      const parsed = parseLinks(files.get(LINKS_FILE), labels);
      if (parsed.problems.length) throw Error(`the links file is not valid: ${parsed.problems.join('; ')}`);
      if (typeof want.project !== 'string' || !Object.hasOwn(labels, want.project)) {
        const shown = String(JSON.stringify(want.project)).slice(0, 60);
        throw Error(`${shown} is not a project of the solution; known: ${Object.keys(labels).join(', ')}`);
      }
      const source = from({ repo: s.repo, file: LINKS_FILE });
      return { ...head, project: want.project, ...projectLinks(parsed, labels, want.project), source };
    }
    throw Error(`no repository of the index holds ${LINKS_FILE} in a local clone`);
  }
  if (name === 'gap_review') {
    const texts = recordTexts(db, c);
    return {
      ...head,
      gaps: gapReview(
        c,
        buildWorkGraph(c, { today: localDay(now) }),
        healthOfProjects(c, now, ownerTurn(), prsByItem),
        done,
        texts,
      ),
      notServed: texts.notServed,
    };
  }
  if (name === 'solution_order') {
    const listed = c.order.filter((o) => o.rank !== null);
    const bad = c.order.find((o) => o.rank === null);
    const row = listed[0] ?? bad;
    const s = row ? source.get(row.repo) : null;
    const item = (o) => {
      const k = o.ref;
      const kind = steps.has(k) ? 'step' : records.has(k) ? 'record' : null;
      const r = steps.get(k) ?? records.get(k);
      return {
        rank: o.rank,
        ref: k,
        note: o.note ?? '',
        known: kind !== null,
        kind,
        title: r?.title ?? null,
        status: r?.status ?? null,
        source: r ? from(r) : null,
      };
    };
    return {
      ...head,
      items: listed.map(item),
      // F-032-T05: the base the reorder job checks, so NERV can propose a reorder from what the index served.
      base: bad || !row ? null : itemsBase(listed.map((o) => ({ ref: o.ref, note: o.note ?? '' }))),
      problem: bad?.note ?? null,
      source: row && s ? from({ repo: row.repo, file: row.file }) : null,
      // F-040-T01: each queue's refs in order, and the parked refs; F-040-T03: from the positions file.
      queues: c.positions?.queues ?? [],
      parked: c.positions?.parked ?? [],
    };
  }
  if (name === 'solution_areas') {
    const known = new Map(c.areas.map((a) => [`${a.repo}:${a.id}`, a]));
    const listed = c.solutionAreas.filter((o) => o.rank !== null);
    const ordered = new Set(listed.map((o) => o.ref));
    const tags = (s) => {
      try {
        const v = JSON.parse(s.areas ?? '[]');
        return Array.isArray(v) ? v : [];
      } catch {
        return [];
      }
    };
    const progress = (ref) => {
      const [repo, id] = ref.split(':');
      const mine = c.steps.filter((s) => s.repo === repo && tags(s).includes(id));
      const left = mine.filter((s) => !done(`${s.repo}:${s.id}`));
      // B-021-T01: work_graph's remaining hours (an implemented step has none left), implemented steps apart.
      const implemented = left.filter(isImplementedStep).length;
      const hours = left.reduce((h, s) => h + (remainingOfStep(s) ?? 0), 0);
      return {
        done: mine.length - left.length,
        implemented,
        open: left.length - implemented,
        hoursLeft: Math.round(hours * 100) / 100,
      };
    };
    const area = (ref, a) => ({
      ref,
      repo: ref.split(':')[0],
      id: ref.split(':')[1],
      known: !!a,
      title: a?.title ?? null,
      scope: a?.scope ?? '',
      acceptance: a?.acceptance ?? '',
      ...progress(ref),
    });
    const unordered = c.areas.filter((a) => !ordered.has(`${a.repo}:${a.id}`)).map((a) => area(`${a.repo}:${a.id}`, a));
    const file = listed[0]?.file;
    return {
      ...head,
      items: listed.map((o) => ({ rank: o.rank, note: o.note ?? '', ...area(o.ref, known.get(o.ref)) })),
      unordered,
      problems: [
        ...c.areaProblems.map((p) => p.message),
        ...listed
          .filter((o) => !known.has(o.ref))
          .map((o) => `${o.file}: ${o.ref} is not an area of ${o.ref.split(':')[0]}`),
        ...(file ? unordered.map((u) => `${file}: ${u.ref} is not in the order`) : []),
      ],
    };
  }
  if (name === 'work_stats') return { ...head, ...workStats(c, want, now, unknown) };
  if (name === 'trend_stats') return { ...head, ...trendStats(c, want, now, unknown, db) };
  const x = `${want.repo}:${want.id}`;
  const items = [];
  for (const d of c.depends) {
    const k = `${d.repo}:${d.item}`;
    if (key(d.repo, d.target) !== x || done(k) || items.some((i) => `${i.repo}:${i.id}` === k)) continue;
    if (steps.has(k)) items.push(stepOut(steps.get(k)));
    else if (records.has(k)) items.push(recordOut(records.get(k)));
  }
  return { ...head, ref: x, items };
}

// B-030-T05: one part's page (B-030-T02), from a built work_graph; B-030-T04: never the whole answer.
function workGraphPart({ head, graph, sourceProblems, repos, records }, want) {
  // B-030-T02: one part, by id after the cursor, at most PAGE nodes; the edges into them, met ones titled.
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const all = graph.nodes
    .filter((n) => (n.state === 'done') === (want.part === 'done'))
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  const rest = want.cursor ? all.filter((n) => n.id > want.cursor) : all;
  const nodes = rest.slice(0, PAGE);
  const mine = new Set(nodes.map((n) => n.id));
  const edges = graph.edges
    .filter((e) => mine.has(e.to))
    .map((e) => {
      const met = byId.get(e.from)?.state === 'done';
      return met ? { ...e, met, title: byId.get(e.from).title } : { ...e, met };
    });
  const page = {
    ...head,
    ...graph,
    part: want.part,
    total: all.length,
    nodes,
    edges,
    nextCursor: rest.length > PAGE ? nodes.at(-1).id : null,
    sourceProblems,
    repos,
  };
  return want.part === 'open' && !want.cursor ? { ...page, records } : page;
}

// F-033-T09: each repository's harness version, last audit, latest template release and periodic reviews; the
// project_health answer and (F-033-T10) the gap review's harness gaps.
// F-033-T24: `turn` (the owner steps waiting) adds the owner queue to each project that has activities.
function healthOfProjects(c, now, turn, prsByItem) {
  const at = new Map(c.health.map((h) => [h.repo, h]));
  const current = (s) => {
    const h = at.get(s.repo);
    return h && s.commit_sha && h.commit_sha === s.commit_sha ? h : null;
  };
  // F-033-T09: the template's own harness version is the latest release; a review is due its interval after its
  // newest evidence, overdue once that date has passed (or when it has none).
  const today = now.toISOString().slice(0, 10);
  const plus = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
  return c.sources.map((s) => {
    const h = current(s);
    const template = h?.template ? c.sources.find((x) => x.owner_name === h.template) : null;
    let reviews;
    try {
      reviews = (JSON.parse(h?.reviews ?? '[]') ?? []).map((r) => {
        const due = r.last ? plus(r.last, r.days) : null;
        return { ...r, due, overdue: due === null || due < today };
      });
    } catch {
      reviews = [];
    }
    const out = {
      repo: s.repo,
      harnessVersion: h?.harness_version ?? null,
      lastAudit: h?.last_audit ?? null,
      bricksVersion: h?.bricks_version ?? null,
      harnessOptIns: (() => {
        try {
          return JSON.parse(h?.harness_opt_ins ?? 'null');
        } catch {
          return null;
        }
      })(),
    };
    if (h?.template) out.latestRelease = (template && current(template)?.harness_version) ?? null;
    if (reviews.length) out.reviews = reviews;
    // F-033-T20: the activities beyond the reviews, each { kind, trigger, last, next, state, evidence }; a cache from
    // before it has none
    try {
      const activities = JSON.parse(h?.activities ?? 'null');
      if (Array.isArray(activities)) out.activities = activities;
    } catch {
      // unreadable: left out, never read as fine
    }
    if (out.activities) {
      // since: the day the first merged PR naming the step merged; a step no merged PR names is undated
      const waiting = turn
        .filter((t) => t.repo === s.repo)
        .map((t) => ({
          file: t.file,
          since:
            (prsByItem.get(`${t.repo}:${t.id}`) ?? NONE)
              .filter((p) => p.merged_at)
              .map((p) => p.merged_at.slice(0, 10))
              .sort()[0] ?? null,
        }));
      const oldest = waiting.filter((w) => w.since).sort((a, b) => a.since.localeCompare(b.since))[0];
      out.activities = [
        ...out.activities,
        {
          kind: 'owner-queue',
          trigger: 'event',
          last: oldest?.since ?? null,
          next: null,
          state: waiting.length ? 'due' : 'fine',
          evidence: oldest?.file ?? waiting[0]?.file ?? null,
          waiting: waiting.length,
          oldestDays: oldest ? Math.floor((Date.parse(today) - Date.parse(oldest.since)) / 86400000) : null,
          undated: waiting.filter((w) => !w.since).length,
        },
      ];
    }
    return out;
  });
}

// F-029-T01: the numbers behind NERV's live index charts, small enough to send whole.
function workStats(c, { repo, days }, now, unknown) {
  if (repo && !c.sources.some((s) => s.repo === repo)) throw Error(`${repo} is not in the index`);
  const bad = unknown.find((u) => u.repo === repo);
  if (bad) throw Error(`${repo} is unknown: ${bad.message}`);
  const mine = (row) => !repo || row.repo === repo;
  const records = {};
  for (const r of c.records.filter((r) => mine(r) && r.archived !== 1 && r.status !== 'Closed')) {
    const by = (records[r.repo] ??= {});
    (by[r.status] ??= []).push(r.id);
  }
  const steps = {};
  for (const s of c.steps.filter((s) => mine(s) && !DONE_STEPS.has(String(s.status).toLowerCase()))) {
    const by = (steps[s.repo] ??= {});
    by[s.status] = (by[s.status] ?? 0) + 1;
  }
  const since = new Date(now.getTime() - days * 86400000).toISOString();
  const monday = (day) => {
    const d = new Date(`${day}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  };
  const merged = {};
  for (const p of c.merged.filter(mine)) {
    const m = (merged[p.repo] ??= { from: p.merged_at.slice(0, 10), daily: {}, weekly: {} });
    if (p.merged_at < since) continue;
    const day = p.merged_at.slice(0, 10);
    m.daily[day] = (m.daily[day] ?? 0) + 1;
    m.weekly[monday(day)] = (m.weekly[monday(day)] ?? 0) + 1;
  }
  return { days, since: since.slice(0, 10), records, steps, merged };
}

// F-043-T01: weekly trends per repository, from the store F-043-T04 added: step_dates (last close day), step_hours
// (baseline and actual agent hours; an archived step's from the task file it last held), merged_prs and runs.
const FAILED = new Set(['failure', 'timed_out', 'startup_failure']);
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const round = (n) => Math.round(n * 1000) / 1000;
const mondayOf = (day) => {
  const d = new Date(`${day.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};

function trendStats(c, { repo, weeks }, now, unknown, db) {
  if (repo && !c.sources.some((s) => s.repo === repo)) throw Error(`${repo} is not in the index`);
  const bad = unknown.find((u) => u.repo === repo);
  if (bad) throw Error(`${repo} is unknown: ${bad.message}`);
  const since =
    weeks === 'all'
      ? null
      : new Date(Date.parse(mondayOf(now.toISOString())) - (weeks - 1) * 7 * 86400000).toISOString().slice(0, 10);
  const repos = {};
  const of = (r) => (repos[r] ??= { from: {}, weekly: {}, series: {} });
  const earliest = (r, series, day) => {
    const from = of(r).from;
    if (!from[series] || day < from[series]) from[series] = day;
  };
  const week = (r, day) => (since && mondayOf(day) < since ? null : (of(r).weekly[mondayOf(day)] ??= {}));
  const listOf = (r, day, key) => {
    const w = mondayOf(day);
    return ((of(r).series[w] ??= {})[key] ??= []);
  };
  const mine = (row) => !repo || row.repo === repo;
  const steps = new Map(c.steps.map((s) => [`${s.repo}:${s.id}`, s]));
  const hours = new Map(c.stepHours.map((h) => [`${h.repo}:${h.id}`, h]));
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  for (const d of c.stepDates.filter(mine)) {
    if (!d.closed_on) continue;
    earliest(d.repo, 'steps', d.closed_on);
    const k = `${d.repo}:${d.id}`;
    const step = steps.get(k);
    if (step && !DONE_STEPS.has(String(step.status).toLowerCase())) continue; // reopened
    let effort = { baseline: null, actual: null };
    if (step) {
      const h = hours.get(k);
      effort = { baseline: num(h?.baseline_agent_hours), actual: num(h?.actual_agent_hours) };
    } else {
      try {
        const e = JSON.parse(d.task ?? 'null')?.effort;
        effort = { baseline: num(e?.baselineAgentHours), actual: num(e?.actualAgentHours) };
      } catch {
        // an archived task file that was not JSON: counted, without hours
      }
    }
    const day = d.last_closed_on ?? d.closed_on;
    if (effort.actual !== null && effort.baseline) earliest(d.repo, 'actual', day);
    const w = week(d.repo, day);
    if (!w) continue;
    w.steps = (w.steps ?? 0) + 1;
    if (effort.baseline === null) w.unestimated = (w.unestimated ?? 0) + 1;
    else w.hours = round((w.hours ?? 0) + effort.baseline);
    if (effort.actual !== null && effort.baseline)
      listOf(d.repo, day, 'accuracy').push(effort.actual / effort.baseline);
  }
  for (const p of c.merged.filter(mine)) {
    earliest(p.repo, 'prs', p.merged_at.slice(0, 10));
    if (p.created_at) earliest(p.repo, 'lead', p.merged_at.slice(0, 10));
    const w = week(p.repo, p.merged_at);
    if (!w) continue;
    w.prs = (w.prs ?? 0) + 1;
    if (p.created_at)
      listOf(p.repo, p.merged_at, 'lead').push((Date.parse(p.merged_at) - Date.parse(p.created_at)) / 3600000);
  }
  const branch = new Map(c.sources.map((s) => [s.repo, s.ref]));
  for (const r of c.runs.filter(mine)) {
    const main = r.event === 'push' && r.branch === branch.get(r.repo);
    if (!main && r.event !== 'pull_request') continue;
    earliest(r.repo, 'ci', r.created_on);
    const w = week(r.repo, r.created_on);
    if (!w) continue;
    const ci = (w.ci ??= { main: 0, prs: 0, failed: 0, reruns: 0, finished: 0 });
    ci[main ? 'main' : 'prs'] += 1;
    if (r.conclusion) ci.finished += 1;
    if (FAILED.has(r.conclusion)) ci.failed += 1;
    if (r.attempt > 1) ci.reruns += 1;
  }
  for (const r of Object.values(repos)) {
    for (const [monday, w] of Object.entries(r.weekly)) {
      const s = r.series[monday] ?? {};
      if (s.accuracy) w.accuracy = round(median(s.accuracy));
      if (s.lead) w.leadHours = round(median(s.lead));
      if (w.ci) {
        const { finished, ...ci } = w.ci;
        w.ci = { ...ci, failed: finished ? round(ci.failed / finished) : null };
      }
    }
    r.weekly = Object.fromEntries(Object.entries(r.weekly).sort(([a], [b]) => a.localeCompare(b)));
    delete r.series;
  }
  // F-043-T03: each repository's audits from its local clone at the cached commit; null when there is none to read
  for (const s of c.sources.filter((x) => mine(x) && x.layout !== 'unreadable')) {
    const clone = join(dirname(db), 'clones', `${s.repo}.git`);
    Object.assign(
      of(s.repo),
      s.commit_sha && existsSync(clone) ? auditsOf(clone, s.commit_sha, since, now) : { audits: null, due: null },
    );
    delete repos[s.repo].series;
  }
  // F-043-T02: the solution's events in the range: the coordinator's file (beside its order), Harness tags, adoptions
  // F-043-T05: and each closed step that carries marks
  const found = solutionEvents(join(dirname(db), 'clones'), c.sources, c.order[0]?.repo, c.stepDates);
  const events = found.events.filter(
    (e) => (!since || e.date >= since) && (!repo || e.repo === repo || e.repo === 'all'),
  );
  return { weeks, since, repos, events, eventProblems: found.problems };
}

// F-043-T03: findings are counted by class from the report's findings table (the manifest's findings list, 🦺 Harness
// F-134, carries no class; it gives the count when present). The class is matched on the table's Class or
// Classification cell by its words, first match wins; a hypothesis or proposal is other.
const CLASSES = [
  [/hypothes|clue/i, 'other'],
  [/\b(bug|defect)/i, 'confirmed bug'],
  [/incomplete|missing/i, 'incomplete agreed work'],
  [/documentation/i, 'documentation'],
  [/drift/i, 'drift'],
  [/annotation|context/i, 'annotation'],
];
function findingClasses(text) {
  const lines = (text ?? '').split('\n');
  const at = lines.findIndex((l) => /^#{2,3} .*\bfindings\b/i.test(l));
  if (at < 0) return null;
  const head = lines.findIndex((l, i) => i > at && l.startsWith('|'));
  const cells = (l) =>
    l
      .split('|')
      .slice(1, -1)
      .map((x) => x.trim());
  const col = head < 0 ? -1 : cells(lines[head]).findIndex((x) => /^class(ification)?$/i.test(x));
  if (col < 0) return null;
  const byClass = {};
  for (let i = head + 2; i < lines.length && lines[i].startsWith('|'); i++) {
    const label = cells(lines[i])[col] ?? '';
    const name = CLASSES.find(([re]) => re.test(label))?.[1] ?? 'other';
    byClass[name] = (byClass[name] ?? 0) + 1;
  }
  return byClass;
}

function auditsOf(clone, commit, since, now) {
  const names = cloneGit(clone, ['ls-tree', '--name-only', commit, 'docs/audits/'])
    .toString('utf8')
    .split('\n')
    .filter((n) => /^docs\/audits\/\d{4}-\d{2}-\d{2}[^/]*\.audit\.json$/.test(n));
  const files = filesAt(clone, commit, [...names, '.harness.json']);
  const json = (text) => {
    try {
      return JSON.parse(text ?? 'null');
    } catch {
      return null;
    }
  };
  const manifests = names
    .map((n) => json(files.get(n)))
    .filter((m) => m && typeof m.reviewed === 'string' && !Number.isNaN(Date.parse(m.reviewed)) && m.areas)
    .sort((a, b) => a.reviewed.localeCompare(b.reviewed));
  const reports = filesAt(
    clone,
    commit,
    manifests.map((m) => m.report).filter((r) => typeof r === 'string'),
  );
  const audits = [];
  for (const m of manifests) {
    const date = m.reviewed.slice(0, 10);
    if (since && date < since) continue;
    const areas = {};
    for (const [name, a] of Object.entries(m.areas)) (areas[a?.result] ??= []).push(name);
    const byClass = findingClasses(reports.get(m.report));
    const listed = Array.isArray(m.findings) ? m.findings.length : null;
    audits.push({
      date,
      kind: m.kind ?? null,
      report: m.report ?? null,
      areas,
      findings: {
        count: listed ?? (byClass ? Object.values(byClass).reduce((a, b) => a + b, 0) : null),
        from: listed !== null ? 'manifest' : byClass ? 'report' : null,
        byClass,
      },
    });
  }
  // Each time an area went past its audit interval before a report covered it again (check:audits' rule: a blocked
  // result is never fresh, so it never goes due); only when the audit is enforced.
  const audit = json(files.get('.harness.json'))?.audit;
  const due = [];
  if (audit?.enforce === true) {
    const days = Number.isInteger(audit.days) && audit.days > 0 ? audit.days : 7;
    const last = new Map();
    const went = (name, from, to) => {
      const at = Date.parse(from) + days * 86400000;
      if (to !== null && Date.parse(to) <= at) return;
      if (to === null && now.getTime() <= at) return;
      const d = new Date(at).toISOString().slice(0, 10);
      const landed = to?.slice(0, 10) ?? null;
      if (since && (landed ?? now.toISOString().slice(0, 10)) < since) return;
      const e = due.find((x) => x.due === d && x.landed === landed);
      if (e) e.areas.push(name);
      else due.push({ due: d, landed, areas: [name] });
    };
    for (const m of manifests)
      for (const [name, a] of Object.entries(m.areas)) {
        if (last.has(name)) went(name, last.get(name), m.reviewed);
        if (a?.result === 'blocked') last.delete(name);
        else last.set(name, m.reviewed);
      }
    for (const [name, at] of last) went(name, at, null);
    for (const e of due) e.areas.sort();
    due.sort(
      (a, b) =>
        a.due.localeCompare(b.due) ||
        (a.landed === null) - (b.landed === null) ||
        (a.landed ?? '').localeCompare(b.landed ?? ''),
    );
  }
  return { audits, due };
}
