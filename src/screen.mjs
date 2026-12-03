// F-024-T05: the live index's screen, one HTML page rendered from the cache at each request and served on the base's
// loopback address only (src/mcp.mjs, GET /). Styled with bricks' framework-free layer: its tokens, base theme and
// foundations, read from the bricks checkout; bricks' components are Angular and are not used here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { loadHealth } from './health.mjs';
import { answer, load } from './read-tools.mjs';
import { buildWorkGraph } from './work-graph.mjs';
import { ownerView } from './owner-view.mjs';

const DONE_STEPS = new Set(['closed', 'verified', 'completed']);
const DASHBOARD = 'https://github.com/voidbrain/coordinator/blob/main/docs/SOLUTION-DASHBOARD.md';

// bricks' tokens, base theme and foundations from its checkout, or null when they are not there.
export function bricksCss(checkout) {
  try {
    return ['tokens.css', 'themes/base.css', 'foundations.css']
      .map((f) => readFileSync(join(checkout, 'projects/bricks/styles', f), 'utf8'))
      .join('\n');
  } catch {
    return null;
  }
}

const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const link = (url, text) => (url ? `<a href="${esc(url)}">${esc(text)}</a>` : esc(text));
const table = (head, rows) =>
  rows.length
    ? `<table><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`
    : '<p>None.</p>';
const hours = (list) => String(list.reduce((sum, h) => sum + (h ?? 0), 0));
const time = (iso) =>
  /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(iso ?? '')
    ? `<time datetime="${esc(iso)}">${esc(iso.slice(0, 10))} ${esc(iso.slice(11, 16))} UTC</time>`
    : esc(iso ?? 'unknown');

// Spacing, colour and type come from bricks tokens only.
const OWN_CSS = `
main { max-width: 72rem; margin: 0 auto; padding: var(--bx-space-6) var(--bx-space-4); --bx-gap: var(--bx-space-4); }
h1 { font-size: var(--bx-font-size-2xl); margin: 0; }
h2 { font-size: var(--bx-font-size-xl); margin: var(--bx-space-4) 0 0; }
h3 { font-size: var(--bx-font-size-lg); margin: var(--bx-space-2) 0 0; }
p { margin: 0; color: var(--bx-text-muted); }
section { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; background: var(--bx-surface-raised); border: var(--bx-line-width) solid var(--bx-border); border-radius: var(--bx-radius); }
th, td { text-align: left; vertical-align: top; padding: var(--bx-space-2) var(--bx-space-3); border-bottom: var(--bx-line-width) solid var(--bx-border); }
th { font-weight: var(--bx-font-weight-medium); color: var(--bx-text-muted); font-size: var(--bx-font-size-sm); }
a { color: var(--bx-accent); }
.bad { color: var(--bx-danger); }
`;

const page = (css, body) =>
  '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="refresh" content="300">' +
  `<title>Live index</title><style>${css}</style><style>${OWN_CSS}</style></head>` +
  `<body data-bx-theme="base"><main class="bx-stack"><h1>🚦 voidbrain live index</h1>${body}</main></body></html>\n`;

// The cache's health rows, read-only, for one render; none in a cache built before the table existed.
function healthRows(db) {
  const d = new DatabaseSync(db, { readOnly: true });
  try {
    return loadHealth(d);
  } finally {
    d.close();
  }
}

