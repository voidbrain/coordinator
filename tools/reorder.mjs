// F-025-T03: the reorder job NERV's card calls behind the owner's approval card
// (decision b). `show` reads the list and its base; `propose` validates an ordered
// list against that base and prints the rewrite a PR carries. Read-only on git:
// no commit, no branch, no PR, no network — NERV's PR tool opens the PR.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { orderBase, parseOrder, proposeReorder } from '../src/reorder.mjs';
import { areaOrderBase, parseSolutionAreas, proposeAreaOrder, SOLUTION_AREAS_FILE } from '../src/areas.mjs';
import { POSITIONS_FILE, parsePositions, positionsBase, proposePositions } from '../src/positions.mjs';

const USAGE =
  'Usage: node tools/reorder.mjs (show | propose | show-positions | propose-positions | show-areas | propose-areas) [--checkout <dir>] [--refs <a,b,c> | --refs-file <path>] [--base <hash>] [--added <a,b>]\n' +
  '  show      print {ok, refs:[{ref,note}], base} for the card to load\n' +
  '  propose   print {ok, content, title, moves, base} or {ok:false, message}; exit 1 on a refusal\n' +
  '  show-positions     print {ok, now, areas, base} from docs/solution-positions.json (F-035-T06)\n' +
  '  propose-positions  --positions-file <path> --base <hash>: print {ok, content, title, base} or {ok:false, message}\n' +
  '  show-areas         print {ok, items:[{ref,note}], base} from docs/solution-areas.json (F-035-T08)\n' +
  '  propose-areas      --refs-file <path> --base <hash>: print {ok, content, title, moves, base} or {ok:false, message}\n' +
  '  --added   references not yet in the order that the proposal places (new records)\n' +
  '  --deps-file  JSON {ref: [prerequisite refs]} (the card reads them from work_graph); a move across one is refused';

function options(argv) {
  const [command, ...rest] = argv;
  if (!['show', 'propose', 'show-positions', 'propose-positions', 'show-areas', 'propose-areas'].includes(command))
    return null;
  const o = { command, checkout: process.cwd(), refs: null, base: null };
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '--checkout' && rest[i + 1] !== undefined) o.checkout = resolve(rest[++i]);
    else if (rest[i] === '--refs' && rest[i + 1] !== undefined) o.refs = rest[++i].split(',').map((s) => s.trim());
    else if (rest[i] === '--refs-file' && rest[i + 1] !== undefined) o.refsFile = resolve(rest[++i]);
    else if (rest[i] === '--base' && rest[i + 1] !== undefined) o.base = rest[++i];
    else if (rest[i] === '--added' && rest[i + 1] !== undefined) o.added = rest[++i].split(',').map((s) => s.trim());
    else if (rest[i] === '--positions-file' && rest[i + 1] !== undefined) o.positionsFile = resolve(rest[++i]);
    else if (rest[i] === '--deps-file' && rest[i + 1] !== undefined) o.depsFile = resolve(rest[++i]);
    else return null;
  }
  return o;
}

const o = options(process.argv.slice(2));
if (!o) {
  console.error(USAGE);
  process.exit(2);
}
const manifest = JSON.parse(readFileSync(resolve(o.checkout, '.solution.json'), 'utf8'));
if (o.command.endsWith('-areas')) {
  const content = readFileSync(resolve(o.checkout, SOLUTION_AREAS_FILE), 'utf8');
  let r;
  if (o.command === 'show-areas') {
    const p = parseSolutionAreas(content);
    r = p.problem
      ? { ok: false, message: `${SOLUTION_AREAS_FILE}: ${p.problem}` }
      : { ok: true, items: p.items, base: areaOrderBase(content) };
  } else {
    const refs = o.refsFile ? JSON.parse(readFileSync(o.refsFile, 'utf8')) : o.refs;
    r = proposeAreaOrder({ content, base: o.base, refs });
  }
  console.log(JSON.stringify(r));
  process.exit(r.ok ? 0 : 1);
}
if (o.command.endsWith('-positions')) {
  const read = (path) => (existsSync(resolve(o.checkout, path)) ? readFileSync(resolve(o.checkout, path), 'utf8') : null);
  const content = read(POSITIONS_FILE) ?? '{"now": [], "areas": {}}';
  let r;
  if (o.command === 'show-positions') {
    const p = parsePositions(content);
    r = p.problem ? { ok: false, message: p.problem } : { ok: true, ...p, base: positionsBase(content) };
  } else {
    const areas = parseSolutionAreas(read(SOLUTION_AREAS_FILE) ?? '{"items": []}');
    r = areas.problem
      ? { ok: false, message: `${SOLUTION_AREAS_FILE}: ${areas.problem}` }
      : proposePositions({
          content,
          base: o.base,
          proposal: o.positionsFile ? JSON.parse(readFileSync(o.positionsFile, 'utf8')) : null,
          repos: [manifest.id ?? 'solution', ...(manifest.repositories ?? []).map((x) => x.id)],
          areaRefs: areas.items.map((i) => i.ref),
        });
  }
  console.log(JSON.stringify(r));
  process.exit(r.ok ? 0 : 1);
}
const orderFile = resolve(o.checkout, manifest.order ?? 'docs/solution-order.json');
const content = readFileSync(orderFile, 'utf8');
const repos = [manifest.id ?? 'solution', ...(manifest.repositories ?? []).map((r) => r.id)];

if (o.command === 'show') {
  const p = parseOrder(content);
  if (p.problem) {
    console.log(JSON.stringify({ ok: false, message: p.problem }));
    process.exit(1);
  }
  console.log(JSON.stringify({ ok: true, refs: p.items.map(({ ref, note }) => ({ ref, note })), base: orderBase(content) }));
} else {
  let refs = o.refs;
  if (o.refsFile) refs = JSON.parse(readFileSync(o.refsFile, 'utf8'));
  const dependsOn = o.depsFile ? JSON.parse(readFileSync(o.depsFile, 'utf8')) : undefined;
  const r = proposeReorder({ content, refs, base: o.base, repos, dependsOn, added: o.added });
  console.log(JSON.stringify(r));
  process.exit(r.ok ? 0 : 1);
}
