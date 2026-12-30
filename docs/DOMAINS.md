# Domain map

What each project is made of, and which domains two or more projects share. Components and contracts are in [SOLUTION](SOLUTION.md); durable data stores, backups and rebuildable caches are in [BACKUPS](BACKUPS.md) (`coordinator:F-021-T01`); credentials, where they are kept and how to revoke them are in [CREDENTIALS](CREDENTIALS.md) (`coordinator:F-021-T02`); this page says where the code for a domain lives, so a session can see when two projects are about to write the same thing twice. Links point at each repository's `main`; the owning repository is authoritative.

## The rule for shared code

A shared package (for example `@voidbrain/geo` or a Blackbox log parser) is extracted only when two projects really share the code: both have it, or one has it and the other has a recorded step to build it. It is never designed upfront. Until then, a domain row below names who has it and who needs it, and nothing more.

When extraction is due, it is a coordination record in [this backlog](BACKLOG.md) with `Components` links; the package itself is built in the repository that owns it.

Where shared code goes: UI (tokens, themes, components, genUI surfaces) in 🧱 bricks (`voidbrain/bricks`, `@voidbrain/bricks`); shared domain logic in a separate monorepo, 🧊 blocks (`voidbrain/blocks`, npm workspaces, one package per domain such as `@voidbrain/geo` or `@voidbrain/blackbox`), created only when its first package is really shared (owner decision 2026-11-25). Bricks never holds domain logic, and blocks never holds UI. Agent rules, backlog tools and checks that every project uses live in 🦺 project-harness: a project copies them from a release and lists them in its `.harness.json`; a change for every project goes to the template first (AGENTS.md, "Changing a harness file").

## The rule for screens

Screens are owned by their project; NERV integrates via MCP: surface cards (🧱 bricks surfaces) and MCP Apps/links; no duplicate views (owner decision 2026-11-25).

- Each project builds its own screens with 🧱 bricks. NERV keeps no copy of another project's views.
- **Surface cards in chat**: the project's MCP tools return structured data with a surface type; NERV renders it with the matching 🧱 bricks surface component in NERV's theme.
- **Full screens**: an MCP Apps page the project's MCP server provides, which NERV displays, or a link to the project's own page.
- A view NERV already has for another project's domain retires once that domain's code has moved to the owning project.

## Shared assets

