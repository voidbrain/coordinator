// F-035-T07: the area-edit job NERV's Orange card calls, like the reorder job (F-025-T03): it validates one edit to a
// project's areas and returns the rewritten files, one change set per repository touched; NERV opens one PR for each.
// It never writes git. Areas change through reviewed PRs, never by hand.
import { AREAS_FILE, SOLUTION_AREAS_FILE, parseAreaList, parseSolutionAreas } from './areas.mjs';
import { POSITIONS_FILE, parsePositions } from './positions.mjs';

const ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const OPEN = (status) => !['closed', 'verified'].includes(status);
const KINDS = ['rename', 'add', 'remove', 'move-step'];

const serializeAreas = (areas) =>
  JSON.stringify(
    {
      areas: areas.map(({ id, title, scope, acceptance }) => ({
        id,
        title,
        ...(scope ? { scope } : {}),
        ...(acceptance ? { acceptance } : {}),
      })),
    },
    null,
    2,
  ) + '\n';

// One item per line, the layout docs/solution-areas.json is kept in.
const serializeOrder = (items) =>
  `{\n  "items": [\n${items
    .map(({ ref, note }) => `    { "ref": ${JSON.stringify(ref)}${note ? `, "note": ${JSON.stringify(note)}` : ''} }`)
    .join(',\n')}\n  ]\n}\n`;

const AREAS_RE = /("areas"\s*:\s*)\[[^\]]*\]/;

// Rewrites only the step's "areas" array, so the rest of the file stays byte for byte.
function retag(content, tags) {
  return content.replace(AREAS_RE, (whole, key) => {
    if (!whole.includes('\n')) return `${key}[${tags.map((t) => JSON.stringify(t)).join(', ')}]`;
    const lineStart = content.lastIndexOf('\n', content.indexOf(whole)) + 1;
    const indent = content.slice(lineStart).match(/^\s*/)[0];
    if (!tags.length) return `${key}[]`;
    return `${key}[\n${tags.map((t) => `${indent}  ${JSON.stringify(t)}`).join(',\n')}\n${indent}]`;
  });
}

function readSteps(steps) {
  const out = [];
  for (const s of steps) {
    let data;
    try {
      data = JSON.parse(s.content);
    } catch {
      return { problem: `${s.path} is not valid JSON` };
    }
    if (Array.isArray(data.areas) && AREAS_RE.test(s.content))
      out.push({ path: s.path, content: s.content, id: data.id, status: data.status, areas: data.areas });
  }
  return { steps: out };
}

/**
 * op: {kind: 'rename', area, to?, title?} | {kind: 'add', area, title, after?, solutionAfter?} |
 *     {kind: 'remove', area, moveTo?} | {kind: 'move-step', step, from, to}
 * Returns {ok: true, title, changes: [{repo, path, content}]} or {ok: false, message}.
 */
