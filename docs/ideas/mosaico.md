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

### Owner note, 2026-12-15 ~20:30

> no, i will add a gps module to mosaico so can live show position while moving. [~/Projects/ELRS]
> some tests were already done but without mosaico. ELRS backpack sends telemetry over normal wifi too. but if esp-now
> can let me stay connected to iphone too, this is a good point.

So the pilot position comes from a GPS module on the Mosaico, and both telemetry routes (Wi-Fi UDP and ESP-NOW) are
weighed below.

## Prior work: the owner's ELRS folder

A local folder on the owner's Mac, not a Git repository (`~/Projects/ELRS`), read-only here:

- `Android/`: a web radar and a Node bridge (`bridge.js`) run in Termux. It listens for the backpack's telemetry over
  Wi-Fi UDP on port 14550, finds the MSP v2 (`$X<`) frames that wrap CRSF telemetry, reads the CRSF fields big-endian
  (GPS lat/lon/altitude/satellites, link RSSI, battery), and forwards them to a WebSocket on 8766; HTTP on 8181.
- `Compass/` and `AndroidNative/`: small Android apps that read the phone's rotation vector and magnetometer for a
  heading display.
- `t3s3/`: Arduino sketches for a LilyGO T3-S3 with an OLED. `gps`, `rawgps`, `minimalgps` and `gpsscanner` read a
  UART GPS at 9600 baud (NMEA, TinyGPSPlus); `sketch` already joins the backpack's Wi-Fi, decodes drone GPS from the
  UDP frames and shows it next to its own GPS fix: the compass, without a heading sensor and without the Mosaico.

**Reusable on the Mosaico:** the frame decoder (`decodePacket` in `t3s3/sketch/sketch.ino`, same layout as
`Android/bridge.js`), the TinyGPSPlus NMEA reading over a UART, and the bearing and distance maths of
`Android/radar.js` and `math.js`. The Arduino code ports to ESP-IDF as a component (TinyGPSPlus is plain C++).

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
| Sensors | BMI270 IMU, two BMM150 magnetometers; no GPS on board (the owner adds a module) |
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
- **Pilot position:** a GPS module the owner adds to the Mosaico, read live while the pilot moves (on the expansion
  connector, a UART at 9600 baud as on the T3-S3). The home point from telemetry is only a fallback while the module
  has no fix.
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

Two ways to receive the backpack's telemetry:

| Route | Mosaico's Wi-Fi | iPhone link | NERV over Wi-Fi in the field |
|---|---|---|---|
| Wi-Fi UDP, port 14550 (tested on the T3-S3) | joins the backpack's Wi-Fi network | BLE (ESP32 Wi-Fi and BLE coexist) | no: Wi-Fi is taken by the backpack |
| ESP-NOW | stays free | BLE; or the phone hotspot only if its channel matches the backpack's ESP-NOW channel, and the iPhone picks the channel, so not reliable | yes, Wi-Fi stays free |

- **BLE is the dependable iPhone link in the field either way.** ESP-NOW's gain is that Wi-Fi stays free for NERV.
- **To verify on the device (F-056-T02):** the backpack sends ESP-NOW to the bound address, so the Mosaico would need
  the binding-phrase-derived MAC, as a VRx backpack does; and the ESP-NOW channel must match any network the Mosaico
  has joined.
- **Companion mode talks to NERV** over Wi-Fi (home Wi-Fi, or the iPhone's personal hotspot with "Maximise
  compatibility" on, which forces 2.4 GHz) or over USB to the Mac. At the office the hotspot avoids the office Wi-Fi
  login, which the device cannot do.
- **iPhone over BLE needs a native wrapper:** iOS Safari has no Web Bluetooth. If BLE to the phone is wanted, wrap
  the existing Angular app with Capacitor; not a new app.
- **The mode follows what is present:** backpack packets seen, the compass page; NERV reachable, the companion; a
  long press switches by hand.
- **Battery:** 65 mAh will not last a field session with the screen, radios and GPS on. Power it from the radio's USB port
  or a small power bank (to measure in [F-056-T02](../work/tasks/F-056-T02.json)).

## Recommendation: no fork of esp-claw at first

Depend on esp-claw upstream and keep the NERV-specific code (the NERV endpoint, the compass page, the board
configuration) as our own component in our own repository. Fork only if upstream refuses a change we need: a fork
of a project this active costs a merge every week.

## Open questions

1. Where the firmware lives: a new repository, or inside 🚁 FPVBuddy or 𖣂 NERV ([F-056-T01](../work/tasks/F-056-T01.json), owner).
2. Which use comes first: the compass or the companion (F-056-T01, owner).
3. Does the device receive the backpack's telemetry over UDP and over ESP-NOW while BLE to an iPhone stays connected,
   and what does ESP-NOW need (the bound MAC, a matching channel) (F-056-T02, F-056-T03)?
4. Battery life with the screen, Wi-Fi or BLE and the GPS on, and whether the radio's USB port can power it (F-056-T02).
5. Can USB act as a HID or a video sink, to show part of the Mac's screen (F-056-T02)?
6. Which GPS module, and how it attaches to the expansion connector (F-056-T01, owner).

## Owner decision (F-056-T01)

Answer in chat, for example: "Mosaico: new repo, compass first, GPS <module> on the expansion connector".

- **Where the firmware lives:** (a) a new repository (an ESP-IDF project with our esp-claw component), (b) inside
  🚁 FPVBuddy (the compass belongs to FPV), or (c) inside 𖣂 NERV (the companion belongs to NERV).
- **Which use first:** the compass or the companion.
- **The GPS module:** which one (a UART NMEA module such as the one used on the T3-S3 reuses that code) and how it
  attaches to the Mosaico's expansion connector. The owner fits it before the spike (F-056-T04).

## Radio check (F-056-T03)

When F-056-T02 has flashed the listener (UDP and ESP-NOW), the agent writes the copy-paste steps here: power the radio
with the backpack on, near the device, and read the packet counters on its screen.

## Fit the GPS module (F-056-T04)

After the owner's choice in F-056-T01, the agent writes here the wiring for the chosen module (which expansion
connector pins carry power, ground, TX and RX) and a check: the module's LED blinks once it has a fix outdoors.
