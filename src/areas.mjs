// F-035-T02: areas in the live index. Each project owns its ordered area list (docs/areas.json); the repository whose
// manifest is .solution.json owns the order of areas across projects (docs/solution-areas.json). Both are read at the
// cached commit with the same reader as the order; a malformed file and a step tagged with an area its project does not
// list become problem rows. This never throws.
import { createHash } from 'node:crypto';
import { MACRO_AREAS_FILE, parseMacroAreas } from './macro-areas.mjs';
import { DatabaseSync } from 'node:sqlite';
import { POSITIONS_FILE, parsePositions } from './positions.mjs';

export const AREAS_FILE = 'docs/areas.json';
export const SOLUTION_AREAS_FILE = 'docs/solution-areas.json';

const SHA = /^[a-f0-9]{40}$/;
const ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const REF = /^[a-z][a-z0-9-]*:[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const plain = (v) => v && typeof v === 'object' && !Array.isArray(v);
const optional = (v, max) => v === undefined || (typeof v === 'string' && v.length <= max);
const json = (text, what) => {
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { problem: `the ${what} is not valid JSON` };
  }
};

/** A project's list: {"areas": [{"id", "title", "scope"?, "acceptance"?}]}, in the project's order. */
export function parseAreaList(text) {
  const { data, problem } = json(text, 'area list');
  if (problem) return { problem };
  if (!plain(data) || !Array.isArray(data.areas) || Object.keys(data).length !== 1)
    return {
      problem: 'write {"areas": [{"id": "kebab-id", "title": "…", "scope": "optional", "acceptance": "optional"}]}',
    };
  const seen = new Set();
  const areas = [];
  for (const [i, a] of data.areas.entries()) {
    if (
      !plain(a) ||
      typeof a.id !== 'string' ||
      a.id.length > 40 ||
      !ID.test(a.id) ||
      typeof a.title !== 'string' ||
      !a.title.trim() ||
      a.title.length > 120 ||
      !optional(a.scope, 600) ||
      !optional(a.acceptance, 600) ||
      Object.keys(a).some((k) => !['id', 'title', 'scope', 'acceptance'].includes(k))
    )
      return { problem: `area ${i + 1}: write {"id": "kebab-id", "title": "…"} with optional scope and acceptance` };
    if (seen.has(a.id)) return { problem: `area ${a.id} is listed twice` };
    seen.add(a.id);
    areas.push({ id: a.id, title: a.title, scope: a.scope ?? '', acceptance: a.acceptance ?? '' });
  }
  return { areas };
}

/** The solution's order of areas: {"items": [{"ref": "<repo>:<area>", "note"?}]}. */
export function parseSolutionAreas(text) {
  const { data, problem } = json(text, 'area order');
  if (problem) return { problem };
  if (!plain(data) || !Array.isArray(data.items) || Object.keys(data).length !== 1)
    return { problem: 'write {"items": [{"ref": "<repo>:<area>", "note": "optional"}]}' };
  const seen = new Set();
  const items = [];
  for (const [i, item] of data.items.entries()) {
    if (
      !plain(item) ||
      typeof item.ref !== 'string' ||
      !REF.test(item.ref) ||
      !optional(item.note, 300) ||
      Object.keys(item).some((k) => !['ref', 'note'].includes(k))
    )
      return { problem: `item ${i + 1}: write {"ref": "<repo>:<area>", "note": "optional"}` };
    if (seen.has(item.ref)) return { problem: `${item.ref} is listed twice` };
    seen.add(item.ref);
    items.push({ ref: item.ref, note: item.note ?? '' });
  }
  return { items };
}

// One item per line, the layout docs/solution-areas.json is kept in.
export const serializeSolutionAreas = (items) =>
  `{\n  "items": [\n${items
    .map(({ ref, note }) => `    { "ref": ${JSON.stringify(ref)}${note ? `, "note": ${JSON.stringify(note)}` : ''} }`)
    .join(',\n')}\n  ]\n}\n`;

/** F-035-T08: the base a proposed area order is checked against: the hash of the order as it is laid out. */
export function areaOrderBase(content) {
  const p = parseSolutionAreas(content);
  return p.problem ? null : createHash('sha256').update(serializeSolutionAreas(p.items)).digest('hex');
}

