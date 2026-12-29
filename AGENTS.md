## Project conventions (Coordinator)

The project is **Coordinator**, the solution coordinator for the voidbrain projects. The repository is `https://github.com/voidbrain/coordinator` (private); the default branch is `main`. It holds references, documentation and generated views, and one small read-only service, the live index (coordinator:F-024; owner decision 2026-11-26, "coordinator" owns it): `src/` and `service/`, Node 24 with `node:sqlite`, a cache rebuilt from git through `tools/backlog-index.mjs` that never writes a record. Nothing is deployed by an agent: installing it on a base is an owner step (F-024-T07); once installed it reads the sibling checkouts from the primary checkout, which stays on `main`.

### Architecture

- Components own their work. Records, statuses and history stay in each component's backlog; this repository holds references (`repo:ID`) only and never copies or mirrors a component status. Status flows one way: components → generated views here.
- Components are listed in [.solution.json](.solution.json) (`nerv`, `gauntlet-protocol`, `project-harness`, `fpvbuddy`, `grover`, `openbando`, `hobo`, `bricks`, `clay`, `blueprints`, `blocks`). [docs/SOLUTION.md](docs/SOLUTION.md) owns the contracts and integration acceptance between them; [docs/DOMAINS.md](docs/DOMAINS.md) maps each project's domains and the shared ones.
- [docs/BACKLOG.md](docs/BACKLOG.md) holds cross-repository work only: contracts, version compatibility, end-to-end acceptance, coordination. Implementation work goes in the component's own backlog. It is generated (`npm run work:build`) from `docs/work/records/<ID>.md` and the step files `docs/work/tasks/<ID>-T*.json`, which carry agent and owner hours; edit those, never the ledger. It is never committed or published: the live index serves it from the sources (live views since F-034-T05; built views, Harness 13.0.0, B-027, before). <!-- project -->
- The gap review proposes missing records and steps to the repositories that would own them; the owner decides which are created ([gap review](docs/agents/gap-review.md)).
- The live index sums remaining agent and owner hours across all backlogs, the coordinator's included: hours only, never a percentage, labelled as each project's own estimates, and "at least" when a backlog cannot be read. Its agent runway counts agent steps doable before a block, across repositories (`repo:ID` prerequisites). <!-- project -->
- The solution views are the live index's read tools, rendered by 𖣂 NERV's Workshop (/workshop): order, runway, blocks, owner steps, project health, gap review, remaining hours and sources. The generated `docs/SOLUTION-DASHBOARD.md`, its hourly refresh workflow and `solution:refresh` were retired in F-033-T06 (owner 2026-12-03); the project's own overview in F-004-T05. <!-- project -->

### Solution order

