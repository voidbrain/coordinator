// F-033-T10: the Gap review of the retired SOLUTION-DASHBOARD.md (F-033-T06; template F-097-T03), served from the live index cache.
// Proposals only, each naming the repository that would own the fix; the index never writes a record. F-033-T14: the
// three kinds that read record text (record prose, a step's page and prerequisites met elsewhere) take it from
// `texts`, read from the index's local clones (read-tools recordTexts); the rules were copied here from the template's
// tools/solution.mjs, which dropped them in v12.0.0 (F-122).
import { groupBy } from './work-graph.mjs';

const NEED =
  /\b(?:wait|waits|waiting|request|requests|requested|need|needs|needed|depend|depends|dependency|requires|required|blocked|tracked|recorded in|from that repository)\b/i;
const BLOCKS = /🧊|(?<![\w-])blocks:|voidbrain\/blocks/;
// a sentence about the past ("Earlier: blocked on …") is history, not a need
const PAST = /^\W*(?:earlier|formerly|previously|was|were|had|used to)\b/i;
const OWNER_HUMAN = new Set(['Procedure', 'Decision', 'Both']);
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const plain = (text) =>
  text
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/→ Human action required: \w+/g, '')
    .replace(/\*\*/g, '');
const clip = (t, n = 140) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);

const version = (v) => (typeof v === 'string' && /^\d+\.\d+\.\d+$/.test(v) ? v.split('.').map(Number) : null);
const newer = (a, b) => {
  const i = a.findIndex((x, k) => x !== b[k]);
  return i >= 0 && a[i] > b[i];
};

