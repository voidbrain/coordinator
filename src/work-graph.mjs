// F-026-T02: pure work-graph computation from the live index cache rows: nodes, edges, critical path, slack, lanes
// (from step `runner`, fallback owner/agent), optional step `areas`, single-source-of-truth reorder constraints
// (`mustFollow`, `mustPrecede`), flagged gaps, problems, and Workshop filters (`repo`, `lane`, `area`, `target`).
// Explicitly no calendar dates and no three-point (PERT) estimates (docs/decisions/work-graph.md).

import { macroAreaOf } from './macro-areas.mjs';

// B-030-T06: rows grouped by a key, each group in the rows' order, so a lookup returns what a filter over every row did.
export const groupBy = (rows, keyOf) => {
  const m = new Map();
  for (const r of rows) {
    const k = keyOf(r);
    const list = m.get(k);
    if (list) list.push(r);
    else m.set(k, [r]);
  }
  return m;
};

const DONE_STEPS = new Set(['closed', 'verified', 'completed']);
// F-033-T30: the step categories (project-harness F-127) a coding agent runs; the owner's own categories.
const AGENT_CATEGORIES = new Set(['code', 'docs', 'research']);
export const OWNER_CATEGORIES = new Set(['owner-check', 'purchase', 'hardware']);

const roundHours = (n) => Math.round(n * 10000) / 10000;

function parseAreas(raw) {
  if (Array.isArray(raw)) return raw.filter((x) => typeof x === 'string');
  if (typeof raw === 'string' && raw.startsWith('[')) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  }
  return [];
}

function isDoneStep(s) {
  return DONE_STEPS.has(String(s.status ?? '').toLowerCase());
}

function isDoneRecord(r) {
  return r.archived === 1 || r.status === 'Closed';
}

function isOwnerStep(s) {
  return Boolean(s.owner_kind) || ((s.owner_hours ?? 0) > 0 && !(s.agent_hours > 0));
}

function laneOfStep(s) {
  if (s.runner) return s.runner;
  if (OWNER_CATEGORIES.has(s.category)) return 'owner';
  return isOwnerStep(s) ? 'owner' : 'agent';
}

// F-033-T18: an implemented step is finished and only waits for verification and closing.
export function isImplementedStep(s) {
  return String(s.status ?? '').toLowerCase() === 'implemented';
}

export function remainingOfStep(s) {
  if (isImplementedStep(s)) return 0;
  if (isOwnerStep(s)) return typeof s.owner_hours === 'number' ? s.owner_hours : null;
  return typeof s.agent_hours === 'number' ? s.agent_hours : null;
}

function sourceOf(row, sourceMap) {
  const s = sourceMap.get(row.repo);
  const url =
    s?.owner_name && s.commit_sha && row.file
      ? `https://github.com/${s.owner_name}/blob/${s.commit_sha}/${row.file}`
      : null;
  return { repo: row.repo, file: row.file ?? null, commit: s?.commit_sha ?? null, url };
}

function resolveKey(repo, target) {
  return target.includes(':') ? target : `${repo}:${target}`;
}

function tarjanSCC(nodeIds, adj) {
  let index = 0;
  const indices = new Map();
  const lowlink = new Map();
  const onStack = new Set();
  const stack = [];
  const sccs = [];

  function strongconnect(v) {
    indices.set(v, index);
    lowlink.set(v, index);
    index += 1;
    stack.push(v);
    onStack.add(v);

    for (const w of adj.get(v) ?? []) {
      if (!indices.has(w)) {
        strongconnect(w);
        lowlink.set(v, Math.min(lowlink.get(v), lowlink.get(w)));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v), indices.get(w)));
      }
    }

    if (lowlink.get(v) === indices.get(v)) {
      const scc = [];
      let w;
      do {
        w = stack.pop();
        onStack.delete(w);
        scc.push(w);
      } while (w !== v);
      sccs.push(scc.sort());
    }
  }

  for (const v of [...nodeIds].sort()) {
    if (!indices.has(v)) strongconnect(v);
  }
  return sccs;
}