- [docs/solution-order.json](docs/solution-order.json) is the owner's order across all repositories: references `repo:ID`, top = next; its rules are in the [solution profile](docs/agents/solution-profile.md), "Solution order". <!-- project -->
- An item may be ordered before its record merges: its note starts with "pending: <where it is>", and the note goes when the record lands. <!-- project -->
- Taking the first ready item and changing the order only on the owner's instruction are rules of the [solution profile](docs/agents/solution-profile.md), "Solution order". Here the live index gives each item's state (`work_graph`, shown on 𖣂 NERV's Workshop Order tab); read its record first: Ready relies on each component's ⏳/🧑 markup and record states, and an authored backlog without Depends on can show Ready too early. A reorder lands as a small PR that changes only the order, and the order holds references only, no status. <!-- project -->

### Adding things

- **A component**: add it to `.solution.json` (unique lowercase `id`, `owner/name`, checkout `path`, `ref`, `backlog`), describe its contracts in `docs/SOLUTION.md` and run `npm run check:solution`.
- Here `node tools/solution-add.mjs <owner/name> [--emoji=E] [--skip=<shared asset> --reason=<text>]` writes that manifest entry, refusing an invalid or duplicate name (F-046). <!-- project -->
- **A cross-repository record**: a B-/F- record in `docs/work/records/` (written with `npm run new -- record`) with its links in the `components` list of `<ID>.json` (`["repo:ID", …]`, as in `F-006.json`); `npm run check:solution` then checks each link exists.
- Before any UI change (templates, styles, user-facing text) read the style guide with `npm run new -- style-guide`: it prints [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md) with the component entries kept one per file in `docs/style-guide/entries/`; its voice, tokens, type and spacing; `var(--…)` tokens, never a new literal colour. A new token or shared component updates it in the same change.
- **A UI component or view** (the live index's screen): first search 🧱 Bricks, the solution's shared UI library, and this project's own parts (the style guide's UI families). Reuse or extend what exists, in the library first; a project-local copy needs its reason recorded: in the work's record, and in the UI families table.

### Checks before you finish

Before you open, update or merge a PR, read [pull requests](docs/agents/pull-requests.md).

<!-- safety:start -->
**What the agent does on its own, and what it asks first.** These rules load with this file in every session; the procedures below are read when they apply, never in place of these rules.
- On its own: branch from `main` in a separate `git worktree` (every task, single or parallel: the primary checkout stays on `main` with no edits of its own, because a running service, another session or the owner may rely on it; put worktrees in a sibling directory or under `.claude/worktrees/`; a project names what relies on its primary checkout with a project line), commit, push its branches, open PRs against `main` (then name the PR by its number in the records it touches, and push that before the checks finish), resolve conflicts on its own PRs, land its own PR through the landing queue once every check on it has passed and GitHub can merge it: one lander lands ready PRs in merge trains, one CI run per train ([parallel work](docs/agents/parallel-work.md), "Landing queue"; `node tools/merge-when-green.mjs <PR>…` waits while their checks run, lands the ready ones as trains and names any PR that failed or conflicts, which goes back to its owner; `--one` lands them one at a time, for exceptions), delete merged branches and their worktrees, reconcile and close backlog records.
- Asks first: material changes to an adopted upfront feature plan (BACKLOG-RULES, "Optional upfront feature plans"); a decision or check a record marks 🧑; repository settings (branch protection, required checks, secrets) and dismissing a code-scanning alert; rewriting published history or force-pushing; deleting what it did not create (except, by the sweep alone, an old, unused leftover on its fixed list and a clean, pushed, idle, unused, merged worktree, never the primary or a detached one other than a finished coding job's: [parallel work](docs/agents/parallel-work.md), "Free the lane's disk"); a harness change it cannot place as project or template ("Changing a harness file").
- Before it ends a session or removes a worktree, it stops every process it started there (tests, watchers, servers, landers such as `merge-when-green`): one left running holds the folder, the ports and the machine.
- Never: merge with a failing or pending check, or bypass the branch protection. A project narrows this list with a project line.
- Optional push guard: `node tools/guard.mjs install` makes git refuse a push to `main`, a force-push and an archive rewrite, citing these rules (APPLY.md, "Push guard"; a Claude Code adapter does so before a command runs and also refuses an agent briefed without `npm run new -- brief`, a PR updated from `main`, a merge outside the lander and a primary-checkout install). A refused operation the owner approves runs once with `HARNESS_GUARD_ALLOW=<rule>`; never set it without that approval.
- Never remove a safeguard (an ownership, evidence, privacy or safety rule) because it is old or rarely triggered, and never rewrite governing rules unattended: consolidating rules keeps every requirement ([rule review](docs/agents/rule-review.md), "Periodic rule consolidation").
- Never, from this repository: edit, push to or open PRs on a component repository or the template, or change a component checkout (reads only). <!-- project -->
<!-- safety:end -->

```bash
npm run check:freshness   # first, at session start: backlog behind main, merged branches, audit age
npm run check:fast        # format, lint, tests, backlog, rules, tooling, maintenance, order, manifest and links <!-- project -->
npm test                  # the live index, the reorder job and the project's own tools <!-- project -->
npm run check:backlog     # active record layout and lifecycle cues
npm run check:solution    # manifest, component sources on GitHub and Components links <!-- project -->
npm run format:check      # Prettier on the project's own tools and tests; `npm run format` fixes it <!-- project -->
npm run lint              # ESLint on the same files (copied harness tools excluded) <!-- project -->
npm run check:tooling     # a formatter check and a linter exist and run in CI (required for every stack)
```

- `check:solution` (and so `check:fast`) runs through `tools/with-gh-token.mjs`: it uses `GH_TOKEN`, else `GITHUB_TOKEN`, else `gh auth token`; with none it still runs and a failure says to run `gh auth login` or export `GH_TOKEN` (unauthenticated GitHub allows 60 requests an hour). <!-- project -->
- Format and lint in CI too (`check:tooling`; a project with no source code records `tooling.exempt` with its reason).
- Here the project's own tools and tests are formatted and linted, copied harness tools are not. <!-- project -->
- A project tool that reads a backlog adds a test with invented data; an unknown layout shows as a problem, never as no work. <!-- project -->
- A failing test is evidence until shown otherwise: change its expectation only when the requirement deliberately changed, and say which; otherwise fix the code.
- A bug fix starts with a committed test that fails without the fix; the fix never edits that test to pass (BACKLOG-RULES, "A bug fix starts with a failing test").
- Replacing a feature removes its state, helpers and tests too: no dead code.
- Change what the task needs: no reformatting, refactoring or "improvements" of code the task does not touch; record an unrelated problem instead of fixing it.
- Write the least code the agreed outcome needs: no unrequested features, options or configuration, no abstraction with one use, no handling for cases that cannot occur.
- A refactor keeps behaviour: the same tests, unchanged, pass before and after. New input validation comes with tests for the invalid input.

### Changing a harness file

Before editing a file listed in `.harness.json` (`copied`, `forked`, `adapted`, or `.harness.json` itself), decide: this project only, or every project. The edit is the trigger, whatever the request's words: an "allow X" that changes how work is done is a rule.
- **This project only**: content or a setting stays here; a project line in a template section ends with `<!-- project -->`; a changed harness rule is an override (APPLY.md, "Project overrides").
- **Every project**: the template first, then reconcile the harness here (APPLY.md, "Changing the harness from a project").
- **Unsure**: ask the user before editing. Never decide silently. (`check:freshness` lists the harness files a branch changes.)

### Procedures: read before the task

Each procedure is binding when its trigger applies: read it before the task; a short index never defers a requirement. A compacted or summarised context keeps this file but not the procedures: re-read a procedure before the next action it triggers. All of them: [procedure index](docs/agents/procedures.md). `npm run check:rules` fails when a never or ask-first rule lives only in a procedure.

| Before you | Read |
|---|---|
| start a session | [session start](docs/agents/session-start.md) |
| open, update or merge a PR | [pull requests](docs/agents/pull-requests.md) |
| update or close a backlog record | [backlog rules](docs/BACKLOG-RULES.md) (it names the one file a change needs) |
| write or change documentation | [documentation](docs/backlog/documentation.md) |
| change something an output is derived from (generated pages and data, recordings, translations, guides, a value used in two places) | [change impact](docs/agents/change-impact.md); do each row `check:freshness` lists, or record why not |
| change tests or coverage | [coverage guide](docs/agents/coverage-guide.md) |
| switch tasks or hand off context | [task context](docs/agents/task-context.md) |
| work in parallel: claimed tasks, branches, model assignments | [parallel work](docs/agents/parallel-work.md) (claims inside) |
| add, estimate or close a step (task file) | [parallel work](docs/agents/parallel-work.md), upfront feature plans <!-- project --> |
| start, change the phase of or finish a job, when `workUsage.enabled` | [job usage](docs/agents/work-usage.md) (sources, launch, effectiveness inside) |
| reassess architecture or decisions | [architecture review](docs/agents/architecture-review.md) |
| set up the project or change its stack or workflow (capability assessment) | [MCP guidance](docs/agents/mcp.md), "In short" |
| add, configure or rely on an MCP connection, or edit MCP selections | [MCP guidance](docs/agents/mcp.md) (commands inside) |
| work across repositories of a solution | [solution profile](docs/agents/solution-profile.md) (the refresh is the coordinator's: its `docs/SOLUTION.md`) |
| refresh the views or change the order | [solution refresh](docs/agents/solution-refresh.md) and [solution order](docs/solution-order.json) <!-- project --> |
| run a gap review or propose missing steps to a component | [gap review](docs/agents/gap-review.md) |
| run a cross-project audit (with the gap review) or propose fixes where repositories disagree | [cross-project audit](docs/agents/cross-project-audit.md) |
| add or use a shared skill | [skills](docs/agents/skills.md) |
| adopt or reconcile the harness, or review maintenance evidence | [maintenance](docs/agents/maintenance.md) |
| change AGENTS.md, CLAUDE.md, BACKLOG-RULES or `docs/backlog/`; measure friction; consolidate rules | [rule review](docs/agents/rule-review.md) |
| run the agent-behaviour checks or measure a rule change, when a runner is set | [behaviour checks](docs/agents/behaviour-checks.md) |
| run an audit, or record its findings or an improvement proposal | [audit](docs/agents/audit.md) ([findings](docs/agents/audit-findings.md)) |

### Testing the joins

- A change that touches how two parts meet gets a test across both, not one per side. Unit tests on each part did not catch the bugs that reached users.
- Here that is also integration acceptance between components, recorded in `docs/SOLUTION.md` and checked in the environment that can run it. <!-- project -->

### Known pitfalls

- The live index is a cache of each repository's `main`, fetched every 5 minutes; read its snapshot time before acting on a state. <!-- project -->
- A component's local checkout can be behind GitHub, and the manifest's checkout paths are relative to the primary checkout `~/Projects/NERV/coordinator` (a worktree has no siblings there). The npm scripts read GitHub (`--remote`); a plain `node tools/solution.mjs check` reads local checkouts and says "local checkout, not fetched". <!-- project -->

## Area notes

Before changing an area, read its section in [docs/agents/areas.md](docs/agents/areas.md): the rules and lessons there are as binding as this file.

| Area | Covers |
|---|---|
| Solution views | `.solution.json`, `docs/solution-order.json`, `tools/solution.mjs check` |
| Cross-repository backlog | `docs/work/`, `docs/SOLUTION.md`, contracts and integration acceptance |

## Privacy

- Never commit secrets, tokens or personal data. Test data is neutral and invented.
- `GH_TOKEN` is passed in the environment for a refresh, never written to a file. Generated views carry only what the components' public backlogs already say. <!-- project -->

## Work tracking

**At the start of every session, before other work, run `npm run check:freshness`** and do what it lists, as [session start](docs/agents/session-start.md) says.

- This backlog owns only this repository's work: reject foreign next actions and closure conditions; a master never waits on what derives from it (BACKLOG-RULES, "One repository, one backlog").
- A component's work is referenced, never recorded here. <!-- project -->
- Keep a confirmed bug, a candidate fix, an unimplemented feature and a completed check distinct: a merge is not verification, a unit test is not a visual, pointer or device check, a green CI run proves only the checks it ran. Archives and audits are dated evidence, not current status.
- Before proposing a new record or step, search the backlogs of the repositories concerned (record and task sources, or the coordinator's live index) and cite the existing ID instead of opening a duplicate; updating a named record needs no search.
- A plan or promise given to the user (steps, a table to build, a later fix) becomes backlog records in the same change, and the reply names them. Nothing promised lives only in the conversation.
- When a request reads two ways that change the result, name both and ask before working; when the choice is cheap to undo, state the assumption in the record and the PR and go on. Never pick silently.
