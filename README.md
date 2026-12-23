# Coordinator

The solution coordinator for the voidbrain projects: one place to see and steer all their work. It reads every component's backlog and shows it in one read-only view, holds the owner's order across repositories, proposes missing steps, and keeps a backlog of its own for cross-repository work only (contracts, version compatibility, end-to-end acceptance). Records stay in their own repositories; this repository holds references.

| Component | Repository |
|---|---|
| `nerv` | [voidbrain/nerv](https://github.com/voidbrain/nerv) |
| `gauntlet-protocol` | [voidbrain/gauntlet-protocol](https://github.com/voidbrain/gauntlet-protocol) |
| `project-harness` | [voidbrain/project-harness](https://github.com/voidbrain/project-harness) |
| `fpvbuddy` | [voidbrain/FPVBuddy](https://github.com/voidbrain/FPVBuddy) |
| `grover` | [voidbrain/Grover](https://github.com/voidbrain/Grover) |
| `openbando` | [voidbrain/openbando](https://github.com/voidbrain/openbando) |
| `hobo` | [voidbrain/hobo](https://github.com/voidbrain/hobo) |
| `bricks` | [voidbrain/bricks](https://github.com/voidbrain/bricks) |
| `clay` | [voidbrain/Clay](https://github.com/voidbrain/Clay) |
| `blueprints` | [voidbrain/Blueprints](https://github.com/voidbrain/Blueprints) |
| `blocks` | [voidbrain/blocks](https://github.com/voidbrain/blocks) |

## Read it

- Live index: the solution views, served from a cache of each repository's `main` by this repository's read tools (MCP at `http://127.0.0.1:7380/mcp`, a screen at `/`) and rendered by 𖣂 nerv's Workshop: a summary per project (this one and every component in [.solution.json](.solution.json)) with harness and next audit, the solution order with each item's live state, agent and owner hours and open prerequisites, what is blocked and on what, which projects have nothing to do and why, what waits for the owner, the agent runway before the next owner block, audits and reviews, the gap review, each project's open steps, remaining hours with the solution total, and the component sources with their revisions and link checks.
- [Domain map](docs/DOMAINS.md): each project's modules and domains, and the domains two or more projects share.
- [Solution order](docs/solution-order.json): the owner's order; agents take the first ready item.
- Backlog: cross-repository work only, served by the live index from the record and step sources (`npm run work:build` writes `docs/BACKLOG.md` locally; live views, F-034-T05, so it is never committed or published). [Solution](docs/SOLUTION.md): components, contracts, integration acceptance.

## Run it

Node 24 or later, `git`; `gh` for a token when the GitHub API rate limit is reached. `npm ci` installs Prettier and ESLint for the project's own tools.

```bash
npm run check:fast                                    # format, lint, tests, backlog, rules, tooling, maintenance, order, links
npm run check:freshness                               # at session start
node src/cli.mjs serve                                # the live index: read tools and screen on http://127.0.0.1:7380
```

`serve` reads GitHub with a read-only token in `~/.coordinator-index/github-token` and stops at once without it. On its first run it makes `~/.coordinator-index/index-token`, which the read tools and the screen ask for. How to create the first, install the service and open the screen: [live index: install on the base](docs/live-index-install.md).

## Where things are

```
.solution.json          the components: repository, ref, backlog path, local checkout path
docs/solution-order.json  the owner's order across repositories
docs/work/              cross-repository records and steps (docs/BACKLOG.md is built from them)
docs/SOLUTION.md        components, contracts, integration acceptance
docs/proposals/         proposals for other repositories, delivered by the owner
tools/                  harness tools (copied)
```

## Working on it

Agents follow [AGENTS.md](AGENTS.md); the [backlog rules](docs/BACKLOG-RULES.md) govern records; the [style guide](docs/STYLE-GUIDE.md) covers writing. Harness: [project-harness](https://github.com/voidbrain/project-harness) with the solution profile, at the release named in [.harness.json](.harness.json).
