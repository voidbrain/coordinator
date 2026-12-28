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

/** A successful answer; throws when the repository cannot be read. */
async function ok(url, raw = false) {
  const response = await get(url, raw);
  if (!response.ok) throw Error(`GitHub returned HTTP ${response.status}`);
  return response;
}

/** The text of a repository's .harness.json and of every package.json on main, or null when it cannot be read. */
async function filesOf(repository) {
  try {
    const { tree, truncated } = await (await ok(`${API}/${repository}/git/trees/main?recursive=1`)).json();
    if (truncated) return null;
    const text = async (path) => (await ok(`${API}/${repository}/contents/${path}?ref=main`, true)).text();
    const paths = tree.map((f) => f.path);
    return {
      harness: paths.includes('.harness.json') ? await text('.harness.json') : null,
      pkgs: await Promise.all(paths.filter((p) => /(^|\/)package\.json$/.test(p)).map(text)),
    };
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
