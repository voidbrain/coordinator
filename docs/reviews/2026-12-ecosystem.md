# The ecosystem picture against the triple loop, 2026-12-22

Step `coordinator:F-061-T01`. The owner in chat: "nerv ecosystem i would approve. we did a three loop explanation, should be connected / review ? is this schema useful for agents too?"

**Compared:** the approved picture (version 8: 12 cards, 57 links, 11 kinds of link), [SOLUTION](../SOLUTION.md) at `3d9e316`, and each project's own files on its `main`: `.harness.json`, `package.json`, `evals/gauntlet/`, its MCP server and the steps named below. For NERV's tools and coding work: the names of the servers, tools and repositories in the settings of the base NERV-01. No tool was called, so "works today" means built and connected, not tested here.

**Result:** 51 of the 57 links work today, 6 do not yet. The chapter was right about the three loops and out of date about almost everything around them.

## Links in the picture that do not work yet

| Link | Evidence | What it waits for |
|---|---|---|
| NERV gives Clay coding work | Clay is not in the base's list of coding repositories | The owner's setting |
| NERV gives Blocks coding work | Blocks is not in that list | The owner's setting |
| NERV asks Hobo | Hobo's MCP server has six tools (`server/mcp.ts`) and was tried on a development NERV on 2026-12-16 (hobo:F-011-T02); the base has no Hobo server registered | The owner registers and allows it |
| Hobo builds its screens with Bricks | No `@voidbrain/bricks` in Hobo's `package.json` | hobo:F-010-T02 |
| Grover warns NERV | Grover has `grover_alerts` and NERV has the poller (nerv:F-122-T04, closed); the base has no alert source set | nerv:F-122-T02, then the agent in the tent, grover:F-005-T04 |
| Clay gives NERV its drawings and boards | No use of Clay in NERV's code; `@voidbrain/clay` is not on the npm registry | nerv:F-175-T04 |

## Links that are true with a condition

| Link | Condition |
|---|---|
| Bricks to Coordinator | Three style files read from a checkout of Bricks (`bricksCss` in `src/screen.mjs`), not the package |
| Blueprints asks FPVBuddy | Only its `bom_check` tool does, by calling `list_spares`. The base starts Blueprints with FPVBuddy's address, but allows NERV only `blueprint_lookup` and `part_file`. The permission for `bom_check` is missing, so NERV cannot start this. No open NERV step covers it (searched 2026-12-22) |
| NERV asks Grover | Three read tools are allowed; the hub is installed, but no agent runs in the tent |

## Planned links the picture leaves out

| Link | Step |
|---|---|
| OpenBando builds its screens with Bricks | openbando:F-060 |
| Gauntlet tests OpenBando's assistant | openbando:F-057 |
| FPVBuddy warns NERV (battery storage) | The tool exists (`list_storage_alerts`, fpvbuddy:F-013); delivery is nerv:F-101-T09 |

## What the chapter said and the projects' files disprove

All corrected in SOLUTION with this review.

| It said | The files say |
|---|---|
| Two shared enablers and four domain modules | Three shared parts (Blocks was missing) and six projects (Clay and Blueprints were missing); `.solution.json` has eleven repositories |
| NERV reaches every domain module over MCP | OpenBando has no MCP server and Hobo's is not registered |
| Bricks' npm publishing is "not yet" | 0.40.0 is on npm, published by its release workflow with provenance |
| Bricks has three themes | Five: `simple` and `blueprint` too |
| Hobo's MCP surface is "planned" | Built: hobo:F-011 and hobo:F-018, every step closed |
| FPVBuddy is a "planned" alert producer and nothing else | It has MCP tools that NERV and Blueprints use, and its alerts are in the shared shape |
| NERV is a client of Grover's hub only | Also of FPVBuddy, Blueprints and the live index |
| Gauntlet is vendored by NERV | Also by FPVBuddy, Grover, Hobo, Clay and Blueprints |
| No row for Clay, Blueprints and Blocks under "Components and contracts" | Three rows added, and one for `@voidbrain/web-push` under "Version compatibility" |
| Versions read on 2026-12-21 | Harness, Bricks and Blocks read again on 2026-12-22 |
| FPVBuddy maps nothing onto Bricks | It has its own Bricks theme since fpvbuddy:F-008-T02 |
| The solution has eleven repositories (goals) | Twelve; the goals themselves are unchanged |

## Left as it is

- **The board file** has 12 cards and no link: F-061-T04.
- **The domain map** still calls FPVBuddy's and Hobo's tool contracts unwritten, and Hobo's, Clay's and Blueprints' MCP servers planned: F-061-T08.
- **"Shared components"** in SOLUTION is a dated reading of 2026-12-14 and was not read again; FPVBuddy's battery page has moved to Bricks since (fpvbuddy:F-008-T05).
- **"Integration acceptance"** names three joins (NERV with Grover, NERV with Gauntlet, Harness with all). It has no check for FPVBuddy, Blueprints, Hobo or the live index. Adding one is an agreement to test, not a correction.

## Open questions for the owner

Not answered on 2026-12-22:

1. **Coding work for Clay and Blocks.** Shall NERV's coding agents work on them? It is one setting on the base.
2. **Hobo in chat.** Shall the base register Hobo's tools?
3. **Goals for Blocks.** It was created on 2026-12-14, the day the goals were approved, and has none.

The picture stays as it is: it draws every link the same way, and the chapter says which ones do not work yet. The three planned links it leaves out join it when they work.

## Is it useful for agents?

Yes, as text rather than as a picture. An agent that changes a shared part needs to know who uses it, and an agent that builds on a link needs to know that it exists. The file of links (F-061-T02) and the live index's answer (F-061-T07) give that in a few lines.
