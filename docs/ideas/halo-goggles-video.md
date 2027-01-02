# HaloOS on the DJI Goggles 2: live video out, and our own receiver and goggles tap

Owner, 2026-12-20, in chat, sharing <https://halo.racecopter.io/index.html#faq>: "we have goggles 2, it let use
android / rpi to out video live, use custom fonts, in future other cameras such openipc. would be possible / useful
to grab from it? for the ground station part of JF Sebastian?". Later: "it's the only working with g2". Same day,
looking closer: "but doing our custom firmware is still interesting. any starting point?".

**State: an idea and research spike awaiting the owner's decision, not adopted.** Nothing moves in the queue; the
steps below are proposed, and the recon in the spike is legitimate interoperability work on hardware the owner owns
(DJI Goggles 2), not a commitment to build or ship anything. This amendment is
[#456](https://github.com/voidbrain/coordinator/pull/456).

## The three apps the owner looked at (2026-12-20)

Only one of them runs on the goggles. The other two run elsewhere and read the stream the Goggles 2 already emit.

- **CosmoStreamer** — a **receiver** app that runs on a **Raspberry Pi**. It runs no code on the goggles. It
  impersonates the DJI Fly phone app's USB client and pulls the video the Goggles 2 already send over USB.
- **SquirrelCast** — a **receiver** app that runs on an **Android phone**. Same idea: it impersonates the DJI Fly
  USB client. It needs DJI Fly closed (one USB client at a time).
- **HaloOS** — the **only goggles-side option** of the three, and the only one working with the G2 for the
  custom-font / OSD / OpenIPC extras. It is a **mod on top of stock DJI firmware, not a firmware replacement**: a
  non-destructive add-on that gets root and installs its own programs and UI alongside DJI's firmware, with a
  "Restore Stock UI" option. Same category as fpv.wtf's **wtfos** on the older goggles. Closed: no published source
  and no licence.

> Correction to the first version of this idea,
> [#455](https://github.com/voidbrain/coordinator/pull/455): that version treated HaloOS as something used "only as
> a black box through its RTSP or USB H.264 output". That is only half the picture. HaloOS is goggles-side, and the
> plain receiver route — CosmoStreamer or SquirrelCast, or our own — needs nothing installed on the goggles at all.

## The video-out protocol on the Goggles 2

- The Goggles 2's **native video-out is the proprietary DJI-Fly USB protocol** — what the DJI Fly phone app speaks
  when a phone is plugged into the goggles. A receiver (CosmoStreamer, SquirrelCast, or our own) impersonates that
  client.
- This is **different from the old V1/V2 'voc-poc' magic-packet trick, which does not work on the Goggles 2.**
  fpv.wtf's **voc-poc** (MIT licence) is the open reference for pulling goggles video, but it targets the V1/V2
  goggles, not the G2.
- HaloOS's RTSP (`rtsp://<goggles>/live`) and its USB H.264 out are goggles-side outputs it adds once installed;
  they are a different path from the native DJI-Fly USB stream a receiver reads.

## HaloOS, from its page (2026-12-20)

HaloOS 0.9, a free community add-on for the DJI Goggles 2 and Integra:

- **Live video out**, H.264 1080p50: USB to Android up to about 47 Mb/s; Wi-Fi RTSP at `rtsp://<goggles>/live` (one
  client, TCP); mirroring to a Mac or Windows PC at about 12 ms.
- **A spectator ground station** on a Raspberry Pi 4.
- **Colour OSD fonts.**
- **No telemetry out** (planned only), **no API or SDK**.
- Installed by a **WebUSB installer in the browser**; it gets **root**. On the O4 Pro it needs root ADB at each
  boot. Installing it is at the owner's own risk; it has a "Restore Stock UI" option.
- **No published source and no licence.** OpenIPC support is only "exploring".

## Decisions given in chat (2026-12-20)

- **We may build our own.** A custom route is interesting (owner). The spike below gathers enough to build **our own
  receiver first** (reimplement the DJI-Fly USB client for the G2, standing on voc-poc) and **our own goggles-side
  tap / mod later**.
- **Halo's and DJI's code is not copied, scraped, decompiled or shipped.** We learn interfaces, methods and facts;
  if we ever open-source or ship, we use a **clean-room split**: one person reads and documents what Halo does, a
  different person builds ours from that description, never from Halo's code. **Open-source tools and libraries Halo
  uses may be used directly** (e.g. libjpeg-turbo, Zadig, any WebUSB library).
- **Ask the developer** (Open Collective or Discord) for the source, a licence or a documented interface.
- **👺 J. F. Sebastian Army's own bots use the open route** (OpenIPC video, MAVLink telemetry;
  [jf-sebastian-army.md](jf-sebastian-army.md), "Control and the four gates"), not Halo and not the goggles. Halo (or
  our own tap) stays a way to get clean video from the owner's existing DJI quads, not part of the Army's control
  path: it has no telemetry and no interface to depend on.

## The research / reverse-engineering spike (proposed)

All three recon windows are legitimate interoperability reverse engineering on hardware the owner owns.

**(a) Observe Halo's WebUSB installer.** Watch it install from the browser:

- **Browser devtools, Network tab:** what the installer downloads from its server, and especially which
  **open-source tools and libraries** it pulls in (libjpeg-turbo, Zadig, a WebUSB library, …) — those we can use
  directly.
- **A USB capture (usbmon / Wireshark):** what files it writes to the goggles and how it gets root (the root entry
  method).

**(b) 🧑 The owner installs HaloOS on the Goggles 2**, at their own risk, after noting the restore path ("Restore
Stock UI", and the stock firmware reflashed through DJI Assistant 2 if needed).

**(c) Read-only recon on the goggles,** with Halo's root ADB open — reads only, no writes:

- `ps` / `top`: which process serves the video.
- the `/dev` video nodes; the DJI binaries and config; how the DJI-Fly USB stream is served.
- logs and `/proc`.
- the aim: map the video pipeline and the USB protocol.

**Boundary.** Learn interfaces, methods and facts. Do **not** copy or ship Halo's or DJI's binaries. If we ever
open-source or ship, use the clean-room split above (one person reads and documents, a different person builds ours
from that description). Open-source tools and libraries Halo uses may be used directly.

**Output of the spike:** enough understanding to build **our own receiver first** (reimplement the DJI-Fly USB client
for the G2, standing on voc-poc), then **our own goggles-side tap / mod** later.

### Tools (owner asked, 2026-12-20)

Mapped to the recon windows above.

- **Window (a), watch the install:** Chrome DevTools Network tab and `chrome://usb-internals`; **Wireshark + usbmon**
  for the USB capture. Save the downloaded payloads, and note which open-source libraries and tools Halo pulls (those
  are usable directly). Caveat: **USB capture is weak on macOS** — do it on a **Linux box or a Pi**, or on Windows
  with **USBPcap** (Windows also needs Halo's **Zadig** driver swap).
- **Window (c), explore the rooted goggles:** **adb** (platform-tools) — `adb shell` / `adb pull`; `ps`, `ls /dev`,
  `/proc`, `lsof`, `netstat`. If the goggles shell is bare, push a static **aarch64 busybox / strace / gdbserver**.
- **Analysis of the pulled binaries:** **Ghidra** (free; decompile the ARM / aarch64 video daemon),
  **radare2 / rizin + Cutter** as an alternative, **binwalk** (carve filesystems), **dji-firmware-tools** (DJI
  unpacking).
- **The DJI-Fly USB protocol, for our receiver:** **Wireshark** on a real DJI Fly ↔ goggles capture (needs usbmon on
  a rooted Android, or a Linux host sitting between phone and goggles). Check the **fpv.wtf** and **SquirrelCast**
  notes first — SquirrelCast has already reimplemented this client.

**Caveats to keep in mind.** The owner's Mac is weak for USB capture, so plan a Linux box or a Pi for windows (a) and
the protocol capture; **Ghidra and binwalk run fine on the Mac.** If Halo's payloads turn out to be encrypted
(server-backed, SHA-256), install-time packet capture shows little, and the real source becomes **Ghidra on the
binaries pulled via adb after rooting (window c)**. Minimum kit: **Ghidra, Wireshark, adb, binwalk, plus a Linux box
or a Pi.**

## A trial of REA (owner, 2027-01-02)

The owner said yes in chat to a trial of [REA](https://github.com/morluto/rea) (MIT, npm `rea-agents`, release 7.2.0 of
2026-12-17): an MCP server and CLI that lets a coding agent inspect apps, web pages and firmware and shows its evidence;
it works with an installed Ghidra. It is one planned step, F-071-T01, behind the open work: local copies only, nothing
written to the goggles, no attempt on encrypted firmware or a lock, the same questions with Ghidra alone for comparison,
and a dated evaluation with adopt or not. It does not adopt the rest of the spike above.

## Where it would help

- **👺 J. F. Sebastian Army, the ground-station side:** a live view from a DJI quad on the Mac or a Pi spectator
  screen, beside the ArduPilot ground station of step 2. View only: no control and no telemetry go through Halo. This
  is the ground station's eyes — see the architecture decision below.
- **🚁 FPVBuddy:** a flight's clean video (no OSD burned in, unlike the goggles' DVR) recorded against the build that
  flew it, ready for review.
- **🏚️ OpenBando:** flight replay with video alignment (its "replay" area), and openbando:F-053 (a bando rebuilt as a
  point cloud from flight video), which works better on clean, full-rate video than on DVR with OSD. F-053 and the
  replay are OpenBando's; FPVBuddy keeps the build and the flight.

## Architecture decision: J. F. Sebastian Army autonomy is base-station-first

Recorded here and in [jf-sebastian-army.md](jf-sebastian-army.md), which owns the Army's control design ("Control and
the four gates").

**Base-station-first, split by loop speed:**

- **Always on-board:** stabilization, failsafe and the local reflexes (obstacle-stop). The fast loops never leave the
  bot.
- **On the ground base station first:** planning and vision, which use the goggles video as the station's eyes. Moved
  on-board only later, once the behaviour is proven.
- **A walking ground bot before a flyer.**

This matches the recorded phases: phase 1 is sim-only; phase 2 is one real bot behind the four gates. **On-board
autonomy would use the bot's own camera (OpenIPC / MAVLink), not the goggles** — the goggles route is for the base
station's eyes, not for the bot's own control loop.

## Open questions (for the owner and the Halo developer)

- **Does Halo's planned "O4" support apply to the Goggles 2 + an O4 air unit, or only to the Goggles 3 / N3?** The
  Goggles 2 are O3-era, and O4 usually pairs with the Goggles 3. Halo always talks to the **goggles**, never a direct
  radio receiver — so "O4 support" means its **goggles-side tap handling an O4-fed stream**, plus the extra rooting an
  O4 setup needs. Verify which goggles on their Discord.
- **Is Halo's root ADB persistent on the G2, or re-rooted each boot?** The research found a re-root at each boot on
  the O4 / O4 Pro; the G2 is unconfirmed.
- **Ask the Halo developer** (Open Collective / Discord) for the source, a licence, or a documented interface.

## Proposed first steps (for the owner to decide)

1. Run recon window (a) first: observing the installer needs only a browser and a USB capture, nothing changed on the
   goggles.
2. 🧑 The owner installs HaloOS (window b), then recon window (c), plus an **ffmpeg RTSP check**: record
   `rtsp://<goggles>/live` for a few minutes (`ffmpeg -rtsp_transport tcp -i rtsp://<goggles>/live -c copy
   flight.mp4`) and measure bitrate, dropouts (missing frames, reconnects) and latency (a stopwatch filmed through the
   goggles and shown on the Mac). Evidence: the file, the numbers and the ffprobe output.
3. Then decide what to build: **our own receiver** (a DJI-Fly USB client for the G2) and/or a recorder in 🚁 FPVBuddy
   (the flight's video next to its build) or in 𖣂 NERV (a recording job), based on the spike's findings.

In parallel, whatever is chosen: ask Halo's developer for the source, a licence or a documented interface.
