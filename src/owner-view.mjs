// F-033-T02: the owner view on the live page, computed from the work graph (src/work-graph.mjs) instead of the
// dashboard file, with the states and runway of harness solution-dashboard-views.md (retired in v12.0.0): each open step is Ready (an agent
// can start it), Owner (the owner's procedure or decision), Waiting (on work that can still move) or Blocked (its chain
// reaches an owner step, an unknown or unavailable prerequisite, a cycle or a record marked Blocked, named as its
// block); the agent runway per repository counts Ready and Waiting agent hours, never work behind a block.

const BLOCK_WORDS = {
  owner: 'owner step',
  unknown: 'unknown prerequisite',
  unavailable: 'unavailable prerequisite',
  cycle: 'cycle',
  'record-blocked': 'record marked Blocked',
  date: 'date not reached',
};

const isOwner = (n) => n.lane === 'owner' || Boolean(n.ownerKind);
// F-033-T30: a night run or an evaluation is neither the owner's nor a coding agent's: it can start, but no agent runs
// it and the runway leaves it out.
const NOT_AGENT = new Set(['night-run', 'evaluation']);
const isAgent = (n) => !isOwner(n) && !NOT_AGENT.has(n.category);

// F-033-T15: `today` (YYYY-MM-DD) is the day a step's notBefore is compared with; a date ahead is a block that only
// waits, so the step and what follows it read Waiting, never Blocked, and the runway leaves them out.
export function ownerView(graph, today) {
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const open = graph.nodes.filter((n) => n.state !== 'done');
  const openIds = new Set(open.map((n) => n.id));

  // The direct causes the graph found: an unknown or unreadable prerequisite, a cycle.
  const cause = new Map();
  for (const p of graph.problems ?? []) {
    if (p.kind === 'unknown-reference' && !cause.has(p.from)) cause.set(p.from, { kind: 'unknown', id: p.target });
    if (p.kind === 'cycle') for (const id of p.nodes) cause.set(id, { kind: 'cycle', id: p.nodes.join(' -> ') });
  }
  for (const b of graph.gaps?.brokenChains ?? [])
    if (b.reason === 'unreadable-repository' && !cause.has(b.from))
      cause.set(b.from, { kind: 'unavailable', id: b.target });

  // The first block a node's chain reaches; every prerequisite counts, whatever its order.
  const blocks = new Map();
  const blockOf = (id, trail = new Set()) => {
    if (blocks.has(id)) return blocks.get(id);
    if (trail.has(id)) return null;
    trail.add(id);
    const node = byId.get(id);
    let found =
      cause.get(id) ??
      (node?.notBefore && today && node.notBefore > today ? { kind: 'date', id: node.notBefore } : null);
    for (const p of node?.dependsOn ?? []) {
      if (found) break;
      if (!openIds.has(p)) continue;
      if (isOwner(byId.get(p))) found = { kind: 'owner', id: p };
      else found = blockOf(p, trail);
    }
    // Blocked by the graph for none of the reasons above: its record is marked Blocked.
    if (!found && node?.state === 'blocked')
      found = { kind: 'record-blocked', id: `${node.repo}:${node.parent ?? node.stepId}` };
    blocks.set(id, found);
    return found;
  };

  const states = new Map();
  for (const n of open) {
    if (isOwner(n)) states.set(n.id, { state: 'Owner', block: null });
    else if (!isAgent(n)) states.set(n.id, { state: 'Not agent', block: blockOf(n.id) });
    else {
      const block = blockOf(n.id);
      states.set(n.id, {
        state: block?.kind === 'date' ? 'Waiting' : block ? 'Blocked' : n.state === 'available' ? 'Ready' : 'Waiting',
        block,
      });
    }
  }

  const repos = [...new Set(graph.nodes.map((n) => n.repo))].sort();
  const runway = new Map();
  const nothingToDo = [];
  for (const repo of repos) {
    const mine = open.filter((n) => n.repo === repo);
    const agent = mine.filter(isAgent);
    const runnable = agent.filter((n) => !states.get(n.id).block);
    const hours = runnable.filter((n) => !n.estimateMissing).reduce((h, n) => h + (n.remainingHours ?? 0), 0);
    const seen = new Set();
    const repoBlocks = [];
    for (const n of agent) {
      const b = states.get(n.id).block;
      if (b && !seen.has(`${b.kind} ${b.id}`)) {
        seen.add(`${b.kind} ${b.id}`);
        repoBlocks.push(b);
      }
    }
    // Owner hours that unblock the next layer: this repository's owner steps whose open prerequisites can all run.
    const unblockOwnerHours = mine
      .filter(isOwner)
      .filter((n) => n.dependsOn.every((p) => !openIds.has(p) || ['Ready', 'Waiting'].includes(states.get(p)?.state)))
      .reduce((h, n) => h + (n.ownerHours ?? n.remainingHours ?? 0), 0);
    const entry = {
      agent: Math.round(hours * 10000) / 10000,
      unestimated: runnable.filter((n) => n.estimateMissing).map((n) => n.id),
      blocks: repoBlocks,
      unblockOwnerHours,
    };
    runway.set(repo, entry);
    if (!runnable.length)
      nothingToDo.push({
        repo,
        why: agent.length
          ? `every agent step is blocked: ${[...new Set(repoBlocks.map((b) => BLOCK_WORDS[b.kind]))].join(', ')}`
          : 'no open agent work',
      });
  }
  return { states, runway, nothingToDo };
}
