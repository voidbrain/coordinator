# HaloOS on the DJI Goggles 2: live video out for the ground station

Owner, 2026-12-20, in chat, sharing <https://halo.racecopter.io/index.html#faq>: "we have goggles 2, it let use
android / rpi to out video live, use custom fonts, in future other cameras such openipc. would be possible / useful
to grab from it? for the ground station part of JF Sebastian?". Later: "it's the only working with g2".

**State: an idea awaiting the owner's decision, not adopted.** Nothing moves in the queue; the first steps below are
proposed for the owner to choose.

## What HaloOS is (from its page, 2026-12-20)

HaloOS 0.9, a free community add-on for the DJI Goggles 2 and Integra:

- **Live video out**, H.264 1080p50: over USB to an Android phone at up to about 47 Mb/s; over Wi-Fi as RTSP at
  `rtsp://<goggles>/live` (one client, TCP); mirroring to a Mac or Windows PC at about 12 ms.
- **A spectator ground station** on a Raspberry Pi 4.
- **Colour OSD fonts.**
- **No telemetry out** (planned only), **no API or SDK**.
- **No published source and no licence.** OpenIPC support is only "exploring".
- On the O4 Pro it needs root ADB at each boot. Installing it is at the owner's own risk.

## Decisions given in chat (2026-12-20)

- **Halo's code is not copied, scraped or decompiled:** it is closed and has no licence, so nothing of it can be
  reused.
- **It is used only as a black box,** through its standard outputs (RTSP or USB H.264). Any tool that reads the
  stream (ffmpeg, a recorder) is ours and works with any H.264 source.
- **Ask the developer** (Open Collective or Discord) for the source, a licence or a documented interface.
- **👺 J. F. Sebastian Army's own bots use the open route** (OpenIPC video, MAVLink telemetry;
  [jf-sebastian-army.md](jf-sebastian-army.md), "Control and the four gates" and "Owner answers, third round"), not
  Halo. Halo stays a way to get clean video from the owner's existing DJI quads, not a part of the Army's control
  path: it has no telemetry and no interface to depend on.

## Where it would help

- **👺 J. F. Sebastian Army, the ground station side:** a live view from a DJI quad on the Mac or a Pi spectator
  screen, beside the ArduPilot ground station of step 2. View only: no control and no telemetry go through Halo.
- **🚁 FPVBuddy:** a flight's clean video (no OSD burned in, unlike the goggles' DVR) recorded against the build that
  flew it, ready for review.
- **🏚️ OpenBando:** flight replay with video alignment (its "replay" area), and openbando:F-053 (a bando rebuilt as
  a point cloud from flight video), which works better on clean, full-rate video than on DVR with OSD. F-053 and the
  replay are OpenBando's; FPVBuddy keeps the build and the flight.

## Proposed first steps (for the owner to decide)

1. 🧑 **The owner installs HaloOS on the Goggles 2**, at their own risk, after noting the restore path: the stock DJI
   firmware reflashed through DJI Assistant 2 (or the method Halo's FAQ names for removing it), checked before the
   install.
2. **An agent check on the Mac:** record the RTSP stream with ffmpeg (`ffmpeg -rtsp_transport tcp -i
   rtsp://<goggles>/live -c copy flight.mp4`) for a few minutes, and measure the bitrate, dropouts (missing frames,
   reconnects) and latency (a stopwatch filmed through the goggles and shown on the Mac). Evidence: the file, the
   numbers and the ffprobe output.
3. **Then decide on a recorder:** in 🚁 FPVBuddy (the flight's video next to its build) or in 𖣂 NERV (a recording
   job), or neither, based on step 2's numbers.

In parallel, whatever is chosen: ask Halo's developer for the source, a licence or a documented interface.
