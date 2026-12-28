// F-061-T05: npm run check:ecosystem compares docs/design/ecosystem/links.json with each project's files on main
// (.harness.json, package.json). Run by hand and in the maintenance workflow, never in check:fast: another project's
// change must not fail a PR here. A repository that cannot be read is unknown and fails the check.
import { readFileSync } from 'node:fs';
import { ecosystemDifferences, labelsOf, LINKS_FILE, parseLinks } from '../src/ecosystem.mjs';

const API = 'https://api.github.com/repos';
const get = (url, raw) =>
  fetch(url, {
    headers: {
      Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      ...(process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {}),
    },
    signal: AbortSignal.timeout(15000),
  });

/** A file of the repository's main: its text, null when the file is not there; throws when it cannot be read. */
async function onMain(repository, path) {
  const response = await get(`${API}/${repository}/contents/${path}?ref=main`, true);
  if (response.status === 404) return null;
  if (!response.ok) throw Error(`GitHub returned HTTP ${response.status}`);
  return response.text();
}

/** The two files of a repository, or null when it cannot be read (a private repository answers 404 to a stranger). */
async function filesOf(repository) {
  try {
    const head = await get(`${API}/${repository}`);
    if (!head.ok) return null;
    return { harness: await onMain(repository, '.harness.json'), pkg: await onMain(repository, 'package.json') };
  } catch {
    return null;
  }
}

const manifest = JSON.parse(readFileSync('.solution.json', 'utf8'));
const links = parseLinks(readFileSync(LINKS_FILE, 'utf8'), labelsOf(manifest));
if (links.problems.length) {
  console.error(links.problems.join('\n'));
  process.exit(1);
}
const projects = [manifest, ...manifest.repositories];
const read = await Promise.all(projects.map((p) => filesOf(p.repository)));
const files = Object.fromEntries(projects.map((p, i) => [p.id, read[i]]));
const found = ecosystemDifferences({ manifest, links, files });
if (found.length) {
  console.error(`${found.length} difference(s) between ${LINKS_FILE} and the projects' files:`);
  console.error(found.map((f) => `- ${f}`).join('\n'));
  process.exit(1);
}
console.log(`${links.links.length} links agree with the files of ${projects.length} projects.`);
