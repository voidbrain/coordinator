# Live index: install on the base

Owner page for coordinator:F-024-T07, on the base that holds NERV's coordinator role (today NERV-01). Sections 1 to 3 (the GitHub token, F-024-T03) were done on NERV-01 on 2026-11-27; sections 4 to 6 (F-024-T05) install the service and open its screen. Agents never run these steps. On a new base (a relocation of the coordinator role, nerv:F-016) run every section there.

## 1. Create the read-only GitHub token

The service (`node src/cli.mjs serve`) reads GitHub every 5 minutes with this token and nothing else: git fetch into its own clones in `~/.coordinator-index/clones` (F-030), and the API for PRs and CI. It only reads.

1. Open <https://github.com/settings/personal-access-tokens/new> (Settings → Developer settings → Fine-grained tokens → Generate new token).
2. Token name: `coordinator live index (read-only)`. Expiration: 90 days (the service stops with a clear error in its log when it expires; repeat this section). Resource owner: `voidbrain`.
3. Repository access: **Only select repositories**, these thirteen (the coordinator and the twelve in `.solution.json`):
   `coordinator`, `nerv`, `gauntlet-protocol`, `project-harness`, `FPVBuddy`, `Grover`, `openbando`, `hobo`, `bricks`, `Clay`, `Blueprints`, `blocks`, `jf-sebastian-army`. A repository added to `.solution.json` later is added to this token too (Settings → Developer settings → Fine-grained tokens → this token → Edit).
4. Repository permissions, each **Read-only**: **Contents**, **Pull requests**, **Actions**, **Commit statuses**, **Code scanning alerts** and **Dependabot alerts** (counts for project_health, F-033-T23; without them the alert counts read unknown), and **Checks** if the list shows it. **Metadata** turns to Read-only by itself. Leave every other permission at No access, and every account permission too.
5. Generate token and copy it (it starts with `github_pat_`). GitHub shows it once.

## 2. Put it on the base

In Terminal on that base, paste this; it waits for you to paste the token (nothing is shown) and press Return:

```bash
mkdir -p ~/.coordinator-index && chmod 700 ~/.coordinator-index
(umask 077; read -rs T && printf '%s\n' "$T" > ~/.coordinator-index/github-token; unset T)
chmod 600 ~/.coordinator-index/github-token
ls -l ~/.coordinator-index/github-token
```

Expected: one line that starts with `-rw-------` and ends with `github-token`. The file never goes into git; `~/.coordinator-index` is the service's data folder (cache and logs), and `--token <file>` names another place.

## 3. Check it reads all thirteen

```bash
for r in coordinator nerv gauntlet-protocol project-harness FPVBuddy Grover openbando hobo bricks Clay Blueprints blocks jf-sebastian-army; do
  printf '%s ' "$r"
  curl -s -o /dev/null -w '%{http_code}\n' -H "Authorization: Bearer $(cat ~/.coordinator-index/github-token)" \
    "https://api.github.com/repos/voidbrain/$r/actions/runs?per_page=1"
done
```

Expected: thirteen lines, each a repository name followed by `200`. A repository added to `.solution.json` later is added to the token (section 1, step 3) and to this loop too, one more line. A `404` means that repository is not selected in step 3 of section 1; a `401` means the token was pasted wrong (repeat section 2) or it expired.

Without this file, `serve` stops at once with `no GitHub token in …/github-token`, naming this page. `node src/cli.mjs rebuild` (local checkouts) needs no token.

## 4. Install the launchd job

On NERV-01, in Terminal. The service runs from the coordinator's primary checkout, which stays on `main`; it needs Node 24 or newer and no `npm install` (Node's built-in modules only).

```bash
git -C ~/Projects/NERV/coordinator switch main && git -C ~/Projects/NERV/coordinator pull --ff-only
node --version
mkdir -p ~/.coordinator-index/logs
sed -e "s|@NODE@|$(command -v node)|" -e "s|@CHECKOUT@|$HOME/Projects/NERV/coordinator|g" -e "s|@DATA@|$HOME/.coordinator-index|g" \
  ~/Projects/NERV/coordinator/service/io.voidbrain.coordinator-index.plist > ~/Library/LaunchAgents/io.voidbrain.coordinator-index.plist
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/io.voidbrain.coordinator-index.plist
sleep 120; tail -n 3 ~/.coordinator-index/logs/index.log
```

