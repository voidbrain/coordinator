// F-025-T03: the validated rewrite a reorder PR carries. Decision (b), 2026-11-27:
// NERV opens the PR with its own PR tool behind the owner's approval card; this
// module only validates and rewrites, never writes git and never opens a PR.
// The order is JSON, the format tools/solution.mjs check enforces (harness 11.0.0, F-032-T04):
// {"items": [{"ref": "<repo>:<ID>", "note": "optional"}]} in rank order.
import { createHash } from 'node:crypto';

const REF = /^[a-z][a-z0-9-]*:[BF]-\d{3}(?:-T\d{2})?$/;
const SHAPE = 'write {"ref": "<repo>:<ID>", "note": "optional"}';

export function parseOrder(content) {
  let data;
  try {
    data = JSON.parse(content);
  } catch {
    return { problem: 'the order file is not valid JSON' };
  }
  if (!data || typeof data !== 'object' || !Array.isArray(data.items))
    return { problem: `the order file must be {"items": [...]}: ${SHAPE} per item` };
  const items = [];
  for (const [i, item] of data.items.entries()) {
    if (!item || typeof item.ref !== 'string' || (item.note !== undefined && typeof item.note !== 'string'))
      return { problem: `order: item ${i + 1}: ${SHAPE}` };
    if (!REF.test(item.ref)) return { problem: `order: ${item.ref}: write <repo>:<B-/F-ID> or <repo>:<STEP-ID>` };
    if (items.some((x) => x.ref === item.ref)) return { problem: `order: ${item.ref}: listed twice` };
    const [repo, id] = item.ref.split(':');
    items.push({ ref: item.ref, repo, id, note: item.note ?? '' });
  }
  // F-040-T01: optional queues (each a list of refs) and parked (refs); a ref sits in one queue or parked, never both.
  const { queues = [], parked = [] } = data;
  const refs = (v) => Array.isArray(v) && v.every((r) => typeof r === 'string');
  if (!Array.isArray(queues) || !queues.every(refs))
    return { problem: 'order: queues must be a list of lists of references' };
  if (!refs(parked)) return { problem: 'order: parked must be a list of references' };
  const queued = new Set();
  for (const ref of queues.flat()) {
    if (!REF.test(ref)) return { problem: `order: ${ref}: write <repo>:<B-/F-ID> or <repo>:<STEP-ID>` };
    if (queued.has(ref)) return { problem: `order: ${ref}: in two queues` };
    queued.add(ref);
  }
  const held = new Set();
  for (const ref of parked) {
    if (!REF.test(ref)) return { problem: `order: ${ref}: write <repo>:<B-/F-ID> or <repo>:<STEP-ID>` };
    if (queued.has(ref)) return { problem: `order: ${ref}: both queued and parked` };
    if (held.has(ref)) return { problem: `order: ${ref}: parked twice` };
    held.add(ref);
  }
  return { items, queues, parked };
}

// The file as the job writes it; the base hashes this form, so formatting alone never makes a list stale.
// F-040-T01: a rewrite keeps the file's queues and parked; the base still hashes the items alone.
const serialize = (items, { queues = [], parked = [] } = {}) =>
  JSON.stringify(
    {
      items: items.map(({ ref, note }) => (note ? { ref, note } : { ref })),
      ...(queues.length ? { queues } : {}),
      ...(parked.length ? { parked } : {}),
    },
    null,
    2,
  ) + '\n';

/** The base of an order's items ({ref, note}); the live index serves it with solution_order (F-032-T05). */
export function itemsBase(items) {
  return createHash('sha256').update(serialize(items)).digest('hex');
}

export function orderBase(content) {
  const p = parseOrder(content);
  return p.problem ? null : itemsBase(p.items);
}

// F-025-T05: `added` names references the order does not list yet (NERV's "Add to the end"); any other
// reference missing from the order is still refused as unknown.
export function proposeReorder({ content, refs, base, repos, dependsOn, added = [] }) {
  const p = parseOrder(content);
  if (p.problem) return { ok: false, message: p.problem };
  if (typeof base !== 'string' || base !== orderBase(content))
    return { ok: false, message: 'the order changed since the card loaded it; reload the list and try again' };
  if (!Array.isArray(refs) || refs.some((r) => typeof r !== 'string'))
    return { ok: false, message: 'the proposed order must be a list of references' };
  if (!Array.isArray(added) || added.some((r) => typeof r !== 'string'))
    return { ok: false, message: 'the added items must be a list of references' };
  const current = new Map(p.items.map((i) => [i.ref, i]));
  for (const ref of added) {
    if (current.has(ref)) return { ok: false, message: `${ref} is already in the order` };
  }
  const seen = new Set();
  for (const ref of refs) {
    if (!REF.test(ref)) return { ok: false, message: `${ref}: write <repo>:<B-/F-ID> or <repo>:<STEP-ID>` };
    const repo = ref.slice(0, ref.indexOf(':'));
    if (!repos.includes(repo)) return { ok: false, message: `unknown repository ${repo} in ${ref}` };
    if (seen.has(ref)) return { ok: false, message: `${ref} listed twice in the proposed order` };
    seen.add(ref);
    if (!current.has(ref) && !added.includes(ref))
      return { ok: false, message: `unknown item ${ref} in the proposed order` };
  }
  for (const ref of added)
    if (!seen.has(ref)) return { ok: false, message: `${ref} is added but not placed in the proposed order` };
  for (const item of p.items)
    if (!seen.has(item.ref))
      return { ok: false, message: `the proposal drops ${item.ref}; a reorder keeps every item` };
  // F-026-T05: a proposal may not flip the relative order of a dependent and its
  // prerequisite. The card supplies the edges (work_graph dependsOn); without them
  // the job keeps the F-025-T03 behaviour.
  const pos = new Map(refs.map((ref, i) => [ref, i]));
  const was = new Map(p.items.map((i, k) => [i.ref, k]));
  for (const [a, bs] of Object.entries(dependsOn ?? {}))
    for (const b of Array.isArray(bs) ? bs : []) {
      if (!pos.has(a) || !pos.has(b) || !was.has(a) || !was.has(b)) continue;
      const before = Math.sign(was.get(a) - was.get(b));
      const after = Math.sign(pos.get(a) - pos.get(b));
      if (before !== 0 && after !== 0 && before !== after) return { ok: false, message: `${a} depends on ${b}` };
    }
  const next = serialize(
    refs.map((ref) => ({ ref, note: current.get(ref)?.note })),
    p,
  );
  const moves = refs
    .map((ref, i) => ({ ref, from: current.has(ref) ? p.items.findIndex((x) => x.ref === ref) + 1 : null, to: i + 1 }))
    .filter((m) => m.from !== m.to);
  const words = moves.map((m) => (m.from === null ? `add ${m.ref} at ${m.to}` : `${m.ref} ${m.from}→${m.to}`));
  return {
    ok: true,
    content: next,
    moves,
    title: moves.length ? `Reorder solution order: ${words.join(', ')}` : null,
    base: orderBase(next),
  };
}
