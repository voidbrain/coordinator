// F-033-T10: the Gap review of SOLUTION-DASHBOARD.md (tools/solution.mjs, F-097-T03), served from the live index cache.
// Proposals only, each naming the repository that would own the fix; the index never writes a record. The cache holds
// no record prose, no Who links and no ⏳ marks, so three kinds stay unserved and are named in `notServed`.
export const NOT_SERVED = [
  'Cross-repository need with no counterpart (text heuristic)',
  'Waits on work that is done',
  "Owner's turn without a page",
];

const version = (v) => (typeof v === 'string' && /^\d+\.\d+\.\d+$/.test(v) ? v.split('.').map(Number) : null);
const newer = (a, b) => {
  const i = a.findIndex((x, k) => x !== b[k]);
  return i >= 0 && a[i] > b[i];
};

// c: the rows read-tools load(); graph: buildWorkGraph(c); projects: project_health's answer; done(k): repo:ID is done.
export function gapReview(c, graph, projects, done) {
  const gaps = [];
  const local = (from, target) => (target.startsWith(`${from.split(':')[0]}:`) ? target.split(':')[1] : target);
  const where = (k) => k.split(':')[0];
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
  // 2. an open record with no open step or, without steps, no next action; and open steps without an estimate
  const unestimated = new Set(graph.gaps.missingEstimate);
  for (const r of c.records.filter((x) => x.archived !== 1 && ['Open', 'Investigate'].includes(x.status))) {
    const mine = c.steps.filter((s) => s.repo === r.repo && s.parent === r.id);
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
  const known = new Set([...c.records, ...c.steps].map((x) => `${x.repo}:${x.id}`));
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
  return gaps;
}