The solution has three shared assets. The same three rules hold for each: who owns what, check the asset first, and record a deliberate skip. The [rule for shared code](#the-rule-for-shared-code) and the [rule for screens](#the-rule-for-screens) above still apply; this section does not restate them.

| Asset | Holds | The owning project | The shared repository | The consumer | Model-facing |
|---|---|---|---|---|---|
| 🧱 bricks (`voidbrain/bricks`) | UI: tokens, themes, components, genUI surfaces and their surface types | Builds its own screens with bricks and keeps them (rule for screens) | Tokens, themes, components and surfaces that two or more projects use; components added only on real demand | Pins `@voidbrain/bricks` and renders with it in its own theme (NERV renders other projects' surface cards with it) | No |
| 🧊 blocks (`voidbrain/blocks`) | Shared domain logic, one package per domain, and typed contract code; created 2026-12-14 with its first package, `@voidbrain/web-push` (blocks:F-001) | Keeps its domain logic until a second project imports it | Packages imported by two or more projects (criterion below) | Pins and imports the package | No |
| 🤖 Gauntlet (`voidbrain/gauntlet-protocol`) | Model qualification | Writes its own domain cases in its repository, for example `evals/gauntlet/<project>-v1.json` (NERV's `evals/gauntlet/system-v1.json`). Project packs include Italian phrasings; the owner uses NERV and all modules in Italian (owner 2026-11-26) | gauntlet-protocol: the runners, the graders and the general packs (coding, tool-use, structured-output, long-context, italian-quality and the others) | NERV picks models per capability from the Gauntlet results | Qualifies the model-facing work of every project |

### The blocks criterion

Owner decisions of 2026-11-25 (blocks) and 2026-11-26 (criterion and FPV core).

- **Code imported by two or more projects** goes to a blocks package. Before then it stays in the project that has it, under the rule for shared code.
- **Anything reached through MCP stays in its owning project.** A consumer that calls another project's MCP tools does not import that project's code, so nothing moves to blocks. Example: the FPVBuddy battery core ([fpvbuddy:F-005](https://github.com/voidbrain/FPVBuddy/blob/main/docs/BACKLOG.md#f-005)) is FPVBuddy's own package, not a blocks candidate: NERV never imports the FPV core (nerv:F-101-T05 cancelled) and reaches FPV data over FPVBuddy's MCP server only (nerv:F-101-T08).
- **Typed contract code** (TypeScript types or validators for an MCP message format) that the producer and the consumer both import is code imported by two projects: it goes to a contracts package in blocks.
- **Surface types stay in bricks**, with the surfaces that render them.
- **A prose or JSON-schema contract** is not code: it stays where its producer writes it and is listed under [Distributed contracts](#distributed-contracts).

### Check first

New work that needs UI, domain logic another project already has, or a model-facing feature or MCP tool checks the shared asset first: the bricks components and surfaces, the blocks packages and the [shared domains](#shared-domains) table, and the Gauntlet's general packs and the project's own cases. When what it needs is missing, it is proposed in the shared repository (or, for a Gauntlet case, in the owning project's pack) through the [gap review](agents/gap-review.md); the project never writes a private copy. A model-facing feature or MCP tool ships with a Gauntlet case or a recorded skip.

### Recorded skips

A project that deliberately does not use a shared asset for a piece of work records a skip with its reason in that work's record in its own backlog (for example `Skip: Gauntlet, no model in the loop`). A skip that holds for a whole project or asset is listed here. The gap review treats a recorded skip as covered.

| Asset or project | Skips | Reason | Recorded |
|---|---|---|---|
| 🧱 bricks | Gauntlet | Not model-facing: UI only | 2026-11-26, [F-016](BACKLOG.md#f-016) |
| 🧊 blocks | Gauntlet | Not model-facing: domain logic and typed contracts only | 2026-11-26, [F-016](BACKLOG.md#f-016) |
| 👺 jf-sebastian-army | 🧱 bricks | No UI: a bridge, simulations and MCP tools; NERV shows what they return | 2026-12-30, [F-070](BACKLOG.md#f-070) |

Retired 2026-12-14: 🏚️ openbando's skip of 🧱 bricks (recorded 2026-11-26, openbando:F-054). Owner in chat after the 2026-12-13 gap review (proposal 8): "retire skip"; openbando moves to bricks over time, starting with the floating panel (openbando:F-059, bricks:F-056-T01), through an adoption record in its own backlog.

## Distributed contracts

Contracts written as prose or JSON schema between a producer and a consumer, most of them NERV's MCP integration contract. The producer owns the text; this table links it. A contract moves to a blocks contracts package only once both sides import shared TypeScript types or validators (the blocks criterion above).

| Contract | Producer | Consumer | Written in | Records |
|---|---|---|---|---|
| Alerts | 🪴 grover (`grover_alerts`), 🚁 fpvbuddy (`list_storage_alerts`) | 𖣂 nerv | [SOLUTION, "Alert contract"](SOLUTION.md#alert-contract) (`alerts/1`, any producer); Grover's tool table in its `docs/DESIGN.md`, "NERV"; FPVBuddy's [docs/mcp-tools.md](https://github.com/voidbrain/FPVBuddy/blob/main/docs/mcp-tools.md#tools), "Tools" | grover:F-008, nerv:F-122. Producer-neutral since [coordinator:F-018](BACKLOG.md#f-018): fpvbuddy is the second producer (fpvbuddy:F-013-T03, built), and its delivery by NERV is planned (nerv:F-101-T09); openbando deadlines and hobo departures are future producers |
| FPV data tools | 🚁 fpvbuddy (MCP server) | 𖣂 nerv | FPVBuddy's [docs/mcp-tools.md](https://github.com/voidbrain/FPVBuddy/blob/main/docs/mcp-tools.md#tools), "Tools" | Producer: fpvbuddy:F-009, fpvbuddy:F-011 to fpvbuddy:F-015, fpvbuddy:F-017; consumer: nerv:F-101-T08 to nerv:F-101-T10 |
| Pre-flight assessment | 🚁 fpvbuddy (MCP tool `fpv_preflight`, read-only) | 𖣂 nerv (pre-flight check skill) | FPVBuddy's [docs/decisions/fpv-preflight.md](https://github.com/voidbrain/FPVBuddy/blob/main/docs/decisions/fpv-preflight.md) (rules and output) and [docs/mcp-tools.md](https://github.com/voidbrain/FPVBuddy/blob/main/docs/mcp-tools.md#fpv_preflight-examples) (tool table and examples) | Producer: [fpvbuddy:F-024](https://github.com/voidbrain/FPVBuddy/blob/main/docs/work/records/F-024.md); consumer: [nerv:F-146](https://github.com/voidbrain/nerv/blob/main/docs/work/records/F-146.md) (also nerv:F-101-T10); Italian and English labels required |
| Places, trips and totals | 🗺️ hobo (MCP server on its local service: `list_places`, `get_trip`, `trip_totals`, read-only) | 𖣂 nerv | Hobo's [docs/DESIGN.md](https://github.com/voidbrain/hobo/blob/main/docs/DESIGN.md#mcp-endpoint), "MCP endpoint" | hobo:F-011; consumer nerv:F-131-T03 |
| Item image attach | 𖣂 nerv proposes (finds the item, takes an image from chat or Openverse, shows candidates in a 🧱 bricks `image-choice` surface, saves only the accepted one after approval); the project that owns the item stores it: 𖣂 nerv for recipes (its own photos), 🗺️ hobo for places (MCP write tools `hobo_set_place_image`, and `hobo_find_place` / `hobo_add_place_to_trip` for adding a place to a trip) | 𖣂 nerv (chat, PWA, Telegram) | The write tools: Hobo's [docs/DESIGN.md](https://github.com/voidbrain/hobo/blob/main/docs/DESIGN.md#write-tools-contract-f-018-t01), "Write tools" (built); the surface schema: bricks:F-013-T01 (closed); the flow: NERV's [docs/decisions/item-image-attach.md](https://github.com/voidbrain/nerv/blob/main/docs/decisions/item-image-attach.md), whose card and places steps are planned (nerv:F-143-T04 to T09) | [nerv:F-143](https://github.com/voidbrain/nerv/blob/main/docs/work/records/F-143.md) (uses [nerv:F-142](https://github.com/voidbrain/nerv/blob/main/docs/work/records/F-142.md) for "usa questa"), [hobo:F-018](https://github.com/voidbrain/hobo/blob/main/docs/work/records/F-018.md), [bricks:F-013](https://github.com/voidbrain/bricks/blob/main/docs/work/records/F-013.md); owner idea and decisions 2026-11-26 ("yes to both"; "start with Openverse, stay free") |
| Blueprint parts | 🏗️ blueprints (MCP server: `blueprint_lookup`, `part_file` with `bytesOf`) | 𖣂 nerv (print by chat, nerv:F-121-T05; Gauntlet case nerv:F-120-T21) | Blueprints' [README](https://github.com/voidbrain/Blueprints/blob/main/README.md#the-mcp-server), "The MCP server" (blueprints:F-002-T01, T04). Size open: Blueprints returns up to 20 MiB, NERV takes about 3 MB (cross-project audit 2026-12-21, proposal 6) | blueprints:F-002; consumer nerv:F-121-T05 |
| Spares for a BOM | 🚁 fpvbuddy (`list_spares`); 🏗️ blueprints (`bom_check`, read-only: returns what is missing and one inbox item's text) | 🏗️ blueprints (reads `list_spares` over Streamable HTTP); 𖣂 nerv (delivers `bom_check`'s inbox text, nerv:F-159-T07) | `list_spares`: FPVBuddy's [docs/mcp-tools.md](https://github.com/voidbrain/FPVBuddy/blob/main/docs/mcp-tools.md), "Tools"; `bom_check`'s answer: Blueprints' [README](https://github.com/voidbrain/Blueprints/blob/main/README.md#the-mcp-server), "The MCP server", pinned in `test/fixtures/bom-check-answer.json` (NERV's join test keeps a byte copy) | blueprints:F-002-T02 ([Blueprints#35](https://github.com/voidbrain/Blueprints/pull/35)), nerv:F-159-T07 ([nerv#1695](https://github.com/voidbrain/nerv/pull/1695)) (added 2026-12-13, gap review; contract written 2026-12-14) |
| Live index work graph | 🚦 coordinator (MCP read tool `work_graph` on live index `src/work-graph.mjs`, `src/read-tools.mjs`) | 𖣂 nerv (Workshop view on Work across projects card, `nerv:F-160`), agents on the base | [SOLUTION, "Live index contract"](SOLUTION.md#live-index-contract) and [work-graph.md](decisions/work-graph.md) | Producer: [coordinator:F-026](BACKLOG.md#f-026); component: [bricks:F-017](https://github.com/voidbrain/bricks/blob/main/docs/work/records/F-017.md); consumer: [nerv:F-160](https://github.com/voidbrain/nerv/blob/main/docs/work/records/F-160.md) |
| Solution order reorder | 🚦 coordinator (`node tools/reorder.mjs show|propose`, pure rewrite in `src/reorder.mjs`; validates refs and base, rewrites only the order markers, never writes git) | 𖣂 nerv (live index card approval flow, `nerv:F-150`, opens the PR with its own PR tool) | [solution-order-reorder.md](decisions/solution-order-reorder.md) (decision b and guard rails) | Producer: [coordinator:F-025](BACKLOG.md#f-025); consumer: [nerv:F-150](https://github.com/voidbrain/nerv/blob/main/docs/work/records/F-150.md); dependency refusal added by coordinator:F-026-T05 (edges supplied by the card from `work_graph`, `--deps-file`) |

## Projects

### 𖣂 nerv

| Module | Domain | Code |
|---|---|---|
| Runtime, planner and executors | Local agent runtime: Misato's planning, EVA jobs, routes, approvals | [runtime.ts](https://github.com/voidbrain/nerv/blob/main/src/runtime.ts), [misato.ts](https://github.com/voidbrain/nerv/blob/main/src/misato.ts), [eva-runner.ts](https://github.com/voidbrain/nerv/blob/main/src/eva-runner.ts) |
| Bases and nodes | Node lifecycle, pairing, coordinator lease and replication | [node-lifecycle.ts](https://github.com/voidbrain/nerv/blob/main/src/node-lifecycle.ts), [coordinator-serve.ts](https://github.com/voidbrain/nerv/blob/main/src/coordinator-serve.ts) |
| Storage and ledger | SQLite store, ledger, memory | [store.ts](https://github.com/voidbrain/nerv/blob/main/src/store.ts), [ledger.ts](https://github.com/voidbrain/nerv/blob/main/src/ledger.ts), [memory.ts](https://github.com/voidbrain/nerv/blob/main/src/memory.ts) |
| Integrations | MCP client (Grover's hub), Telegram, voice | [mcp.ts](https://github.com/voidbrain/nerv/blob/main/src/mcp.ts), [telegram.ts](https://github.com/voidbrain/nerv/blob/main/src/telegram.ts), [voice.ts](https://github.com/voidbrain/nerv/blob/main/src/voice.ts) |
| Packs | Cooking, 3D printing, FPV; pilots | [packs.ts](https://github.com/voidbrain/nerv/blob/main/src/packs.ts), [cooking-pack.ts](https://github.com/voidbrain/nerv/blob/main/src/cooking-pack.ts), [print-job.ts](https://github.com/voidbrain/nerv/blob/main/src/print-job.ts), [fpv-pack.ts](https://github.com/voidbrain/nerv/blob/main/src/fpv-pack.ts), [pilots.ts](https://github.com/voidbrain/nerv/blob/main/src/pilots.ts) |
| FPV pack | Fleet, batteries and battery health, builds, Blackbox vibration analysis | [fleet.ts](https://github.com/voidbrain/nerv/blob/main/src/fleet.ts), [batteries.ts](https://github.com/voidbrain/nerv/blob/main/src/batteries.ts), [battery-health.ts](https://github.com/voidbrain/nerv/blob/main/src/battery-health.ts), [fpv-builds.ts](https://github.com/voidbrain/nerv/blob/main/src/fpv-builds.ts), [blackbox.ts](https://github.com/voidbrain/nerv/blob/main/src/blackbox.ts) |
| Surfaces (genUI) | Surface catalogue and its renderer | [shared/surface.ts](https://github.com/voidbrain/nerv/blob/main/shared/surface.ts), [web/src/surface-renderer.ts](https://github.com/voidbrain/nerv/blob/main/web/src/surface-renderer.ts) |
| Dashboard | Web dashboard (Angular) | [web/src](https://github.com/voidbrain/nerv/tree/main/web/src) |
| macOS companion | Menu bar app | [native](https://github.com/voidbrain/nerv/tree/main/native) |
| Evaluations | Gauntlet packs | [evals/gauntlet](https://github.com/voidbrain/nerv/tree/main/evals/gauntlet) |

### 🤖 gauntlet-protocol

| Module | Domain | Code |
|---|---|---|
| Engine | Capability-scoped evaluation runs | [engine.ts](https://github.com/voidbrain/gauntlet-protocol/blob/main/src/engine.ts), [rubric.ts](https://github.com/voidbrain/gauntlet-protocol/blob/main/src/rubric.ts) |
| Evidence ledger | Run evidence and resource samples | [ledger.ts](https://github.com/voidbrain/gauntlet-protocol/blob/main/src/ledger.ts), [telemetry.ts](https://github.com/voidbrain/gauntlet-protocol/blob/main/src/telemetry.ts) (machine resources, not flight telemetry) |
| CLI | Command line | [bin](https://github.com/voidbrain/gauntlet-protocol/tree/main/bin) |

### 🦺 project-harness

| Module | Domain | Code |
|---|---|---|
| Core template | Rules, backlog tools, checks for every stack | [core](https://github.com/voidbrain/project-harness/tree/main/core) |
| Angular stack | Angular conventions, ESLint, Prettier, CI | [angular](https://github.com/voidbrain/project-harness/tree/main/angular) |
| Solution profile | Coordinator tools (the generated dashboard retired in v12.0.0) | [solution](https://github.com/voidbrain/project-harness/tree/main/solution) |
| Skills | Shared agent skills | [skills](https://github.com/voidbrain/project-harness/tree/main/skills) |

### 🚁 fpvbuddy

| Module | Domain | Code |
|---|---|---|
| FPV core | Shared FPV logic package (`@fpvbuddy/fpv-core`, a stub today) | [src/fpv-core](https://github.com/voidbrain/FPVBuddy/tree/main/src/fpv-core) |
| Batteries | Battery views | [src/app/pages/batteries](https://github.com/voidbrain/FPVBuddy/tree/main/src/app/pages/batteries) |
| On-device models | Model loading and a vision worker | [model.service.ts](https://github.com/voidbrain/FPVBuddy/blob/main/src/app/services/model.service.ts), [vlm-worker.ts](https://github.com/voidbrain/FPVBuddy/blob/main/src/workers/vlm-worker.ts) |
| Shared UI | App shell and shared components | [src/app/shared](https://github.com/voidbrain/FPVBuddy/tree/main/src/app/shared) |

### 🪴 grover

| Module | Domain | Code |
|---|---|---|
| Hub | Plant cycle, alerts, MCP tool surface | [apps/hub](https://github.com/voidbrain/Grover/tree/main/apps/hub), [mcp.ts](https://github.com/voidbrain/Grover/blob/main/apps/hub/src/mcp.ts), [alerts.ts](https://github.com/voidbrain/Grover/blob/main/apps/hub/src/alerts.ts) |
| Pi agent | Sensors and actuators | [apps/agent](https://github.com/voidbrain/Grover/tree/main/apps/agent), [drivers](https://github.com/voidbrain/Grover/tree/main/apps/agent/src/drivers) |
| Client | Web client (Angular) | [apps/client](https://github.com/voidbrain/Grover/tree/main/apps/client) |
| Contracts | MQTT, API, dosing, lighting, calibration types | [packages/contracts](https://github.com/voidbrain/Grover/tree/main/packages/contracts/src) |

### 🏚️ openbando

| Module | Domain | Code |
|---|---|---|
| Geo and map | Leaflet map, calibration maths, satellite ground, elevation and terrain | [core/geo.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/geo.ts), [geo.service.ts](https://github.com/voidbrain/openbando/blob/main/src/app/services/geo.service.ts), [satellite.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/satellite.ts), [elevation.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/elevation.ts), [terrain.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/terrain.ts) |
| Flight and Blackbox | Betaflight Blackbox log parsing, flight analysis, replay, DVR sync, live link | [core/flight](https://github.com/voidbrain/openbando/tree/main/src/app/core/flight), [log-parse.worker.ts](https://github.com/voidbrain/openbando/blob/main/src/app/services/log-parse.worker.ts), [core/sync](https://github.com/voidbrain/openbando/tree/main/src/app/core/sync), [core/live](https://github.com/voidbrain/openbando/tree/main/src/app/core/live), [drawing/blackbox.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/drawing/blackbox.ts) |
| 3D scene | Three.js scene, site model, drone rig, path and race rendering | [src/app/three](https://github.com/voidbrain/openbando/tree/main/src/app/three) |
| Building | Bando blocks, elements, layers, studio editor, AI blocks | [blocks.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/blocks.ts), [ui/studio](https://github.com/voidbrain/openbando/tree/main/src/app/ui/studio), [ai-blocks.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/ai-blocks.ts), [library](https://github.com/voidbrain/openbando/tree/main/library) |
| AI assistant | Site-edit commands from a request, by a small model in the browser (WebLLM) or an OpenAI-compatible server; model-facing ([Gauntlet inventory](reviews/2026-11-shared-assets/gauntlet-openbando.md)) | [ai-commands.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/ai-commands.ts), [ai-prompt.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/ai-prompt.ts), [ai-server.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/ai-server.ts), [ai.service.ts](https://github.com/voidbrain/openbando/blob/main/src/app/services/ai.service.ts) |
| Simulator and radio | Drone physics, collider, radio input, racing | [core/sim](https://github.com/voidbrain/openbando/tree/main/src/app/core/sim), [core/radio](https://github.com/voidbrain/openbando/tree/main/src/app/core/radio), [core/racing](https://github.com/voidbrain/openbando/tree/main/src/app/core/racing) |
| Share and storage | Sharing with or without the address, backup, state stores | [share.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/share.ts), [backup.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/backup.ts), [src/app/state](https://github.com/voidbrain/openbando/tree/main/src/app/state) |
| Design system | Tokens and components | [design-system](https://github.com/voidbrain/openbando/tree/main/design-system) |

### 🗺️ hobo

| Module | Domain | Code |
|---|---|---|
| Maps | Leaflet map view, map provider and maps API | [src/app/maps](https://github.com/voidbrain/hobo/tree/main/src/app/maps) |
| Places, trips and times | Places, trips, route totals and time spent | [src/app/core](https://github.com/voidbrain/hobo/tree/main/src/app/core), [src/app/data](https://github.com/voidbrain/hobo/tree/main/src/app/data) |
| Local service and routing | API, store, ORS and OSRM routing providers, leg cache, images | [server](https://github.com/voidbrain/hobo/tree/main/server), [ors-provider.ts](https://github.com/voidbrain/hobo/blob/main/server/ors-provider.ts), [osrm-provider.ts](https://github.com/voidbrain/hobo/blob/main/server/osrm-provider.ts) |
| MCP server | Places, trips and totals; adding a place to a trip and a place's image (writes) | [server/mcp.ts](https://github.com/voidbrain/hobo/blob/main/server/mcp.ts) (hobo:F-011, hobo:F-018) |

### 🧱 bricks

Published on npm as `@voidbrain/bricks` (latest v0.38.0, by trusted publishing from its `release.yml`; 𖣂 nerv pins `^0.38.0`, 🗿 clay `^0.34.0`, 🚁 fpvbuddy `0.34.1`, 🪴 grover's client and 🏗️ blueprints `0.33.0`; read 2026-12-21, gap review).

| Module | Domain | Code |
|---|---|---|
| Tokens and themes | Design tokens in three layers; themes base, plain (neutral) and eva (NERV's EVA look); a framework-free foundations layer (🚦 coordinator's live page uses it) | [styles](https://github.com/voidbrain/bricks/tree/main/projects/bricks/styles), [tokens](https://github.com/voidbrain/bricks/tree/main/projects/bricks/tokens), [themes](https://github.com/voidbrain/bricks/tree/main/projects/bricks/themes), [foundations](https://github.com/voidbrain/bricks/tree/main/projects/bricks/foundations) |
| UI components and patterns | Controls, forms, dialogs, charts, the work graph, sortable list, draft bar, batch band and the other `bx-*` components; page patterns | [components](https://github.com/voidbrain/bricks/tree/main/projects/bricks/components), [patterns](https://github.com/voidbrain/bricks/tree/main/projects/bricks/patterns) |
| genUI surfaces | nerv's four surface cards with the same contract, and `bx-surface` | [surfaces](https://github.com/voidbrain/bricks/tree/main/projects/bricks/surfaces) |

### 🧊 blocks

Created 2026-12-14 (owner on grover:F-008-T09: "a. you create blocks"); npm workspaces, one package per domain, published on public npm as `@voidbrain/<name>`; consumers pin an exact version. First publish waits on the owner (blocks:F-001-T05, blocks:F-001-T06).

| Module | Domain | Code |
|---|---|---|
| `@voidbrain/web-push` | Web Push protocol: VAPID keys and header, subject check, RFC 8291 encryption, send and result | [packages/web-push](https://github.com/voidbrain/blocks/tree/main/packages/web-push) (blocks:F-001) |

### 🗿 clay

| Module | Domain | Code |
|---|---|---|
| Page specs | Page spec format of 🧱 bricks parts with invented data, and its validation (`validatePageSpec`) | [projects/clay/src/spec](https://github.com/voidbrain/Clay/tree/main/projects/clay/src/spec) |
| Renderer | Specs rendered with real bricks parts | [projects/clay/src/render](https://github.com/voidbrain/Clay/tree/main/projects/clay/src/render) (clay:F-001) |
| Boards | Drawing boards on bricks' board surface, saved as files; the parts palette and freehand drawing are planned (clay:F-002-T02, clay:F-002-T03) | [projects/clay/src/board](https://github.com/voidbrain/Clay/tree/main/projects/clay/src/board) (clay:F-002) |
| MCP server | Agents editing specs and boards through validated operations | [projects/clay-mcp](https://github.com/voidbrain/Clay/tree/main/projects/clay-mcp) |

### 🏗️ blueprints

| Module | Domain | Code |
|---|---|---|
| Blueprint format | Versioned designs: BOM, part files, print profiles, wiring | [src](https://github.com/voidbrain/Blueprints/tree/main/src), [the folder format](https://github.com/voidbrain/Blueprints/blob/main/README.md#the-folder-format) (blueprints:F-001) |
| MCP server | Read tools `blueprint_lookup`, `part_file`, `wiring_lookup`, `bom_check`; write tools for files and models, each approved by the owner | [mcp.ts](https://github.com/voidbrain/Blueprints/blob/main/src/mcp.ts), [mcp-writes.ts](https://github.com/voidbrain/Blueprints/blob/main/src/mcp-writes.ts) (blueprints:F-002, blueprints:F-003-T06) |

### 👺 jf-sebastian-army

Started 2026-12-30. Phase 1 is simulation only: nothing in it can reach a real robot, and a check holds that.

| Module | Domain | Code |
|---|---|---|
| Bridge | One Python process per simulation run, checked messages, limits and a clean stop | [src](https://github.com/voidbrain/jf-sebastian-army/tree/main/src) (jf-sebastian-army:F-001) |
| Simulations | A stand-in today; the two-wheeler with legs in MuJoCo, its worlds and pass checks are planned | [sim](https://github.com/voidbrain/jf-sebastian-army/tree/main/sim) (jf-sebastian-army:F-002, jf-sebastian-army:F-003) |

## Shared domains

"Has" means the code exists on `main`; "needs" means a recorded or planned need; "idea" means nothing is recorded yet. A domain shared by two projects that both have code is a candidate for extraction under the rule above, not before.

| Domain | Has | Needs or plans | Extraction |
|---|---|---|---|
| Maps and geo | 🏚️ openbando: Leaflet editor, projection and calibration maths in [core/geo.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/geo.ts), browser geocoding through Nominatim ([geo.service.ts](https://github.com/voidbrain/openbando/blob/main/src/app/services/geo.service.ts)); 🗺️ hobo: Leaflet map view, the routing provider interface, leg cache and request validation ([src/app/maps](https://github.com/voidbrain/hobo/tree/main/src/app/maps)), geocoding through its server's provider | An FPV compass, now planned on the owner's ESP Mosaico instead of an M5 ([idea](ideas/mosaico.md), [F-056](work/records/F-056.md); openbando's [camera-compass.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/drawing/camera-compass.ts) is the nearest code); a Nominatim or Photon geocoder in hobo (hobo:F-013) | Not yet: compared function by function in [coordinator:F-016-T08](reviews/2026-11-shared-assets/blocks.md), nothing both would import today ([blocks criterion](#the-blocks-criterion)); revisit when hobo:F-013 adds a Nominatim geocoder (geocoding client, query coarsening, coordinate parsing, one point type) |
| Routing and places | 🗺️ hobo: ORS and OSRM routing, places and trips ([server](https://github.com/voidbrain/hobo/tree/main/server), [src/app/core](https://github.com/voidbrain/hobo/tree/main/src/app/core)) | — | Not yet: one project has code |
| Telemetry and Blackbox | 🏚️ openbando: log parser, analysis, replay ([core/flight](https://github.com/voidbrain/openbando/tree/main/src/app/core/flight)); 𖣂 nerv FPV pack: vibration analysis ([blackbox.ts](https://github.com/voidbrain/nerv/blob/main/src/blackbox.ts)), which moves to 🚁 fpvbuddy (fpvbuddy:F-014) | 🚁 fpvbuddy: the analyzer in its core (fpvbuddy:F-014-T01, which compares openbando's parser first) | Not yet: two projects read Blackbox logs, but neither imports the other's code ([blocks criterion](#the-blocks-criterion)) |
| Web Push | 𖣂 nerv: VAPID, RFC 8291 encryption and send in [push.ts](https://github.com/voidbrain/nerv/blob/main/src/push.ts), with its own payloads and subscription store; 🧊 blocks: the same protocol half as `@voidbrain/web-push` ([packages/web-push](https://github.com/voidbrain/blocks/tree/main/packages/web-push), blocks:F-001) | 🪴 grover: hub notices as Web Push (grover:F-008-T07); 𖣂 nerv moves its protocol half to the package (nerv migration step) | 🧊 blocks `@voidbrain/web-push` ([blocks criterion](#the-blocks-criterion) met: nerv and grover both import it; decision in grover `docs/decisions/web-push-shared-code.md`, owner 2026-12-14 on grover:F-008-T09); storage, payloads and retries stay in each project |
| 3D (three.js) | 🏚️ openbando ([src/app/three](https://github.com/voidbrain/openbando/tree/main/src/app/three)) | — | Not yet |
| UI components and genUI surfaces | 𖣂 nerv: [shared/surface.ts](https://github.com/voidbrain/nerv/blob/main/shared/surface.ts) catalogue (`nerv-status-card`, `nerv-notice-card`, `nerv-checklist-card`, `nerv-recipe-card`), rendered by [web/src/surface-renderer.ts](https://github.com/voidbrain/nerv/blob/main/web/src/surface-renderer.ts); 🧱 bricks: tokens, themes base/plain/eva, the components and the same four surfaces as Angular components ([projects/bricks](https://github.com/voidbrain/bricks/tree/main/projects/bricks), published on npm, 0.32.0 on 2026-12-13), used by 𖣂 nerv's dashboard (nerv:F-130); 🏚️ openbando [design-system](https://github.com/voidbrain/openbando/tree/main/design-system) | 𖣂 nerv replaces its own copies of bricks components (nerv:F-130-T20, nerv:F-130-T23, nerv:F-164-T48); consumers hobo, grover and fpvbuddy | 🧱 bricks, started early at the owner's request ([coordinator:F-012](BACKLOG.md#f-012)); components added only on real demand |
| Fleet, batteries and crashes | 𖣂 nerv FPV pack ([fleet.ts](https://github.com/voidbrain/nerv/blob/main/src/fleet.ts), [batteries.ts](https://github.com/voidbrain/nerv/blob/main/src/batteries.ts)); 🚁 fpvbuddy battery views | Moves from nerv's FPV pack to 🚁 fpvbuddy | A move, not a shared package: the battery core is 🚁 fpvbuddy's own package, its views live in fpvbuddy, and NERV reaches the data over fpvbuddy's MCP server only (nerv:F-101-T08; [blocks criterion](#the-blocks-criterion)); nerv's FPV pack views retire once the data moves (rule for screens above) |

## Keeping it current

A session that adds a component, or a module that owns a domain, updates this page in the same change. The [gap review](agents/gap-review.md) reads it: a domain whose Has column gains a second project is reported as an extraction candidate.
