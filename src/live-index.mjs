// F-024-T02: the live index's cache, rebuilt whole from git through the harness builder (tools/backlog-index.mjs).
// Git is the only truth: the SQLite file is disposable and the index never writes a record.
import { randomUUID } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { addHealth, localReader, remoteReader } from './health.mjs';
import { addOrder } from './order.mjs';
import { addAreas } from './areas.mjs';
import { addStepDates } from './step-dates.mjs';
import { addStepHours } from './step-hours.mjs';
import { addProposals } from './proposals.mjs';
import { buildLocal, buildRemote } from '../tools/backlog-index.mjs';

// The coordinator and every component in its manifest; checkout paths are relative to the coordinator checkout.
export function sources(checkout) {
  const manifest = JSON.parse(readFileSync(join(checkout, '.solution.json'), 'utf8'));
  const list = [
    { repo: manifest.id, ownerName: manifest.repository, ref: 'main', checkout },
    ...manifest.repositories.map((r) => ({
      repo: r.id,
      ownerName: r.repository,
      ref: r.ref,
      checkout: resolve(checkout, r.path),
    })),
  ];
  // B-019-T02: each source names the others (bare ids and repository names), so the builder (harness 12.8.0, B-135)
  // does not count "nerv #404" in a record as this repository's PR.
  return list.map((s) => ({
    ...s,
    others: [...new Set(list.filter((o) => o.repo !== s.repo).flatMap((o) => [o.repo, o.ownerName.split('/')[1]]))],
  }));
}

// One source's rows and, beside them, its harness release and audit date at the same commit (F-024-T09).
export async function buildOne(file, s, remote) {
  if (remote) await buildRemote(file, s.repo, s.ownerName, s.ref, s.others);
  else await buildLocal(file, s.repo, s.checkout, s.others);
  const reader = (sha, owner) => (remote ? remoteReader(owner, sha) : localReader(s.checkout, sha));
  await addHealth(file, s.repo, reader);
  await addOrder(file, s.repo, reader);
  await addAreas(file, s.repo, reader);
  // F-033-T28: the remote read has no git history, so its step days stay unknown.
  if (!remote) await addStepDates(file, s.repo, s.checkout);
  // F-043-T04: baseline and actual agent hours, one batched read of the clone.
  if (!remote) await addStepHours(file, s.repo, s.checkout);
  // F-042-T01: one batched read of the clone; the remote read would cost a request per record and step.
  if (!remote) await addProposals(file, s.repo, reader);
}

// Builds every source into a file of its own beside `db`, then moves it over `db`: readers see the old cache or a new
// one, never a half-built one, two rebuilds at once never share a file, and a repository dropped from the manifest
// leaves no rows. Local checkouts by default (their committed HEAD); `remote` reads GitHub at each ref with GH_TOKEN
// or GITHUB_TOKEN.
export async function rebuild(db, list, { remote = false } = {}) {
  const next = `${db}.${randomUUID()}.next`;
  mkdirSync(dirname(db), { recursive: true });
  try {
    for (const s of list) await buildOne(next, s, remote);
    renameSync(next, db);
  } finally {
    rmSync(next, { force: true });
  }
}

// F-024-T03: one repository rebuilt into a copy of the cache, then moved over it: `build(file)` writes that
// repository's rows (the builder replaces only its own), and the other repositories' rows stay as they were.
export async function rebuildOne(db, build, next = `${db}.${randomUUID()}.next`) {
  mkdirSync(dirname(db), { recursive: true });
  try {
    if (existsSync(db)) copyFileSync(db, next);
    await build(next);
    renameSync(next, db);
  } finally {
    rmSync(next, { force: true });
  }
}

// B-033: copies left by rebuilds a restart cut short (`<db>.<uuid>.next` and its journal), removed when serve starts.
// Only those older than a day: a younger one may still belong to a rebuild that is running.
export function removeStaleCopies(db, log) {
  const dir = dirname(db);
  // review of #431: one odd entry (a folder, a dangling link, a copy renamed meanwhile, no permission) is logged
  // and skipped, so serve always starts; only <db>.<uuid>.next and its journal are copies.
  const copy = /^\.[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.next(-journal)?$/;
  let names;
  try {
    names = readdirSync(dir);
  } catch (e) {
    return log(`stale cache copies not removed: ${e.message}`);
  }
  for (const f of names) {
    if (!f.startsWith(basename(db)) || !copy.test(f.slice(basename(db).length))) continue;
    try {
      if (Date.now() - statSync(join(dir, f)).mtimeMs > 24 * 60 * 60 * 1000) rmSync(join(dir, f));
    } catch (e) {
      log(`stale cache copy ${f} not removed: ${e.message}`);
    }
  }
}

// B-033-T02: the same removal while serve runs (hourly by default), so a copy a restart cut short goes within a day
// also when the service is not started again. Returns the function that stops it.
export function sweepStaleCopies(db, log, everyMs = 60 * 60 * 1000) {
  const timer = setInterval(() => {
    try {
      removeStaleCopies(db, log);
    } catch {
      // the log cannot be written (B-009): an error in a timer would end the service; the next look still runs
    }
  }, everyMs);
  timer.unref();
  return () => clearInterval(timer);
}