/** F-035-T08: the reorder job's area-order rewrite: every area once, notes kept, checked against the loaded base. */
export function proposeAreaOrder({ content, base, refs }) {
  const no = (message) => ({ ok: false, message });
  const p = parseSolutionAreas(content);
  if (p.problem) return no(`${SOLUTION_AREAS_FILE}: ${p.problem}`);
  if (typeof base !== 'string' || base !== areaOrderBase(content))
    return no('the area order changed since the card loaded it; reload it and try again');
  if (!Array.isArray(refs) || refs.some((r) => typeof r !== 'string'))
    return no('write the proposed order as a list of <repo>:<area>');
  const current = new Map(p.items.map((i, k) => [i.ref, { ...i, at: k + 1 }]));
  const seen = new Set();
  for (const ref of refs) {
    if (seen.has(ref)) return no(`${ref} listed twice in the proposed order`);
    if (!current.has(ref)) return no(`unknown area ${ref} in the proposed order`);
    seen.add(ref);
  }
  const dropped = p.items.find((i) => !seen.has(i.ref));
  if (dropped) return no(`the proposal drops ${dropped.ref}; a reorder keeps every area`);
  const next = serializeSolutionAreas(refs.map((ref) => current.get(ref)));
  const moves = refs.map((ref, i) => ({ ref, from: current.get(ref).at, to: i + 1 })).filter((m) => m.from !== m.to);
  return {
    ok: true,
    content: next,
    moves,
    title: moves.length ? `Reorder solution areas: ${moves.map((m) => `${m.ref} ${m.from}→${m.to}`).join(', ')}` : null,
    base: areaOrderBase(next),
  };
}

