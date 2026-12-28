// F-061-T02: how the projects are connected, written once in docs/design/ecosystem/links.json with the words of the
// picture the owner approved. A link that does not work yet says so, because an agent must not build on it.
export const LINKS_FILE = 'docs/design/ecosystem/links.json';
const START = '<!-- links:start -->';
const END = '<!-- links:end -->';
const STEP = /^[a-z][a-z0-9-]*:[BF]-\d{3}-T\d{2}$/;
const FIELDS = ['from', 'to', 'meaning', 'works', 'needs', 'note', 'installed'];

/** Every project's name by its id: the repositories of .solution.json and the solution itself. */
export const labelsOf = (manifest) =>
  Object.fromEntries([manifest, ...manifest.repositories].map((r) => [r.id, r.label]));

/** Why a link is refused, or undefined. */
function problemOf(l, meanings, labels, seen) {
  const extra = Object.keys(l).find((k) => !FIELDS.includes(k));
  if (extra) return `unknown field ${extra}`;
  for (const id of [l.from, l.to]) if (!Object.hasOwn(labels, id)) return `unknown project ${id}`;
  if (!Object.hasOwn(meanings, l.meaning)) return `unknown meaning ${l.meaning}`;
  if (l.from === l.to) return 'a project is not linked to itself';
  const key = `${l.from} ${l.meaning} ${l.to}`;
  if (seen.has(key)) return 'written twice';
  seen.add(key);
  if (typeof l.works !== 'boolean') return 'works must be true or false';
  if (l.works && l.needs !== undefined) return 'works, so it needs no step';
  if (!l.works && !l.needs && !l.note) return 'does not work yet, so it needs a step or a note';
  if (l.installed !== undefined && (l.works || l.installed !== true))
    return 'installed is true, on a planned link only';
  if (l.needs !== undefined && !STEP.test(l.needs)) return 'needs must be a step, repo:F-001-T01';
}

/** The meanings and links of the file's text, with every problem found; an empty list means it is valid. */
export function parseLinks(text, labels) {
  const none = (problem) => ({ meanings: {}, links: [], problems: [problem] });
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return none('the links file is not valid JSON');
  }
  const { version, meanings, links } = data ?? {};
  if (version !== 1 || !meanings || !Array.isArray(links))
    return none('the links file needs version 1, meanings and links');
  const seen = new Set();
  const problems = links.flatMap((l, i) => {
    if (!l || typeof l !== 'object') return [`link ${i + 1}: not a link`];
    const why = problemOf(l, meanings, labels, seen);
    return why ? [`link ${i + 1} (${l.from} to ${l.to}, ${l.meaning}): ${why}`] : [];
  });
  return { meanings, links, problems };
}

/** The chapter's table: one row per meaning. A meaning that starts or ends at one project lists only the others. */
export function linksTable({ meanings, links }, labels) {
  const others = Object.keys(labels).length - 1;
  const rows = Object.entries(meanings).map(([id, says]) => {
    const all = links.filter((l) => l.meaning === id);
    const one = (end) => all.length > 1 && new Set(all.map((l) => l[end])).size === 1;
    const name = (l) =>
      one('from') ? labels[l.to] : one('to') ? labels[l.from] : `${labels[l.from]} to ${labels[l.to]}`;
    const cell = (works) => {
      const some = all.filter((l) => l.works === works);
      if (!some.length) return '—';
      if (some.length === others && (one('from') || one('to')) && !some.some((l) => l.note || l.needs))
        return `all ${others} other projects`;
      const item = (l) => {
        const more = [l.note, l.needs && `needs ${l.needs}`].filter(Boolean).join('; ').replaceAll('|', '\\|');
        return more ? `${name(l)} (${more})` : name(l);
      };
      return some.map(item).join('; ');
    };
    return `| ${says} | ${cell(true)} | ${cell(false)} |`;
  });
  return ['| Link | Works today | Not yet |', '|---|---|---|', ...rows].join('\n');
}

/** The page with the table between its two markers. */
export function withTable(page, table) {
  const from = page.indexOf(START);
  const to = page.indexOf(END);
  if (from < 0 || to < from) throw Error(`The page needs ${START} and ${END}`);
  return `${page.slice(0, from)}${START}\n${table}\n${page.slice(to)}`;
}

// F-061-T05: what a project's files show, as a rule of the picture. The Harness link is a .harness.json; a shared
// package's link is a dependency on it. The links that ask, warn or draw show in an MCP server, a base's settings, not
// in a repository: they are not checked here.
const ASSET_MEANING = { ui: 'screens', evaluation: 'tests', logic: 'logic' };
const DEPENDENCIES = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];
/** The project's package files as objects, or null when one is not valid JSON. */
const packagesOf = ({ pkgs }) => {
  try {
    return pkgs.map((text) => JSON.parse(text));
  } catch {
    return null;
  }
};
const dependsOn = (file, name) =>
  packagesOf(file).some((pkg) => DEPENDENCIES.some((k) => Object.hasOwn(pkg?.[k] ?? {}, name)));

