// F-025-T03: the validated rewrite a reorder PR carries. Decision (b), 2026-11-27:
// NERV opens the PR with its own PR tool behind the owner's approval card; this
// module only validates and rewrites, never writes git and never opens a PR.
// The order format is the one tools/solution.mjs check enforces (harness 10.12.1).
import { createHash } from 'node:crypto';

const START = '<!-- order:start -->';
const END = '<!-- order:end -->';
const ITEM = /^(\d+)\. ([a-z][a-z0-9-]*):(\S+?)(?: — (.+))?$/;
const REF = /^[a-z][a-z0-9-]*:[BF]-\d{3}(?:-T\d{2})?$/;

export function parseOrder(content) {
  const text = content.replace(/\r\n/g, '\n');
  const pairs = [...text.matchAll(/<!-- order:start -->([\s\S]*?)<!-- order:end -->/g)];
  if (pairs.length !== 1)
    return { problem: `the order file has ${pairs.length} order lists; keep one between ${START} and ${END}` };
  const items = [];
  for (const line of pairs[0][1].split('\n').map((l) => l.trim())) {
    if (!line) continue;
    const m = ITEM.exec(line);
    if (!m) return { problem: `order: ${line}: write a numbered item, "1. <repo>:<ID> — optional note"` };
    const [, number, repo, id, note] = m;
    if (Number(number) !== items.length + 1) return { problem: `order: ${line}: number it ${items.length + 1}` };
    if (!/^[BF]-\d{3}(?:-T\d{2})?$/.test(id))
      return { problem: `order: ${line}: write <repo>:<B-/F-ID> or <repo>:<STEP-ID>` };
    if (items.some((x) => x.ref === `${repo}:${id}`)) return { problem: `order: ${line}: listed twice` };
    items.push({ ref: `${repo}:${id}`, repo, id, note: note ?? '' });
  }
  const start = text.indexOf(START) + START.length;
  const end = text.indexOf(END);
  return { items, block: text.slice(start, end) };
}

export function orderBase(content) {
  const p = parseOrder(content);
  return p.problem ? null : createHash('sha256').update(p.block).digest('hex');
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
  const lines = refs.map((ref, i) => `${i + 1}. ${ref}${current.get(ref)?.note ? ` — ${current.get(ref).note}` : ''}`);
  const text = content.replace(/\r\n/g, '\n');
  const start = text.indexOf(START) + START.length;
  const end = text.indexOf(END);
  const next = `${text.slice(0, start)}\n${lines.join('\n')}\n${text.slice(end)}`;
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