export async function addAreas(db, repo, readerFor) {
  const d = new DatabaseSync(db);
  try {
    d.exec('CREATE TABLE IF NOT EXISTS areas (repo, rank, id, title, scope, acceptance)');
    d.exec('CREATE TABLE IF NOT EXISTS solution_areas (repo, file, rank, ref, note)');
    d.exec('CREATE TABLE IF NOT EXISTS area_problems (repo, file, message)');
    d.exec('CREATE TABLE IF NOT EXISTS solution_positions (repo, file, content)');
    d.exec('CREATE TABLE IF NOT EXISTS solution_repos (repo, rank, id, emoji, label)');
    d.exec('CREATE TABLE IF NOT EXISTS solution_macro_areas (repo, file, content)');
    for (const t of [
      'areas',
      'solution_areas',
      'area_problems',
      'solution_positions',
      'solution_repos',
      'solution_macro_areas',
    ])
      d.prepare(`DELETE FROM ${t} WHERE repo = ?`).run(repo);
    const s = d.prepare('SELECT owner_name, commit_sha FROM sources WHERE repo = ?').get(repo);
    if (!SHA.test(s?.commit_sha ?? '')) return;
    const problem = (file, message, shown) => {
      d.prepare('INSERT INTO problems (repo, file, message) VALUES (?, ?, ?)').run(repo, file, message);
      d.prepare('INSERT INTO area_problems (repo, file, message) VALUES (?, ?, ?)').run(repo, file, shown);
    };
    const read = (path) => readerFor(s.commit_sha, s.owner_name).read(path);
    const text = async (path) => {
      try {
        return { text: await read(path) };
      } catch (e) {
        return { error: `could not be read: ${e.message}` };
      }
    };

    const list = await text(AREAS_FILE);
    if (list.error) problem(AREAS_FILE, `${AREAS_FILE}: ${list.error}`, `${repo}: ${AREAS_FILE}: ${list.error}`);
    else if (typeof list.text === 'string') {
      const parsed = parseAreaList(list.text);
      if (parsed.problem)
        problem(AREAS_FILE, `${AREAS_FILE}: ${parsed.problem}`, `${repo}: ${AREAS_FILE}: ${parsed.problem}`);
      else {
        const add = d.prepare('INSERT INTO areas (repo, rank, id, title, scope, acceptance) VALUES (?, ?, ?, ?, ?, ?)');
        parsed.areas.forEach((a, i) => add.run(repo, i + 1, a.id, a.title, a.scope, a.acceptance));
        const ids = new Set(parsed.areas.map((a) => a.id));
        const tagged = d.prepare('SELECT id, file, areas FROM steps WHERE repo = ? AND areas IS NOT NULL').all(repo);
        for (const step of tagged) {
          let tags = [];
          try {
            tags = JSON.parse(step.areas);
          } catch {
            /* the backlog check refuses a malformed list; nothing to compare */
          }
          for (const tag of Array.isArray(tags) ? tags : [])
            if (!ids.has(tag)) {
              const message = `step ${step.id} names area ${tag}, not in ${AREAS_FILE}`;
              problem(step.file, message, `${repo}: ${message}`);
            }
        }
      }
    }

    const manifest = await text('.solution.json');
    if (typeof manifest.text !== 'string') return;

    // F-033-T11: each repository's icon and label, the coordinator first, so a consumer names a repository as the
    // manifest does. A missing or malformed icon reads as none; a missing label as the id.
    try {
      const m = JSON.parse(manifest.text);
      const add = d.prepare('INSERT INTO solution_repos (repo, rank, id, emoji, label) VALUES (?, ?, ?, ?, ?)');
      [m, ...(Array.isArray(m.repositories) ? m.repositories : [])]
        .filter((r) => r && typeof r.id === 'string' && r.id)
        .forEach((r, i) =>
          add.run(
            repo,
            i + 1,
            r.id,
            typeof r.emoji === 'string' && r.emoji.trim() && r.emoji.length <= 16 ? r.emoji : null,
            typeof r.label === 'string' && r.label.trim() ? r.label.slice(0, 60) : r.id,
          ),
        );
    } catch (e) {
      const message = `.solution.json: ${e instanceof Error ? e.message : 'unreadable'}`;
      problem('.solution.json', message, message);
    }
    const order = await text(SOLUTION_AREAS_FILE);
    if (order.error)
      problem(SOLUTION_AREAS_FILE, `${SOLUTION_AREAS_FILE}: ${order.error}`, `${SOLUTION_AREAS_FILE}: ${order.error}`);
    else if (typeof order.text === 'string') {
      const parsed = parseSolutionAreas(order.text);
      if (parsed.problem) {
        const message = `${SOLUTION_AREAS_FILE}: ${parsed.problem}`;
        problem(SOLUTION_AREAS_FILE, message, message);
      } else {
        const add = d.prepare('INSERT INTO solution_areas (repo, file, rank, ref, note) VALUES (?, ?, ?, ?, ?)');
        parsed.items.forEach((item, i) => add.run(repo, SOLUTION_AREAS_FILE, i + 1, item.ref, item.note));
      }
    }

    // F-035-T06: Now pins and per-area positions, beside the area order in the coordinator. A missing file places by area.
    const positions = await text(POSITIONS_FILE);
    if (positions.error)
      problem(POSITIONS_FILE, `${POSITIONS_FILE}: ${positions.error}`, `${POSITIONS_FILE}: ${positions.error}`);
    else if (typeof positions.text === 'string') {
      const parsed = parsePositions(positions.text);
      if (parsed.problem) {
        const message = `${POSITIONS_FILE}: ${parsed.problem}`;
        problem(POSITIONS_FILE, message, message);
      } else
        d.prepare('INSERT INTO solution_positions (repo, file, content) VALUES (?, ?, ?)').run(
          repo,
          POSITIONS_FILE,
          JSON.stringify(parsed),
        );
    }

    // F-038-T01: the solution's macro-areas, beside its area order. A missing file leaves every node's macroArea null.
    const macro = await text(MACRO_AREAS_FILE);
    if (macro.error)
      problem(MACRO_AREAS_FILE, `${MACRO_AREAS_FILE}: ${macro.error}`, `${MACRO_AREAS_FILE}: ${macro.error}`);
    else if (typeof macro.text === 'string') {
      const parsed = parseMacroAreas(macro.text);
      if (parsed.problem) {
        const message = `${MACRO_AREAS_FILE}: ${parsed.problem}`;
        problem(MACRO_AREAS_FILE, message, message);
      } else
        d.prepare('INSERT INTO solution_macro_areas (repo, file, content) VALUES (?, ?, ?)').run(
          repo,
          MACRO_AREAS_FILE,
          JSON.stringify(parsed),
        );
    }
  } finally {
    d.close();
  }
}