export function proposeAreaEdit({ repo, solution, areas, steps, solutionAreas, positions, op }) {
  const no = (message) => ({ ok: false, message });
  if (!op || !KINDS.includes(op.kind)) return no(`unknown edit ${op?.kind}; use ${KINDS.join(', ')}`);
  const list = parseAreaList(areas);
  if (list.problem) return no(`${AREAS_FILE}: ${list.problem}`);
  const order = parseSolutionAreas(solutionAreas);
  if (order.problem) return no(`${SOLUTION_AREAS_FILE}: ${order.problem}`);
  const read = readSteps(steps);
  // F-035-T06: positions are kept inside each area and travel with it; Now pins keep their home area.
  const placed = positions === undefined ? null : parsePositions(positions);
  if (placed?.problem) return no(`${POSITIONS_FILE}: ${placed.problem}`);
  if (read.problem) return no(read.problem);
  const ids = list.areas.map((a) => a.id);
  const known = (id) => (ids.includes(id) ? null : `${id} is not in ${AREAS_FILE}`);
  const fresh = (id) =>
    typeof id !== 'string' || !ID.test(id) || id.length > 40
      ? `${id}: write the area id in kebab-case, at most 40 characters`
      : ids.includes(id)
        ? `${id} is already in ${AREAS_FILE}`
        : null;

  const changes = [];
  const writeAreas = (next) => changes.push({ repo, path: AREAS_FILE, content: serializeAreas(next) });
  const writeOrder = (next) =>
    changes.push({ repo: solution, path: SOLUTION_AREAS_FILE, content: serializeOrder(next) });
  const retagAll = (map) => {
    for (const s of read.steps) {
      const next = [...new Set(s.areas.flatMap(map))];
      if (JSON.stringify(next) !== JSON.stringify(s.areas))
        changes.push({ repo, path: s.path, content: retag(s.content, next) });
    }
  };
  const ref = (id) => `${repo}:${id}`;
  const writePositions = (rekey) => {
    if (!placed) return;
    const next = {};
    // An area's own positions stay first; a removed area's positions follow those of the area they move to.
    const moved = (k) => (rekey(k) === k ? 0 : 1);
    for (const [key, list] of Object.entries(placed.areas).sort(([a], [b]) => moved(a) - moved(b))) {
      const to = rekey(key);
      if (to) next[to] = [...new Set([...(next[to] ?? []), ...list])];
    }
    changes.push({
      repo: solution,
      path: POSITIONS_FILE,
      content: JSON.stringify({ now: placed.now, areas: next }, null, 2) + '\n',
    });
  };
  let title;

  if (op.kind === 'rename') {
    const why = known(op.area) ?? (op.to !== undefined ? fresh(op.to) : null);
    if (why) return no(why);
    if (op.to === undefined && op.title === undefined) return no('give a new id or a new title');
    if (op.title !== undefined && (typeof op.title !== 'string' || !op.title.trim())) return no('the title is empty');
    const to = op.to ?? op.area;
    writeAreas(list.areas.map((a) => (a.id === op.area ? { ...a, id: to, title: op.title ?? a.title } : a)));
    if (to !== op.area) {
      retagAll((t) => [t === op.area ? to : t]);
      writeOrder(order.items.map((i) => (i.ref === ref(op.area) ? { ...i, ref: ref(to) } : i)));
      writePositions((k) => (k === ref(op.area) ? ref(to) : k));
    }
    title = to !== op.area ? `Rename area ${ref(op.area)} → ${ref(to)}` : `Retitle area ${ref(op.area)}`;
  } else if (op.kind === 'add') {
    const why = fresh(op.area) ?? (op.after !== undefined ? known(op.after) : null);
    if (why) return no(why);
    if (typeof op.title !== 'string' || !op.title.trim()) return no('give the new area a title');
    if (op.solutionAfter !== undefined && !order.items.some((i) => i.ref === op.solutionAfter))
      return no(`${op.solutionAfter} is not in ${SOLUTION_AREAS_FILE}`);
    const area = { id: op.area, title: op.title };
    const at = op.after === undefined ? ids.length : ids.indexOf(op.after) + 1;
    writeAreas([...list.areas.slice(0, at), area, ...list.areas.slice(at)]);
    const k =
      op.solutionAfter === undefined
        ? order.items.length
        : order.items.findIndex((i) => i.ref === op.solutionAfter) + 1;
    writeOrder([...order.items.slice(0, k), { ref: ref(op.area) }, ...order.items.slice(k)]);
    title = `Add area ${ref(op.area)}`;
  } else if (op.kind === 'remove') {
    const why = known(op.area) ?? (op.moveTo !== undefined ? known(op.moveTo) : null);
    if (why) return no(why);
    if (op.moveTo === op.area) return no(`move them to another area than ${op.area}`);
    if (op.moveTo === undefined) {
      const stranded = read.steps.filter((s) => s.areas.includes(op.area) && s.areas.length === 1);
      const open = stranded.filter((s) => OPEN(s.status));
      if (open.length)
        return no(`${op.area} still holds open steps: ${open.map((s) => s.id).join(', ')}; move them to another area`);
      if (stranded.length)
        return no(
          `${op.area} still tags closed steps: ${stranded.map((s) => s.id).join(', ')}; move them to another area`,
        );
    }
    writeAreas(list.areas.filter((a) => a.id !== op.area));
    retagAll((t) => (t === op.area ? (op.moveTo ? [op.moveTo] : []) : [t]));
    writeOrder(order.items.filter((i) => i.ref !== ref(op.area)));
    writePositions((k) => (k === ref(op.area) ? (op.moveTo ? ref(op.moveTo) : null) : k));
    title = `Remove area ${ref(op.area)}${op.moveTo ? `; its steps move to ${op.moveTo}` : ''}`;
  } else {
    const s = read.steps.find((x) => x.id === op.step);
    if (!s) return no(`no step ${op.step} with areas in ${repo}`);
    const why = known(op.from) ?? known(op.to);
    if (why) return no(why);
    if (!s.areas.includes(op.from)) return no(`${op.step} is not in ${op.from}`);
    const next = [...new Set(s.areas.map((t) => (t === op.from ? op.to : t)))];
    changes.push({ repo, path: s.path, content: retag(s.content, next) });
    title = `Move ${repo}:${op.step} from area ${op.from} to ${op.to}`;
  }
  return { ok: true, title, changes };
}
