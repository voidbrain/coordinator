// F-067-T12: the countable part of the cross-project audit, from what each project's main shows. Pure: tools/audit-count.mjs
// reads GitHub and hands the facts over. A project or a fact that could not be read is null and prints "unknown", never
// as clean. Decisions, contracts and false alarms stay by hand (docs/agents/cross-project-audit.md).
const DONE = new Set(['closed', 'implemented', 'done']);
const SETTINGS = {
  secretScanning: 'secret scanning',
  pushProtection: 'push protection',
  dependabotAlerts: 'Dependabot alerts',
  securityFixes: 'Dependabot security updates',
  codeScanning: 'CodeQL',
};
const DEPENDENCIES = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];

/** The numbers of a version or range ("^1.9.0"), or null when it has none (a workspace or file link). */
const numbers = (v) => {
  const m = /^[^\d]*(\d+)\.(\d+)\.(\d+)/.exec(String(v ?? ''));
  return m ? m.slice(1).map(Number) : null;
};
const newer = (a, b) => {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
};
/** Each [project, version as written] that is behind the newest of all, and that newest; empty when none is behind. */
function behind(entries) {
  const known = entries.filter(([, v]) => numbers(v));
  const top = known.reduce((best, [, v]) => (!best || newer(numbers(v), numbers(best)) ? v : best), null);
  return { top, late: known.filter(([, v]) => newer(numbers(top), numbers(v))) };
}

function prerequisites(read) {
  const tasks = Object.fromEntries(
    read.map((p) => [p.id, p.read?.tasks && new Map(p.read.tasks.map((t) => [t.id, t]))]),
  );
  const out = [];
  for (const { id, read: r } of read) {
    if (!r) continue;
    if (!r.tasks) {
      out.push(`${id}: steps unknown`);
      continue;
    }
    for (const task of r.tasks) {
      if (DONE.has(task.status)) continue;
      for (const ref of task.dependsOn ?? []) {
        const [repo, step] = ref.split(':');
        const other = repo !== id && step ? tasks[repo]?.get(step) : undefined;
        if (other && DONE.has(other.status) && !(task.externalMet ?? []).includes(ref))
          out.push(`${id}:${task.id} waits on ${ref}, done and not recorded`);
      }
    }
  }
  return out;
}

function versions(manifest, read) {
  const readable = read.filter((p) => p.read);
  const out = [];
  const harness = behind(readable.map((p) => [p.id, p.read.harness]));
  for (const [id, v] of harness.late) out.push(`${id}: Harness ${v}, newest ${harness.top}`);
  for (const asset of manifest.sharedAssets ?? []) {
    const pins = readable.flatMap((p) =>
      p.read.pkgs.flatMap((pkg) => {
        if (pkg?.name === asset.package) return [[p.id, pkg.version]];
        const pin = DEPENDENCIES.map((k) => pkg?.[k]?.[asset.package]).find(Boolean);
        return pin ? [[p.id, pin]] : [];
      }),
    );
    const { top, late } = behind(pins);
    for (const [id, v] of late) out.push(`${id}: ${asset.package} ${v}, newest ${top}`);
  }
  return out;
}

const settings = (read) =>
  read.flatMap(({ id, read: r }) =>
    r
      ? Object.entries(SETTINGS).flatMap(([key, name]) => {
          const value = r.settings?.[key] ?? null;
          return value === 'on' || value === 'na' ? [] : [`${id}: ${name} ${value ?? 'unknown'}`];
        })
      : [],
  );

const each = (read, field, ok, bad) =>
  read.flatMap(({ id, read: r }) => (r ? (r[field] ? r[field].flatMap((x) => ok(id, x)) : [bad(id)]) : []));

/** The counts as `found`, by section, and as `text`. `projects` is [{ id, label, read }], `read` null when unreadable. */
export function auditCount({ manifest, projects }) {
  const unread = projects.filter((p) => !p.read).map((p) => `${p.label} (${p.id}): unknown, could not be read`);
  const found = {
    prerequisites: prerequisites(projects),
    versions: versions(manifest, projects),
    settings: settings(projects),
    runs: each(
      projects,
      'runs',
      (id, run) => (run.conclusion === 'success' ? [] : [`${id}: scheduled run of ${run.workflow} failed`]),
      (id) => `${id}: scheduled runs unknown`,
    ),
    bots: each(
      projects,
      'bots',
      (id, pr) => [`${id}#${pr.number}: ${pr.title}`],
      (id) => `${id}: bot pull requests unknown`,
    ),
  };
  const section = (title, lines) => [title, ...(lines.length ? lines : ['none']).map((l) => `- ${l}`), ''];
  const text = [
    ...(unread.length ? section('Projects not read', unread) : []),
    ...section('Prerequisites done in another project and not recorded', found.prerequisites),
    ...section('Versions behind the newest', found.versions),
    ...section('Security settings not on', found.settings),
    ...section('Scheduled runs that failed', found.runs),
    ...section('Bot pull requests open', found.bots),
  ].join('\n');
  return { found, text };
}
