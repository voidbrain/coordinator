// F-035-T06 (option B, owner 2026-12-04): Now pins and per-area positions in the coordinator-owned
// docs/solution-positions.json, so no project-harness file changes; docs/solution-order.json keeps its shape.
// {"now": ["<repo>:<ID>"], "areas": {"<repo>:<area>": ["<repo>:<ID>"]}}: positions are kept inside each area and
// travel with it; a Now pin keeps its home area. The reorder job validates and rewrites the file here; it never writes git.
import { createHash } from 'node:crypto';

export const POSITIONS_FILE = 'docs/solution-positions.json';

const REF = /^[a-z][a-z0-9-]*:[BF]-\d{3}(?:-T\d{2})?$/;
const AREA = /^[a-z][a-z0-9-]*:[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const SHAPE = 'write {"now": ["<repo>:<ID>"], "areas": {"<repo>:<area>": ["<repo>:<ID>"]}}';
const plain = (v) => v && typeof v === 'object' && !Array.isArray(v);

function check(data) {
  if (!plain(data) || !Array.isArray(data.now) || !plain(data.areas) || Object.keys(data).length !== 2)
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
  return { now: [...data.now], areas: Object.fromEntries(Object.entries(data.areas).map(([k, v]) => [k, [...v]])) };
}

export function parsePositions(text) {
  try {
    return check(JSON.parse(text));
  } catch {
    return { problem: 'the positions file is not valid JSON' };
  }
}

const serialize = ({ now, areas }) => JSON.stringify({ now, areas }, null, 2) + '\n';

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
  const p = check(proposal);
  if (p.problem) return no(p.problem);
  for (const ref of [...p.now, ...Object.values(p.areas).flat()]) {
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
 * positions, then its unpositioned nodes by ID), then every other node by ID. A node's position is its own ref's,
 * else its record's. Sets n.placement (1…) and n.pinned on each node.
 */
export function placeNodes(nodes, positions, areaOrder) {
  const now = positions?.now ?? [];
  const lists = positions?.areas ?? {};
  const at = (list, n) => {
    const own = list.indexOf(n.id);
    return own !== -1 ? own : n.parent ? list.indexOf(`${n.repo}:${n.parent}`) : -1;
  };
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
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
    take(mine.filter((n) => at(list, n) === -1).sort(byId));
  }
  take([...nodes].sort(byId));
  out.forEach((n, i) => (n.placement = i + 1));
  for (const n of nodes) n.pinned = pinned.includes(n);
}
