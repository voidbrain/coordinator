// F-046-T01: node tools/solution-add.mjs <owner/name> [--emoji=E] [--skip=<shared asset> --reason=<text>]
// Adds a repository to the coordinator's .solution.json (run from the coordinator checkout); then run
// npm run check:solution. tools/solution.mjs is a copied harness file, so the command lives beside it.
import { readFileSync, writeFileSync } from 'node:fs';
import { addRepository } from '../src/solution-add.mjs';

const USAGE = 'Usage: node tools/solution-add.mjs <owner/name> [--emoji=E] [--skip=<shared asset> --reason=<text>]';
const [repository, ...rest] = process.argv.slice(2);
const options = {};
for (const arg of rest) {
  const m = /^--(emoji|skip|reason)=(.*)$/s.exec(arg);
  if (!m || m[1] in options) {
    console.error(`Unknown, duplicate or malformed option: ${arg}\n${USAGE}`);
    process.exit(2);
  }
  options[m[1]] = m[2];
}
const file = '.solution.json';
const r = addRepository(JSON.parse(readFileSync(file, 'utf8')), { repository, ...options });
if (!r.ok) {
  console.error(`${r.message}\n${USAGE}`);
  process.exit(1);
}
writeFileSync(file, JSON.stringify(r.manifest, null, 2) + '\n');
console.log(
  `Added ${r.id} (${repository}) to ${file}${options.skip ? `, with a skip of ${options.skip}` : ''}; now run npm run check:solution.`,
);
