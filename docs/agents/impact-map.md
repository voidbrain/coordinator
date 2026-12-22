<!-- Written by tools/impact-map.mjs from the "impact" rows of .harness.json: change the rows, then run it. -->

# Impact map

What must follow a change, and what must run again after it (docs/agents/change-impact.md). `npm run check:freshness` lists, on every PR, the rows a branch sets off and the order to run them.

| Id | When these change | Made of (content) | This must follow | Command | Runs again after | Checked by |
|---|---|---|---|---|---|---|
| backlog-ledger | `docs/work/**` |  | docs/BACKLOG.md is generated from the record and task sources: rebuild it, then the views that read it. | `npm run work:build && npm run check:work` |  | check:work and check:backlog in CI |
| solution-views | `.solution.json`, `docs/solution-order.json`, `docs/BACKLOG.md`, `tools/solution.mjs` |  | The live index reads these from main at its next fetch: check the manifest and the order; reconcile docs/agents/gap-review.md when a gap rule changes. | `npm run check:solution` | backlog-ledger | check:solution in CI; the live index's source problems |

## Content dependencies

What each output is made of, besides code: change one of these and the output is out of date.

| Output | Made of | Redo with |
|---|---|---|
| (none listed) | | |

## Value couplings

A value that lives in more than one place: change it in one, change it in all. Best kept by one shared source, else by a test.

| Value | Where | Kept equal by |
|---|---|---|
| The repositories the live index reads: voidbrain/coordinator and those of .solution.json | `.solution.json` (repositories)<br>`docs/live-index-install.md` (sections 1, 3, 4, 6 and 8: the token's repositories, the check loop, the expected counts)<br>`docs/acceptance/bot-github-app.md` (section 3: the repositories the App is installed on) | test/live-index-install.test.mjs |

## Outside the repository

What can change an output with no commit here, and how we would notice.

| What | Affects | Noticed by |
|---|---|---|
| Each component backlog (docs/BACKLOG.md on main of gauntlet-protocol, project-harness, FPVBuddy, Grover; for nerv, built views: its backlog-views publication of main, or a rebuild from its sources) and its ledger layout | The live index cache and its read tools (src/), rendered by NERV's Workshop | At the live index's next fetch; a layout the readers do not know shows as a source problem |
