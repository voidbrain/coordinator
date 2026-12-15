# Mosaico: an FPV compass and a NERV companion

**Added:** 2026-12-15, owner in chat. Tracked in [F-056](../work/records/F-056.md).

The owner ordered an Espressif [ESP Mosaico](https://mosaico.ai/en) and wants it for two things: an FPV "compass"
and a 𖣂 NERV companion. Owner, 2026-12-15 ~20:20 (quote):

> ordered https://mosaico.ai/en ... idea is for fpv "compass", using gps + drone gps via elrs backpack wifi. and for
> nerv companion. has mic and little camera, can be used to speak and listen. can show part of monitor (via usb i
> think) or some rapid buttons. need to "switch" from one to another? ... maybe bluetooth better so can connect radio
> wifi + iphone bl? ... at office cannot login mosaico to office wifi. needs native app for iphone? ... has esp claw,
> https://github.com/espressif/esp-claw worth a fork to customize to nerv?

This is the "M5 FPV compass" idea of [DOMAINS.md](../DOMAINS.md) (Maps and geo), now on this device; 🏚️ OpenBando's
[camera-compass.ts](https://github.com/voidbrain/openbando/blob/main/src/app/core/drawing/camera-compass.ts) is still
the nearest existing code.

## The device

From Espressif's [user guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s31/esp-mosaico/user_guide.html), read 2026-12-15:

| Part | What it has |
|---|---|
| SoC | ESP32-S31, dual-core RISC-V 320 MHz, 16 MB PSRAM |
| Radios | Wi-Fi 6 on 2.4 GHz only; Bluetooth 5.4 LE and Classic; 802.15.4 |
| Screen | 2.16" 480x480 touch |
| Audio | one microphone, ES8311 codec, 3 W speaker amplifier |
| Camera | a separate module in the left slot |
| USB | USB 2.0 High Speed, Type-C, OTG |
| Sensors | BMI270 IMU, two BMM150 magnetometers; **no GPS** |
| Controls | POWER, AI and BOOT buttons; vibration motor |
| Battery | 65 mAh (very small) |
| Software | ESP-IDF board support package; the guide recommends esp-claw |

Not stated: price, camera resolution, whether USB can act as HID or video, enterprise (802.1X) Wi-Fi.

[esp-claw](https://github.com/espressif/esp-claw): an Apache-2.0 C agent framework for ESP32 (S3, P4, C5, S31), with
OpenAI- and Anthropic-style APIs and custom endpoints, an MCP server and client, trimmable modules and custom
components; very active (commits on 2026-12-14).

## Two uses

### FPV compass

- **Own heading:** from the two magnetometers (tilt-compensated with the IMU).
- **Drone position:** GPS telemetry from the ExpressLRS backpack on the radio.
- **Pilot position:** the arming or home point from the same telemetry, or the phone's location; the device has no
  GPS of its own.
- The screen shows the bearing and distance from the pilot to the drone against the device's own heading: where to
  look, or where to walk to a downed quad.

### NERV companion

- **Push-to-talk voice:** the AI button records, NERV answers through the speaker (Italian and English, as every
  model-facing feature).
- **Quick-action buttons:** a few touch buttons that run NERV actions (approve a card, start a job, a status check).
- **A small screen:** status cards from NERV, or a region of the Mac's screen if USB video proves possible (unstated
  in the guide).
- The camera module could later send a photo to NERV; not a first goal.

## Connection design

- **Compass mode needs no Wi-Fi network.** ExpressLRS backpack telemetry is sent over ESP-NOW, which needs no Wi-Fi
  association (to verify on the device). So the device can listen to the radio's backpack and keep BLE or Wi-Fi at
  the same time, with no manual switching.
- **Companion mode talks to NERV** over Wi-Fi (home Wi-Fi, or the iPhone's personal hotspot with "Maximise
  compatibility" on, which forces 2.4 GHz) or over USB to the Mac. At the office the hotspot avoids the office Wi-Fi
  login, which the device cannot do.
- **iPhone over BLE needs a native wrapper:** iOS Safari has no Web Bluetooth. If BLE to the phone is wanted, wrap
  the existing Angular app with Capacitor; not a new app.
- **The mode follows what is present:** backpack packets seen, the compass page; NERV reachable, the companion; a
  long press switches by hand.
- **Battery:** 65 mAh will not last a field session with the screen and radio on. Power it from the radio's USB port
  or a small power bank (to measure in [F-056-T02](../work/tasks/F-056-T02.json)).

## Recommendation: no fork of esp-claw at first

Depend on esp-claw upstream and keep the NERV-specific code (the NERV endpoint, the compass page, the board
configuration) as our own component in our own repository. Fork only if upstream refuses a change we need: a fork
of a project this active costs a merge every week.

## Open questions

1. Where the firmware lives: a new repository, or inside 🚁 FPVBuddy or 𖣂 NERV ([F-056-T01](../work/tasks/F-056-T01.json), owner).
2. Which use comes first: the compass or the companion (F-056-T01, owner).
3. Does the device receive ELRS backpack ESP-NOW packets while associated to Wi-Fi or connected over BLE (F-056-T02, F-056-T03)?
4. Battery life with the screen and Wi-Fi on, and whether the radio's USB port can power it (F-056-T02).
5. Can USB act as a HID or a video sink, to show part of the Mac's screen (F-056-T02)?
6. Pilot position: the home point from telemetry, or the phone's location through the companion link?

## Owner decision (F-056-T01)

Answer in chat, for example: "Mosaico: new repo, compass first" or "Mosaico: in FPVBuddy, companion first".

- **Where the firmware lives:** (a) a new repository (an ESP-IDF project with our esp-claw component), (b) inside
  🚁 FPVBuddy (the compass belongs to FPV), or (c) inside 𖣂 NERV (the companion belongs to NERV).
- **Which use first:** the compass or the companion.

## Radio check (F-056-T03)

When F-056-T02 has flashed the ESP-NOW listener, the agent writes the copy-paste steps here: power the radio with the
backpack on, near the device, and read the packet counter on its screen.
