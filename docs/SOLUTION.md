# voidbrain solution

This repository owns solution outcomes, shared contracts and integration acceptance. Components own implementation and their own backlogs. The [manifest](../.solution.json) names sources; the [solution backlog](BACKLOG.md) owns integration status; [solution-profile guidance](agents/solution-profile.md) defines aggregation. The views across repositories are the live index alone (owner, 2026-12-02, coordinator:B-006: "final solution will only have live index"): derived evidence, not an editable second ledger; the generated dashboard file was retired in F-033-T06.

## The triple loop

Thirteen projects work as **three loops** on top of **three shared parts** and **seven projects** of their own. The picture of this has 12 cards and 57 links, without 👺 J. F. Sebastian Army, which joined on 2026-12-30 (owner 2026-12-22: "nerv ecosystem i would approve"); this chapter uses its words. The differences found between the picture, this page and the projects are in the [review](reviews/2026-12-ecosystem.md) (`coordinator:F-061-T01`).

```text
   Loop 1, the rules     🦺 Harness       Rules and checks that coding agents follow
          │                               every project takes them
          ▼
   Loop 2, the work      🚦 Coordinator   One list of all the work, in your order
          │                               reads every project's to-do list, tells NERV what comes next
          ▼
   Loop 3, the doing     𖣂 NERV           Your assistant: chat, reminders, approvals,
                                          and it runs the coding agents

   Shared parts          🧱 Bricks  ·  🧊 Blocks  ·  🤖 Gauntlet
   Projects              🗿 Clay  ·  🏗️ Blueprints  ·  🚁 FPVBuddy  ·  🪴 Grover  ·  🗺️ Hobo  ·  🏚️ OpenBando  ·  👺 J. F. Sebastian Army
```

The loop closes when NERV's coding agents finish a piece of work: the project's to-do list changes, the Coordinator reads it again, and the next piece is known.