export function screen(db, css) {
  let c, waiting, health, order, areas;
  try {
    c = load(db);
    health = healthRows(db);
    waiting = answer(db, 'waiting_on_me', {});
    order = answer(db, 'solution_order', {});
    areas = answer(db, 'solution_areas', {});
  } catch (e) {
    return page(css ?? '', `<p class="bad">${esc(e.message)}.</p>`);
  }
  // F-024-T09: a health row counts only for the commit the repository's backlog rows were read at.
  const at = new Map(c.sources.map((s) => [s.repo, s.commit_sha]));
  health = new Map(health.filter((h) => h.commit_sha && h.commit_sha === at.get(h.repo)).map((h) => [h.repo, h]));
  const unknown = new Map(waiting.unknown.map((u) => [u.repo, u.message]));
  const repos = c.sources.map((s) => s.repo);
  const openRecords = c.records.filter((r) => !r.archived && r.status !== 'Closed');
  const openSteps = c.steps.filter((s) => !DONE_STEPS.has(s.status.toLowerCase()));
  const blob = (s, file) =>
    s?.owner_name && s.commit_sha ? `https://github.com/${s.owner_name}/blob/${s.commit_sha}/${file}` : null;
  const source = new Map(c.sources.map((s) => [s.repo, s]));

  const sources = table(
    ['Repository', 'Commit', 'Updated', 'State'],
    c.sources.map((s, i) => [
      esc(s.repo),
      s.commit_sha
        ? link(
            s.owner_name ? `https://github.com/${s.owner_name}/commit/${s.commit_sha}` : null,
            s.commit_sha.slice(0, 12),
          )
        : '—',
      time(waiting.updated[i].at) +
        (waiting.updated[i].error ? ` <span class="bad">fetch failed: ${esc(waiting.updated[i].error)}</span>` : ''),
      unknown.has(s.repo) ? `<span class="bad">unknown: ${esc(unknown.get(s.repo))}</span>` : esc(s.layout),
    ]),
  );
  const graph = buildWorkGraph(c);
  // F-033-T02: step states and the agent runway, as the dashboard's owner view defines them.
  const view = ownerView(graph);
  const doable = (repo) => {
    const w = view.runway.get(repo);
    return w ? `${w.unestimated.length ? 'at least ' : ''}${w.agent}` : '0';
  };
  // A record's state is its first open step's, in work order; a step's is its own (F-033-T02).
  const itemState = (ref) => {
    const own = view.states.get(ref);
    if (own) return own.state;
    const [repo, id] = ref.split(':');
    const first = graph.nodes
      .filter((n) => n.repo === repo && n.parent === id && n.state !== 'done')
      .sort((a, b) => a.stepId.localeCompare(b.stepId))[0];
    return first ? view.states.get(first.id).state : null;
  };
  const summary = table(
    [
      'Repository',
      'Open records',
      'Agent h in open steps',
      'Owner h in open steps',
      'Problems',
      'Harness',
      'Last audit',
      'Doable agent h',
    ],
    repos.map((repo) => {
      if (unknown.has(repo)) return [esc(repo), 'unknown', 'unknown', 'unknown', '1', 'unknown', 'unknown', 'unknown'];
      const steps = openSteps.filter((s) => s.repo === repo);
      return [
        esc(repo),
        String(openRecords.filter((r) => r.repo === repo).length),
        hours(steps.map((s) => s.agent_hours)),
        hours(steps.map((s) => s.owner_hours)),
        String(c.problems.filter((p) => p.repo === repo).length),
        esc(health.get(repo)?.harness_version ?? 'unknown'),
        esc(health.get(repo)?.last_audit ?? 'unknown'),
        esc(doable(repo)),
      ];
    }),
  );
  const graphById = new Map(graph.nodes.map((n) => [n.id, n]));
  const chainText = graph.criticalPath.length
    ? `<p>Longest open chain (${esc(graph.totalHours)} h${graph.partial ? ', partial: some steps lack estimates or are blocked' : ''}): ` +
      graph.criticalPath
        .map((id) => {
          const n = graphById.get(id);
          return `${link(n?.source?.url, id)} (${esc(n?.remainingHours ?? '?')} h)`;
        })
        .join(' &rarr; ') +
      '</p>'
    : '<p>None.</p>';
  const openGraphNodes = graph.nodes.filter((n) => n.state !== 'done');
  const slackTable = table(
    ['Node', 'Title', 'Lane', 'Remaining h', 'Slack h', 'State'],
    openGraphNodes.map((n) => [
      link(n.source?.url, n.id),
      esc(n.title),
      esc(n.lane),
      n.estimateMissing ? '<span class="bad">missing</span>' : esc(n.remainingHours),
      n.slack === null ? '—' : n.onCriticalPath ? `<strong>0 (critical)</strong>` : esc(n.slack),
      esc(n.state),
    ]),
  );
  const graphProblems = graph.problems.length
    ? table(
        ['Kind', 'Repository', 'Details'],
        graph.problems.map((p) => [esc(p.kind), esc(p.repo ?? '—'), esc(p.message)]),
      )
    : '';
  const criticalSection = `${chainText}${slackTable}${graphProblems ? `<h3>Graph problems</h3>${graphProblems}` : ''}`;
  const blockText = (b) =>
    b
      ? `${{ owner: 'owner step', unknown: 'unknown prerequisite', unavailable: 'unavailable prerequisite', cycle: 'cycle', 'record-blocked': 'record marked Blocked' }[b.kind]} ${esc(b.id)}`
      : '';
  const runwaySection = table(
    ['Repository', 'Doable agent h', 'Not estimated', 'Blocks', 'Owner h that unblock'],
    [...view.runway].map(([repo, w]) => [
      esc(repo),
      esc(doable(repo)),
      esc(w.unestimated.join(', ') || '—'),
      w.blocks.map(blockText).join('; ') || '—',
      esc(w.unblockOwnerHours),
    ]),
  );
  const blockedSteps = graph.nodes.filter((n) => view.states.get(n.id)?.state === 'Blocked');
  const blockedSection = blockedSteps.length
    ? table(
        ['Step', 'Title', 'Block'],
        blockedSteps.map((n) => [link(n.source?.url, n.id), esc(n.title), blockText(view.states.get(n.id).block)]),
      )
    : '<p>None.</p>';
  const idleSection = view.nothingToDo.length
    ? table(
        ['Repository', 'Why'],
        view.nothingToDo.map((x) => [esc(x.repo), esc(x.why)]),
      )
    : '<p>None.</p>';
  const owner = table(
    ['Step', 'Title', 'Kind', 'Owner h'],
    waiting.steps.map((s) => [
      link(s.source.url, `${s.repo}:${s.id}`),
      esc(s.title),
      esc(s.ownerKind),
      esc(s.ownerHours ?? ''),
    ]),
  );
  const open = repos
    .filter((repo) => !unknown.has(repo))
    .map(
      (repo) =>
        `<h3>${esc(repo)}</h3>` +
        table(
          ['Record', 'Title', 'Status', 'Next', 'State'],
          openRecords
            .filter((r) => r.repo === repo)
            .map((r) => [
              link(blob(source.get(repo), r.file), `${repo}:${r.id}`),
              esc(r.title),
              esc(r.status),
              esc(r.next),
              esc(itemState(`${repo}:${r.id}`) ?? '—'),
            ]),
        ),
    )
    .join('');
  // F-032-T02: the owner's solution order, read from the order file at the cached commit, with each item's live status.
  let picked = false;
  const orderState = (i) => {
    const s = i.known ? itemState(i.ref) : null;
    if (s === 'Ready' && !picked) {
      picked = true;
      return '▶ Ready';
    }
    return s ?? '—';
  };
  const orderSection =
    (order.problem ? `<p class="bad">${esc(order.problem)}</p>` : '') +
    (order.items.length
      ? `<p>Read from ${link(order.source?.url, order.source?.file ?? 'the order file')} at the cached commit; take the first ready item.</p>` +
        table(
          ['#', 'Item', 'Title', 'Status', 'Note', 'State'],
          order.items.map((i) => [
            String(i.rank),
            i.known ? link(i.source?.url, i.ref) : esc(i.ref),
            i.known ? esc(i.title) : '—',
            i.known ? esc(i.status) : '<span class="bad">not in any backlog</span>',
            esc(i.note),
            esc(orderState(i)),
          ]),
        )
      : order.problem
        ? ''
        : '<p>No solution order in the index.</p>');
  // F-035-T02: each project's areas in the solution's area order, with progress; wrong tags and missing areas above.
  const areaSection =
    areas.problems.map((p) => `<p class="bad">${esc(p)}</p>`).join('') +
    (areas.items.length || areas.unordered.length
      ? table(
          ['#', 'Area', 'Title', 'Progress', 'Note'],
          [...areas.items, ...areas.unordered].map((a) => [
            a.rank ? String(a.rank) : '—',
            esc(a.ref),
            a.known ? esc(a.title) : '<span class="bad">not an area</span>',
            `${a.done} done · ${a.open} open · ${a.hoursLeft} h`,
            esc(a.note ?? ''),
          ]),
        )
      : areas.problems.length
        ? ''
        : '<p>No areas in the index.</p>');
  const problems = table(
    ['Repository', 'File', 'Problem'],
    c.problems.map((p) => [esc(p.repo), esc(p.file ?? '—'), esc(p.message)]),
  );
  return page(
    css ?? '',
    `<p>Snapshot ${time(waiting.snapshot)} (the newest repository update; each repository's time is under Sources). Fetched with git every 5 minutes; this page reloads every 5 minutes. ` +
      `The git copy is the committed <a href="${DASHBOARD}">solution dashboard</a>, which also holds the agent runway and the audit status against each interval.</p>` +
      (css ? '' : '<p class="bad">bricks styles not found in the bricks checkout: unstyled.</p>') +
      `<section><h2>Solution order</h2>${orderSection}</section>` +
      `<section><h2>Areas</h2>${areaSection}</section>` +
      `<section><h2>Sources</h2>${sources}</section><section><h2>Summary</h2>${summary}</section>` +
      `<section><h2>Critical path</h2>${criticalSection}</section>` +
      `<section><h2>Agent runway</h2><p>Agent hours that can run before work reaches a block, per repository.</p>${runwaySection}</section>` +
      `<section><h2>Blocked</h2>${blockedSection}</section><section><h2>Nothing to do</h2>${idleSection}</section>` +
      `<section><h2>Waiting for the owner</h2>${owner}</section><section><h2>Open work by repository</h2>${open}</section>` +
      `<section><h2>Source problems</h2>${problems}</section>`,
  );
}
