// F-024-T03: the GitHub poller. Each repository's recently updated PRs and its CI runs are asked with conditional
// requests (If-None-Match): a 304 costs no rebuild and no rate limit, and only a repository with an answer that
// changed is rebuilt. Read-only: GET requests with a read-only token. F-030-T02: main is read by `sync` (git fetch into
// the repository's local clone, answering its commit) instead of the API; a new commit also rebuilds.
import { readFileSync } from 'node:fs';
import { mergedOf } from './merged-prs.mjs';
import { runsOf } from './runs.mjs';

const paths = (s) => [
  `repos/${s.ownerName}/pulls?state=all&sort=updated&direction=desc&per_page=30`,
  `repos/${s.ownerName}/actions/runs?per_page=30`,
];

// The fine-grained read-only token, from a file on the base (never from git).
export function readToken(file) {
  let token;
  try {
    token = readFileSync(file, 'utf8').trim();
  } catch (e) {
    throw Error(`no GitHub token in ${file}: ${e.code ?? e.message} (create it as docs/live-index-install.md says)`);
  }
  if (!token) throw Error(`no GitHub token in ${file}: the file is empty`);
  return token;
}

// poll() asks every repository in turn and resolves to the ids it rebuilt. A repository's new ETags and commit are kept
// only once its rebuild succeeded; a failed fetch skips the repository (no API call) and keeps its last good rows, so a GitHub error or a failed rebuild is logged and tried again at the next poll, with the
// last good cache kept meanwhile. B-009: a rebuild that never settles is bounded by rebuildMs — logged as a timeout,
// its ETags kept — so one stuck repository cannot stop the poll chain.
export function poller({
  list,
  token,
  sync,
  note = () => {},
  rebuildOne,
  fetch = globalThis.fetch,
  log = () => {},
  rebuildMs = 15 * 60 * 1000,
}) {
  const etags = new Map();
  const built = new Map();
  return async function poll() {
    const rebuilt = [];
    for (const s of list)
      try {
        let sha;
        try {
          sha = await sync(s);
        } catch (e) {
          note(s.repo, e.message);
          throw e;
        }
        note(s.repo, null);
        const fresh = new Map();
        let merged = []; // F-029-T01: merged PRs of a changed pulls answer, handed to the rebuild
        let runs = []; // F-043-T04: the runs of a changed actions/runs answer, likewise
        for (const path of paths(s)) {
          const headers = { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` };
          if (etags.has(path)) headers['If-None-Match'] = etags.get(path);
          const response = await fetch(`https://api.github.com/${path}`, {
            headers,
            signal: AbortSignal.timeout(60000),
          });
          if (response.status === 304) continue;
          if (!response.ok) throw Error(`GitHub returned HTTP ${response.status} for ${path}`);
          if (path.includes('/pulls?')) merged = mergedOf(JSON.parse(await response.text()));
          else runs = runsOf(JSON.parse(await response.text()));
          fresh.set(path, response.headers.get('etag'));
        }
        if (!fresh.size && built.get(s.repo) === sha) continue;
        let timer;
        const stop = new AbortController(); // B-030: a timed-out rebuild is stopped, not left running
        try {
          await Promise.race([
            rebuildOne(s, merged, runs, stop.signal),
            new Promise((_, reject) => {
              timer = setTimeout(() => {
                const e = Error(`rebuild timed out after ${rebuildMs} ms`);
                stop.abort(e);
                reject(e);
              }, rebuildMs);
            }),
          ]);
        } finally {
          clearTimeout(timer);
        }
        for (const [path, tag] of fresh) if (tag) etags.set(path, tag);
        built.set(s.repo, sha);
        rebuilt.push(s.repo);
      } catch (e) {
        log(`${s.repo}: ${e.message}`);
      }
    return rebuilt;
  };
}
