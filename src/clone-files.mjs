// The reads of the live index's local clones, shared by its tools and by audit:count.
import { execFileSync } from 'node:child_process';

// B-030-T07: git reads of the local clones, counted so a test can tell a kept read from a new one, and kept until the
// cache's snapshot changes. Every read names a commit, whose files never change; the snapshot only bounds the memo.
export let cloneReads = 0;
let cloneMemo = { snapshot: null, out: new Map() };
/** Keeps the reads for one snapshot of the cache; another snapshot starts afresh. */
export function keepFor(snapshot) {
  if (snapshot !== cloneMemo.snapshot) cloneMemo = { snapshot, out: new Map() };
}

export function cloneGit(clone, args, input = '') {
  const key = JSON.stringify([clone, args, input]);
  if (!cloneMemo.out.has(key)) {
    cloneReads++;
    cloneMemo.out.set(
      key,
      execFileSync('git', ['-C', clone, ...args], {
        input,
        stdio: ['pipe', 'pipe', 'ignore'],
        maxBuffer: 256 * 1024 * 1024,
      }),
    );
  }
  return cloneMemo.out.get(key);
}

// F-033-T14: files of one clone at one commit, by path, in one `git cat-file --batch`; a path not there is left out.
export function filesAt(clone, commit, paths) {
  const out = cloneGit(clone, ['cat-file', '--batch'], paths.map((p) => `${commit}:${p}\n`).join(''));
  const files = new Map();
  let at = 0;
  for (const p of paths) {
    const end = out.indexOf(10, at);
    const size = / blob (\d+)$/.exec(out.subarray(at, end).toString())?.[1];
    at = end + 1;
    if (size === undefined) continue;
    files.set(p, out.subarray(at, at + Number(size)).toString('utf8'));
    at += Number(size) + 1;
  }
  return files;
}

// F-067-T08: of the shared UI packages the manifest declares, those a project's source files mention (`imports` in its
// meta); a project that installs one and mentions it nowhere is named by the gap review. `where(repo)` gives the
// clone and the commit.
export function importsOf(meta, where) {
  const assets = [...meta.values()].find((m) => Array.isArray(m['.solution.json']?.sharedAssets))?.['.solution.json']
    .sharedAssets;
  for (const a of (assets ?? []).filter((x) => x.kind === 'ui' && x.package)) {
    for (const [repo, m] of meta) {
      const installed = ['package.json', 'web/package.json'].some(
        (f) => a.package in { ...m[f]?.dependencies, ...m[f]?.devDependencies },
      );
      if (!installed) continue;
      const [clone, commit] = where(repo);
      let used = false;
      try {
        used =
          cloneGit(clone, [
            'grep',
            '-l',
            '-F',
            a.package,
            commit,
            '--',
            '*.ts',
            '*.js',
            '*.mjs',
            '*.html',
            '*.css',
            '*.scss',
          ]).length > 0;
      } catch {
        // git grep exits 1 when nothing matches
      }
      (m.imports ??= []).push(...(used ? [a.package] : []));
    }
  }
}
