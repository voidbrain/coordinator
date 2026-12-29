// F-067-T06: a proposal of a cross-project audit or gap review ends as a step (`repo:ID`) or as a recorded "declined" with
// its reason. Published reports are immutable, so the outcomes live in docs/audits/proposals.json:
// { "<report name without .md>": { "<proposal number>": "repo:ID" | { "declined": "<reason>" } } }.
// Every report but those of the newest date must have an outcome for each proposal; the newest is still being read by the owner.
// Reports before ENFORCED_FROM only warn: their lost proposals are listed, never silently accepted.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ENFORCED_FROM = '2026-12-29';
const STEP = /^[a-z][a-z0-9-]*:[A-Z]+-\d+(-T\d+)?$/;

// The numbers of the proposals of one report: rows `| N |` or lines `**N. ` under "## Proposals" or "## Proposed steps".
export function proposalNumbers(text) {
  const numbers = [];
  let inside = false;
  for (const line of text.split('\n')) {
    if (/^## /.test(line)) inside = /^## (Proposals|Proposed steps)\s*$/.test(line);
    else if (inside) {
      const m = /^\| (\d+) \|/.exec(line) ?? /^\*\*(\d+)\. /.exec(line);
      if (m) numbers.push(Number(m[1]));
    }
  }
  return numbers;
}

export function validOutcome(value) {
  if (typeof value === 'string') return STEP.test(value);
  return typeof value?.declined === 'string' && value.declined.trim() !== '';
}

// reports: [{ name, text }]; ledger: the parsed proposals.json. Returns { problems, warnings }.
export function checkProposals(reports, ledger) {
  const sorted = [...reports].sort((a, b) => a.name.localeCompare(b.name));
  const problems = [];
  const warnings = [];
  const newest = sorted.at(-1)?.name.slice(0, 10);
  for (const { name, text } of sorted.filter((r) => r.name.slice(0, 10) < newest)) {
    for (const n of proposalNumbers(text)) {
      if (validOutcome(ledger[name]?.[n])) continue;
      const message = `${name}, proposal ${n}: no repo:ID and no "declined" with its reason (docs/audits/proposals.json)`;
      (name.slice(0, 10) >= ENFORCED_FROM ? problems : warnings).push(message);
    }
  }
  return { problems, warnings };
}

const isMain = () => process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain()) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const dir = resolve(root, 'docs/audits');
  const reports = readdirSync(dir)
    .filter((n) => /^\d{4}-\d{2}-\d{2}-(cross-project|gap-review)\.md$/.test(n))
    .map((n) => ({ name: n.slice(0, -3), text: readFileSync(resolve(dir, n), 'utf8') }));
  const file = resolve(dir, 'proposals.json');
  const ledger = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const { problems, warnings } = checkProposals(reports, ledger);
  for (const w of warnings) console.log(`! ${w}`);
  for (const p of problems) console.error(p);
  if (problems.length) process.exitCode = 1;
  else console.log(`Proposals: ${reports.length} report(s) read, every earlier one ends as a step or a "declined".`);
}
