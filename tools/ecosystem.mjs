// F-061-T03: npm run ecosystem:table writes the chapter's table of links (docs/SOLUTION.md) from the links file.
import { readFileSync, writeFileSync } from 'node:fs';
import { labelsOf, LINKS_FILE, linksTable, parseLinks, withTable } from '../src/ecosystem.mjs';

const PAGE = 'docs/SOLUTION.md';
const labels = labelsOf(JSON.parse(readFileSync('.solution.json', 'utf8')));
const links = parseLinks(readFileSync(LINKS_FILE, 'utf8'), labels);
if (links.problems.length) {
  console.error(links.problems.join('\n'));
  process.exit(1);
}
writeFileSync(PAGE, withTable(readFileSync(PAGE, 'utf8'), linksTable(links, labels)));
console.log(`${PAGE}: ${links.links.length} links written.`);