// c: the rows read-tools load(); graph: buildWorkGraph(c); projects: project_health's answer; done(k): repo:ID is done;
// texts: { read (repositories whose text was read), prose ('repo:ID' → record Markdown), tasks ('repo:ID' → step JSON) }.
export function gapReview(c, graph, projects, done, texts) {
  const gaps = [];
  const local = (from, target) => (target.startsWith(`${from.split(':')[0]}:`) ? target.split(':')[1] : target);
  const where = (k) => k.split(':')[0];
  const known = new Set([...c.records, ...c.steps].map((x) => `${x.repo}:${x.id}`));
  // B-030-T06: steps by repo:ID and by their record, grouped once, never scanned per step or record
  const stepById = groupBy(c.steps, (s) => `${s.repo}:${s.id}`);
  const stepsByParent = groupBy(c.steps, (s) => `${s.repo}:${s.parent}`);
  const stepsOf = (r) => stepsByParent.get(`${r.repo}:${r.id}`) ?? [];
  const isOpen = (r) => r.archived !== 1 && !['Closed', 'Verified'].includes(r.status);
  // 0. a sentence in an open record of A naming B with a dependency word, and no open record in B naming A back; a
  // repository is named by its ID or repository name, a name of three characters or fewer only in backticks or as name:ID
  const coordinator = c.repoNames[0]?.id;
  const repos = c.sources.filter((s) => s.repo !== coordinator && texts.read.has(s.repo));
  const names = new Map(
    repos.map((s) => [
      s.repo,
      // F-067-T08: "blocks" is also a verb: the project Blocks is only 🧊, `blocks:` or voidbrain/blocks
      s.repo === 'blocks'
        ? BLOCKS
        : new RegExp(
            [...new Set([s.repo, s.owner_name?.split('/')[1]].filter(Boolean))]
              .map((x) =>
                x.length > 3 ? `(?<![\\w-])${esc(x)}(?![\\w-])` : `\`${esc(x)}\`|(?<![\\w-])${esc(x)}:[BF]-\\d`,
              )
              .join('|'),
          ),
    ]),
  );
  const prose = new Map([...texts.prose].map(([k, v]) => [k, plain(v)]));
  const openOf = (repo) => c.records.filter((r) => r.repo === repo && isOpen(r));
  for (const a of repos)
    for (const r of openOf(a.repo))
      for (const b of repos.filter((x) => x.repo !== a.repo)) {
        const sentence = (prose.get(`${a.repo}:${r.id}`) ?? '')
          .split(/(?<=[.;])\s+|\n+|\s*\|\s*/)
          .find((t) => names.get(b.repo).test(t) && NEED.test(t) && !PAST.test(t.trim()));
        if (!sentence) continue;
        // a reference into B that resolves is its counterpart; so is any open record of B that names A
        const resolved = [
          ...sentence.matchAll(new RegExp(`(?<![\\w-])${esc(b.repo)}:([BF]-\\d{3}(?:-T\\d{2})?)`, 'g')),
        ].some((m) => known.has(`${b.repo}:${m[1]}`));
        const back = openOf(b.repo).some((x) => names.get(a.repo).test(prose.get(`${b.repo}:${x.id}`) ?? ''));
        if (resolved || back) continue;
        gaps.push({
          kind: 'Cross-repository need with no counterpart (text heuristic)',
          where: `${a.repo}:${r.id}`,
          evidence: `"${clip(sentence.trim())}"; ${b.repo} has no open record that names ${a.repo}`,
          proposal: `${b.repo}: a record for what ${a.repo}:${r.id} needs from it, or ${a.repo}: drop the dependency`,
        });
      }
  // 1. a prerequisite no backlog holds, or one in a repository the index could not read
  const missing = [
    ...graph.gaps.danglingPrerequisites.map((g) => ({ ...g, why: 'not in' })),
    ...graph.gaps.brokenChains
      .filter((g) => g.reason === 'unreadable-repository')
      .map((g) => ({ ...g, why: 'unreadable' })),
  ].sort((a, b) => a.from.localeCompare(b.from));
  for (const g of missing) {
    const repo = where(g.from),
      id = g.from.split(':')[1],
      shown = local(g.from, g.target),
      in_ = where(g.target);
    gaps.push({
      kind: 'Prerequisite missing or unknown',
      where: g.from,
      evidence:
        g.why === 'unreadable'
          ? `${id} depends on ${shown}, which is in a source the index could not read`
          : `${id} depends on ${shown}, which is not in ${in_ === repo ? 'this' : `${in_}'s`} backlog (closed and archived, or a wrong ID)`,
      proposal: `${repo}: correct the prerequisites of ${id}`,
    });
  }
  // A step waits (⏳ in its generated Who cell, work-items) while planned or ready with a prerequisite that is neither
  // in externalMet nor verified or closed in its own repository; one in another repository waits until externalMet.
  for (const x of c.steps.filter((s) => texts.tasks.has(`${s.repo}:${s.id}`))) {
    const t = texts.tasks.get(`${x.repo}:${x.id}`);
    const finished = (d) => ['closed', 'verified'].includes(stepById.get(`${x.repo}:${d}`)?.[0].status);
    const deps = (t.dependsOn ?? [])
      .filter((d) => !(t.externalMet ?? []).includes(d) && !finished(d))
      .map((d) => (d.includes(':') ? d : `${x.repo}:${d}`));
    const waits = ['planned', 'ready'].includes(x.status) && deps.length > 0;
    if (waits && deps.every(done))
      gaps.push({
        kind: 'Waits on work that is done',
        where: `${x.repo}:${x.id}`,
        evidence: `every prerequisite of ${x.id} is done, but it still waits`,
        proposal: deps.some((d) => !d.startsWith(`${x.repo}:`))
          ? `${x.repo}: record the met prerequisites of other repositories (externalMet) so ${x.id} can start`
          : `${x.repo}: ${x.id} waits on nothing: regenerate the views (or drop its ⏳)`,
      });
    // F-067-T07: each prerequisite of another repository that is done and not recorded, also when the step waits on
    // something else (when every one is done, the gap above already names the step)
    const unrecorded = (t.dependsOn ?? []).filter(
      (d) => !d.startsWith(`${x.repo}:`) && d.includes(':') && !(t.externalMet ?? []).includes(d) && done(d),
    );
    if (['planned', 'ready'].includes(x.status) && unrecorded.length && !(waits && deps.every(done)))
      gaps.push({
        kind: 'Met prerequisite not recorded',
        where: `${x.repo}:${x.id}`,
        evidence: `${x.id} waits on ${unrecorded.join(', ')}, done and not in externalMet`,
        proposal: `${x.repo}: record ${unrecorded.join(', ')} in the externalMet of ${x.id}`,
      });
    // the owner's face in the Who cell: an ownerKind not yet acted on, or owner hours still owed once implemented
    const e = t.effort ?? {},
      built = x.status === 'implemented',
      owed = (e.ownerHours ?? 0) > 0;
    if (((e.ownerKind && (!built || owed)) || (built && owed)) && !waits && !t.ownerLink)
      gaps.push({
        kind: "Owner's turn without a page",
        where: `${x.repo}:${x.id}`,
        evidence: `${x.id} is the owner's turn and links no procedure or decision page`,
        proposal: `${x.repo}: write the page for ${x.id} (the commands or text to paste and the expected result) and link it`,
      });
  }
  // a record without steps that waits on the owner and whose action line links no page and gives no command
  for (const r of c.records.filter(
    (r) => isOpen(r) && OWNER_HUMAN.has(r.human_action) && !/\]\(|`/.test(r.next ?? '') && !stepsOf(r).length,
  ))
    gaps.push({
      kind: "Owner's turn without a page",
      where: `${r.repo}:${r.id}`,
      evidence: `${r.id} waits on the owner and its action line links no page and gives no command`,
      proposal: `${r.repo}: add the exact commands or text to paste, and the expected result, to ${r.id}`,
    });
  // 2. an open record with no open step or, without steps, no next action; and open steps without an estimate
  const unestimated = new Set(graph.gaps.missingEstimate);
  for (const r of c.records.filter((x) => x.archived !== 1 && ['Open', 'Investigate'].includes(x.status))) {
    const mine = stepsOf(r);
    const open = mine.filter((s) => !done(`${s.repo}:${s.id}`));
    if ((mine.length && !open.length) || (!mine.length && !r.next?.trim()))
      gaps.push({
        kind: 'No next step',
        where: `${r.repo}:${r.id}`,
        evidence: `${r.id} is ${r.status} with no ${mine.length ? 'open step' : 'next action'}`,
        proposal: `${r.repo}: add the next step to ${r.id}, or verify and close it`,
      });
    const ids = open.filter((s) => unestimated.has(`${s.repo}:${s.id}`)).map((s) => s.id);
    if (ids.length)
      gaps.push({
        kind: 'No estimate',
        where: `${r.repo}:${r.id}`,
        evidence: `steps without an estimate: ${ids.join(', ')}`,
        proposal: `${r.repo}: estimate ${ids.join(', ')}`,
      });
  }
  // 3. an order item no backlog holds
  for (const o of c.order.filter((x) => x.rank !== null && !known.has(x.ref)))
    gaps.push({
      kind: 'Order item not in its backlog',
      where: 'solution order',
      evidence: `${o.ref} is not in ${where(o.ref)}'s backlog or its archives`,
      proposal: `${o.repo}: remove ${o.ref} from the order, or ${where(o.ref)}: create the record the owner meant`,
    });
  // 4. a project behind the latest release of the template it follows
  for (const p of projects) {
    const mine = version(p.harnessVersion),
      latest = version(p.latestRelease);
    if (mine && latest && newer(latest, mine))
      gaps.push({
        kind: 'Behind the harness',
        where: `${p.repo} .harness.json`,
        evidence: `${p.repo} is on v${p.harnessVersion}; the latest template release is v${p.latestRelease}`,
        proposal: `${p.repo}: a record "Reconcile to harness v${p.latestRelease}", done in a session of that repository`,
      });
  }
  gaps.push(...sharedAssetGaps(texts.meta ?? new Map(), c.steps, done));
  return gaps;
}