function reachable(start, adj) {
  const seen = new Set();
  const queue = [...(adj.get(start) ?? [])];
  while (queue.length) {
    const cur = queue.shift();
    if (cur === start || seen.has(cur)) continue;
    seen.add(cur);
    for (const next of adj.get(cur) ?? []) {
      if (!seen.has(next) && next !== start) queue.push(next);
    }
  }
  return [...seen].sort();
}

function computeCpm(openIds, nodesById, predsMap, succsMap, cycleBlockedSet) {
  const dagIds = [...openIds].filter((id) => !cycleBlockedSet.has(id)).sort();
  const dagSet = new Set(dagIds);
  const inDeg = new Map(dagIds.map((id) => [id, 0]));
  for (const id of dagIds) {
    for (const p of predsMap.get(id) ?? []) {
      if (dagSet.has(p)) inDeg.set(id, inDeg.get(id) + 1);
    }
  }

  const queue = dagIds.filter((id) => inDeg.get(id) === 0).sort();
  const topo = [];
  while (queue.length) {
    const u = queue.shift();
    topo.push(u);
    for (const v of [...(succsMap.get(u) ?? [])].sort()) {
      if (!dagSet.has(v)) continue;
      inDeg.set(v, inDeg.get(v) - 1);
      if (inDeg.get(v) === 0) {
        queue.push(v);
        queue.sort();
      }
    }
  }

  const es = new Map();
  const ef = new Map();
  const bestPred = new Map();
  for (const u of topo) {
    let maxEf = 0;
    let chosen = null;
    for (const p of [...(predsMap.get(u) ?? [])].sort()) {
      if (!dagSet.has(p)) continue;
      const pef = ef.get(p) ?? 0;
      if (pef > maxEf || (pef === maxEf && chosen === null && pef > 0)) {
        maxEf = pef;
        chosen = p;
      }
    }
    const dur = nodesById.get(u).remainingHours ?? 0;
    es.set(u, roundHours(maxEf));
    ef.set(u, roundHours(maxEf + dur));
    bestPred.set(u, chosen);
  }

  let totalHours = 0;
  let endNode = null;
  for (const u of topo) {
    const val = ef.get(u) ?? 0;
    if (val > totalHours) {
      totalHours = val;
      endNode = u;
    }
  }
  totalHours = roundHours(totalHours);

  const lf = new Map();
  const ls = new Map();
  for (let i = topo.length - 1; i >= 0; i -= 1) {
    const u = topo[i];
    let minLs = totalHours;
    for (const v of succsMap.get(u) ?? []) {
      if (!dagSet.has(v)) continue;
      minLs = Math.min(minLs, ls.get(v) ?? totalHours);
    }
    const dur = nodesById.get(u).remainingHours ?? 0;
    lf.set(u, roundHours(minLs));
    ls.set(u, roundHours(minLs - dur));
  }

  const slackMap = new Map();
  const criticalSet = new Set();
  for (const u of topo) {
    const node = nodesById.get(u);
    if (node.estimateMissing || node.remainingHours === null) {
      slackMap.set(u, null);
      continue;
    }
    const rawSlack = roundHours((lf.get(u) ?? 0) - (ef.get(u) ?? 0));
    const slack = Math.abs(rawSlack) < 1e-9 ? 0 : rawSlack;
    slackMap.set(u, slack);
    if (totalHours > 0 && slack === 0) criticalSet.add(u);
  }

  const criticalPath = [];
  if (totalHours > 0 && endNode) {
    let cur = endNode;
    const guard = new Set();
    while (cur && !guard.has(cur)) {
      guard.add(cur);
      const node = nodesById.get(cur);
      if (!node.estimateMissing && node.remainingHours !== null) criticalPath.unshift(cur);
      cur = bestPred.get(cur);
    }
  }

  return { totalHours, criticalPath, slackMap, criticalSet, es };
}

