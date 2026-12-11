// F-035-T06 (option B, owner 2026-12-04): Now pins and per-area positions in the coordinator-owned
// docs/solution-positions.json, so no project-harness file changes; docs/solution-order.json keeps its shape.
// {"now": ["<repo>:<ID>"], "areas": {"<repo>:<area>": ["<repo>:<ID>"]}}: positions are kept inside each area and
// travel with it; a Now pin keeps its home area. The reorder job validates and rewrites the file here; it never writes git.
// F-040-T03 (owner choice A, 2026-12-08): optional "queues" (each a list of refs) and "parked" (refs) sit beside them;
// a ref is in one queue or parked, never both.
import { createHash } from 'node:crypto';

export const POSITIONS_FILE = 'docs/solution-positions.json';

const REF = /^[a-z][a-z0-9-]*:[BF]-\d{3}(?:-T\d{2})?$/;
const AREA = /^[a-z][a-z0-9-]*:[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const SHAPE = 'write {"now": ["<repo>:<ID>"], "areas": {"<repo>:<area>": ["<repo>:<ID>"]}}';
const plain = (v) => v && typeof v === 'object' && !Array.isArray(v);

const KEYS = ['now', 'areas', 'queues', 'parked'];

function check(data) {
  if (
    !plain(data) ||
    !Array.isArray(data.now) ||
    !plain(data.areas) ||
    Object.keys(data).some((k) => !KEYS.includes(k))
  )
    return { problem: SHAPE };
  const refs = (list) => list.find((r) => typeof r !== 'string' || !REF.test(r));
  const badNow = refs(data.now);
  if (badNow !== undefined) return { problem: `${badNow}: write <repo>:<B-/F-ID> or <repo>:<STEP-ID>` };
  const twice = data.now.find((r, i) => data.now.indexOf(r) !== i);
  if (twice) return { problem: `${twice} is pinned twice` };
  const home = new Map();
  for (const [area, list] of Object.entries(data.areas)) {
    if (!AREA.test(area)) return { problem: `${area}: write <repo>:<area> as the key` };
    if (!Array.isArray(list)) return { problem: `${area}: ${SHAPE}` };
    const bad = refs(list);
    if (bad !== undefined) return { problem: `${bad}: write <repo>:<B-/F-ID> or <repo>:<STEP-ID>` };
    for (const ref of list) {
      if (home.has(ref)) return { problem: `${ref} is placed in ${home.get(ref)} and ${area}` };
      home.set(ref, area);
    }
  }
  const { queues = [], parked = [] } = data;
  if (!Array.isArray(queues) || !queues.every(Array.isArray))
    return { problem: 'queues must be a list of lists of references' };
  if (!Array.isArray(parked)) return { problem: 'parked must be a list of references' };
  const bad = refs([...queues.flat(), ...parked]);
  if (bad !== undefined) return { problem: `${bad}: write <repo>:<B-/F-ID> or <repo>:<STEP-ID>` };
  const queued = new Set();
  for (const ref of queues.flat()) {
    if (queued.has(ref)) return { problem: `${ref} is in two queues` };
    queued.add(ref);
  }
  const held = new Set();
  for (const ref of parked) {
    if (queued.has(ref)) return { problem: `${ref} is both queued and parked` };
    if (held.has(ref)) return { problem: `${ref} is parked twice` };
    held.add(ref);
  }
  return {
    now: [...data.now],
    areas: Object.fromEntries(Object.entries(data.areas).map(([k, v]) => [k, [...v]])),
    queues: queues.map((q) => [...q]),
    parked: [...parked],
  };
}

export function parsePositions(text) {
  try {
    return check(JSON.parse(text));
  } catch {
    return { problem: 'the positions file is not valid JSON' };
  }
}

// F-040-T03: queues and parked are written only when they hold something, so a file without them keeps its base.
const serialize = ({ now, areas, queues, parked }) =>
  JSON.stringify({ now, areas, ...(queues.length ? { queues } : {}), ...(parked.length ? { parked } : {}) }, null, 2) +
  '\n';

export function positionsBase(text) {
  const p = parsePositions(text);
  return p.problem ? null : createHash('sha256').update(serialize(p)).digest('hex');
}

/** The reorder job's rewrite: the whole proposed file, checked against the base the card loaded. */
export function proposePositions({ content, base, proposal, repos, areaRefs }) {
  const no = (message) => ({ ok: false, message });
  const current = parsePositions(content);
  if (current.problem) return no(current.problem);
  if (typeof base !== 'string' || base !== positionsBase(content))
    return no('the positions changed since the card loaded it; reload them and try again');
  const checked = check(proposal);
  if (checked.problem) return no(checked.problem);
  // F-040-T03: a reorder that does not name the queues or parked keeps the file's.
  const p = {
    ...checked,
    queues: 'queues' in proposal ? checked.queues : current.queues,
    parked: 'parked' in proposal ? checked.parked : current.parked,
  };
  const again = check(p);
  if (again.problem) return no(again.problem);
  for (const ref of [...p.now, ...Object.values(p.areas).flat(), ...p.queues.flat(), ...p.parked]) {
    const repo = ref.slice(0, ref.indexOf(':'));
    if (!repos.includes(repo)) return no(`unknown repository ${repo} in ${ref}`);
  }
  for (const area of Object.keys(p.areas))
    if (!areaRefs.includes(area)) return no(`${area} is not in docs/solution-areas.json`);
  const next = serialize(p);
  return { ok: true, content: next, base: positionsBase(next), title: 'Reorder solution positions and Now pins' };
}

/**
 * Placement for work-graph nodes: Now pins in order, then area by area in the solution's area order (each area's
 * positions, then its unpositioned nodes by priority: rank, dependencies, ID), then every other node by priority; an open
 * blocker then moves before the first open step that waits on it (B-020). A node's position is its own ref's, else its record's. Sets n.placement (1…) and n.pinned on each node.
 */
export function placeNodes(nodes, positions, areaOrder) {
  const now = positions?.now ?? [];
  const lists = positions?.areas ?? {};
  const at = (list, n) => {
    const own = list.indexOf(n.id);
    return own !== -1 ? own : n.parent ? list.indexOf(`${n.repo}:${n.parent}`) : -1;
  };
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  // B-012: work with no dragged position follows the solution order's priority (its rank, its own else its record's;
  // unranked last), then dependency order (a prerequisite before what waits on it), then ID.
  const ids = new Map(nodes.map((n) => [n.id, n]));
  const depth = new Map();
  const depthOf = (n, seen = new Set()) => {
    if (depth.has(n.id)) return depth.get(n.id);
    if (seen.has(n.id)) return 0;
    seen.add(n.id);
    const d = Math.max(-1, ...(n.dependsOn ?? []).map((id) => (ids.has(id) ? depthOf(ids.get(id), seen) : -1))) + 1;
    depth.set(n.id, d);
    return d;
  };
  const rankOf = (n) => (typeof n.rank === 'number' ? n.rank : Infinity);
  const byPriority = (a, b) => rankOf(a) - rankOf(b) || depthOf(a) - depthOf(b) || byId(a, b);
  const out = [];
  const taken = new Set();
  const take = (list) => list.forEach((n) => !taken.has(n) && (taken.add(n), out.push(n)));
  const pinned = nodes.filter((n) => at(now, n) !== -1);
  take(pinned.sort((a, b) => at(now, a) - at(now, b) || byId(a, b)));
  for (const ref of areaOrder) {
    const list = lists[ref] ?? [];
    const mine = nodes.filter((n) => `${n.repo}:${n.area}` === ref);
    const positioned = mine.filter((n) => at(list, n) !== -1);
    take(positioned.sort((a, b) => at(list, a) - at(list, b) || byId(a, b)));
    take(mine.filter((n) => at(list, n) === -1).sort(byPriority));
  }
  take([...nodes].sort(byPriority));
  // B-020: an open blocker takes the earliest place of the open steps that wait on it (its own open blockers before
  // it), whatever its area; the rest keeps its order.
  const index = new Map(out.map((n, i) => [n, i]));
  const placed = [];
  const done = new Set();
  const place = (n) => {
    if (done.has(n)) return;
    done.add(n);
    (n.dependsOn ?? [])
      .map((id) => ids.get(id))
      .filter((d) => d && d.state !== 'done' && !done.has(d))
      .sort((a, b) => index.get(a) - index.get(b))
      .forEach(place);
    placed.push(n);
  };
  out.forEach((n) => (n.state === 'done' ? (done.add(n), placed.push(n)) : place(n)));
  placed.forEach((n, i) => (n.placement = i + 1));
  for (const n of nodes) n.pinned = pinned.includes(n);
}