// F-033-T17 (owner decision F-033-T26, option A): the shared assets and each component's skips are declared in the
// coordinator's .solution.json `sharedAssets`: [{ id, component, kind: ui | logic | evaluation, package, skips:
// [{ component, reason }] }]. A component's package.json files and .harness.json say what it uses; a skip with its
// reason is not a gap. Heuristics: a prompt to read the code, not proof.
const UI = /^(@angular\/core|react|vue|svelte|lit)$/;
const MCP = /^@modelcontextprotocol\/(server|sdk)$/;
function sharedAssetGaps(meta, steps, done) {
  const gaps = [];
  const [hub, manifest] = [...meta].find(([, m]) => Array.isArray(m['.solution.json']?.sharedAssets)) ?? [];
  if (!hub) return gaps;
  const assets = manifest['.solution.json'].sharedAssets;
  const deps = (m) =>
    ['package.json', 'web/package.json'].flatMap((f) =>
      Object.keys({ ...m[f]?.dependencies, ...m[f]?.devDependencies }),
    );
  const ownPackages = new Map([...meta].map(([repo, m]) => [m['package.json']?.name, repo]));
  const assetPackages = new Set(assets.map((a) => a.package));
  const skip = `${hub}: record a skip with its reason in .solution.json sharedAssets`;
  const valid = assets.filter((a) => {
    const wrong = [
      !meta.has(a.component) && `component ${a.component} is not in the manifest`,
      !['ui', 'logic', 'evaluation'].includes(a.kind) && `kind ${a.kind} is not ui, logic or evaluation`,
      !a.package && 'it names no package',
    ].filter(Boolean);
    if (wrong.length)
      gaps.push({
        kind: 'Shared-asset declaration invalid',
        where: `${hub} .solution.json`,
        evidence: `sharedAssets ${a.id}: ${wrong.join('; ')}`,
        proposal: `${hub}: correct sharedAssets ${a.id}`,
      });
    for (const k of (a.skips ?? []).filter((k) => !k.reason?.trim()))
      gaps.push({
        kind: 'Shared-asset declaration invalid',
        where: `${hub} .solution.json`,
        evidence: `sharedAssets ${a.id}: the skip for ${k.component} gives no reason`,
        proposal: `${hub}: give the reason for the skip, or remove it`,
      });
    return !wrong.length;
  });
  for (const [repo, m] of meta) {
    const used = deps(m);
    for (const a of valid.filter((a) => a.component !== repo)) {
      if ((a.skips ?? []).some((k) => k.component === repo && k.reason?.trim())) continue;
      const ui = used.find((d) => UI.test(d));
      if (a.kind === 'ui' && ui && !used.includes(a.package))
        gaps.push({
          kind: 'Shared UI library not used',
          where: repo,
          evidence: `${repo} depends on ${ui} but not on ${a.package}, and records no skip`,
          proposal: `${repo}: build its screens with ${a.package}, or ${skip}`,
        });
      // installed, and no source file mentions it: named with the project's open step that names the library
      if (a.kind === 'ui' && used.includes(a.package) && !m.imports?.includes(a.package)) {
        const word = new RegExp(`${esc(a.id)}|${esc(a.package)}`, 'i');
        const open = steps.find((s) => s.repo === repo && !done(`${s.repo}:${s.id}`) && word.test(s.title));
        gaps.push({
          kind: 'Shared UI library installed, not used',
          where: repo,
          evidence: `${repo} installs ${a.package} and no source file uses it; ${open ? `its open step is ${repo}:${open.id}` : 'no open step names it'}`,
          proposal: open
            ? `${repo}: ${open.id} builds its screens with ${a.package}`
            : `${repo}: a step to build its screens with ${a.package}, or drop the package`,
        });
      }
      for (const d of a.kind === 'logic'
        ? used.filter((d) => ownPackages.has(d) && ownPackages.get(d) !== repo && !assetPackages.has(d))
        : [])
        gaps.push({
          kind: 'Shared logic bypassed',
          where: repo,
          evidence: `${repo} imports ${d} from ${ownPackages.get(d)}, not from ${a.package}, and records no skip`,
          proposal: `${a.component}: a package for what ${repo} imports from ${ownPackages.get(d)}, or ${skip}`,
        });
      const mcp = used.find((d) => MCP.test(d));
      if (a.kind === 'evaluation' && mcp && !m['.harness.json']?.evaluations?.length && !m.packs?.length)
        gaps.push({
          kind: 'Model-facing work without an evaluation case',
          where: repo,
          evidence: `${repo} exposes MCP tools (${mcp}) and declares no evaluations in .harness.json, and records no skip`,
          proposal: `${repo}: write its evaluation cases for ${a.id}, or ${skip}`,
        });
    }
  }
  return gaps;
}