// F-033-T15: a step's notBefore (harness 12.3.0), a YYYY-MM-DD date; any other value is no date.
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const dateOf = (v) => (typeof v === 'string' && DATE.test(v) && !Number.isNaN(Date.parse(v)) ? v : null);
/** F-033-T15: the local calendar day of `now`, as YYYY-MM-DD. */
export const localDay = (now = new Date()) =>
  new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export function buildWorkGraph(cache, options = {}) {
  // F-033-T15: the day a notBefore date is compared with.
  const today = options.today ?? localDay();
  const sources = cache.sources ?? [];
  const records = cache.records ?? [];
  const steps = cache.steps ?? [];
  const depends = cache.depends ?? [];
  const sourceProblems = cache.problems ?? [];
  // F-033-T30: the active claim on a step (src/claims.mjs), null when none.
  const claims = new Map((cache.claims ?? []).map((c) => [`${c.repo}:${c.task}`, c]));
  const claimOf = (s) => {
    const c = claims.get(`${s.repo}:${s.id}`);
    return c ? { owner: c.owner, branch: c.branch ?? null, since: c.since ?? null, expires: c.expires } : null;
  };

  const sourceMap = new Map(sources.map((s) => [s.repo, s]));
  const unreadableRepos = new Map(
    sources
      .filter((s) => s.layout === 'unreadable')
      .map((s) => [s.repo, sourceProblems.find((p) => p.repo === s.repo)?.message ?? 'unreadable']),
  );

  // B-019-T02: a record the index could not read (harness 12.8.0 lists it as a problem and keeps the rest), by repo:ID.
  const unreadableRecords = new Map(
    sourceProblems.flatMap((p) => {
      const m = /(?:^|\/)([BF]-\d{3})\.(?:md|json)$/.exec(p.file ?? '');
      return m ? [[`${p.repo}:${m[1]}`, p.message]] : [];
    }),
  );
  const stepsByKey = new Map(steps.map((s) => [`${s.repo}:${s.id}`, s]));
  const recordsByKey = new Map(records.map((r) => [`${r.repo}:${r.id}`, r]));
  const stepsByParent = new Map();
  for (const s of steps) {
    const k = `${s.repo}:${s.parent}`;
    if (!stepsByParent.has(k)) stepsByParent.set(k, []);
    stepsByParent.get(k).push(s);
  }

  const problems = [];
  for (const [repo, message] of [...unreadableRepos.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    problems.push({ kind: 'unreadable-repository', repo, message: `${repo}: ${message}` });
  }

  const gaps = {
    recordsWithoutSteps: [],
    missingEstimate: [],
    danglingPrerequisites: [],
    brokenChains: [],
  };

  const nodesById = new Map();
  const openIds = new Set();

  // 1. Add all open steps as nodes.
  for (const s of steps) {
    if (unreadableRepos.has(s.repo) || isDoneStep(s)) continue;
    const id = `${s.repo}:${s.id}`;
    const remaining = remainingOfStep(s);
    const estimateMissing = remaining === null;
    if (estimateMissing) gaps.missingEstimate.push(id);
    const parentRec = recordsByKey.get(`${s.repo}:${s.parent}`);
    const areas = parseAreas(s.areas);
    nodesById.set(id, {
      id,
      repo: s.repo,
      stepId: s.id,
      parent: s.parent ?? null,
      kind: 'step',
      title: s.title,
      lane: laneOfStep(s),
      runner: s.runner ?? null,
      areas,
      category: s.category ?? null,
      notBefore: dateOf(s.not_before),
      claim: claimOf(s),
      ownerKind: s.owner_kind ?? null,
      remainingHours: remaining,
      agentHours: typeof s.agent_hours === 'number' ? s.agent_hours : null,
      ownerHours: typeof s.owner_hours === 'number' ? s.owner_hours : null,
      estimate: remaining,
      estimateMissing,
      actualHours: typeof s.actual_hours === 'number' ? s.actual_hours : null,
      status: s.status,
      state: parentRec?.status === 'Blocked' ? 'blocked' : 'available',
      source: sourceOf(s, sourceMap),
      slack: null,
      onCriticalPath: false,
      dependsOn: [],
      unlocks: [],
      mustFollow: [],
      mustPrecede: [],
    });
    openIds.add(id);
  }

  // 2. Add open records that have no steps as single nodes and flag them as gaps.
  for (const r of records) {
    if (unreadableRepos.has(r.repo) || isDoneRecord(r)) continue;
    const id = `${r.repo}:${r.id}`;
    if (stepsByParent.has(id)) continue;
    gaps.recordsWithoutSteps.push(id);
    nodesById.set(id, {
      id,
      repo: r.repo,
      stepId: r.id,
      parent: null,
      kind: 'record',
      category: null,
      claim: null,
      title: r.title,
      lane: r.human_action === 'Yes' ? 'owner' : 'agent',
      runner: null,
      areas: [],
      ownerKind: r.human_action === 'Yes' ? 'owner' : null,
      remainingHours: null,
      agentHours: null,
      ownerHours: null,
      estimate: null,
      estimateMissing: true,
      actualHours: null,
      status: r.status,
      state: r.status === 'Blocked' ? 'blocked' : 'available',
      source: sourceOf(r, sourceMap),
      slack: null,
      onCriticalPath: false,
      dependsOn: [],
      unlocks: [],
      mustFollow: [],
      mustPrecede: [],
    });
    openIds.add(id);
  }

  function ensureDoneStepNode(stepKey, row) {
    if (nodesById.has(stepKey)) return;
    const s = row ?? stepsByKey.get(stepKey);
    if (!s) return;
    const est = remainingOfStep(s);
    nodesById.set(stepKey, {
      id: stepKey,
      repo: s.repo,
      stepId: s.id,
      parent: s.parent ?? null,
      kind: 'step',
      title: s.title,
      lane: laneOfStep(s),
      runner: s.runner ?? null,
      areas: parseAreas(s.areas),
      category: s.category ?? null,
      claim: null,
      ownerKind: s.owner_kind ?? null,
      remainingHours: 0,
      agentHours: typeof s.agent_hours === 'number' ? s.agent_hours : null,
      ownerHours: typeof s.owner_hours === 'number' ? s.owner_hours : null,
      estimate: est,
      estimateMissing: false,
      actualHours: typeof s.actual_hours === 'number' ? s.actual_hours : null,
      status: s.status,
      state: 'done',
      source: sourceOf(s, sourceMap),
      slack: null,
      onCriticalPath: false,
      dependsOn: [],
      unlocks: [],
      mustFollow: [],
      mustPrecede: [],
    });
  }

  // If caller explicitly targets a closed step, include it so goal queries still resolve.
  if (options.target && stepsByKey.has(options.target) && !nodesById.has(options.target)) {
    ensureDoneStepNode(options.target);
  }

  // F-033-T29: the steps closed on or after `options.doneSince` (from cache.stepDates) are done nodes too, even when
  // nothing depends on them; one whose task file left the folder is drawn from the JSON that file last held.
  if (options.doneSince)
    for (const d of cache.stepDates ?? []) {
      if (!d.closed_on || d.closed_on < options.doneSince || unreadableRepos.has(d.repo)) continue;
      const key = `${d.repo}:${d.id}`;
      const s = stepsByKey.get(key);
      if (s) {
        if (isDoneStep(s)) ensureDoneStepNode(key);
        continue;
      }
      let t = null;
      try {
        t = JSON.parse(d.task ?? 'null');
      } catch {
        // unreadable: left out
      }
      if (t?.id !== d.id || typeof t.title !== 'string') continue;
      ensureDoneStepNode(key, {
        repo: d.repo,
        id: d.id,
        parent: t.parent ?? null,
        title: t.title,
        status: 'closed',
        owner_kind: t.effort?.ownerKind ?? null,
        agent_hours: t.effort?.agentHours ?? null,
        owner_hours: t.effort?.ownerHours ?? null,
        runner: t.runner ?? null,
        areas: Array.isArray(t.areas) ? t.areas : [],
        file: null,
      });
    }

  // 3. Resolve edges for open nodes (and report unreadable repos / unknown refs as problems).
  const edges = [];
  const edgeKeys = new Set();
  const predsMap = new Map();
  const succsMap = new Map();
  const directlyBlocked = new Set();

  for (const node of nodesById.values()) {
    if (node.state === 'blocked') directlyBlocked.add(node.id);
  }

  const addEdge = (from, to) => {
    const key = `${from}->${to}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({ from, to, crossRepo: from.split(':')[0] !== to.split(':')[0] });
    if (!predsMap.has(to)) predsMap.set(to, new Set());
    predsMap.get(to).add(from);
    if (!succsMap.has(from)) succsMap.set(from, new Set());
    succsMap.get(from).add(to);
  };

  for (const d of depends) {
    const fromNodeId = `${d.repo}:${d.item}`;
    if (!openIds.has(fromNodeId)) continue;
    const targetKey = resolveKey(d.repo, d.target);
    const targetRepo = targetKey.split(':')[0];

    if (unreadableRepos.has(targetRepo)) {
      directlyBlocked.add(fromNodeId);
      gaps.brokenChains.push({ from: fromNodeId, target: targetKey, reason: 'unreadable-repository' });
      continue;
    }

    if (stepsByKey.has(targetKey)) {
      const targetStep = stepsByKey.get(targetKey);
      if (isDoneStep(targetStep)) ensureDoneStepNode(targetKey);
      if (nodesById.has(targetKey)) addEdge(targetKey, fromNodeId);
      continue;
    }

    if (recordsByKey.has(targetKey)) {
      const targetRec = recordsByKey.get(targetKey);
      if (isDoneRecord(targetRec)) continue;
      if (nodesById.has(targetKey)) {
        addEdge(targetKey, fromNodeId);
      } else {
        // Open record that has steps: depend on its open steps so record-level cross-repo links work cleanly.
        const openChildSteps = (stepsByParent.get(targetKey) ?? []).filter((cs) => !isDoneStep(cs));
        for (const cs of openChildSteps) {
          const csKey = `${cs.repo}:${cs.id}`;
          if (nodesById.has(csKey)) addEdge(csKey, fromNodeId);
        }
      }
      continue;
    }

    // B-019-T02: a step of a record the index could not read: one problem for the record, not one per dependent.
    const recordKey = /^(.+:[BF]-\d{3})(?:-T\d+)?$/.exec(targetKey)?.[1];
    if (recordKey && unreadableRecords.has(recordKey)) {
      directlyBlocked.add(fromNodeId);
      gaps.brokenChains.push({ from: fromNodeId, target: targetKey, reason: 'unreadable-record' });
      if (!problems.some((p) => p.kind === 'unreadable-record' && p.target === recordKey))
        problems.push({
          kind: 'unreadable-record',
          repo: targetRepo,
          target: recordKey,
          message: `${recordKey} could not be read: ${unreadableRecords.get(recordKey)}`,
        });
      continue;
    }

    // Unknown reference: flag in problems and gaps, never crash or silently drop.
    directlyBlocked.add(fromNodeId);
    problems.push({
      kind: 'unknown-reference',
      repo: d.repo,
      from: fromNodeId,
      target: targetKey,
      message: `${fromNodeId} depends on unknown reference ${targetKey}`,
    });
    gaps.danglingPrerequisites.push({ from: fromNodeId, target: targetKey });
  }

  // 4. Detect cycles among open nodes using Tarjan SCC.
  const openAdj = new Map();
  for (const id of openIds) {
    const nexts = [...(succsMap.get(id) ?? [])].filter((v) => openIds.has(v));
    openAdj.set(id, nexts);
  }
  const sccs = tarjanSCC(openIds, openAdj);
  const inCycle = new Set();
  for (const scc of sccs) {
    const isSelfLoop = scc.length === 1 && (openAdj.get(scc[0]) ?? []).includes(scc[0]);
    if (scc.length > 1 || isSelfLoop) {
      for (const id of scc) {
        inCycle.add(id);
        directlyBlocked.add(id);
      }
      problems.push({
        kind: 'cycle',
        nodes: scc,
        message: `Dependency cycle: ${scc.join(' -> ')}`,
      });
      gaps.brokenChains.push({ from: scc[0], target: scc[scc.length - 1], reason: 'cycle' });
    }
  }

  // Propagate cycle blockage downstream so CPM only runs on acyclic subgraphs.
  const cycleAffected = new Set(inCycle);
  const cycleQueue = [...inCycle];
  while (cycleQueue.length) {
    const u = cycleQueue.shift();
    for (const v of openAdj.get(u) ?? []) {
      if (!cycleAffected.has(v)) {
        cycleAffected.add(v);
        cycleQueue.push(v);
      }
    }
  }

  // Propagate blocked state downstream from any blocked node.
  const blockedAll = new Set(directlyBlocked);
  const blockQueue = [...directlyBlocked];
  while (blockQueue.length) {
    const u = blockQueue.shift();
    for (const v of openAdj.get(u) ?? []) {
      if (!blockedAll.has(v)) {
        blockedAll.add(v);
        blockQueue.push(v);
      }
    }
  }

  // 5. Compute CPM (critical path & slack) on open non-cyclic nodes.
  const { totalHours, criticalPath, slackMap, criticalSet, es } = computeCpm(
    openIds,
    nodesById,
    predsMap,
    succsMap,
    cycleAffected,
  );

  // 6. Populate node fields (dependsOn, unlocks, mustFollow, mustPrecede, slack, onCriticalPath, state).
  for (const node of nodesById.values()) {
    node.dependsOn = [...(predsMap.get(node.id) ?? [])].sort();
    node.unlocks = [...(succsMap.get(node.id) ?? [])].sort();
    node.mustFollow = reachable(node.id, predsMap);
    node.mustPrecede = reachable(node.id, succsMap);

    // F-033-T12: the hours of unfinished work on the longest chain of prerequisites (null when done or in a cycle);
    // a floor when a prerequisite has no estimate.
    node.earliestStart = node.state === 'done' ? null : (es.get(node.id) ?? null);
    // F-033-T15: no earlier than the hours until its own date or a prerequisite's, while that date is ahead.
    if (node.earliestStart !== null) {
      for (const id of [node.id, ...node.mustFollow]) {
        const date = nodesById.get(id)?.notBefore;
        if (date && date > today)
          node.earliestStart = Math.max(node.earliestStart, (Date.parse(date) - Date.parse(today)) / 3_600_000);
      }
    }
    node.earliestStartAtLeast =
      node.state !== 'done' && node.mustFollow.some((p) => openIds.has(p) && nodesById.get(p)?.estimateMissing);
    node.agentReady = false;
    if (node.state === 'done') {
      node.slack = null;
      node.onCriticalPath = false;
      continue;
    }

    node.slack = slackMap.has(node.id) ? slackMap.get(node.id) : null;
    node.onCriticalPath = criticalSet.has(node.id);
    if (blockedAll.has(node.id)) {
      node.state = 'blocked';
    } else if (
      node.dependsOn.every((p) => nodesById.get(p)?.state === 'done' || isImplementedStep(nodesById.get(p) ?? {}))
    ) {
      node.state = 'available';
    } else {
      node.state = 'locked';
    }
    // F-033-T30: an agent can start it now: available, not the owner's, and code, docs or research (any, unset).
    node.agentReady =
      node.state === 'available' &&
      !(node.notBefore && node.notBefore > today) &&
      node.lane !== 'owner' &&
      !node.ownerKind &&
      (node.category === null || AGENT_CATEGORIES.has(node.category));
  }

  // F-038-T01: each node's solution macro-area from its first area (misc without one); with the file loaded, an area that
  // maps to none is reported once.
  const noMacro = new Set();
  for (const node of nodesById.values()) {
    const area = node.areas[0] ?? 'misc';
    node.macroArea = macroAreaOf(cache.macroAreas, node.repo, area);
    if (cache.macroAreas && node.macroArea === null) noMacro.add(`${node.repo}:${area}`);
  }
  for (const ref of [...noMacro].sort())
    problems.push({
      kind: 'no-macro-area',
      repo: ref.slice(0, ref.indexOf(':')),
      message: `${ref} has no macro-area in docs/macro-areas.json (an entry, or one for its repository)`,
    });

  const allNodes = [...nodesById.values()].sort((a, b) => a.id.localeCompare(b.id));
  edges.sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to));
  gaps.recordsWithoutSteps.sort();
  gaps.missingEstimate.sort();

  const facets = {
    repos: [...new Set(allNodes.map((n) => n.repo))].sort(),
    lanes: [...new Set(allNodes.map((n) => n.lane))].sort(),
    areas: [...new Set(allNodes.flatMap((n) => n.areas))].sort(),
  };

  // 7. Compute optional target "time to reach it" summary.
  let goal = null;
  let targetSet = null;
  if (options.target) {
    const tNode = nodesById.get(options.target);
    if (!tNode) throw Error(`target ${options.target} is not in the work graph`);
    targetSet = new Set([tNode.id, ...tNode.mustFollow]);
    const subOpenIds = new Set([...targetSet].filter((id) => openIds.has(id)));
    const subCpm = computeCpm(subOpenIds, nodesById, predsMap, succsMap, cycleAffected);
    let agentHours = 0;
    let ownerHours = 0;
    let goalPartial = false;
    const openSteps = [];
    for (const id of [...subOpenIds].sort()) {
      const n = nodesById.get(id);
      openSteps.push(id);
      if (n.estimateMissing || blockedAll.has(id)) goalPartial = true;
      if (typeof n.agentHours === 'number') agentHours += n.agentHours;
      if (typeof n.ownerHours === 'number') ownerHours += n.ownerHours;
    }
    goal = {
      target: tNode.id,
      title: tNode.title,
      openSteps,
      agentHours: roundHours(agentHours),
      ownerHours: roundHours(ownerHours),
      criticalPathHours: subCpm.totalHours,
      criticalPath: subCpm.criticalPath,
      partial: goalPartial,
    };
  }

  // 8. Apply optional Workshop filters (repo, lane, area, target).
  let outNodes = allNodes;
  if (targetSet) outNodes = outNodes.filter((n) => targetSet.has(n.id));
  if (options.repo) outNodes = outNodes.filter((n) => n.repo === options.repo);
  if (options.lane) outNodes = outNodes.filter((n) => n.lane === options.lane);
  if (options.area) outNodes = outNodes.filter((n) => n.areas.includes(options.area));

  const keptIds = new Set(outNodes.map((n) => n.id));
  const outEdges = edges.filter((e) => keptIds.has(e.from) && keptIds.has(e.to));
  const outCriticalPath = criticalPath.filter((id) => keptIds.has(id));
  const partial =
    gaps.missingEstimate.length > 0 ||
    gaps.recordsWithoutSteps.length > 0 ||
    gaps.brokenChains.length > 0 ||
    unreadableRepos.size > 0;

  return {
    nodes: outNodes,
    edges: outEdges,
    criticalPath: outCriticalPath,
    totalHours,
    partial,
    gaps,
    problems,
    facets,
    goal,
  };
}
