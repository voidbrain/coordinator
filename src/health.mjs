// F-024-T09: each repository's harness release and newest audit date, in a `health` table of the cache beside the
// builder's own tables. Read at the commit the builder recorded in `sources`, so both come from the same tree; the
// screen shows a row only while its commit is the source's, and anything missing reads as unknown (null).
import { templateOf } from './template-name.mjs';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { calibrate, estimationDefaults } from '../tools/work-items.mjs';
import { localDay } from './work-graph.mjs';

const COLUMNS = [
  'repo',
  'commit_sha',
  'harness_version',
  'last_audit',
  'template',
  'reviews',
  'activities',
  'solution',
  'bricks_version',
  'release_tag',
  'harness_opt_ins',
];
const SHA = /^[a-f0-9]{40}$/;

// The version in `.harness.json` and the newest audit date among docs/audits entries named YYYY-MM-DD…, none in the
// future. `read(path)` answers a file's text or null; `list(dir)` its entry names ([] when absent).
// F-033-T21: `changed(path)` answers the day a file last changed at the commit and `readAll(paths)` many files at once;
// a reader without them leaves coverage and calibration unknown.
// F-033-T22: `lastJob(names)`, `landed(from)` and `descends(child, parent)` (below, localReader) date the work-usage
// ledger and the backlog header; `names` are the repository's labels in that ledger (its id and owner/name).
export async function healthOf({
  read,
  list,
  changed,
  readAll,
  lastJob,
  landed,
  descends,
  merged,
  tags,
  names = [],
  // B-018-T01: the local day, as the backlog header and git's commit days (%cs) are; never the UTC day.
  today = localDay(),
}) {
  let harness = null;
  try {
    harness = JSON.parse((await read('.harness.json')) ?? 'null');
  } catch {
    // not valid JSON: unknown
  }
  const text = (v) => (typeof v === 'string' && v ? v : null);
  // F-033-T16: the newest dated entry of a folder, none in the future, with its path (on a day with several, a
  // Markdown report before a manifest).
  const newestFile = async (dir, names) => {
    const dated = (names ?? (await list(dir)))
      .map((f) => ({ f, d: /^(\d{4}-\d{2}-\d{2})(?![\d])/.exec(f)?.[1] }))
      .filter(({ d }) => d && !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) && d <= today)
      .sort(
        (a, b) =>
          a.d.localeCompare(b.d) || Number(a.f.endsWith('.md')) - Number(b.f.endsWith('.md')) || a.f.localeCompare(b.f),
      );
    const top = dated.at(-1);
    return top ? { last: top.d, result: `${dir}/${top.f}` } : { last: null, result: null };
  };
  const audit = await newestFile('docs/audits');
  const lastAudit = audit.last;
  // F-033-T32 (owner 2026-12-06 chose (b)): each run of a review, oldest first: its date, its document, the skills it
  // recorded (a `skills` list in its JSON manifest or receipt, else null) and how many active records still name its
  // document (null when the records cannot be read). Tokens are never served here: NERV reads its own private store.
  const recordNames = (await list('docs/work/records')).filter((f) => f.endsWith('.md'));
  const recordTexts = readAll ? await readAll(recordNames.map((f) => `docs/work/records/${f}`)) : null;
  const skillsOf = (v) => (Array.isArray(v) && v.every((x) => typeof x === 'string') ? v : null);
  const json = async (path) => {
    try {
      return JSON.parse((await read(path)) ?? 'null');
    } catch {
      return null;
    }
  };
  // F-033-T33: the findings a run's manifest lists (🦺 Harness F-134-T01: an id, its text, its evidence a path, a URL
  // or null), as items; null when it lists none or the list is not one check:audits accepts.
  const findingsOf = (v) =>
    Array.isArray(v) &&
    v.every(
      (f) =>
        typeof f?.id === 'string' &&
        f.id &&
        typeof f.text === 'string' &&
        f.text &&
        (f.evidence === null || typeof f.evidence === 'string'),
    ) &&
    new Set(v.map((f) => f.id)).size === v.length
      ? v.map(({ id, text, evidence }) => ({ id, text, evidence }))
      : null;
  const run = (date, result, manifest) => ({
    date,
    result,
    skills: skillsOf(manifest?.skills),
    findings: findingsOf(manifest?.findings),
    openFindings: recordTexts ? recordTexts.filter((t) => typeof t === 'string' && t.includes(result)).length : null,
  });
  const runsOf = async (dir, only) => {
    const names = only ?? (await list(dir));
    const dated = names.filter((f) => {
      const d = /^(\d{4}-\d{2}-\d{2})(?![\d])/.exec(f)?.[1];
      // B-026-T01: the date round-trips, as in check:freshness (Date.parse rolls 2026-02-30 over to March).
      const day = d ? new Date(`${d}T00:00:00Z`) : null;
      return d && !Number.isNaN(day.getTime()) && day.toISOString().slice(0, 10) === d && d <= today;
    });
    const stem = (f) => f.replace(/(\.[a-z]+)?\.(md|json)$/, '');
    const runs = [];
    for (const f of dated.filter(
      (f) => f.endsWith('.md') || !dated.some((m) => m.endsWith('.md') && stem(m) === stem(f)),
    )) {
      const manifest = f.endsWith('.json') ? f : dated.find((m) => m.endsWith('.json') && stem(m) === stem(f));
      runs.push(run(f.slice(0, 10), `${dir}/${f}`, manifest ? await json(`${dir}/${manifest}`) : null));
    }
    return runs.sort((a, b) => a.date.localeCompare(b.date) || a.result.localeCompare(b.result));
  };
  // F-033-T09: each periodic review with its newest dated evidence and its interval from .harness.json.
  const days = (v) => (Number.isInteger(v) && v > 0 ? v : null);
  const reviews = [];
  if (days(harness?.audit?.days))
    reviews.push({ kind: 'audit', ...audit, days: harness.audit.days, runs: await runsOf('docs/audits') });
  // F-065: maintenance reviews are a file each in maintenance-reviews/ (project-harness:B-227); the single file every
  // review rewrote before is the first of them. Newest day first; files are read only until the answer is found.
  const dayOf = (v) =>
    typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v) && v.slice(0, 10) <= today ? v.slice(0, 10) : null;
  const single = 'docs/agents/maintenance-review.json';
  const folder = 'docs/agents/maintenance-reviews';
  const first = await json(single);
  const receipts = [
    ...(await list(folder))
      .filter((f) => f.endsWith('.json') && dayOf(f))
      .sort()
      .reverse()
      .map((f) => ({ path: `${folder}/${f}`, day: dayOf(f) })),
    ...(dayOf(first?.reviewed) ? [{ path: single, day: dayOf(first.reviewed), receipt: first }] : []),
  ].sort((a, b) => b.day.localeCompare(a.day));
  const newest = async (fits) => {
    for (const r of receipts) {
      if (!('receipt' in r)) r.receipt = await json(r.path);
      if (r.receipt && fits(r.receipt)) return r;
    }
    return null;
  };
  if (days(harness?.maintenance?.reviewDays)) {
    const last = await newest(() => true);
    reviews.push({
      kind: 'maintenance',
      last: last?.day ?? null,
      result: last?.path ?? null,
      days: harness.maintenance.reviewDays,
      runs: last ? [run(last.day, last.path, last.receipt)] : [],
    });
  }
  // F-039-T01: as check:freshness reads them: <dir>/<kind>/<date>.md and the flat <dir>/<date>-<kind>.md (dir defaults
  // to docs/reviews; a dir that is not a relative path inside the repository is ignored). B-026-T01: a dir may hold
  // dots (.github/reviews), both names match whatever their case, and in <kind>/ only <date>.md is a run.
  for (const [kind, r] of Object.entries(harness?.reviews ?? {}))
    if (/^[a-z][a-z0-9-]*$/.test(kind) && days(r?.days)) {
      const given = typeof r.dir === 'string' ? r.dir.replace(/\/+$/, '') : '';
      const inside = given.split('/').every((p) => /^[a-z0-9_.-]+$/i.test(p) && p !== '.' && p !== '..');
      const dir = inside ? given : 'docs/reviews';
      const flat = (await list(dir)).filter((f) => f.slice(10).toLowerCase() === `-${kind}.md`);
      const own = (await list(`${dir}/${kind}`)).filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/i.test(f));
      const runs = [...(await runsOf(`${dir}/${kind}`, own)), ...(await runsOf(dir, flat))].sort(
        (a, b) => a.date.localeCompare(b.date) || a.result.localeCompare(b.result),
      );
      const top = runs.at(-1);
      reviews.push({ kind, last: top?.date ?? null, result: top?.result ?? null, days: r.days, runs });
    }
  // F-033-T36: each review's guide, as check:freshness names it (reviews.<kind>.doc, else the template's page for the
  // kind), and its first sentence: the first paragraph after the title, comments and quotes left out; null when the
  // guide cannot be read.
  const guides = {
    audit: 'docs/agents/audit.md',
    maintenance: 'docs/agents/maintenance.md',
    token: 'docs/agents/rule-review.md',
    architecture: 'docs/agents/architecture-review.md',
    skills: 'docs/agents/skills.md',
  };
  for (const review of reviews) {
    const doc = harness?.reviews?.[review.kind]?.doc;
    const guide = typeof doc === 'string' && doc ? doc : (guides[review.kind] ?? guides.maintenance);
    // comment lines are dropped whole, line by line (a comment may span lines)
    const kept = [];
    let inComment = false;
    for (const line of ((await read(guide)) ?? '').split('\n')) {
      const t = line.trim();
      if (inComment || t.startsWith('<!--')) inComment = !t.includes('-->');
      else kept.push(t);
    }
    const paragraph = kept
      .join('\n')
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .find((p) => p && !/^(#|>|```|\||<)/.test(p));
    review.guide = guide;
    review.guideSentence = paragraph
      ? /^[\s\S]*?[.!?](?=\s|$)|^[\s\S]*$/.exec(paragraph.replace(/\s+/g, ' '))[0]
      : null;
  }
  // F-033-T20 (owner 2026-12-05, "t20 event"): the template gives the rule review and the behaviour checks no interval,
  // so they are event-driven: `last` from evidence the project keeps (a rule outcome in its maintenance receipt), else
  // unknown, never fine; no `next`. The behaviour checks are listed when a runner is set; their runs are local only.
  const event = (kind, last, evidence) => ({
    kind,
    trigger: 'event',
    last,
    next: null,
    state: last ? 'fine' : 'unknown',
    evidence: last ? evidence : null,
  });
  const ruleReview = await newest((r) => Array.isArray(r.outcomes) && r.outcomes.some((o) => o?.kind === 'rule'));
  const activities = harness
    ? [
        event('rule-review', ruleReview?.day ?? null, ruleReview?.path),
        ...(text(harness.behaviour?.runner) ? [event('behaviour-checks', null, null)] : []),
      ]
    : [];
  // F-033-T21: coverage, when the project measures it: the day its committed coverage table last changed.
  if (harness?.coverage?.summary) {
    const table = 'docs/agents/coverage.json';
    const day = changed && (await read(table)) !== null ? await changed(table) : null;
    activities.push(event('coverage', day && day <= today ? day : null, table));
  }
  // Estimate calibration, when steps are estimated: the last re-estimation day, and due when calibrate says so.
  const estimation = harness?.workItems?.enabled ? harness.workItems.estimation : undefined;
  if (estimation && typeof estimation === 'object') {
    let found = null;
    try {
      const dir = harness.workItems.tasks ?? 'docs/work/tasks';
      const names = (await list(dir)).filter((f) => f.endsWith('.json'));
      const texts = readAll ? await readAll(names.map((f) => `${dir}/${f}`)) : null;
      if (texts) {
        const c = calibrate(
          texts.filter(Boolean).map((t) => JSON.parse(t)),
          { ...estimationDefaults, ...estimation },
        );
        found = { since: c.since, due: c.due, reasons: c.reasons };
      }
    } catch {
      // unreadable settings or steps: unknown
    }
    const last = found?.since && found.since <= today ? found.since : null;
    activities.push(
      found
        ? {
            ...event('estimate-calibration', last, '.harness.json'),
            state: found.due ? 'due' : last ? 'fine' : 'unknown',
            evidence: '.harness.json',
            reasons: found.reasons,
          }
        : event('estimate-calibration', null, null),
    );
  }
  // F-033-T22: work-usage measurement, when enabled: the newest job the private local ledger holds for the repository
  // (only its start day is read and served); none there reads never run, an unreadable ledger unknown.
  if (harness?.workUsage?.enabled) {
    const started = lastJob ? lastJob(names, today) : undefined;
    const day = typeof started === 'string' ? started.slice(0, 10) : null;
    activities.push({
      ...event('work-usage', day, 'work-usage ledger (local)'),
      ...(started === null ? { state: 'never run' } : {}),
    });
  }
  // Backlog freshness, as check:freshness reads it: the PRs merged on the first-parent line since the commit the
  // backlog header names (docs/BACKLOG.md, else the newest entry of the reconciliation log for a built ledger), a merge
  // that only records evidence exempt; due while under freshness.backlogPRs and backlogDays, overdue at either or for
  // a commit with no PR; a header or commit that cannot be read is unknown.
  // B-028-T01: a project with docs/work records reads it from them instead: the sweep debt (sweepDebt, below).
  const taskDir = harness?.workItems?.tasks ?? 'docs/work/tasks';
  const taskNames = harness ? (await list(taskDir)).filter((f) => f.endsWith('.json')) : [];
  const ledger = await read('docs/BACKLOG.md');
  if (taskNames.length) {
    activities.push(await sweepDebt({ harness, dir: taskDir, names: taskNames, readAll, merged, changed, today }));
  } else if (harness && (ledger !== null || harness.workItems?.enabled)) {
    activities.push(await backlogFreshness({ harness, ledger, read, list, landed, descends, today }));
  }
  // F-033-T25: the solution row's stored part, for the coordinator only: when the order and SOLUTION.md last changed,
  // SOLUTION.md's version compatibility table, and the newest cross-project audit report in docs/audits.
  let solution = null;
  if (harness?.solution?.role === 'coordinator') {
    const day = async (path) => {
      const d = changed && (await read(path)) !== null ? await changed(path) : null;
      return d && d <= today ? d : null;
    };
    const md = (await read('docs/SOLUTION.md')) ?? '';
    const table = /^### Version compatibility\n\n((?:\|.*\n?)+)/m.exec(md)?.[1];
    const contracts = (table ?? '')
      .split('\n')
      .slice(2)
      .filter((l) => l.startsWith('|'))
      .map((l) => l.slice(1, l.trimEnd().endsWith('|') ? l.trimEnd().length - 1 : undefined).split('|'))
      .map(([consumer, dependsOn, pinnedBy]) => ({
        consumer: consumer?.trim(),
        dependsOn: dependsOn?.trim(),
        pinnedBy: pinnedBy?.trim(),
      }));
    const audits = (await list('docs/audits')).filter((f) => /cross-project/.test(f));
    const audit = await newestFile('docs/audits', audits);
    const contractDay = table ? await day('docs/SOLUTION.md') : null;
    solution = [
      event('order-age', await day('docs/solution-order.json'), 'docs/solution-order.json'),
      table && contractDay
        ? { ...event('contract-versions', contractDay, 'docs/SOLUTION.md'), contracts }
        : event('contract-versions', null, null),
      event('cross-project-audit', audit.last, audit.result),
    ];
  }
  // F-033-T31: the package.json dependency on Bricks, and the newest vX.Y.Z tag (pre-releases left out)
  let pkg = null;
  try {
    pkg = JSON.parse((await read('package.json')) ?? 'null');
  } catch {
    // not valid JSON: unknown
  }
  const bricks = pkg?.dependencies?.['@voidbrain/bricks'] ?? pkg?.devDependencies?.['@voidbrain/bricks'];
  const semver = (t) => /^v(\d+)\.(\d+)\.(\d+)$/.exec(t)?.slice(1).map(Number);
  const releases = (tags ? await tags() : []).filter(semver);
  const newer = (a, b) => {
    const [x, y] = [semver(a), semver(b)];
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  };
  return {
    harness_opt_ins: JSON.stringify(await optInsOf(harness, read)),
    bricks_version: text(bricks),
    release_tag: releases.sort(newer).at(-1) ?? null,
    solution: solution && JSON.stringify(solution),
    activities: JSON.stringify(activities),
    harness_version: text(harness?.version),
    last_audit: lastAudit,
    template: templateOf(harness),
    reviews: JSON.stringify(reviews),
  };
}

// F-033-T35: each harness opt-in as .harness.json names it: on, off, or absent when the file does not name it. The
// axe pass per route is on when its tool is a harness file (review of #371: every opt-in reads absent when its key is
// missing, never off by default); the entities registry when docs/entities.json exists.
async function optInsOf(harness, read) {
  const h = harness && typeof harness === 'object' ? harness : {};
  const w = h.workItems && typeof h.workItems === 'object' ? h.workItems : null;
  const flag = (v) => (v === undefined || v === null ? 'absent' : v ? 'on' : 'off');
  const named = ['copied', 'forked', 'adapted'].flatMap((k) => {
    const v = h[k];
    return Array.isArray(v) ? v : v && typeof v === 'object' ? Object.keys(v) : [];
  });
  return {
    builtViews: w?.views === undefined || w?.views === null ? 'absent' : flag(w.views === 'built'),
    jsonRecords: w?.records === undefined || w?.records === null ? 'absent' : flag(Boolean(w.records)),
    axePerRoute: named.includes('tools/axe-routes.mjs') ? 'on' : 'absent',
    entities: (await read('docs/entities.json')) !== null ? 'on' : 'absent',
    auditEnforced: flag(h.audit?.enforce),
    coverageEnforced: flag(h.coverage?.enforce),
    pinnedCiActions: flag(
      h.ciActionPins && typeof h.ciActionPins === 'object' ? Object.keys(h.ciActionPins).length > 0 : h.ciActionPins,
    ),
    workOrder: flag(w?.order),
    estimates: flag(w?.estimation),
  };
}

// B-028-T01: the steps implemented whose named PRs all merged (`merged()`: each PR's merge day, a merge-train member's
// too) and are not yet closed, each dated by its last merged PR (the one that finished it; a step names its record and
// plan PRs too), as check:freshness's limits read the PRs behind: due under freshness.backlogPRs finishing PRs and
// backlogDays days since the oldest such day, overdue at either; last is the day the steps folder last changed.
// docs/work changes are the records themselves, never drift; unreadable steps or history read unknown.
async function sweepDebt({ harness, dir, names, readAll, merged, changed, today }) {
  const days = merged ? merged() : null;
  const texts = readAll ? await readAll(names.map((f) => `${dir}/${f}`)) : null;
  const unknown = (reason) => ({
    kind: 'backlog-freshness',
    trigger: 'event',
    last: null,
    next: null,
    state: 'unknown',
    evidence: null,
    reason,
  });
  if (!days) return unknown('the history of main could not be read');
  if (!texts) return unknown('the step files could not be read');
  const steps = [],
    prs = new Set();
  let since = null;
  for (const t of texts) {
    let s;
    try {
      s = JSON.parse(t ?? 'null');
    } catch {
      return unknown(`${names[texts.indexOf(t)]} is not JSON`);
    }
    const named = Array.isArray(s?.prs) ? s.prs.map((p) => p?.pr) : [];
    if (s?.status !== 'implemented' || !named.length || !named.every((n) => days.has(n))) continue;
    // it became sweepable when its last named PR merged; that PR finished it
    const last = named.reduce((a, n) => (days.get(n) > days.get(a) ? n : a));
    steps.push(s.id);
    prs.add(last);
    since = since === null || days.get(last) < since ? days.get(last) : since;
  }
  const limit = (v, d) => (Number.isInteger(v) && v > 0 ? v : d);
  const age = since === null ? 0 : Math.floor((Date.parse(today) - Date.parse(since)) / 86_400_000);
  const state = !steps.length
    ? 'fine'
    : prs.size >= limit(harness.freshness?.backlogPRs, 10) || age >= limit(harness.freshness?.backlogDays, 1)
      ? 'overdue'
      : 'due';
  const last = changed ? await changed(dir) : null;
  return {
    kind: 'backlog-freshness',
    trigger: 'event',
    last: last && last <= today ? last : null,
    next: null,
    state,
    evidence: dir,
    behind: { prs: [...prs].sort((a, b) => a - b), commits: [], steps: steps.sort(), since },
  };
}

const MONTHS = 'January February March April May June July August September October November December'.split(' ');
const ENTRY = /^## (\d{4}-\d{2}-\d{2}) — [A-Za-z0-9._/-]+ `([0-9a-f]{7,40})`$/gm;
async function backlogFreshness({ harness, ledger, read, list, landed, descends, today }) {
  const unknown = {
    kind: 'backlog-freshness',
    trigger: 'event',
    last: null,
    next: null,
    state: 'unknown',
    evidence: null,
  };
  let header = null;
  const m = ledger?.match(/^Current work ledger, reviewed (\d{1,2}) (\w+) (\d{4}) against [^\s`]+ `([0-9a-f]{7,40})`/m);
  if (m && MONTHS.includes(m[2])) {
    const day = `${m[3]}-${String(MONTHS.indexOf(m[2]) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    header = { last: day, sha: m[4], evidence: 'docs/BACKLOG.md' };
  } else if (ledger === null) {
    const entries = [];
    for (const f of (await list('docs/archive')).filter((f) => /^reconciliation-\d{4}\.md$/.test(f)).sort())
      for (const e of ((await read(`docs/archive/${f}`)) ?? '').replace(/\r\n/g, '\n').matchAll(ENTRY))
        entries.push({ last: e[1], sha: e[2] });
    const latest = entries.reduce((a, e) => (e.last > a ? e.last : a), '');
    const tied = entries.filter((e) => e.last === latest);
    const newest = tied.length && descends ? tied.reduce((a, b) => (descends(b.sha, a.sha) ? b : a)) : tied[0];
    if (newest) header = { ...newest, evidence: 'docs/archive' };
  }
  const commits = header && landed ? landed(header.sha) : null;
  if (!commits || header.last > today) return unknown;
  const recordsOnly = (files) =>
    files.length > 0 && files.every((f) => /^docs\/(BACKLOG\.md|archive\/|audits\/)/.test(f));
  const prs = [],
    bare = [];
  let oldest = null;
  for (const c of commits) {
    if (recordsOnly(c.files)) continue;
    oldest = oldest === null || c.day < oldest ? c.day : oldest;
    const pr = /^Merge pull request #(\d+)/.exec(c.subject)?.[1] ?? /\(#(\d+)\)$/.exec(c.subject)?.[1];
    if (pr) prs.push(Number(pr));
    else bare.push(c.hash.slice(0, 7));
  }
  const limit = (v, d) => (Number.isInteger(v) && v > 0 ? v : d);
  const age = oldest === null ? 0 : Math.floor((Date.parse(today) - Date.parse(oldest)) / 86_400_000);
  const state =
    !prs.length && !bare.length
      ? 'fine'
      : bare.length ||
          prs.length >= limit(harness.freshness?.backlogPRs, 10) ||
          age >= limit(harness.freshness?.backlogDays, 1)
        ? 'overdue'
        : 'due';
  return {
    kind: 'backlog-freshness',
    trigger: 'event',
    last: header.last,
    next: null,
    state,
    evidence: header.evidence,
    behind: { prs: prs.reverse(), commits: bare.reverse() },
  };
}

// F-033-T23: the activities GitHub answers, read-only: CI on the default branch (each workflow's newest completed push
// run), reruns among the newest 20 runs (flaky-test evidence), each scheduled workflow's newest run against its cron,
// and open code-scanning and Dependabot alerts (counts only; 100 means 100 or more). A refused or unreachable answer
// reads unknown, never fine. `read` and `list` read the workflow files at the indexed commit.
const FAILED = new Set(['failure', 'cancelled', 'timed_out', 'action_required', 'startup_failure']);
export async function githubActivities({ ownerName, branch, read, list, token, fetch, today }) {
  const api = async (path) => {
    try {
      const response = await fetch(`https://api.github.com/repos/${ownerName}/${path}`, {
        headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        signal: AbortSignal.timeout(60000),
      });
      return response.ok ? await response.json() : null;
    } catch {
      return null;
    }
  };
  const entry = (kind, last, state, evidence, more) => ({
    kind,
    trigger: 'event',
    last,
    next: null,
    state,
    evidence,
    ...more,
  });
  const unknown = (kind) => entry(kind, null, 'unknown', null);
  const day = (r) => (typeof r?.updated_at === 'string' ? r.updated_at.slice(0, 10) : null);
  const runsOf = (body) => (Array.isArray(body?.workflow_runs) ? body.workflow_runs : null);
  const out = [];

  const main = runsOf(
    await api(`actions/runs?branch=${encodeURIComponent(branch)}&event=push&status=completed&per_page=50`),
  );
  if (!main) out.push(unknown('ci'));
  else {
    const newest = new Map();
    for (const r of main) if (!newest.has(r.name)) newest.set(r.name, r);
    const failing = [...newest.values()].filter((r) => FAILED.has(r.conclusion));
    out.push(
      main.length
        ? entry('ci', day(main[0]), failing.length ? 'overdue' : 'fine', (failing[0] ?? main[0]).html_url ?? null, {
            failing: failing.map((r) => r.name),
          })
        : entry('ci', null, 'never run', null, { failing: [] }),
    );
  }

  const recent = runsOf(await api('actions/runs?per_page=20'));
  if (!recent) out.push(unknown('flaky-tests'));
  else {
    const reruns = recent.filter((r) => Number(r.run_attempt) > 1);
    out.push(
      recent.length
        ? entry('flaky-tests', day(recent[0]), reruns.length ? 'due' : 'fine', reruns[0]?.html_url ?? null, {
            reruns: reruns.length,
            runs: recent.length,
          })
        : entry('flaky-tests', null, 'never run', null, { reruns: 0, runs: 0 }),
    );
  }

  // each workflow file with a cron: its interval in days (31 when a day of the month is set, 7 a day of the week, else 1)
  const scheduled = [];
  for (const f of (await list('.github/workflows')).filter((f) => /\.ya?ml$/.test(f)).sort()) {
    const path = `.github/workflows/${f}`;
    const crons = [...((await read(path)) ?? '').matchAll(/cron:\s*['"]([^'"]+)['"]/g)].map((m) =>
      m[1].trim().split(/\s+/),
    );
    if (crons.length)
      scheduled.push({ path, days: Math.min(...crons.map((c) => (c[2] !== '*' ? 31 : c[4] !== '*' ? 7 : 1))) });
  }
  if (scheduled.length) {
    const runs = runsOf(await api('actions/runs?event=schedule&per_page=100'));
    if (!runs) out.push(unknown('scheduled-workflows'));
    else {
      const failedAt = new Map();
      const workflows = scheduled.map(({ path, days }) => {
        const r = runs.find((r) => String(r.path ?? '').split('@')[0] === path && r.status === 'completed');
        const last = r ? day(r) : null;
        if (r && FAILED.has(r.conclusion)) failedAt.set(path, r);
        const late = last && (Date.parse(today) - Date.parse(last)) / 86_400_000 > days + 1;
        return {
          path,
          days,
          last,
          conclusion: r?.conclusion ?? null,
          state: !last ? 'never run' : late || FAILED.has(r.conclusion) ? 'overdue' : 'fine',
        };
      });
      // B-056: which jobs failed, and at which step, so that a notice can say why
      for (const w of workflows) {
        const r = failedAt.get(w.path);
        if (!r) continue;
        const jobs = (await api(`actions/runs/${r.id}/jobs?per_page=100`))?.jobs;
        w.failed = {
          run: r.html_url ?? null,
          jobs: (Array.isArray(jobs) ? jobs : [])
            .filter((j) => FAILED.has(j.conclusion))
            .map((j) => ({
              name: j.name,
              conclusion: j.conclusion,
              step: j.steps?.find((x) => FAILED.has(x.conclusion))?.name ?? null,
            })),
        };
      }
      const states = workflows.map((w) => w.state);
      const dated = workflows
        .map((w) => w.last)
        .filter(Boolean)
        .sort();
      out.push(
        entry(
          'scheduled-workflows',
          dated[0] ?? null,
          states.includes('overdue') ? 'overdue' : states.includes('never run') ? 'never run' : 'fine',
          `https://github.com/${ownerName}/actions`,
          { workflows },
        ),
      );
    }
  }

  const count = (body) => (Array.isArray(body) ? body.length : null);
  const codeScanning = count(await api('code-scanning/alerts?state=open&per_page=100'));
  const dependabot = count(await api('dependabot/alerts?state=open&per_page=100'));
  const read2 = codeScanning !== null && dependabot !== null;
  out.push(
    entry(
      'security-alerts',
      read2 ? today : null,
      !read2 ? 'unknown' : codeScanning + dependabot ? 'due' : 'fine',
      read2 ? `https://github.com/${ownerName}/security` : null,
      { codeScanning, dependabot },
    ),
  );
  // F-033-T24: dependency currency, the open Dependabot PRs (the record GitHub keeps of an outdated direct dependency;
  // no project configures another), and housekeeping, merged PR branches still on the remote at the merged commit.
  const today_ = (v) => (v === null ? null : today);
  const open = await api('pulls?state=open&per_page=100');
  const bots = Array.isArray(open) ? open.filter((p) => /^dependabot(\[bot\])?$/.test(p?.user?.login ?? '')) : null;
  const oldest =
    bots
      ?.map((p) => String(p.created_at ?? '').slice(0, 10))
      .filter(Boolean)
      .sort()[0] ?? null;
  out.push(
    bots
      ? entry(
          'dependency-currency',
          today_(bots),
          bots.length ? 'due' : 'fine',
          `https://github.com/${ownerName}/pulls/app%2Fdependabot`,
          {
            openPrs: bots.length,
            oldest,
          },
        )
      : unknown('dependency-currency'),
  );
  // B-056: the derived closing's own pull request while it waits to land; after a day somebody is told
  const closing = (Array.isArray(open) ? open : [])
    .filter((p) => p.head?.ref?.startsWith('bot/close-steps-') && p.head.repo?.id === p.base?.repo?.id)
    .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))[0];
  if (closing) {
    const since = String(closing.created_at).slice(0, 10);
    out.push(
      entry(
        'closing-pull-request',
        since,
        Date.parse(today) - Date.parse(since) > 86_400_000 ? 'overdue' : 'due',
        closing.html_url ?? null,
        {
          number: closing.number,
          since,
        },
      ),
    );
  }
  const closed = await api('pulls?state=closed&per_page=100');
  const branches = await api('branches?per_page=100');
  if (!Array.isArray(closed) || !Array.isArray(branches)) out.push(unknown('housekeeping'));
  else {
    const at = new Map(branches.map((b) => [b.name, b.commit?.sha]));
    const left = [
      ...new Set(
        closed
          .filter(
            (p) =>
              p.merged_at &&
              p.head?.repo?.full_name === ownerName &&
              p.head.ref !== branch &&
              at.get(p.head.ref) === p.head.sha,
          )
          .map((p) => p.head.ref),
      ),
    ].sort();
    out.push(
      entry('housekeeping', today, left.length ? 'due' : 'fine', `https://github.com/${ownerName}/branches`, {
        branches: left,
      }),
    );
  }
  return out;
}

const git = (cwd, ...args) =>
  execFileSync('git', ['-C', cwd, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: 256 * 1024 * 1024, // B-056: a long history is over Node's 1 MB, and then read as unknown
  });
const missing = (fn) => {
  try {
    return fn();
  } catch {
    return null;
  }
};

const STORE = join(homedir(), '.local', 'state', 'project-harness', 'work-usage');
export const localReader = (checkout, sha, store = STORE) => ({
  // F-033-T22: the newest `started` among the ledger's jobs for these labels, none after `today`; null when none,
  // undefined when the ledger cannot be read
  lastJob: (names, today) => {
    try {
      let newest = null;
      for (const f of readdirSync(join(store, 'jobs')).filter((f) => f.endsWith('.json'))) {
        try {
          const j = JSON.parse(readFileSync(join(store, 'jobs', f), 'utf8'));
          if (
            names.includes(j.repository) &&
            typeof j.started === 'string' &&
            j.started.slice(0, 10) <= today &&
            (!newest || j.started > newest)
          )
            newest = j.started;
        } catch {
          // one unreadable job file is skipped
        }
      }
      return newest;
    } catch {
      return undefined;
    }
  },
  // the first-parent commits from `from` (excluded) to the commit, newest first, each with the files it changed
  // against its first parent; null when `from` is not in the clone
  landed: (from) =>
    missing(() => {
      git(checkout, 'merge-base', '--is-ancestor', from, sha);
      return git(checkout, 'log', '--first-parent', '-m', '--name-only', '--format=%x00%H %cs %s', `${from}..${sha}`)
        .split('\0')
        .filter(Boolean)
        .map((block) => {
          const [line, ...files] = block.split('\n');
          const [hash, day, ...subject] = line.split(' ');
          return { hash, day, subject: subject.join(' '), files: files.filter(Boolean) };
        });
    }),
  // B-028-T01: each PR number a commit up to the commit names as merged ("Merge pull request #N", a train's
  // "Merge PR #N", a squash's "(#N)"), with the day of its oldest such commit; null when the history cannot be read
  merged: () =>
    missing(() => {
      const days = new Map();
      for (const line of git(checkout, 'log', '--format=%cs %s', sha).split('\n')) {
        const n = /^\S+ (?:Merge pull request #(\d+)|Merge PR #(\d+)|.*\(#(\d+)\)$)/.exec(line)?.slice(1).find(Boolean);
        if (n) days.set(Number(n), line.slice(0, 10));
      }
      return days;
    }),
  descends: (child, parent) => missing(() => git(checkout, 'merge-base', '--is-ancestor', parent, child)) !== null,
  read: async (path) => missing(() => git(checkout, 'show', `${sha}:${path}`)),
  // F-033-T31: the checkout's or clone's v* tags
  tags: async () => (missing(() => git(checkout, 'tag', '--list', 'v*')) ?? '').split('\n').filter(Boolean),
  // F-033-T25: a shallow clone has no history to date a file by: null, never the tip's day
  changed: async (path) =>
    missing(() => git(checkout, 'rev-parse', '--is-shallow-repository').trim()) === 'false'
      ? missing(() => git(checkout, 'log', '-1', '--format=%cs', sha, '--', path).trim()) || null
      : null,
  // every file in one `git cat-file --batch`; a path not there is null
  readAll: async (paths) =>
    missing(() => {
      const out = execFileSync('git', ['-C', checkout, 'cat-file', '--batch'], {
        input: paths.map((p) => `${sha}:${p}\n`).join(''),
        stdio: ['pipe', 'pipe', 'ignore'],
        maxBuffer: 256 * 1024 * 1024,
      });
      let at = 0;
      return paths.map(() => {
        const end = out.indexOf(10, at);
        const size = / blob (\d+)$/.exec(out.subarray(at, end).toString())?.[1];
        at = end + 1;
        if (size === undefined) return null;
        const text = out.subarray(at, at + Number(size)).toString('utf8');
        at += Number(size) + 1;
        return text;
      });
    }),
  list: async (dir) =>
    missing(() =>
      git(checkout, 'ls-tree', '--name-only', sha, `${dir}/`)
        .split('\n')
        .filter(Boolean)
        .map((f) => f.split('/').pop()),
    ) ?? [],
});

async function contents(ownerName, path, sha) {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  const response = await fetch(`https://api.github.com/repos/${ownerName}/contents/${path}?ref=${sha}`, {
    headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    signal: AbortSignal.timeout(60000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw Error(`GitHub returned HTTP ${response.status}`);
  return response.json();
}
export const remoteReader = (ownerName, sha) => ({
  read: async (path) => {
    const file = await contents(ownerName, path, sha);
    return file?.content ? Buffer.from(file.content, 'base64').toString('utf8') : null;
  },
  list: async (dir) => ((await contents(ownerName, dir, sha)) ?? []).map((f) => f.name),
});

// Replaces this repository's health row with what its commit says; a repository the builder could not read, or a
// failed read, leaves nulls. `readerFor(sha, ownerName)` gives the reader of that commit. Never throws: the backlog rows are the cache's job, this is additive.
// F-033-T23: `github` ({ branch, token, fetch }) adds the activities GitHub answers.
export async function addHealth(db, repo, readerFor, github) {
  const d = new DatabaseSync(db);
  try {
    d.exec(`CREATE TABLE IF NOT EXISTS health (${COLUMNS.join(', ')})`);
    // A cache from before F-033-T09 lacks the newer columns.
    const have = new Set(
      d
        .prepare('PRAGMA table_info(health)')
        .all()
        .map((c) => c.name),
    );
    for (const c of COLUMNS) if (!have.has(c)) d.exec(`ALTER TABLE health ADD COLUMN ${c}`);
    const s = d.prepare('SELECT owner_name, commit_sha FROM sources WHERE repo = ?').get(repo);
    const sha = SHA.test(s?.commit_sha ?? '') ? s.commit_sha : null;
    let found = {
      harness_version: null,
      last_audit: null,
      template: null,
      reviews: null,
      activities: null,
      solution: null,
      bricks_version: null,
      release_tag: null,
      harness_opt_ins: null,
    };
    try {
      if (sha) {
        const reader = readerFor(sha, s.owner_name);
        found = await healthOf({ ...reader, names: [repo, s.owner_name] });
        if (github) {
          const today = new Date().toISOString().slice(0, 10);
          const extra = await githubActivities({ ...reader, ...github, ownerName: s.owner_name, today });
          found.activities = JSON.stringify([...JSON.parse(found.activities), ...extra]);
        }
      }
    } catch {
      // unknown
    }
    d.prepare('DELETE FROM health WHERE repo = ?').run(repo);
    d.prepare(`INSERT INTO health (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`).run(
      repo,
      sha,
      found.harness_version,
      found.last_audit,
      found.template,
      found.reviews,
      found.activities,
      found.solution,
      found.bricks_version,
      found.release_tag,
      found.harness_opt_ins,
    );
  } finally {
    d.close();
  }
}

// The rows, for the screen; an old cache without the table has none.
export function loadHealth(d) {
  try {
    return d.prepare('SELECT * FROM health').all();
  } catch {
    return [];
  }
}
