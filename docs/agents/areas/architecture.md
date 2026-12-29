# Coordinator: architecture

Moved out of AGENTS.md, word for word, so a session starts with less to read. Read it before you change code: its rules are as binding as AGENTS.md.

## About the project

- It holds references, documentation and generated views, and one small read-only service, the live index (coordinator:F-024; owner decision 2026-11-26, "coordinator" owns it): `src/` and `service/`, Node 24 with `node:sqlite`, a cache rebuilt from git through `tools/backlog-index.mjs` that never writes a record.

## Commands

```bash
npm run check:fast        # format, lint, tests, backlog, rules, tooling, maintenance, order, manifest and links <!-- project -->
npm test                  # the live index, the reorder job and the project's own tools <!-- project -->
npm run check:solution    # manifest, component sources on GitHub and Components links <!-- project -->
npm run format:check      # Prettier on the project's own tools and tests; `npm run format` fixes it <!-- project -->
npm run lint              # ESLint on the same files (copied harness tools excluded) <!-- project -->
```

## Architecture

- Components own their work. Records, statuses and history stay in each component's backlog; this repository holds references (`repo:ID`) only and never copies or mirrors a component status. Status flows one way: components → generated views here.
- Components are listed in [.solution.json](../../../.solution.json) (`nerv`, `gauntlet-protocol`, `project-harness`, `fpvbuddy`, `grover`, `openbando`, `hobo`, `bricks`, `clay`, `blueprints`, `blocks`). [docs/SOLUTION.md](../../SOLUTION.md) owns the contracts and integration acceptance between them; [docs/DOMAINS.md](../../DOMAINS.md) maps each project's domains and the shared ones.
- [docs/BACKLOG.md](../../BACKLOG.md) holds cross-repository work only: contracts, version compatibility, end-to-end acceptance, coordination. Implementation work goes in the component's own backlog. It is generated (`npm run work:build`) from `docs/work/records/<ID>.md` and the step files `docs/work/tasks/<ID>-T*.json`, which carry agent and owner hours; edit those, never the ledger. It is never committed or published: the live index serves it from the sources (live views since F-034-T05; built views, Harness 13.0.0, B-027, before). <!-- project -->
- The gap review proposes missing records and steps to the repositories that would own them; the owner decides which are created ([gap review](../gap-review.md)).
- The live index sums remaining agent and owner hours across all backlogs, the coordinator's included: hours only, never a percentage, labelled as each project's own estimates, and "at least" when a backlog cannot be read. Its agent runway counts agent steps doable before a block, across repositories (`repo:ID` prerequisites). <!-- project -->
- The solution views are the live index's read tools, rendered by 𖣂 NERV's Workshop (/workshop): order, runway, blocks, owner steps, project health, gap review, remaining hours and sources. The generated `docs/SOLUTION-DASHBOARD.md`, its hourly refresh workflow and `solution:refresh` were retired in F-033-T06 (owner 2026-12-03); the project's own overview in F-004-T05. <!-- project -->

## Solution order

- [docs/solution-order.json](../../solution-order.json) is the owner's order across all repositories: references `repo:ID`, top = next; its rules are in the [solution profile](../solution-profile.md), "Solution order". <!-- project -->
- An item may be ordered before its record merges: its note starts with "pending: <where it is>", and the note goes when the record lands. <!-- project -->
- Taking the first ready item and changing the order only on the owner's instruction are rules of the [solution profile](../solution-profile.md), "Solution order". Here the live index gives each item's state (`work_graph`, shown on 𖣂 NERV's Workshop Order tab); read its record first: Ready relies on each component's ⏳/🧑 markup and record states, and an authored backlog without Depends on can show Ready too early. A reorder lands as a small PR that changes only the order, and the order holds references only, no status. <!-- project -->

## Testing the joins

- Here that is also integration acceptance between components, recorded in `docs/SOLUTION.md` and checked in the environment that can run it. <!-- project -->

## Known pitfalls

- The live index is a cache of each repository's `main`, fetched every 5 minutes; read its snapshot time before acting on a state. <!-- project -->
- A component's local checkout can be behind GitHub, and the manifest's checkout paths are relative to the primary checkout `~/Projects/NERV/coordinator` (a worktree has no siblings there). The npm scripts read GitHub (`--remote`); a plain `node tools/solution.mjs check` reads local checkouts and says "local checkout, not fetched". <!-- project -->
- Here the project's own tools and tests are formatted and linted, copied harness tools are not. <!-- project -->
- A project tool that reads a backlog adds a test with invented data; an unknown layout shows as a problem, never as no work. <!-- project -->