| Part | Project | What it does | Boundary |
|---|---|---|---|
| **Loop 1: rules** | 🦺 `project-harness` | Rules and checks that coding agents follow | Each project takes a release (`vX.Y.Z`); the Harness depends on none of them |
| **Loop 2: work** | 🚦 `coordinator` | One list of all the work, in your order | Reads each project's to-do list and holds `repo:ID` references, never a copy of a status; its live index opens at most one daily closing pull request per repository and never merges it |
| **Loop 3: doing** | 𖣂 `nerv` | Your assistant: chat, reminders, approvals, and it runs the coding agents | Asks other projects through their MCP tools, each allowed by the owner first; keeps no copy of their screens |
| **Shared part** | 🧱 `bricks` | Shared UI library | UI only: no domain logic, maps or routing; a part is added when a project needs it |
| **Shared part** | 🧊 `blocks` | Shared logic | Only code that two or more projects import ([the Blocks criterion](DOMAINS.md#the-blocks-criterion)) |
| **Shared part** | 🤖 `gauntlet-protocol` | Tests AI models | Evidence only: it promotes no model; NERV picks models from reviewed results |
| **Project** | 🗿 `clay` | Draws screens and boards | Draws with Bricks' parts; a missing part is made in Bricks |
| **Project** | 🏗️ `blueprints` | Designs, parts lists, 3D files | The code is public, the designs are private data outside it |
| **Project** | 🚁 `fpvbuddy` | Drones, batteries, spare parts | Owns the fleet's data and screens |
| **Project** | 🪴 `grover` | Runs the garden | Owns its devices, data and screens |
| **Project** | 🗺️ `hobo` | Plans trips | Owns its places, trips and screens |
| **Project** | 🏚️ `openbando` | Builds bandos in 3D to fly | Owns its sites, replays and simulator |
| **Project** | 👺 `jf-sebastian-army` | Simulates the bots, later controls them | Simulation only until the owner opens phase 2; designs stay in Blueprints |

### How they are connected

Each row is one kind of link in the picture, in its words. "Works today" was read on 2026-12-22 from each project's `main` and, for NERV's tools and coding work, from the settings of the base NERV-01; the tools were not called. **Do not build on a link in the last column: it is not there yet.** The picture draws every link the same way. The table is written from [links.json](design/ecosystem/links.json): change the file, then run `npm run ecosystem:table`.

<!-- links:start -->
| Link | Works today | Not yet |
|---|---|---|
| Harness gives its rules and checks to the project | all 12 other projects | — |
| Coordinator reads the project's to-do list | all 12 other projects | — |
| Coordinator tells NERV what comes next | Coordinator to NERV (through the [live index](#live-index-contract)) | — |
| NERV gives the project coding work, then collects the result | Coordinator; Harness; Bricks; Clay (no job has run there yet); Blocks (no job has run there yet); Gauntlet; Blueprints; FPVBuddy; Grover; Hobo; OpenBando | J. F. Sebastian Army (not on the base yet) |
| The project builds its screens with Bricks | NERV; Coordinator (only Bricks' styles, on the live index's own screen); Clay; Blueprints; FPVBuddy; Grover | Hobo (the package is installed, no page uses it yet; needs hobo:F-010-T02); OpenBando (the package is installed, no page uses it yet; needs openbando:F-060-T02) |
| The project uses shared logic from Blocks | NERV; Grover | — |
| Gauntlet tests the AI in the project | NERV; Clay; Blueprints; FPVBuddy; Grover; Hobo; OpenBando | — |
| NERV or Blueprints asks the project for data or an action | NERV to Blueprints; NERV to FPVBuddy; NERV to Grover; Blueprints to FPVBuddy (spare parts, only when its `bom_check` tool is called, which NERV is not allowed to do yet) | NERV to Hobo (Hobo's tools are ready, but not connected to NERV: Hobo first gets a background service, then the base registers it) |
| A drone in FPVBuddy names its design in Blueprints | FPVBuddy to Blueprints | — |
| Grover warns NERV, for example when a tank is low | — | Grover to NERV (Grover's alerts and NERV's polling are built, only not connected: the base has no alert source set, and no agent runs in the tent yet, grover:F-005-T04; needs nerv:F-122-T02) |
| Clay gives NERV its drawings and boards | — | Clay to NERV (needs nerv:F-175-T04) |
<!-- links:end -->

Links the picture does not show: Gauntlet for OpenBando's assistant works since 2026-12-22 (openbando:F-057); planned are OpenBando on Bricks (openbando:F-060) and FPVBuddy's battery reminders through NERV (nerv:F-101-T09).

## Project goals

> Owner-approved 2026-12-14 in chat, "ok goals, refresh" (`coordinator:F-028-T02`). Refreshed the same day from each repository's active records at `origin/main`; first drafted 2026-12-02 (`coordinator:F-028-T01`). The solution has twelve repositories: the eleven in `.solution.json` and the coordinator; 🧊 Blocks, created the same day, has no agreed goals yet. 👺 J. F. Sebastian Army joined on 2026-12-30 (`coordinator:F-070`); its three phases are in its README. IDs are each repository's own.

- **🦺 Harness (`project-harness`)**
  - UI reuse in every project: the shared library first when building, one drawing per thing, and a check that refuses a hand-built copy (`F-139`); an approved mock lives with its feature and every screen step is checked against it (`F-145`).
  - Records as JSON and built backlog views by default, each step naming its category, with the lander, push guard, archive and `work:close` defects fixed (`F-125`, `F-127`, `F-140`, `B-154`, `B-157`, `B-160`, `B-173`).
  - A new project starts as a working whole (Bricks shell, CI, a Gauntlet pack, its Coordinator entry), and the rule load stays under budget (`F-142`, `F-133`, `F-112`).
- **🚦 Coordinator (`coordinator`)**
  - A live index that keeps answering while it rebuilds, then phase 2 (IDs, derived step closing, decisions pending) and trends, so SOLUTION-DASHBOARD.md can retire (`B-030`, `F-034`, `F-043`, `F-033`).
  - Cross-repository contracts kept coherent: the producer-neutral alert contract, delivered end to end, and the shared component contract with 🧱 Bricks (`F-018`, `F-006`, `F-012`).
  - The cross-project audit and gap review on a cadence, and build ideas evaluated before they become work (`F-039`, `F-027`).
- **𖣂 NERV (`nerv`)**
  - The River: past, running and queued batches on one page, showing the work really running, readable on the phone (`F-181`, `B-368`, `B-338`, `B-343`, `B-361`).
  - The Coding page and API jobs: a coding job as a structured timeline with its run trace, web terminals, resumable coding work, and the Claude API credit spent on real API tests and a cheap-model queue before 23 Dec (`F-216`, `F-211`, `F-174`, `F-090`, `F-213`).
  - A reliable multi-base runtime that delivers module alerts: the watcher of the watcher, backups and restore drills, coordinator relocation, remote workers and the producer-neutral alert poller (`F-135`, `F-136`, `F-062`, `F-016`, `F-005`, `F-122`).
- **🧱 Bricks (`bricks`)**
  - `bx-river` and `bx-gantt` fast and correct for NERV's River and planner (`F-033`, `F-029`, `B-053`, `B-056`, `B-049`).
  - Parts on demand: data table fixes, trace, toolbar, activity timeline, usage meter and the browser terminal (`B-046`, `B-047`, `F-044`, `F-050`, `F-051`, `F-058`, `F-057`, `F-037`).
  - Adoption in every UI project, with the Blueprint theme and the board surface for 🏗️ Blueprints and 🗿 Clay (`F-006`–`F-009`, `F-043`, `F-053`, `F-054`).
- **🤖 Gauntlet (`gauntlet-protocol`)**
  - Packs that grade fairly: free-text by meaning, a passable tool-use pack, a `json-match` grader and a pack checked against a tool table (`B-006`, `B-009`, `F-032`, `F-033`).
  - New domains measured on the Mac: vision, image and mesh generation, drone CAD and aero design, with night runs and a model scout (`F-035`, `F-021`, `F-038`, `F-037`, `F-039`, `F-036`, `F-040`).
- **🪴 Grover (`grover`)**
  - The tent running for real: hardware bring-up, calibrated probes, pumps and the hub and agent on the Pi (`F-003`, `F-004`, `F-018`, `F-005`).
  - Alerts NERV delivers, with Grover's own notice when NERV stops reading them, and tested backups (`F-008`, `F-026`, `B-026`).
  - A 🧱 Bricks client with charts, the rig map and a phone web app (`F-020`, `F-029`, `F-015`, `F-019`).
- **🚁 FPVBuddy (`fpvbuddy`)**
  - The source of truth for fleet, spares and crashes, with MCP tools and the pre-flight check for NERV (`F-010`, `F-011`, `F-024`, `F-009`).
  - Storage reminders in the shared alert shape with their own fallback, backups and NERV's FPV data imported (`F-013`, `F-016`, `F-017`, `F-023`).
  - 🧱 Bricks screens and charts, and drones that point at their 🏗️ blueprint (`F-008`, `F-025`, `F-027`, `F-028`).
- **🗺️ Hobo (`hobo`)**
  - Places, trips and routing totals working again, with place search fixed (`B-001`, `F-002`–`F-004`, `F-007`).
  - What-if stop orders, A/B variants and sharing (`F-005`, `F-006`, `F-008`).
  - NERV read and approval-gated write tools over MCP, on 🧱 Bricks (`F-011`, `F-018`, `F-010`).
- **🏚️ OpenBando (`openbando`)**
  - Replays that match the video and the place: GPS projection, alignment, a stuck frame, automatic alignment (`B-018`, `B-017`, `B-045`, `F-041`).
  - Sites rebuilt from flight video as point clouds, exported as simulator worlds for 👺 J. F. Sebastian Army (`F-053`, `F-064`).
  - The move to 🧱 Bricks part by part, racing on real devices and a Gauntlet pack for the site-edit assistant (`F-060`, `F-059`, `F-009`, `F-057`).
- **🗿 Clay (`clay`)**
  - Page specs and mocks made of 🧱 Bricks parts with invented data, rendered and compared with the built page, each starting from a brief (`F-001`, `F-007`).
  - A drawing board, drawings and paper sketches turned into Bricks parts, and prompts for Misato and Claude to change a mock with the owner's approval (`F-002`, `F-003`, `F-004`).
  - Mocks for the trace view and 🏗️ Blueprints' page (`F-006`, `F-008`).
- **🏗️ Blueprints (`blueprints`)**
  - The format, a private data store and files by SHA-256, with AOS 5 v5.1 as the first blueprint and read tools over MCP (`F-001`, `F-002`, `F-003`).
  - The blueprint page, wiring and top view (`F-004`, `F-005`).
  - Code CAD, flying-wing aerodynamics, milled parts and the first fixed-wing draft, the Gremlin 640 mm plank (`F-006`–`F-009`).

## Components and contracts

| ID | Repository | Owns | Meets other components through |
|---|---|---|---|
| `nerv` | [voidbrain/nerv](https://github.com/voidbrain/nerv) | NERV Agency: local agent runtime, bases and nodes, dashboard, companion, packs | MCP client of Grover, FPVBuddy, Blueprints and the coordinator's live index; runs its own Gauntlet packs (`evals/gauntlet/`) with the vendored gauntlet-protocol package; harness consumer |
| `gauntlet-protocol` | [voidbrain/gauntlet-protocol](https://github.com/voidbrain/gauntlet-protocol) | Capability-scoped AI evaluation library and CLI, packs and evidence ledger | Its library, CLI, pack and ledger formats, vendored as a release tarball by nerv, fpvbuddy, grover, hobo, clay and blueprints; harness consumer |
| `project-harness` | [voidbrain/project-harness](https://github.com/voidbrain/project-harness) | The reusable harness template: rules, backlog tools, solution profile | Releases (tags `vX.Y.Z`) each component reconciles to; it never depends on them |
| `fpvbuddy` | [voidbrain/FPVBuddy](https://github.com/voidbrain/FPVBuddy) | FPV companion app (Angular): drones, batteries, spare parts, crashes and wiring | MCP tools used by NERV and, for spares, by blueprints (its [docs/mcp-tools.md](https://github.com/voidbrain/FPVBuddy/blob/main/docs/mcp-tools.md)); storage alerts in the [alert contract](#alert-contract)'s shape (`list_storage_alerts`, fpvbuddy:F-013), whose delivery by NERV is planned (nerv:F-101-T09); shared UI from bricks; harness consumer |
| `openbando` | [voidbrain/openbando](https://github.com/voidbrain/openbando) | OpenBando: browser app (Angular, Three.js, Leaflet) to build abandoned places in 3D from the map, replay real FPV flights from Betaflight Blackbox logs and DVR, fly a simulator and share | No contract recorded yet; harness consumer |
| `grover` | [voidbrain/Grover](https://github.com/voidbrain/Grover) | Grow-tent controller: hub, Pi agent, client | MCP tool surface used by NERV, alerts included (`grover_alerts`; tool table in Grover's `docs/DESIGN.md`, "NERV"; shape in the [alert contract](#alert-contract)); harness consumer |
| `hobo` | [voidbrain/hobo](https://github.com/voidbrain/hobo) | Hobo: trip planner (Angular, Leaflet, OpenRouteService): places, trips, routes and variants | MCP tools for NERV: places, trips and route totals, and writes that NERV must put before the owner (`server/mcp.ts`; hobo:F-011, hobo:F-018), not registered on the base yet; maps/geo a candidate shared package with openbando (hobo:F-012); shared UI from bricks planned (hobo:F-010-T02); harness consumer |
| `bricks` | [voidbrain/bricks](https://github.com/voidbrain/bricks) | 🧱 Bricks: shared Angular UI library `@voidbrain/bricks` (Angular 22): tokens (primitive → semantic → component), themes (base, plain, eva, simple, blueprint), foundations, components, patterns and the genUI surface catalogue. UI only: no domain logic, maps or routing | Its package, consumed by nerv, grover, fpvbuddy, clay and blueprints, hobo and openbando planned (coordinator:F-012); the genUI contract keeps nerv's `shared/surface.ts` version 1 (component ids, schemas, validation); published on public npm with trusted publishing (bricks:F-004; 0.40.0 on 2026-12-22); harness consumer |
| `clay` | [voidbrain/Clay](https://github.com/voidbrain/Clay) | 🗿 Clay: page specs, mocks and boards drawn with Bricks' parts | An MCP server that reads and edits specs and boards by checked operations (its README, "MCP server"); `@voidbrain/clay`, not published yet; its page in NERV is planned (nerv:F-175-T04); harness consumer |
| `blueprints` | [voidbrain/Blueprints](https://github.com/voidbrain/Blueprints) | 🏗️ Blueprints: the format of a versioned design (parts list, part files, wiring, notes), its validator and MCP server; the designs themselves are private data | MCP tools used by NERV (its [README](https://github.com/voidbrain/Blueprints/blob/main/README.md#the-mcp-server)); reads FPVBuddy's `list_spares`; harness consumer |
| `blocks` | [voidbrain/blocks](https://github.com/voidbrain/blocks) | 🧊 Blocks: shared logic, one package per domain; today `@voidbrain/web-push` | Its packages on public npm, imported by nerv and grover; harness consumer |
| `jf-sebastian-army` | [voidbrain/jf-sebastian-army](https://github.com/voidbrain/jf-sebastian-army) | 👺 J. F. Sebastian Army: the bots' models, worlds, controllers and pass checks in simulation; no real robot before phase 2 | Nothing yet; planned: a robot's design read from Blueprints, MCP tools for NERV (jf-sebastian-army:F-004); harness consumer |

Which domains each component covers, and which ones two or more share, is in the [domain map](DOMAINS.md). Where durable data lives, how each store is backed up today and which stores are rebuildable caches are in the [backups and redundancy inventory](BACKUPS.md) (`coordinator:F-021-T01`). Which credential each component holds, where it is kept and how to revoke it is in the [credentials inventory](CREDENTIALS.md) (`coordinator:F-021-T02`).

Screens are owned by their project; NERV integrates via MCP: surface cards (🧱 bricks surfaces) and MCP Apps/links; no duplicate views (owner decision 2026-11-25; details in the [domain map](DOMAINS.md#the-rule-for-screens)). A project that NERV shows publishes MCP tools returning surface-typed data, and an MCP Apps page or a link for full screens.

Contracts are owned by the component that publishes them; this table links, it does not copy. A change to a published surface is announced in the publisher's backlog and, when a consumer must follow, recorded here as a coordination record with `Components` links.

### Version compatibility

This table says what must agree and where each project pins it. It types no version: read the value in the file named in "Pinned by" on each repository's `main`, or through the live index's `work_graph` and sources tools; `npm run check:solution` checks the links, and `test/solution-versions.test.mjs` refuses a "read <date>" or "latest v…" figure in this page.

| Consumer | Depends on | Pinned by |
|---|---|---|
| Every component | project-harness release | `version` in its `.harness.json` on `main`; the latest is project-harness's newest release tag |
| nerv | Grover hub MCP tools | Grover's MCP tool names and `PROTOCOL_VERSION` (MQTT, inside Grover) |
| nerv (nerv:F-147), agents on the base | coordinator live index MCP tools | the tool names and `version` 1 in the [live index contract](#live-index-contract) (coordinator:F-024-T04) |
| Every UI component (nerv, grover `apps/client`, fpvbuddy, hobo, openbando) and bricks | Angular 22, the one major for the solution (coordinator:F-012-T01) | `@angular/core` in each `package.json` on `main` (nerv's root `package.json` builds `web/src`; grover's is `apps/client`). A new major moves every UI component together, as a coordination record here |
| nerv, fpvbuddy, grover, hobo, clay, blueprints | gauntlet-protocol | the vendored package `@voidbrain/gauntlet-protocol` (`vendor/voidbrain-gauntlet-protocol-<version>.tgz`, not on the npm registry); the latest is gauntlet-protocol's newest tag. NERV's domain-pack cases (nerv:F-120) need at least v0.11.0; the first acceptance run (coordinator:F-007-T02) is NERV's [F-126-T02 report](https://github.com/voidbrain/nerv/blob/8682a92/docs/evaluations/2026-11-26-f126-t02-gemma4-26b-gauntlet.md) on 0.11.1 |
| nerv, grover `apps/client`, fpvbuddy, clay, blueprints (coordinator:F-012-T05) | 🧱 bricks, `@voidbrain/bricks` | `@voidbrain/bricks` in each `package.json` on `main`; whether hobo and openbando depend on it is in their own `package.json` (hobo:F-010-T02, openbando:F-060); one release for all: coordinator:F-012-T06 |
| nerv, grover `apps/hub` | 🧊 blocks, `@voidbrain/web-push` | `@voidbrain/web-push` in each `package.json` on `main` |

The pinned values above are a dated reading, not live status; the owning repositories are authoritative.

### Design tokens

The shared design tokens are 🧱 Bricks' CSS custom properties (coordinator:F-012-T02), as nerv's [style guide](https://github.com/voidbrain/nerv/blob/main/docs/STYLE-GUIDE.md) says ("🧱 bricks is the source of tokens and shared components"): three layers in `projects/bricks/styles/tokens.css` and `styles/themes/*.css`. Primitive scales (`--bx-space-1…8` on a 4 px grid, `--bx-font-size-xs…2xl` 11–23 px, `--bx-radius-0/sm/md/lg` 0/3/6/8 px, `--bx-font-sans`, `--bx-font-mono`, motion) are never read by a component; every theme defines every semantic token below; component tokens (`--bx-card-…`, `--bx-control-…`) read semantic ones only. A project restyles by a theme (`[data-bx-theme='<name>']`) or, on one wrapper, by mapping its own tokens onto the semantic ones (`data-bx-host`, bricks:B-037); it never writes a literal colour in a component.

| Semantic token | Use | Bricks `base` (light) | Bricks `eva` (dark) | nerv workspace | grover (light · dark) | fpvbuddy today |
|---|---|---|---|---|---|---|
| `--bx-surface` | page background | `#f4f5f7` | `#050508` | `--panel` | `#f4f6f3` · `#0f1411` | `--color-surface` `#121416` |
| `--bx-surface-raised` | cards, panels | `#ffffff` | `#0d0d12` | `--panel2` | `#ffffff` · `#161d18` | `--color-surface-container` `#1e2022` |
| `--bx-surface-sunken` | fields, stat tiles | `#f7f8fa` | `#09090d` | `--bg` | `#f8faf7` · `#1b241e` | `--color-surface-container-lowest` `#0c0e10` |
| `--bx-border` | lines and outlines | `#d8dde8` | the hue at 40 % | `--border` (`--line`) | `#d9e0d6` · `#2a352d` | `--color-outline-variant` `#404753` |
| `--bx-text` | body text | `#1a1d26` | the hue's tint | `--text` | `#17201a` · `#e6ede7` | `--color-on-surface` `#e2e2e5` |
| `--bx-text-muted` | labels, meta lines | `#5c657a` | the hue's soft shade | `--muted` | `#56635a` · `#9aa89e` | `--color-on-surface-variant` `#c0c7d5` |
| `--bx-accent` | actions, selection | `#1d5fd1` (or the accent hue) | the accent hue | `--accent` | `#2f7d4f` · `#5cc285` | `--color-primary` `#a3c9ff` |
| `--bx-on-accent` | text on the accent | `#ffffff` | `#000000` | `--brand-fg` | `#ffffff` · `#0b1a10` | `--color-on-primary` `#00315d` |
| `--bx-focus` | focus ring | as accent | as accent | `--accent` | as accent | as accent |
| `--bx-ok` | success | `#166534` | `#22c55e` | `--ok` | `#2f7d4f` · `#5cc285` | `--color-secondary` `#78dc77` (nearest) |
| `--bx-warn` | attention | `#a15c07` | `#ffcc00` | `--warn` | `#a86400` · `#e3a44a` | `#ffb3ae` |
| `--bx-danger` | failure, alert | `#b91c1c` | `#ff0033` | `--danger` | `#b3261e` · `#f2867d` | `--color-error` `#ffb4ab` |
| `--bx-info` | information | `#0369a1` | `#00aaff` | none | `#1f6391` · `#7cc0ea` | `#1493ff` |
| `--bx-font` | text face | `--bx-font-sans` | `'Share Tech Mono'`, mono | Arial, Helvetica (`web/src/styles.css`) | `'Inter'`, sans | `'Inter Variable'`, `'Space Grotesk Variable'` headlines |
| `--bx-radius` | corners | 8 px | 0 | Bricks' theme (Simple rounded, Eva square) | 10 px (badges 999 px) | 4 px (badges 2 px) |

Read 2026-12-14 from each repository's `main` at the commit the live index holds: bricks v0.32.0 (`styles/themes/base.css`, `eva.css`); nerv's workspace tokens (`src/dashboard-theme.ts`, bound by `ThemeService`; the old page's `web/src/styles.css`) and its per-wrapper maps (for example `web/src/group-panel.ts`), its Eva · Dark · Orange theme equal to `:root`, all 24 theme combinations computed by `palette()` and kept equal by `test/dashboard-theme.test.ts`; grover `apps/client/src/grover-theme.css` (a full Bricks theme, light and dark by `prefers-color-scheme`, loaded between Bricks' `tokens.css` and `foundations.css`); fpvbuddy `src/fpvbuddy-theme.css` (a Bricks theme, dark only, which Tailwind's `--color-…` roles read; read again 2026-12-22). A dated reading, not live status.

Differences for the owner (coordinator:F-012-T02):

- **fpvbuddy** has its own Bricks theme since fpvbuddy:F-008-T02 (`[data-bx-theme='fpvbuddy']` in `src/fpvbuddy-theme.css`), dark only, with every semantic token above and some of its own (`--fb-*`) that Bricks has no name for; it pins `@voidbrain/bricks` in its `package.json`.
- **grover** follows the contract with its own values: a green accent, `'Inter'`, 10 px corners and pill badges, and two local extras (`--gr-radius-lg` 16 px, `--gr-space-10` 2.5 rem) outside Bricks' scales.
- **nerv** maps its workspace tokens onto `--bx-*` on each wrapper that hosts a Bricks component, not once per theme, and has no info colour; its own text face (Arial) differs from both Bricks themes.

### Shared components

Which components the UI projects really repeat, now that nerv:F-130 has migrated NERV's dashboard (Health in nerv:F-130-T02, the approvals in nerv:F-130-T05, Coming up in nerv:F-130-T09), and the 🧱 Bricks component each one uses (coordinator:F-012-T03). A component one project uses alone is left out: it stays that project's own. Bricks owns each component's code; this table names the inputs, outputs and tokens the projects agree on, and Bricks' own documentation stays authoritative.

| Component | NERV today | Grover today | FPVBuddy today | Bricks | Inputs | Outputs and slots | Tokens |
|---|---|---|---|---|---|---|---|
| Status row: a thing, its state in words, a tone, its actions | Health rows (`web/src/health-panel.ts`, `HealthRow` in `src/health-view.ts`: `label`, `text`, `tone` `ok`·`warn`·`danger`·`muted`, Update now on the update row), its own `<dl>` markup | the room's agent line, online or offline (`apps/client/src/app/room/room-card.html`), its own markup: a dot and one label, no actions, so a weak example; NERV and FPVBuddy show the repeat | battery rows with a status rail, grouped by state (`src/app/pages/batteries`, static markup today; mapped to `BxStatusRow` / `BxListRow` in fpvbuddy's `docs/STYLE-GUIDE.md`, fpvbuddy:F-008-T01) | `bx-status-row` | `label` (required), `status` (required: the state in words), `tone` `accent`·`ok`·`warn`·`danger`·`info`·`neutral` (default `neutral`; nerv's `muted` is `neutral`), `detail` | no output; actions in `[bx-status-row-actions]`, which the consumer handles | `--bx-status-row-gap`, and through `bx-list-row` and `bx-badge` their component tokens (`--bx-list-row-*`, the badge's) on `--bx-ok`, `--bx-warn`, `--bx-danger`, `--bx-info`, `--bx-accent`, `--bx-on-accent`, `--bx-text`, `--bx-text-muted`, `--bx-border` |
| Card: a raised panel with a heading and a meta slot | every workspace panel (`nerv-panel` in `web/src/ui.ts`: `heading`, `headingId`, `[panel-meta]`) | the room card (`room-card.html`, a `<section>` with its own header) | header, LLM and vision panels (mapped to a card in fpvbuddy:F-008-T01) | `bx-card` | `heading` or `label`, `headingLevel` 2–6, `headingId`, `fill` | `[bx-card-meta]` slot; `bx-card-grow` child | component tokens `--bx-card-bg`, `-fg`, `-border`, `-title`, `-header-bg`, `-header-fg`, on `--bx-surface-raised`, `--bx-text`, `--bx-text-muted`, `--bx-border` |
| Stat tile: a label, a value as text, a detail line | the glance strip (`web/src/dashboard/shell.ts`, already `bx-stat`) | probe and tank tiles (`room-card.html`: name, value and unit, target range, age, health `low`·`high`·`stale`, a link to the probe and a Read button), its own markup. `bx-stat` has no tone input and no action slot (NERV puts its tone on a wrapper): a gap for grover:F-020 to raise with Bricks | none | `bx-stat` | `label`, `value` (required; the project formats numbers and units), `detail` | none | component tokens `--bx-stat-bg`, `-fg`, `-muted`, `-border`, on `--bx-surface-sunken`, `--bx-text`, `--bx-text-muted`, `--bx-border` |

Left out, with the reason:

- **Approval card.** Only NERV draws approvals (`web/src/needs-panel.ts`, `NeedCard` in `src/needs-view.ts`: tool, arguments, pattern, effect, Sync Ratio, the MAGI votes, why it stopped, expiry; Approve, Edit, Reject and Use fix; grouped memory facts). Grover's and FPVBuddy's approval-gated MCP tools reach the owner through NERV's card, not a screen of their own. Bricks' `bx-approval-card` (`heading`, `effect`, `approveLabel`, `rejectLabel`; outputs `approved`, `rejected`) is Bricks' own component; NERV's card does not use it today, as it needs Edit, Use fix and groups, which the Bricks card does not offer; NERV's own UI families map (`docs/design/ui-families.md`) plans the move to `bx-approval-card`, an open owner question in nerv:F-178-T06, so this is today's reading, not a decision.
- **Battery and fleet views.** By the owner's decision of 2026-11-25 (fpvbuddy:F-008-T07) they are FPVBuddy's screens, not a shared component: NERV shows FPV data as surface cards and pages over FPVBuddy's MCP tools (fpvbuddy:F-009, nerv:F-101-T06), and retires its own FPV views (nerv:F-101-T07). The data they show:
  - Batteries: NERV's `nerv-battery-cards` (`web/src/battery-cards.ts`, shown only while the fpvbuddy module is on, from NERV's own `/api/batteries`) takes `BatteryCardItem`, the same fields as FPVBuddy's `BatteryDashboardCard` (`src/fpv-core/battery-health.ts`) plus `photos`: `packNumber`, `series`, `label`, `brand`, `batteryType`, `cellCount`, `capacityMah`, `currentState` (`charged`·`discharged`·`stored`), `cycles`, `lastResistance` (mΩ per cell, when, at which cycle), `resistanceDueAt`, `resistanceOverdue` and its reasons (`days`·`cycles`), `storageReminderActive`, `healthStatus` (`no_records`·`healthy`·`warning`·`strong_warning`·`retire`). FPVBuddy's batteries page is static markup grouped by state; storage reminders follow the [alert contract](#alert-contract).
  - Fleet: NERV has no fleet screen (the `nerv fleet` command lists drones, parts and spares from `src/fleet.ts`); FPVBuddy holds drones (`DroneRecord`: name, frame, colour, notes), their parts (`DronePartRecord`: category, position, model, `installed`·`damaged`·`removed`), models and spares by place (`src/fpv-core/fleet-storage.ts`), with no fleet screen yet (its drones and warehouse screens are fpvbuddy:F-011-T04).

Read 2026-12-14 from each repository's `main` at the commit the live index holds: nerv `5ef41ab`, grover `be2962b`, fpvbuddy `adf6a7f`, bricks `b9948b0` (package 0.33.0, 64 commits past the v0.33.0 tag). A dated reading, not live status. Adopting the Bricks component where a project still draws its own is that project's adoption record (nerv:F-130, grover:F-020, fpvbuddy:F-008), checked in coordinator:F-012-T06.

## Live index contract

The coordinator's live index (coordinator:F-024, F-026, F-034) answers these read tools and `reserve_id` over MCP, streamable HTTP, at `http://127.0.0.1:7380/mcp` on the base that runs it (today NERV-01; `serve --port` changes the port). Loopback only, no session; a browser page from another origin is refused. Every request carries the index's token (coordinator:B-031): `Authorization: Bearer <token>` (the scheme in any case); the screen in a browser also takes it once as `/?token=<token>`, answered `303` to `/` with an `index_token` cookie (HttpOnly, SameSite=Strict), which the screen then accepts (`/mcp` does not); without it, or with a wrong one, the answer is `401` with `WWW-Authenticate: Bearer`. The token is made by the first `serve` in `<data>/index-token` (mode 600; default `~/.coordinator-index/index-token`), outside every NERV job's sandbox allow list; NERV keeps a copy in its private key store (`nerv tools token coordinator`, nerv:F-229) and the owner's Claude Code reads the file through a headers helper ([install page](live-index-install.md), section 7). Published by `src/read-tools.mjs`, `src/work-graph.mjs`, `src/reservations.mjs` and `src/mcp.mjs` here (coordinator:F-024-T04, F-026-T03, F-034-T01); NERV's card (nerv:F-147-T01, F-160-T01) is its first consumer.

| Tool | Input | Output (`structuredContent`; the same JSON as the text content) |
|---|---|---|
| `record_lookup` | `ref`: `repo:ID`, a record or a step (`nerv:F-147`, `coordinator:F-024-T04`) | `item`: the record or step, or `null` when the repository has no such ID; a record also lists its `steps` |
| `record_document` | `ref`: `repo:ID`, a record or a step | `document`: `kind` (`record` or `step`), `format` (`markdown` or `json`), `text` (the record's own file or its section of a ledger or archive; the step's JSON), `truncated` (text cut at 24,000 characters), `source` (file, commit, link); `null` when the repository has no such ID. Read from the index's local clone (`<data>/clones/<repo>.git`) at the cached commit; one document per call, so the answer stays under NERV's 32 KB limit (coordinator:F-031) |
| `waiting_on_me` | none | `steps`: open owner steps (`ownerKind` `procedure`, `decision` or `both`) whose prerequisites are all done (closed or verified), across every repository |
| `blocked_by` | `ref`: `repo:ID` | `items`: open records and steps whose prerequisites name it (bare in its own repository, `repo:ID` elsewhere) |
| `work_graph` | optional `repo`, `lane`, `area` (lowercase kebab labels, ≤40 chars), `target` (`repo:ID`), `part` (`open` or `done`), `cursor` (`repo:ID`, needs `part`) | `nodes` (with `lane`, `runner`, `areas`, `macroArea` (the solution macro-area of the node's first area, from `docs/macro-areas.json`: an entry per `repo:area`, else the repository's; null without one, reported in `problems`), `category` (the step's kind of work, project-harness F-127; null when unset; `owner-check`, `purchase` and `hardware` put the step in the owner lane), `agentReady` (available, not the owner's, and code, docs, research or unset; F-033-T30), `claim` (the active claim on the project's `harness/claims-v1` branch: `owner`, `branch`, `since`, `expires`; null when none; F-033-T30), `area` (the first tag, `misc` when untagged) `areaRank` (its place in the area order, F-035), `placement` (1…: Now pins, then area by area with the positions in `docs/solution-positions.json`, then the rest; F-035-T06; work with no position, in an area or after them, by priority: its `rank` in the solution order (unranked last), then dependency order, then ID; B-012; then every open blocker moves to just before the first open step that waits on it, whatever its area, Now pins included; B-020) and `pinned`, `remainingHours` (0 for an implemented step, which only waits for verification and never holds back what depends on it; F-033-T18), `estimate`, `firstHours` (the step's first agent hours: its `effort.baselineAgentHours`, else the first in its git history; closing sets the hours left to 0; null when it never had any), `actualHours` (its `effort.actualAgentHours`; null when none is recorded), `hoursFrom` (`samples` when its hours come from closed steps like it, as NERV's estimator writes in the basis, nerv:F-258-T10; else null; B-053-T02), `hoursRecount` (with `hoursFrom` `samples`: `on`, the first day its hours were counted that way, and `before`, its hours left until then, null when it had none; else null; B-053-T03), `slack`, `earliestStart` (hours of unfinished work on the longest chain of prerequisites, 0 when it can start now, null when done or in a cycle) and `earliestStartAtLeast` (a prerequisite has no estimate; F-033-T12), `onCriticalPath`, `state`, `prs` (`number`, `state`, `ci`, as on the other tools' items; F-033-T13), `implementedOn` and `closedOn` (the day, `YYYY-MM-DD` in the index host's time zone, a step first read implemented or closed on the default branch, or left the tasks folder for the archive; from git history at the cached commit, first parent only, rebuilt on every refresh; null when unknown, not yet, or for a record node or a remote read; F-033-T28); besides the open work and the done prerequisites, the steps closed in the last 7 days (today and the 6 days before, in the index host's time zone) are `done` nodes even when nothing depends on them, a step archived meanwhile drawn from the task file it last had; they add no edges and no hours and the filters apply to them (F-033-T29), `source`, `dependsOn`, `unlocks`, `mustFollow`, `mustPrecede`), `edges`, `criticalPath`, `totalHours`, `partial`, `gaps`, `problems`, `facets`, `sourceProblems`, `repos` (each repository's `id`, `emoji` (null when the manifest has none) and `label`, from `.solution.json`, the coordinator first; F-033-T11), and `goal` (when `target` is given). Definitions: [work-graph.md](decisions/work-graph.md). B-030-T02: with `part`, one part only, in pages of at most 1000 nodes by id: `open` every node not done, `done` the done nodes; the page adds `part`, `total` (the part's nodes) and `nextCursor` (`null` on the last page; pass it back as `cursor`); its `edges` are those into its nodes (none in the done part), each with `met` (its prerequisite is done) and, when met, the prerequisite's `title`; `records` come on the first open page only; critical path, slack and states are computed on the whole graph; a rebuild between pages can move a node between parts, so a reader whose `updated` changed starts again. B-030-T04: without `part` the answer is the `open` part's first page; the whole graph never comes at once |
| `work_stats` | optional `repo` (lowercase kebab label), `days` (integer 1–92, default 28) | `days`, `since` (date), `records` (`{repo: {status: [open record ids]}}`, records with steps included), `steps` (`{repo: {status: count}}`, open steps), `merged` (`{repo: {from, daily: {date: n}, weekly: {Monday: n}}}`, UTC; `from` is the oldest merge the index has seen: merges come from the PR list the poller already fetches, kept across polls, so history starts when the index first saw them). F-029-T03: `node src/cli.mjs backfill-merged [--data <dir>] [--days 92]` reads each repository's closed-PR history once (100 per page, at most 10 pages per repository, stopping at the cutoff) with the same token file, stops cleanly below 1,000 remaining API calls and adds nothing when run twice; run it with the live index stopped, since a rebuild replaces the cache file. About 3 KB unfiltered on 2026-12-02 (F-029). |
| `trend_stats` | optional `repo` (lowercase kebab label), `weeks` (a positive integer, default 12, or `all`) | `weeks`, `since` (the first Monday in range, `null` for all), `repos` (`{repo: {from, weekly}}`). `weekly` is keyed by ISO week (its Monday, UTC): `steps` (steps closed that week, in the week of their last close; a step reopened since is out; an archived one counts), `hours` (their baseline agent hours), `unestimated` (closed steps without a baseline), `accuracy` (median of actual against baseline, over steps that recorded an actual), `prs` (merged) and `leadHours` (median open-to-merge hours, PRs with a created time), `ci` (`main`: push runs on the default branch, `prs`: pull_request runs, `failed`: the share of finished ones that failed, timed out or failed to start, `reruns`: runs past their first attempt). A week or a field with no data is absent, never zero. `from` is where each series starts (`steps`, `actual`, `prs`, `lead`, `ci`): history from git for steps, from the poller and the merged backfill for PRs (`lead` from F-043-T04 on), from the poller for CI (the runs it saw since F-043-T04). Read from the cache only (F-043-T04's store); no new GitHub request. F-043-T03 adds to each repository `audits` (each audit in range, from `docs/audits/*.audit.json` in the local clone at the cached commit: `date`, `kind`, `report`, `areas` by result (`checked`, `blocked`, `not-applicable`), `findings`: `count` (the manifest's findings list, 🦺 Harness F-134, when present, else the report table's rows), `from` (`manifest` or `report`), `byClass` from the report's findings table, its Class or Classification cell matched by its words, first match wins: hypothesis or clue → `other`, bug or defect → `confirmed bug`, incomplete or missing → `incomplete agreed work`, documentation → `documentation`, drift → `drift`, annotation or context → `annotation`, anything else → `other`) and `due` (when `.harness.json` enforces the audit: each `{due, landed, areas}` where an area went past `audit.days` after its last manifest before a later one covered it, `landed` null while it is still due; a blocked area never goes due, as `check:audits` reads it). Both are `null` for a repository without a local clone. F-043-T02: `events`, oldest first, the solution's dated changes in range (`date`, `repo` or `all`, `kind`: rule, format, process, release or tool, `title`, `link`, `source`): this repository's `docs/solution-events.json` (checked by `npm test`), each project-harness `v*` tag and each commit that changed a project's `.harness.json` version ("Adopts Harness x") and (F-043-T05) each closed step that carries `marks` (project-harness F-138: `kind` and `label`), dated the day it last closed, with the step (`repo:ID`) as `source` and its task file as `link` (null once archived), from the local clones at their indexed commits; a `repo` filter keeps its own and the `all` ones; `eventProblems` names a malformed or unreadable events file, whose entries are then left out, and a step whose `marks` has the wrong shape. |
| `solution_order` | none | `items` in rank order: `rank`, `ref`, `note`, `known` (a backlog holds it), `kind`, `title`, `status`, `source`; `problem` names a malformed order file; `source` is the order file at the cached commit (F-032); `queues` (each queue's refs in order) and `parked` (refs) from `docs/solution-positions.json`, beside `now` and `areas`, where a ref sits in one queue or parked, never both; `work_graph` nodes carry them as `queue` and `parked` (F-040-T03) |
| `solution_areas` | none | `items` in the solution's area order (`docs/solution-areas.json`): `rank`, `ref` (`repo:area`), `note`, `known`, `title`, `scope`, `acceptance`, `done`, `implemented` (implemented steps waiting for verification, B-021), `open` (the rest), `hoursLeft` (work_graph's remaining hours of the area's steps not done: none for an implemented step, B-021); `unordered`: areas a project lists that the order leaves out; `problems`: malformed files, step tags not in the project's `docs/areas.json`, order items that are no area, areas missing from the order (F-035) |
| `runway` | none | `runway`: per repository `repo`, `agentHours` (agent work that can run before it reaches a block), `atLeast` and `unestimated` (steps with no estimate), `blocks` (the blocks the rest reaches) and `unblockOwnerHours` (owner hours that unblock the next layer); `nothingToDo`: the repositories with nothing to do and why (F-033-T08) |
| `gap_review` | none | `gaps`: proposals only, each `kind`, `where`, `evidence`, `proposal` (names the repository that would own the fix): a prerequisite missing or in an unreadable source, an open record with no next step, open steps without an estimate, an order item no backlog holds, a project behind its template's latest release, and (F-033-T14, read from the index's local clones at the cached commit) a cross-repository need with no counterpart (a text heuristic), a step that still waits on done work, and the owner's turn without a page; and (F-033-T17) the shared-asset kinds, read from the same clones: the shared UI library not used, shared logic bypassed, model-facing work without an evaluation case, and an invalid shared-asset declaration. The shared assets and each component's skips, each with its reason, are declared in `.solution.json` `sharedAssets` (owner decision F-033-T26, option A). A logic asset is declared once 🧊 blocks is in the manifest; `notServed`: the repositories whose record text could not be read (no local clone, or an authored ledger), each with the reason, so their text kinds are unknown, never none |
| `project_links` | `project` (a project id of the solution) | What the project gives and takes (coordinator:F-061-T07), from [links.json](design/ecosystem/links.json) at the cached commit: `text` (short, with the file's notes, and what does not work yet), `gives` (each `to`, the projects one kind of link reaches, `meaning`, `works`, and `needs` when the file names a step), `takes` (the same with `from`), `source`. Who is asked for data is who gives it. A link that is only planned may be missing: the file holds the picture's links. Anything but a known project id is an error that lists the known ids, and an invalid or missing links file is an error, never "no links" |
| `project_health` | none | `projects`: each `repo`, `harnessVersion`, `lastAudit`, `latestRelease` (of the template it follows), `bricksVersion` (F-033-T31: its `package.json` dependency on `@voidbrain/bricks` as written, `null` when it has none), and `reviews`: each `kind` (audit, maintenance, token, architecture, skills…), `last` (newest evidence date), `days`, `due`, `overdue` and `result`, the repository path of the document its last run wrote (the audit report, the review page, the maintenance review: the newest of `docs/agents/maintenance-review.json` and the files in `docs/agents/maintenance-reviews/`, F-065), `null` when none (F-033-T16; a cache built before it has no `result`, so a consumer treats it as absent); and `activities` (F-033-T20): the periodic activities beyond the reviews, each `kind`, `trigger` (`event` for one the template gives no interval), `last`, `next`, `state` (fine, due, overdue, never run, unknown) and `evidence` (a repository path or URL, `null` when none). It lists now the rule review (`last` from the newest maintenance review with a rule outcome), the behaviour checks (when `behaviour.runner` is set; their runs are local, so `unknown`), coverage (when `coverage.summary` is set: `last` is the day `docs/agents/coverage.json` last changed) and estimate calibration (when `workItems.estimation` is set: `last` is its `since`, the last re-estimation day, `state` is `due` when `work-items calibrate` would say so on the closed steps, with its `reasons`), work-usage measurement (F-033-T22, when `workUsage.enabled`: `last` is the newest job the private local ledger holds under the repository's id or owner/name, only its start day read; `never run` when it holds none, `unknown` when it cannot be read) and backlog freshness (B-028-T01: for a project with `docs/work/tasks` files, the sweep debt: `behind.steps` the steps implemented whose named PRs all merged and are not closed, each dated by its last merged PR (the one that finished it), `behind.prs` those finishing PRs, `behind.since` the oldest such day, `evidence` the tasks folder, `last` the day it last changed; `due` under `freshness.backlogPRs` and `backlogDays`, `overdue` at either, `unknown` when a task file or the history cannot be read; otherwise, when the project keeps `docs/BACKLOG.md` or `workItems.enabled`: `last` is the backlog header's day, from `docs/BACKLOG.md` or else the newest reconciliation-log entry; `behind` lists the `prs` merged on the first-parent line since the header's commit and the `commits` with no PR, as check:freshness reads them, records-only merges exempt; `due` while under `freshness.backlogPRs` and `backlogDays`, `overdue` at either or with a commit that has no PR); and, read from GitHub by the live service's clone build (F-033-T23; a rebuild from local checkouts has none), `ci` (each workflow's newest completed push run on the default branch; `overdue` with the names in `failing` when one failed), `flaky-tests` (`reruns` among the newest `runs`, at most 20; `due` when any), `scheduled-workflows` (when a workflow file has a cron: each in `workflows` with `path`, `days` from its cron (31, 7 or 1), `last`, `conclusion` and `state`, `overdue` when its newest run failed or is more than a day past its interval; `last` is the oldest of them) and `security-alerts` (open `codeScanning` and `dependabot` alert counts, 100 meaning 100 or more; `due` when any; `unknown` when the token cannot read either), and (F-033-T24) `dependency-currency` (the open Dependabot PRs: `openPrs` and the `oldest` one's day; `due` when any) and `housekeeping` (`branches`: merged PR branches still on the remote at the merged commit; `due` when any). At answer time each project with `activities` also gets `owner-queue` (F-033-T24): `waiting` (the owner steps `waiting_on_me` lists for it), `last` and `oldestDays` from the oldest one's first merged PR, `undated` (those no merged PR names) and `evidence` (that step's file); `due` when any waits. The answer also carries one `solution` row (F-033-T25): `repo` (the coordinator, `null` when its row is unknown) and `activities` in the same shape: `order-age` (`last` is the day `docs/solution-order.json` last changed, with its age in `days`), `contract-versions` (`contracts`: each `consumer`, `dependsOn` and `pinnedBy` row of this page's Version compatibility table, `last` the day this page last changed), `cross-project-audit` (the newest `docs/audits/<date>…cross-project…` report), all three `unknown` when the coordinator's row cannot be read, then `gap-review` (the count of `gap_review`'s `gaps`, `due` when any) and `snapshot-age` (`hours` since the oldest repository time in `updated`, `overdue` from 24, with `repos` naming every repository that old; `snapshot` itself stays the newest time, B-054-T02). It also carries `latestBricks` (F-033-T31): the newest `vX.Y.Z` tag of the `bricks` source, read from its clone (the clone fetches `v*` tags) or local checkout at its cached commit, `null` when unknown. A file's day needs history: a shallow clone dates none, so it reads `unknown` (coordinator:B-014). Missing evidence reads `unknown`, never fine, and a cache built before it has no `activities`; null when unknown or read from another commit |
| `search` | `query` (2–200 characters), optional `limit` (1–200, default 50), `kinds` (any of `records`, `steps`, `areas`, `ideas`; default all) and `fields` (any of `id`, `title`, `description`; default all) | `hits`: each `ref` (repo:ID, repo:area, or repo:ideas/<file> for an idea), `kind` (record, step, area or idea), `title`, `snippet` (the first line holding every word, else the first holding one), and `area`, `remainingHours` and `state` (`ready`, `to verify`, `waiting`, `blocked`, `done`) as `work_graph` gives them (a record with steps: its first step's area, its open steps' hours, its most advanced step's state; an area: its open work's hours, no state; null when the graph has no node). An item matches when it holds every word of the query on its own, in any order, each where a word of its text starts (`wing` finds wing and wing-span, never showing), case and punctuation ignored (`order json` finds `order.json`), and every phrase in double quotes as written, its words next to each other in that order (`"fixed wing"`, B-015); areas match by title. A query made only of IDs (`F-036-T02, nerv:F-169`; spaces, commas or semicolons between; a bare ID in every repository) lists each item in that order, closed ones included. An idea is every indexed repository's `docs/ideas/*.md` but its README: its title is the first heading, its hit also lists `records`, the IDs it names (such as `F-027-T02`), and it has no area, hours or state (F-036-T03). From every repository's open records and steps and its ideas at the commit the index read; `truncated` when the limit cut them; `skipped` lists repositories with no clone or commit, or one git could not read (F-036-T01, F-036-T02, for 𖣂 NERV:F-169) |
| `reserve_id` | `repo` (a repository id of `.solution.json`), `kind` (`B` or `F`), `branch` (valid branch name, ≤200 chars), `request` (caller id for retries, 8–100 chars) | `repo`, `id` (`B-NNN` or `F-NNN`), `branch`, `request`, `expires` (ISO time, 72 hours ahead). The only MCP tool that writes, and only number reservations in its own store (`<data>/reservations.sqlite`), never to the cache or git: picks one past the highest on `main`, in ledger and archive headings, on branches pushed in the last 30 days and in unexpired reservations (at most 20 unexpired per repository); the same `request` returns the same reservation (coordinator:F-034-T01) |

Every read-tool answer carries `version` (1; a consumer refuses a major version it does not know), `snapshot` (the newest repository time in `updated`, ISO time, or `null` when none), `updated` (one `{ repo, at, error }` entry per repository in the cache: `at` is the newer of its `read_at` and its last successful `fetched_at`, or `null`; `error` is its last failed-fetch reason, or `null`) and `unknown` (repositories the index could not read, with the reason: their work is unknown, never none). Every item carries `kind` (`record` or `step`), `repo`, `id`, `title`, `status`, `dependsOn`, `prs` (`number`, `state`, `ci`) and `source` (`repo`, `file`, `commit`, and `url`, the file on GitHub at that commit). A step adds `parent`, `ownerKind`, `agentHours` and `ownerHours`; a record adds `priority`, `humanAction`, `next` and `archived`. A bad `ref`, a repository not in the index, an unreadable one and a cache not built yet answer `isError: true` with the reason. Every read tool is annotated `readOnlyHint: true`, `destructiveHint: false` and writes nothing; `reserve_id` is annotated `readOnlyHint: false`, `destructiveHint: false`, `idempotentHint: true` and writes only number reservations in its own store (`<data>/reservations.sqlite`), never to the cache or git. Outside MCP, with a separate write token, the service opens at most one daily closing pull request per repository and never merges it (coordinator:F-034-T02). A `waiting_on_me` answer on the nine repositories was about 17 KB on 2026-11-27 and an unfiltered `work_graph` answer was about 762 KB on 2026-12-01 (841 nodes, 784 edges, 58 cross-repo, 0 problems), so a consumer reads `structuredContent` rather than a text capped shorter (and may filter `work_graph` by `repo`, `lane`, `area` or `target`).

## Alert contract

One shape for every producer whose alerts NERV delivers (coordinator:F-018). It generalises the Grover-only design of nerv:F-122 ([grover-alert-delivery](https://github.com/voidbrain/nerv/blob/f71140b4/docs/decisions/grover-alert-delivery.md), read at nerv `f71140b4`) so that a second producer, FPVBuddy's battery storage alerts (fpvbuddy:F-013, nerv:F-101-T09), needs no second delivery path. Read 2026-11-26 at grover `080194c` (`packages/contracts/src/api.ts` `Alert`, `apps/hub/src/alerts.ts`, `feeder.ts`, `store.ts`, `mcp.ts`) and fpvbuddy `6043323` (F-013 and its steps). Each producer owns its key grammar and its texts; this section owns the shape, the lifecycle and the delivery rules both sides agree on. Part of this is built: Grover's heartbeat fallback (grover:F-008-T05: the hub watches NERV's reads, with a client banner and system notification) and Grover's `probeKind` field in `context` on probe alerts (grover:F-008-T06); the rest of the side changes stay open as the tables below list (F-018-T02).

### Transport

The producer exposes a read-only MCP tool, annotated `readOnlyHint: true`, that takes no arguments and answers with a **snapshot of the alerts open now**, newest first (`grover_alerts` today; FPVBuddy's tool from fpvbuddy:F-013-T03). There is no history, cursor or notification: a clear is the key's absence. NERV reaches the tool through its MCP registry (nerv:F-123: deny by default, a grant pinned to the tool's description, reachability reported) and polls it; it never subscribes to a producer's own socket.

### Fields

The answer is an envelope:

| Field | Required | Meaning |
|---|---|---|
| `contract` | yes | `"alerts/1"`. A consumer refuses a major version it does not know (see [Versioning](#versioning)). |
| `producer` | yes | The producer kind: `grover`, `fpvbuddy`, later `openbando`, `hobo`. It selects the night-class table below. The consumer's own registered server id, not this field, names the producer instance in its ledger, so two Grover hubs are two instances of one kind. |
| `alerts` | yes | The open alerts, newest `since` first; empty when nothing is open. |

Each alert:

| Field | Required | Meaning |
|---|---|---|
| `key` | yes | Names the condition, in the producer's grammar (`probe:tank-water:below`, `battery:b-7:storage`). Stable while the condition lasts. At most 200 characters, no whitespace. |
| `since` | yes | Integer milliseconds since the Unix epoch (UTC) when this episode was raised. Stored by the producer, so it survives a producer restart. |
| `level` | yes | `warn` or `bad`: the producer's own severity, in the meaning its table below states. It is not the night class. |
| `message` | yes | Plain text for the owner, in the producer's words and language. Untrusted: shown, never put into a planner prompt; the consumer strips control characters and caps it at 300 characters. |
| `scope` | no | A short label for where it happens, shown in the delivery line (`tent-a`). Replaces Grover's required `roomId`; a producer with no natural place (a battery) leaves it out. |
| `subject` | no | `{ "type": "...", "id": "..." }`: the thing the alert is about (`pot`, `probe`, `agent`, `battery`), for a link or a later query. |
| `context` | no | Producer-specific flat facts (string, number, boolean or null values only), read only by that producer's night-class rule; Grover's `roomId`, `potId` and, if it adds it, the probe's kind. Any other consumer ignores it. |
| `repeat` | no | `{ "n": 1, "at": <ms> }`: the episode is still open and the producer asks for a reminder. `n` starts at 1 and only grows within an episode; `at` is when this reminder became due. Absent on an alert that is never repeated. |
| `announceClear` | no | Default `true`. `false` records the clear in the inbox only, without a push or Telegram message: for an alert the owner clears by their own action (storing a battery). |

### Lifecycle

An **episode** is `(producer instance, key, since)`.

- **Raise**: a key appears with a `since` the consumer has not seen. Delivered once.
- **Refresh**: the same `(key, since)` with a new `message` or `level`. Not a new alert: the consumer keeps the latest text for the clear. One exception: a level that rises from `warn` to `bad` on an open episode is delivered once as an escalation (Grover's `feed:<pot>` can do this, a refused feed followed by a stopped one under the same key). A level that falls is not delivered.
- **Repeat**: the same `(key, since)` with a `repeat.n` higher than the last one delivered. One reminder is delivered for the highest new `n` (a consumer that missed several sends one, not each); no clear is sent between reminders. A producer that wants a daily nudge uses `repeat`; it never closes and reopens the key, which would deliver a clear each day.
- **Clear**: the episode is absent from **two consecutive successful** snapshots (a missing key, or the same key with another `since`). Delivered once, following the route its alert took, unless `announceClear` is `false`. The same key raised later with a new `since` is a new episode.
- A failed poll (unreachable, timeout, suspended grant, an answer that is not the envelope) changes no episode: absence from a failed poll is never a clear.
- Holding an alert against flapping is the producer's job (Grover's hysteresis, grover:F-008-T02); the consumer's two-poll confirmation only absorbs a key that vanishes once.

### Dedup and episodes

- The consumer keeps one ledger row per episode, durably, replicated so a coordinator handover does not deliver twice. Each delivery has a deterministic id, `<instance>:<key>:<since>:raised`, `…:escalated`, `…:repeat-<n>`, `…:cleared`, inserted once. A restart, a crash between the poll and a send, or a second base cannot deliver the same one twice.
- Deduplicating by `key` alone is wrong (it swallows a real re-raise); deduplicating in memory is wrong (a restart resends everything).
- An episode raised and cleared between two polls is never seen. Accepted: producers that need it add a history with a cursor in a later major version.
- An entry that does not match the schema is skipped and counted (`nerv doctor`), without blocking the valid entries of the same snapshot.

### Delivery expectations

NERV's rules, which bind every producer alike:

- **Inbox** at once, always, quiet hours included: the delivery row is the durable record.
- **Push first, Telegram as fallback** (nerv:F-004-T09; the same order for briefs and update notices in nerv:F-133): a phone push first; Telegram when the push fails, no device is subscribed, or the alert is not opened within about 10 minutes. A clear goes to Telegram only when its alert did.
- **Quiet hours** 22:00 to 07:00 in the owner's timezone (nerv:F-122 owner decision 2026-11-25): a serious alert, its escalation and its clear go out at once; a minor one is held from push and Telegram and the night's held items go out at 07:00 as one message. Serious or minor is decided by the producer's table below, never by `level` alone. An unknown key shape, an unknown producer or a missing fact counts as serious.
- **First poll of an instance** and the first poll after an outage: alerts not yet in the ledger go out once as one listing message, each with its own ledger row.
- **Unreachable producer**: one message after 15 minutes without contact, one when contact returns; never a clear.
- **Delivery line**: `<Producer> · <scope>: <message>` (or `<Producer>: <message>` without a scope); a clear says how long the episode lasted.

### Night classes per producer

**grover** (from nerv:F-122's table; key grammar and levels as the hub raises them, to be pinned by grover:F-008-T04):

| Key shape | `level` | Class at night |
|---|---|---|
| `probe:<id>:below` or `:above`, probe kind `ph` or `ec` | `warn` | Serious |
| `feed:<pot>` as `bad` (stopped partway, all switched off) | `bad` | Serious |
| `timer:<actuatorId>` (a switch not where its timer should have put it, on or off, grover:F-028-T02; owner 2026-12-14, F-018-T06: a pump or light left on can do damage) | `warn` | Serious |
| `stuck:<actuatorId>` (an output that does not switch off and may still be on; stays while the agent is offline, clears once the agent's status no longer lists the output, or when the owner dismisses it after the output and its agent are both deleted; grover:B-047, B-054; owner 2026-12-14, F-018-T06, as for `timer:`) | `bad` | Serious |
| `probe:<id>:below` or `:above`, kind `air_temperature`, `water_temperature` or `water_level` | `warn` | Minor |
| `feed:<pot>` as `warn` (an automatic feed refused) | `warn` | Minor |
| `agent:<id>` (offline) | `bad` | Minor |
| Any other shape, or a probe whose kind cannot be read | any | Serious |

**fpvbuddy** (storage reminders, fpvbuddy:F-013):

| Key shape | `level` | Class at night |
|---|---|---|
| `battery:<id>:storage` | `warn` | Minor (raised and repeated at 21:00, before the window; a late one waits until 07:00) |
| Any other shape | any | Serious |

`openbando` (deadlines) and `hobo` (departures) are future producers: no table until they have an alert record of their own, and until then any alert of theirs counts as serious.

### How the producers map

| Field | grover (`grover_alerts`) | fpvbuddy (storage, fpvbuddy:F-013) |
|---|---|---|
| `producer` | `grover`; today the tool answers a bare array, read as legacy (below) | `fpvbuddy` |
| `key` | `probe:<id>:below`, `probe:<id>:above`, `feed:<pot>`, `agent:<id>`, `timer:<actuatorId>`, `stuck:<actuatorId>` | `battery:<batteryId>:storage` |
| `since` | when the hub raised it (`Date.now()`, kept in its table) | 21:00 local on the day the battery was left charged (the next day if 21:00 had passed): the first reminder |
| `level` | `warn`: a probe out of range, an automatic feed refused, a switch not where its timer put it; `bad`: a feed stopped partway, an agent offline, an output that does not switch off and may still be on | `warn` |
| `message` | the hub's text (`Water tank low (12, alert below 15): refill it. …`) | NERV's wording today, Italian or English: `Metti in storage batteria #3 (charged)` / `Store battery #3 (charged)` |
| `scope` | the room id (`tent-a`) | left out |
| `subject` | `{pot, <potId>}` when `potId` is set, else `{probe}` or `{agent}` from the key | `{battery, <batteryId>}` |
| `context` | `{ roomId, potId, probeKind }`: `probeKind` on probe alerts (grover:F-008-T06); NERV reads it from `grover_overview` as the fallback | none |
| `repeat` | never | absent on the first reminder; `{n: 1, at}` at 21:00 five days later; then `n` + 1 at 21:00 each day |
| Clear | the hub deletes the row when the condition clears | the battery is stored or retired: the key disappears |
| `announceClear` | `true` | `false` (the owner stored it) |
| Heartbeat (`lastReadAt`) | the hub stores the time of the last `grover_alerts` call | the MCP service stores the time of the last call of its alerts tool |

A battery stored and later left charged again gets a new `since`: a new episode, after the old one cleared.

### Heartbeat and producer fallback

Nothing outside NERV tells the owner that NERV has stopped delivering (practices transfer report, C3 and X1; coordinator:F-018-T04). This part lets a producer notice it and reach the owner itself. It is additive under [Versioning](#versioning): no field and no tool is added, so `alerts/1` and the schema stay as they are.

- **What the producer observes**: every successful call of its alerts tool by the consumer is the heartbeat. The producer stores the time of the last one (`lastReadAt`) durably, so a producer restart does not restart the count. A read proves that NERV's poller runs and reaches the producer; whether NERV then delivered is NERV's own check (its inbox always records the alert, and a second base watching the main one is nerv:F-135). An explicit acknowledgement tool is not added: it would be a second write path into a read-only tool surface for a case the read already covers.
- **Interval**: NERV polls every `pollSeconds`, 60 by default and at most 600 (nerv:F-122's design). The producer never assumes a shorter interval.
- **N = 30 minutes**: "NERV has not acknowledged" means no read for 30 minutes. Justified by: three polls at the longest allowed interval (3 × 600 s), so a slow but working poller never trips it; twice NERV's own 15-minute unreachable window, so a short network outage that NERV already reports does not make both sides speak at once; short enough that a serious night alert (a pH or EC out of range, a stopped feed) still reaches the owner within the hour.
- **Never dropped**: an alert NERV has not read stays open in the producer's snapshot; it is not removed, rotated out or marked handed over because nobody read it. When reads return, NERV's first-poll listing delivers what is still open.
- **Fallback, after N minutes without a read**: the producer tells the owner through its own path, once per outage, and once more when reads return ("NERV reads alerts again"). The night classes above apply: during quiet hours (22:00 to 07:00) the outage notice goes out at once only if a serious alert is open, otherwise it waits until 07:00; an alert raised during the outage follows the same rule. While the outage lasts, a new serious alert gets its own notice; minor ones do not.

| Producer | Its own owner notice path | What it does after N minutes |
|---|---|---|
| grover | built (grover:F-008-T05): the hub watches NERV's reads; a banner in the client and a system notification while the client runs; Web Push with the app closed is grover:F-008-T07 | one notice "NERV has not read Grover's alerts since <time>", listing the open serious alerts; a banner in the client while the outage lasts; one notice when reads return |
| fpvbuddy | none today; to build (proposal, coordinator:F-018-T05): a notice from the FPVBuddy app itself | its storage reminders are minor: no outage notice at night; at the next 21:00 the app shows the open storage reminders itself while NERV is not reading; one line when reads return |

The fallback is the producer's; it never sends through NERV's channels (Telegram, NERV's push), which may be the very thing that is down.

### Versioning

- `contract` is `alerts/<major>`. Adding an optional field, a key shape or a producer is not a new major; consumers ignore fields they do not know. Changing a required field, the meaning of `since`, `level` or `repeat`, or the lifecycle above is a new major, written here first, with a coordination record naming both sides.
- A producer that changes its key grammar or the meaning of its levels names the consumer record (nerv:F-122) in its PR and updates its row above in the same coordination change (grover:F-008-T04 already requires this on Grover's side).
- **Legacy**: Grover's bare array (no envelope, `roomId` and `potId` instead of `scope`, `subject` and `context`) is read as `alerts/1` from producer `grover`, mapped as in the table above, until Grover answers with the envelope. No other producer gets a legacy form.

### Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://github.com/voidbrain/coordinator/blob/main/docs/SOLUTION.md#alert-contract",
  "title": "Open alerts snapshot, alerts/1",
  "type": "object",
  "required": ["contract", "producer", "alerts"],
  "properties": {
    "contract": { "const": "alerts/1" },
    "producer": { "type": "string", "pattern": "^[a-z][a-z0-9-]{0,31}$" },
    "alerts": { "type": "array", "items": { "$ref": "#/$defs/alert" } }
  },
  "$defs": {
    "alert": {
      "type": "object",
      "required": ["key", "since", "level", "message"],
      "properties": {
        "key": { "type": "string", "minLength": 1, "maxLength": 200, "pattern": "^\\S+$" },
        "since": { "type": "integer", "minimum": 0 },
        "level": { "enum": ["warn", "bad"] },
        "message": { "type": "string", "minLength": 1 },
        "scope": { "type": "string", "minLength": 1, "maxLength": 64 },
        "subject": {
          "type": "object",
          "required": ["type", "id"],
          "properties": {
            "type": { "type": "string", "pattern": "^[a-z][a-z0-9_-]{0,31}$" },
            "id": { "type": "string", "minLength": 1, "maxLength": 128 }
          },
          "additionalProperties": false
        },
        "context": {
          "type": "object",
          "additionalProperties": { "type": ["string", "number", "boolean", "null"] }
        },
        "repeat": {
          "type": "object",
          "required": ["n", "at"],
          "properties": {
            "n": { "type": "integer", "minimum": 1 },
            "at": { "type": "integer", "minimum": 0 }
          },
          "additionalProperties": false
        },
        "announceClear": { "type": "boolean", "default": true }
      }
    }
  }
}
```

### Differences from nerv:F-122's design, for F-018-T02

| # | nerv:F-122 today | This contract | Side that would move |
|---|---|---|---|
| 1 | Bare array from `grover_alerts`; config key and ledger tables named `grover` | Envelope with `contract` and `producer`; producer-scoped config and ledger (instance, key, since), Grover's bare array read as legacy | nerv (poller, config, ledger); grover optionally answers with the envelope |
| 2 | Entries without `roomId` are skipped | `scope` optional; `roomId` and `potId` move to `scope`, `subject` and `context` | nerv |
| 3 | No repeats: a changed `since` is a new episode and the old one is cleared | `repeat` delivers a reminder of an open episode without a clear | nerv; fpvbuddy:F-013 uses it |
| 4 | A level change on an open episode sends nothing | A rise from `warn` to `bad` is delivered once as an escalation | nerv (owner decides) |
| 5 | Every clear is announced | `announceClear: false` records the clear in the inbox only | nerv; fpvbuddy:F-013 sets it (owner decides) |
| 6 | Night class from Grover key shapes only | Night class from the producer's table; unknown producer or shape is serious | nerv |
| 7 | Delivery line `Grover · <roomId>: …` | `<Producer> · <scope>: …`, scope optional | nerv |
| 8 | Probe kind read from `grover_overview` | Probe kind comes in `context` (`probeKind`); Grover sends it on probe alerts (grover:F-008-T06); overview stays the fallback | grover (done), nerv (nerv:F-122-T07 reads the field) |

## Security baseline

Every component repository has these GitHub settings on (owner decision 2026-11-26, `coordinator:F-022`). Repository settings are the owner's to change; the [cross-project audit](agents/cross-project-audit.md), check 6, reads them, and the [baseline page](reviews/2026-11-security-baseline.md) has the commands.

| Setting | Read with | Expected |
|---|---|---|
| Secret scanning | `gh api repos/voidbrain/<repo> --jq .security_and_analysis.secret_scanning.status` | `enabled` |
| Push protection | `gh api repos/voidbrain/<repo> --jq .security_and_analysis.secret_scanning_push_protection.status` | `enabled` |
| Dependabot alerts | `gh api -i repos/voidbrain/<repo>/vulnerability-alerts` | `HTTP/2.0 204` (404 means off) |
| Dependabot security updates | `gh api repos/voidbrain/<repo>/automated-security-fixes --jq .enabled` | `true` |
| CodeQL, where code exists | `gh api repos/voidbrain/<repo>/code-scanning/default-setup --jq .state`, or a CodeQL workflow with recent analyses | `configured`, or analyses from the workflow |

A setting that cannot be read is unknown, never on.

## Integration acceptance

| Join | Observable check | Where it can run |
|---|---|---|
| NERV ↔ Grover | NERV lists Grover's MCP tools and reads `grover_overview` from a running hub | A base with network access to the hub (Tailscale) |
| NERV ↔ gauntlet-protocol | A Gauntlet run of NERV's pack completes and its ledger entry is recorded | A NERV base with the Gauntlet installed |
| Harness ↔ components | Each component's `check:freshness` reports its template release with no conflicts | Each component's CI |

Component CI is evidence for its own scope. The solution may wait for component releases before verifying integration; it never holds an independently complete component record open.

## Work tracking

Use ordinary B-/F- IDs in this repository's backlog. A solution record's Issue, next action and closure describe coordination, contracts or integration owned here. Add `"components": ["nerv:F-120", "grover:F-008"]` to its `docs/work/records/<ID>.json` to link implementation work, with exact manifest IDs. A component may link back using a `Solution` metadata field; do not copy statuses or histories between ledgers.

The owner steers across repositories with the [solution order](solution-order.json). A component step that needs another repository's step names it as `repo:ID` in its Depends on (owner decision 2026-11-24: every project uses step-level dependencies); in this repository a step's `dependsOn` takes `repo:STEP-ID`; prose such as "waits on repo:ID" is not read. The views are the live index's read tools, rendered by 𖣂 nerv's Workshop; the generated dashboard and its hourly refresh PR were retired in F-033-T06. `npm run check:solution` checks the manifest, the order and the component sources on GitHub. A failed source stays Unknown, never empty.

The coordinator-only procedures (copied only here since harness 10.24.2): [solution refresh](agents/solution-refresh.md) (verification, how each backlog is read, adoption in CI). The gap review is the live index's `gap_review` tool ([gap review](agents/gap-review.md)).

## MCP and execution environments

Use [MCP guidance](agents/mcp.md). No MCP selection is recorded for the coordinator: it needs only `git`, `gh` and Node. A shared recommendation does not grant every agent access to every component or device.
