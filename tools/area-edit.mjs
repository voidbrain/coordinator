// F-035-T07: the area-edit job NERV's Orange card calls, like tools/reorder.mjs. It reads the coordinator checkout
// (.solution.json, docs/solution-areas.json) and the project's checkout (docs/areas.json, docs/work/tasks/*.json) and
// docs/solution-positions.json when present (F-035-T06), and prints {ok, title, changes: [{repo, path, content}]}: one PR per repository touched. Read-only: no git, no network.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { AREAS_FILE, SOLUTION_AREAS_FILE } from '../src/areas.mjs';
import { POSITIONS_FILE } from '../src/positions.mjs';
import { proposeAreaEdit } from '../src/area-edit.mjs';

const USAGE =
  'Usage: node tools/area-edit.mjs <edit> --repo <id> [--checkout <coordinator dir>] [options]\n' +
  '  rename     --area <id> [--to <new id>] [--title <title>]\n' +
  '  add        --area <id> --title <title> [--after <area>] [--solution-after <repo:area>]\n' +
  '  remove     --area <id> [--move-to <area>]   refused while open steps would lose their area\n' +
  '  move-step  --step <STEP-ID> --from <area> --to <area>\n' +
  'Prints {ok, title, changes:[{repo, path, content}]} or {ok:false, message}; exit 1 on a refusal.';

const FLAGS = {
  '--repo': 'repo',
  '--checkout': 'checkout',
  '--area': 'area',
  '--to': 'to',
  '--title': 'title',
  '--after': 'after',
  '--solution-after': 'solutionAfter',
  '--move-to': 'moveTo',
  '--step': 'step',
  '--from': 'from',
};

function options(argv) {
  const [kind, ...rest] = argv;
  if (!['rename', 'add', 'remove', 'move-step'].includes(kind)) return null;
  const o = { kind };
  for (let i = 0; i < rest.length; i += 2) {
    const key = FLAGS[rest[i]];
    if (!key || rest[i + 1] === undefined) return null;
    o[key] = rest[i + 1];
  }
  return o.repo ? o : null;
}

const o = options(process.argv.slice(2));
if (!o) {
  console.error(USAGE);
  process.exit(2);
}
const { repo, checkout: dir = process.cwd(), ...op } = o;
const coordinator = resolve(dir);
const manifest = JSON.parse(readFileSync(join(coordinator, '.solution.json'), 'utf8'));
const solution = manifest.id ?? 'solution';
const entry = (manifest.repositories ?? []).find((r) => r.id === repo);
if (repo !== solution && !entry) {
  console.log(JSON.stringify({ ok: false, message: `unknown repository ${repo}` }));
  process.exit(1);
}
const project = repo === solution ? coordinator : resolve(coordinator, entry.path);
const tasks = join(project, 'docs/work/tasks');
const steps = existsSync(tasks)
  ? readdirSync(tasks)
      .filter((f) => f.endsWith('.json'))
      .sort()
      .map((f) => ({ path: `docs/work/tasks/${f}`, content: readFileSync(join(tasks, f), 'utf8') }))
  : [];
const r = proposeAreaEdit({
  repo,
  solution,
  areas: readFileSync(join(project, AREAS_FILE), 'utf8'),
  steps,
  solutionAreas: readFileSync(join(coordinator, SOLUTION_AREAS_FILE), 'utf8'),
  positions: existsSync(join(coordinator, POSITIONS_FILE))
    ? readFileSync(join(coordinator, POSITIONS_FILE), 'utf8')
    : undefined,
  op,
});
console.log(JSON.stringify(r));
process.exit(r.ok ? 0 : 1);