Expected: `node --version` prints `v24` or newer; the last lines of the log are `MCP read tools at http://127.0.0.1:7380/mcp, the screen at http://127.0.0.1:7380/?token=<index-token>, both with the token in …/.coordinator-index/index-token` and, once the first poll ends (one to two minutes; run the `tail` line again if it is not there yet), `rebuilt coordinator, nerv, gauntlet-protocol, project-harness, fpvbuddy, grover, openbando, hobo, bricks, clay, blueprints, blocks, jf-sebastian-army from local clones`. `Bootstrap failed: 5` means the job is already loaded: run `launchctl bootout gui/$(id -u)/io.voidbrain.coordinator-index` and the `launchctl bootstrap` line again. A line `no GitHub token in …` means section 2 is missing; `EADDRINUSE` means port 7380 is taken (add `<string>--port</string><string>7381</string>` after `@DATA@` in the plist and use that port below).

## 5. Check the MCP read tools

```bash
curl -s http://127.0.0.1:7380/mcp -H 'content-type: application/json' \
  -H "Authorization: Bearer $(cat ~/.coordinator-index/index-token)" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"record_lookup","arguments":{"ref":"coordinator:F-024"}}}' | head -c 300; echo
```

Expected: one line of JSON that starts with `{"jsonrpc":"2.0","id":1,"result":{"content":[{"type":"text","text":"{\"version\":1,\"snapshot\":` and names `Live index, phase 1`. NERV connects to this same address (nerv:F-147-T01).

The same address answers `reserve_id` (F-034-T01): the next free B- or F- number in a repository for a branch, held 72 hours. It writes only `~/.coordinator-index/reservations.sqlite` and reads branches through shallow clones of its own in `~/.coordinator-index/reserve/`; unlike the cache, the reservations file is not disposable while reservations are open (deleting it frees every unused number).

## 6. Open the screen

In Terminal on NERV-01, once per browser, `open "http://127.0.0.1:7380/?token=$(cat ~/.coordinator-index/index-token)"` (it answers on that machine only). The index keeps the token in a private browser cookie and moves the page at once to the plain `http://127.0.0.1:7380/`, so the token stays out of the address bar, history and bookmarks: bookmark that plain address. Without the token or the cookie the page answers `401`.

Expected: the page "🚦 voidbrain live index" with a Snapshot time a few minutes old and thirteen rows under Sources (one more for each repository added to `.solution.json` later, which is added to the token too: section 1, step 3). After the next merge on any of the thirteen repositories, reload within 10 minutes: that repository's Commit cell shows the new merge commit (compare with `git ls-remote https://github.com/voidbrain/coordinator main` for the coordinator).

## 7. The index token (B-031)

The first `serve` makes `~/.coordinator-index/index-token` (mode 600), and from then on the read tools and the screen answer only a request that carries it; the file stays outside every NERV job's sandbox allow list (the home folder is denied to job code, nerv:B-378), so job code cannot read the index. Agents never run these steps. After the update that brings B-031, once the service restarted:

```bash
ls -l ~/.coordinator-index/index-token
curl -s -o /dev/null -w '%{http_code}\n' -X POST http://127.0.0.1:7380/mcp -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Expected: one line that starts with `-rw-------` and ends with `index-token`, then `401` (no token, refused).

**NERV.** Paste the token into NERV's private key store (it is not shown), then check:

```bash
nerv tools token coordinator --stdin < ~/.coordinator-index/index-token
nerv tools token coordinator status
```

Expected: the second line says a token is set; NERV's Workshop and live index card read the index again within a minute.

**The screen.** Open it once with the token as section 6 says: the address bar then shows the plain `http://127.0.0.1:7380/`. Bookmark that plain address. From then on that browser opens the screen, and the screen link on NERV's card, without the token; a browser that never opened `?token=` gets `401`.

**Claude Code.** Register the index once for your user, with a headers helper that reads the file at each connection, so the token is never copied into Claude Code's configuration:

```bash
claude mcp remove coordinator -s user 2>/dev/null
claude mcp add-json coordinator -s user '{"type":"http","url":"http://127.0.0.1:7380/mcp","headersHelper":"printf '"'"'{\"Authorization\":\"Bearer %s\"}'"'"' \"$(cat ~/.coordinator-index/index-token)\""}'
claude mcp get coordinator
```

Expected: `Scope: User config`, `Status: ✔ Connected` and `Type: http` with the address `http://127.0.0.1:7380/mcp`. Anything else that read the index (the herdr mod of F-026-T06, a script) gets `401` until it sends `Authorization: Bearer` with the file's contents.

A new token: stop the service, `rm ~/.coordinator-index/index-token`, start it, and repeat this section.

