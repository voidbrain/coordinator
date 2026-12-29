// F-067-T03: the solution check as CI runs it, offline: `node tools/solution-offline.mjs [--manifest=PATH]`.
// It runs the copied `solution.mjs check --offline --json` and fails on every finding except a component that has no
// checkout (CI has none; it is named as not read). It adds one rule of its own: an order item whose note says "pending:"
// while its record or step is on main loses the note. A copied tool is never edited here, so these two rules sit beside it.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const NO_CHECKOUT = /^([a-z][a-z0-9-]*): checkout unavailable$/;

/** The findings that fail, and the components not read, from the copied tool's --json answer. */
export function offlineFindings(report) {
  const unchecked = [];
  const problems = [];
  for (const p of report.problems ?? []) {
    const m = NO_CHECKOUT.exec(p);
    if (m && report.repositories.some((r) => r.id === m[1] && r.available === false)) unchecked.push(m[1]);
    else problems.push(p);
  }
  for (const { ref, repo, id, note } of report.order ?? []) {
    const records = report.repositories.find((r) => r.id === repo && r.available)?.records ?? [];
    if (/^pending:/.test(note) && records.some((r) => r.id === id || r.steps?.some((s) => s.id === id)))
      problems.push(`order: ${ref}: its note says "pending:" but it is on main: remove the note`);
  }
  return { problems, unchecked };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const tool = join(dirname(fileURLToPath(import.meta.url)), 'solution.mjs');
  // `npm run check:solution`: on a person's computer every project's main is read too; in CI a change elsewhere is no
  // fault of this pull request, so the offline part decides.
  if (process.argv.includes('--remote-at-home') && !process.env.CI)
    process.exit(spawnSync(process.execPath, [tool, 'check', '--remote'], { stdio: 'inherit' }).status ?? 1);
  const run = spawnSync(
    process.execPath,
    [tool, 'check', '--offline', '--json', ...process.argv.slice(2).filter((a) => a !== '--remote-at-home')],
    {
      encoding: 'utf8',
    },
  );
  let report;
  try {
    report = JSON.parse(run.stdout);
  } catch {
    // the copied tool stopped before it could report (a manifest it refuses): its message is the finding
    console.error(run.stderr.trim() || 'tools/solution.mjs check did not run');
    process.exit(1);
  }
  const { problems, unchecked } = offlineFindings(report);
  console.log(
    `Solution ${report.name}: ${report.repositories.length} repository sources; ${problems.length} problem(s)` +
      (unchecked.length ? `; not read offline (no checkout): ${unchecked.join(', ')}.` : '.'),
  );
  problems.forEach((p) => console.error(p));
  process.exitCode = problems.length ? 1 : 0;
}