/** Each difference between the links and the projects' files, in words. `files` has, by project id, the text of its
 * .harness.json on main (null when it is not there) and of every package.json (`pkgs`: a workspace's parts too), or null
 * for a repository that could not be read: that one is unknown, never fine. The solution's own package.json is not read
 * for the shared packages. A planned link with `installed` says that the package is there and what is planned is its use. */
export function ecosystemDifferences({ manifest, links: { links }, files }) {
  const labels = labelsOf(manifest);
  const ids = Object.keys(labels);
  const unknown = ids.filter((id) => !files[id] || !packagesOf(files[id]));
  const found = [
    ...unknown.map((id) => `${labels[id]} could not be read, so its links are unknown`),
    ...ids
      .filter((id) => !links.some((l) => l.from === id || l.to === id))
      .map((id) => `${labels[id]} is in .solution.json but in no link`),
  ];
  const compare = (giver, meaning, fileName, shows, skip = []) => {
    for (const to of ids.filter((id) => id !== giver && !skip.includes(id) && !unknown.includes(id))) {
      const link = links.find((l) => l.from === giver && l.to === to && l.meaning === meaning);
      const shown = shows(files[to]);
      const name = `${giver} to ${to}, ${meaning}`;
      if (link?.works && !shown)
        found.push(`${name}: the link works, but ${labels[to]}'s ${fileName} does not show it`);
      else if (shown && !link)
        found.push(`${name}: ${labels[to]}'s ${fileName} shows it, but the links file does not have it`);
      else if (link?.installed && !shown)
        found.push(`${name}: the link says it is installed, but ${labels[to]}'s ${fileName} does not show it`);
      else if (shown && !link.works && !link.installed)
        found.push(`${name}: ${labels[to]}'s ${fileName} shows it, but the link is still planned`);
    }
  };
  const harness = links.find((l) => l.meaning === 'rules')?.from;
  if (harness) compare(harness, 'rules', '.harness.json', (f) => f.harness !== null);
  for (const asset of manifest.sharedAssets ?? [])
    if (ASSET_MEANING[asset.kind])
      compare(asset.component, ASSET_MEANING[asset.kind], 'package.json', (f) => dependsOn(f, asset.package), [
        manifest.id,
      ]);
  return found;
}

// In these two the arrow starts at who asks, so the project at its end is the one that gives.
const ASKING = new Set(['asks', 'design']);
const plain = (note) => note.replaceAll(/\[([^\]]+)\]\([^)]*\)/g, '$1');

/** F-061-T07: what one project gives and takes, each link with whether it works, as data and as short text. To keep
 * the answer small, the data names the projects of one kind of link together, and the notes are in the text only. */
export function projectLinks({ meanings, links }, labels, id) {
  const all = links
    .map(({ from, to, note, ...l }) => {
      const [giver, taker] = ASKING.has(l.meaning) ? [to, from] : [from, to];
      return { giver, taker, ...l, ...(note && { note: plain(note) }) };
    })
    .filter((l) => l.giver === id || l.taker === id);
  const gives = all.filter((l) => l.giver === id).map(({ giver: _giver, taker: to, ...l }) => ({ to, ...l }));
  const takes = all.filter((l) => l.taker === id).map(({ giver: from, taker: _taker, ...l }) => ({ from, ...l }));
  const name = (l) => {
    const more = [l.note, l.needs && `needs ${l.needs}`].filter(Boolean).join('; ');
    return `${labels[l.to ?? l.from]}${more && ` (${more})`}`;
  };
  const part = (title, rows, word = '') => {
    const lines = Object.entries(meanings).flatMap(([meaning, says]) => {
      const some = rows.filter((l) => l.meaning === meaning);
      return some.length ? [`- ${says}: ${word}${some.map(name).join(', ')}`] : [];
    });
    return title ? [lines.length ? `${title}:` : `${title}: nothing`, ...lines] : lines;
  };
  const [works, waits] = [(l) => l.works, (l) => !l.works];
  const not = [...part('', gives.filter(waits), 'to '), ...part('', takes.filter(waits), 'from ')];
  const text = [
    `${labels[id]} (${id})`,
    ...part('Gives, works today', gives.filter(works)),
    ...part('Takes, works today', takes.filter(works)),
    ...(not.length ? ['Does not work yet, do not build on it:', ...not] : ['Every link listed here works.']),
    'A link that is only planned may be missing here.',
  ].join('\n');
  const data = (rows, end) =>
    Object.values(Object.groupBy(rows, (l) => [l.meaning, l.works, l.needs].join())).map((some) => {
      const { meaning, works, needs } = some[0];
      return { [end]: some.map((l) => l[end]), meaning, works, ...(needs && { needs }) };
    });
  return { gives: data(gives, 'to'), takes: data(takes, 'from'), text };
}