## 8. The write token for the bot PRs (F-034-T03)

Owner step coordinator:F-034-T03, after the update that brings F-034-T02. With this second token the service opens, once a day after a poll, one bot PR per repository on branch `bot/close-steps-<day>` that closes the steps the index derives as done: implemented, agent work on a P2 or lower record outside security, with every line of its acceptance matched by a test the service can look at (B-056): the line is the name of a test in a file the step names (`An empty row is dropped. Test: test/table.test.mjs`) or only names such files (`Test: test/table.test.mjs, committed failing first`), and that test is on main, was in the step's own merge, and was green on the PR and on main; any other line, a dated note too, leaves the step open and names the owner or an independent reader, as do a P1, a record, step or PR (title and paths) that touches security, a PR that changed `.github/` or a lock file, and a test that may not run (any form of skip, a condition, a built name); the last open step of a record is left to a reader too, who decides on the record in the same change (B-056-T05); a bot PR still open is checked again each day and loses the closings these rules refuse, and a branch with a commit the bot did not make, other than a clean update from main, is left alone (the log and `project_health` say why). A step whose acceptance is a later measure or a live check, or that a closing sweep kept implemented with no PR merged since, stays open (B-035). After opening the PR it adds the PR number to each closed step's `prs` on the bot branch, so check:pr-record passes on its first CI run (B-036). It never merges: each PR lands like any records PR, after a person reviews it (the bot checks neither flake history nor live wiring). Without the file the service writes nothing and logs `derived closing off: no GitHub token in …/github-write-token`. Agents never run these steps. The read-only token of section 1 stays as it is.

1. Open <https://github.com/settings/personal-access-tokens/new>.
2. Token name: `coordinator live index (bot PRs)`. Expiration: 90 days. Resource owner: `voidbrain`.
3. Repository access: **Only select repositories**, the same thirteen as section 1: `coordinator`, `nerv`, `gauntlet-protocol`, `project-harness`, `FPVBuddy`, `Grover`, `openbando`, `hobo`, `bricks`, `Clay`, `Blueprints`, `blocks`, `jf-sebastian-army`. A repository added to `.solution.json` later is added to this token too.
4. Repository permissions: **Contents: Read and write** and **Pull requests: Read and write**. **Metadata** turns to Read-only by itself. Leave every other permission at No access, and every account permission too. No Actions or Workflows write: the bot only commits task files.
5. Generate token and copy it.

In Terminal on the base, paste this; it waits for you to paste the token (nothing is shown) and press Return:

```bash
(umask 077; read -rs T && printf '%s\n' "$T" > ~/.coordinator-index/github-write-token; unset T)
chmod 600 ~/.coordinator-index/github-write-token
ls -l ~/.coordinator-index/github-write-token
launchctl kickstart -k gui/$(id -u)/io.voidbrain.coordinator-index
sleep 180; grep -E 'derived closing|bot PR' ~/.coordinator-index/logs/index.log | tail -n 5
```

Expected: one line that starts with `-rw-------` and ends with `github-write-token`; after the first poll, a line `<repo>: opened bot PR #<n> closing <k> steps` for each repository with steps to close (or `<repo>: no step to close: …`, or, while an earlier one is open, `<repo>: bot PR #<n> was still open; added: …`, `…; taken out: …`, `…; nothing to add to it` or `… holds a commit the bot did not make …; left alone`), and no `derived closing off` line after the restart. A line `<repo>: derived closing failed: GitHub returned HTTP 403 …` means a permission in step 4 is missing; `404` means that repository is not selected. Reply ok in chat with the first bot PR's link.

Turn it off: `rm ~/.coordinator-index/github-write-token` and restart the service as above.

## Update, stop, remove

- After a merge that changes `src/` here: `git -C ~/Projects/NERV/coordinator pull --ff-only && launchctl kickstart -k gui/$(id -u)/io.voidbrain.coordinator-index`. Expected: the start line appears again in `~/.coordinator-index/logs/index.log`, then `rebuilt … from local clones` once the first poll ends; a repository git cannot fetch logs `<repo>: git fetch failed: <reason>` and keeps its last good rows; a repository whose rebuild hangs logs `<repo>: rebuild timed out after … ms` and the polls continue.
- Stop it: `launchctl bootout gui/$(id -u)/io.voidbrain.coordinator-index`. Remove it: stop it, then `rm ~/Library/LaunchAgents/io.voidbrain.coordinator-index.plist`. The cache in `~/.coordinator-index` is disposable; keep `github-token` if you reinstall.
