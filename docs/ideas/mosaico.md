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

## The new shape: a NERV Idea (2026-12-24, evening)

**Status, 2026-12-28:** built, in the repository [nerv-mosaico](https://github.com/voidbrain/nerv-mosaico): one Idea of
our own on the Idea SDK, installed on the owner's Mosaico since 2026-12-24. Its README and docs/PLAN.md say what works;
this section is the plan of that evening. One part went another way: NERV is reached over HTTPS, on Wi-Fi or through
the iPhone, with a key for each device, not over MQTT with a message server.

Owner, 2026-12-24 (quotes): "i think i'll add more mosaico since they can work together and standalone"; "radio elrs
backpack to mosaico via esp now for drone compass / radar (a dedicated part) / nerv part (status and interact) / wifi
mqtt and bluetooth with iphone / mac / standalone or multiple mosaico, dashboard will adapt"; "id prefer total control
so maybe a fork?"; "can be a standalone nerv device instead of a buddy?"; "i'd avoid a third party app for nerv".

Where this section and the older plan below differ, this one holds. Read in Espressif's source on 2026-12-24; only
what is marked "seen" was tried on the device.

**Recommended (the owner's choice, F-056-T01): one NERV Idea of our own on Espressif's
[Idea SDK](https://github.com/esp-mosaico/mosaico-idea-sdk) (Apache-2.0), not a fork.** An Idea is a complete
firmware application. We own every screen and what it sends; the SDK is a pinned dependency for display, touch, sound,
Wi-Fi setup and updates. Vibe Mode sits in its own partition and stays as the way back.

- The device has one place for an application, so a NERV Idea replaces Claw or USB Device while it is installed. The
  compass and NERV are therefore two parts of **one** Idea, not two Ideas.
- The SDK can include the Claw agent, with its Anthropic backend, as an optional part. Its Lua hardware modules stay off.
- Bluetooth is off in the SDK and is an allowed option (LE, one connection). MQTT's client is included. ESP-NOW
  belongs to ESP-IDF; neither the SDK nor Claw uses it, so that part is ours.

| Part | Link | Notes |
|---|---|---|
| **Drone**: compass and radar | ELRS backpack over **ESP-NOW** | position and battery frames; listens only |
| **NERV**: status, then interaction | **MQTT over Wi-Fi** | one small message server on the Mac, password and encryption; NERV itself stays on 127.0.0.1 |
| **iPhone or Mac nearby** | **Bluetooth LE** | in the field and at the office; an iPhone needs a native app |

**ESP-NOW, from the [backpack's source](https://github.com/ExpressLRS/Backpack) (37f7b45)**

- The radio's Backpack setting Telemetry must be ESPNOW or WiFi: ESP-NOW is sent in both, not when it is Off.
- The backpack sends to the address made from the binding phrase, without encryption, and every bound receiver takes
  that same address. So several Mosaicos may hear one radio; to try. The phrase is a secret: never in Git.
- It starts on Wi-Fi channel 1. A Mosaico on home Wi-Fi follows the router's channel, so it hears the drone only when
  the router is on channel 1 too. In the field: ESP-NOW and Bluetooth. At home: MQTT.
- Two devices with one address must not join the same Wi-Fi network: the bound address is used only while listening
  to the radio.

**Radar without a GPS module** (owner, 2026-12-24: "can also work using movement without real gps connected? getting
from iphone position + heading by movement?"). The drone still needs its own GPS. The pilot's position, best first:

1. the iPhone's, over Bluetooth (needs the native app);
2. the take-off point: the drone's first good fix, right while the pilot stays there; no iPhone, no module;
3. steps and heading counted from the last known position: drifts, so it is shown as approximate, with its age.

A GPS module on the Mosaico becomes optional. Heading comes from the Mosaico's own magnetometers and motion sensor, also
standing still; the iPhone's direction of travel, while walking, corrects it. To measure: how much the radio, the
speaker and the magnetic connectors disturb the compass. An old or approximate position never looks exact.

**Chat** is with Misato (owner, 2026-12-24: "misato chat?"): NERV's own, over MQTT, once NERV has a narrow right to
ask. Without NERV the chat says so; a Claude-only offline mode with its own key is optional and comes later.

**One or several.** Each Mosaico works alone and shows all its pages. With more, each says on MQTT that it is there,
and each can be given one page (approvals, queues, printer, radar); when one leaves, the others show its page again.
Mosaico to Mosaico over ESP-NOW, such as one picture across two screens, comes later.

**Alone, without NERV**

| Works alone | Needs NERV on a Mac |
|---|---|
| compass and radar; clock; optionally an offline chat with Claude, with its own API key | sorties, queues, coding jobs, approvals, Misato's memory, the printer |

It can be a small NERV device of its own, but not run 𖣂 NERV: that needs a Mac's programs, repositories and storage.
Claude takes no sound, so speech alone would need another online service; near the Mac, the Mac does it.

**Interaction** starts with harmless presses (change page, refresh, ask). Approving from a device still needs its own
security decision in 𖣂 NERV.

**Corrections to the plan below**

- Seen: the official Claw firmware, also after its update on 2026-12-24, offers apps 29 modules, without `ble`,
  `mqtt`, UDP or HMAC. A Lua app cannot carry the panel over Bluetooth.
- Seen: Espressif's USB Device Idea makes the Mosaico a second Mac screen with a microphone and speaker, through its
  Mac app. The owner does not want a third-party app for NERV: not used.
- Seen: Claw's speech setting is Espressif's "Trial" service or Qwen, set to Chinese. Italian is not checked.
- Claw's web console has no password. The SDK's version asks for a pairing code shown on the screen.

**Where things live (recommended):** the firmware in a repository of its own; the hardware as a design in
🏗️ Blueprints: the parts list (Mosaico, GPS module, cables), the GPS wiring, and the printed holder or case, for one
device and for several side by side. Blueprints holds no firmware.

**Look:** pixel font and squares, black or white background, one orange, red only when something is wrong; dark as the
everyday mode, because black pixels are off on this screen. The owner has seen drawings with invented data.

**Order:** the owner's choice (F-056-T01); the NERV Idea with invented data in the SDK's simulator
([F-056-T07](../work/tasks/F-056-T07.json)); on the device, with a yes for the installation; MQTT; the drone part;
Bluetooth; several devices.

## Plan: the NERV status panel (2026-12-24)

The device has arrived. Owner, 2026-12-24 (quotes): "yes, plan the mosaico as a nerv status panel / evaluate
bluetooth. / a double use iphone / elrs radio was already planned", and "how do i connect claude to esp mosaico ai esp
claw? / probably custom firmware will be needed". The compass and its iPhone link above stay as planned; the panel is
the first, read-only part of the companion.

### What it shows

One glance, no private text: counts and states only, never a message, a mail subject or an approval's content.

| Page | Shows |
|---|---|
| Home | all well, needs a look or down; how many things wait for the owner's yes; the age of the data |
| Queues | running, waiting and stopped |
| Printer | percent and time left, or why it stopped |

- Each message says how NERV is (`ok`, `down` or `sign-in expired`) and how old its last good reading is; the panel
  counts on from there with its own timer, so it needs no clock. Data older than two minutes is greyed with its age. A
  lost link, a stopped NERV and an expired sign-in (30 days) never look healthy.
- Italian and English, accents included. If Lua can drive the motor, it buzzes once for a new approval: the message
  carries a number that grows with each one, so a reconnection does not buzz again.
- "Why it stopped" is one of a fixed set of codes worded on the panel, never NERV's own text or a file name.
- **It approves nothing.** Approval from a device needs its own security decision in 𖣂 NERV, whose
  native-approvals contract keeps paired native clients read-only.

### Which link

| Link | For | Against | Use |
|---|---|---|---|
| **Bluetooth LE from the Mac** | NERV keeps listening on this Mac only; no NERV credential on the panel; Wi-Fi stays free | needs a sender in the Mac app and the macOS Bluetooth permission; one room's range; stops when the Mac sleeps | **the panel, when it stands away from the Mac** |
| Wi-Fi to NERV | works through the whole house | NERV listens on 127.0.0.1 only, so it needs a new network door, and a credential on a device whose web console has no password | not now |
| USB serial | no radio, and the cable is there for power | tied to one Mac by the cable, not a wall charger; not checked whether a Lua app can read it | **tried first**: if it works and the panel stays cabled to the Mac, it is the simplest |
| Bluetooth LE to an iPhone | works in the field and at the office | needs a native iPhone app (Safari has no Web Bluetooth) | later, with the compass |

The sender is 𖣂 NERV's menu-bar app (`native/NervMenuBar`): it is already paired with a read-only credential. It
connects to the panel, writes a small status message on each change and at least once a minute, and nothing else.

What esp-claw's documentation says about Bluetooth (read 2026-12-24; not yet tried on the device):

- Its Lua `ble` module is a **peripheral with a GATT server**, up to three peers, MTU up to 517. The Mac, and later an
  iPhone, connect to it. It cannot scan or connect out, which this design does not need.
- Pairing is "Just Works" by default: encrypted, but without proof of who is connecting. A stranger in range could try
  to pair and write a false status, or fill the three places. So pairing is not trusted: each message carries a
  counter and a signature (HMAC) made with a random key used for this panel only, and the panel drops the rest. The
  spike checks that Lua can do this and how a full or stale pairing list is cleared, which Lua cannot do itself.
- `ble` and `ble_hid` (media keys, keyboard, mouse) cannot advertise at the same time.
- Espressif's guide gives the chip Bluetooth Classic too, but the ESP-IDF pages for the ESP32-S31 list LE only: plan no Classic audio.
- Bluetooth next to Wi-Fi is not described there: measure it.

### The panel and the radio on one device

| Mode | Bluetooth LE | Wi-Fi radio | Firmware |
|---|---|---|---|
| Panel at the desk | the Mac writes the status | home Wi-Fi, only for the Claude chat | stock esp-claw with a Lua app |
| Compass in the field | iPhone | the ELRS backpack, over UDP | to check: whether Lua can read UDP |
| Compass in the field | iPhone | the ELRS backpack, over ESP-NOW | **custom build**: esp-claw lists no ESP-NOW Lua module |

One GATT service serves both: a status message written to the device, and later the compass's readings sent from it.
The switch between modes stays as in the connection design above.

### Claude on the device

No custom firmware is needed: esp-claw has an Anthropic preset, set at run time.

1. With the Mosaico awake and on the same Wi-Fi, open `http://esp-claw.local/` or `http://<its address>/`.
2. System Settings, "LLM & Image Generation": choose Anthropic, enter an API key, press "Fetch models" and choose one.
3. Save, then ask it something in its chat.

- It needs an API key from the Claude Console, billed by use. Make one for this device only, in its own workspace with
  a low monthly spend limit, so it can be revoked alone.
- esp-claw's web console is plain HTTP without a password, and its pages do not say that the stored key is encrypted.
  Anyone on the same network, or a web page open on a computer there, may be able to reach it: treat that key as one
  that can leak, hence the low limit. With Wi-Fi off, which the panel allows, the console is out of reach.
- This Claude is separate from NERV and gets no NERV access. The panel works without it.

### Speaking with Misato

Owner, 2026-12-24 (quote): "i would also use its mic and dunno if has stt capabilities. to speak with misato, check
sorties, queues, etc. it is only en/cn tho so dunno italian."

**Italian is possible, because the Mac does the listening, not the Mosaico.** The Mosaico only records and plays.

1. Hold the button and speak. The Mosaico records while it is held, and shows that it is recording.
2. The sound goes to the Mac app over the panel's link and is deleted once it is text.
3. The Mac turns it into text on the device itself, in Italian or English (Apple's speech framework, the choice of
   NERV's own voice evaluation of 2026-11-15; the Mac app does not have it yet).
4. The panel shows the words it understood; a tap sends them to Misato.
5. The answer is shown on the screen and spoken with the Mac's Italian or English voice.

What is known (documentation read 2026-12-24, not tried on the device):

- esp-claw documents no speech recognition. Its Lua `audio` module records PCM, encodes Opus or AAC, and plays files.
- Espressif's own library (ESP-SR) knows spoken commands in English and Chinese only on this chip. Its wake words cover
  more languages, but Italian is not named. So: a button, no wake word.
- Lua can read a button being pressed, held and released; whether it sees the AI button is not stated.
- There is no ready-made audio over Bluetooth. Short Opus recordings as ordinary Bluetooth data may be fast enough:
  measure it. USB is the easier link here too.

Limits:

- First only questions that read: sorties, queues, printer, reminders. **No approval by voice**, and nothing that
  changes something.
- The Mac app's credential in 𖣂 NERV is read-only and cannot ask Misato anything. A narrow "ask" right needs its own
  security decision in NERV.
- Anyone in the room could press the button and hear the answer: private content such as mail stays out.

### Order of work

1. **Try it on the device ([F-056-T05](../work/tasks/F-056-T05.json)).** A Lua app on the stock firmware shows the three
   pages from invented data sent by a small test sender on the Mac, over USB serial and over Bluetooth. No NERV data,
   no new firmware.
2. **Decide from the result**, USB or Bluetooth. A module that exists but is not in the stock firmware needs our own
   build; one that does not exist (ESP-NOW, managing pairings) needs a component of our own. Neither needs a fork.
3. **The sender in 𖣂 NERV**, as a record in NERV's own backlog: a switch in Settings, and the Bluetooth permission if
   Bluetooth is chosen. Check there that the read-only credential reaches what the pages need: the printer's progress
   is not in the answers the Mac app reads today, so the Printer page may need a small read-only addition or come later.
4. **Voice**, once the panel works: try the microphone, the link and Italian
   ([F-056-T06](../work/tasks/F-056-T06.json)), then the "ask" right in NERV.
5. **The compass**, as already planned (F-056-T02 to T04).

The 65 mAh battery means the panel lives on a USB cable. A firmware update may erase the device: copy anything worth
keeping first.

Sources: esp-claw [models](https://esp-claw.com/en/guides/models-and-channels/),
[web console](https://esp-claw.com/en/guides/web-console/),
[security](https://esp-claw.com/en/develop/architecture/security-model/),
[apps](https://esp-claw.com/en/guides/create-apps/), [ble](https://esp-claw.com/en/reference/lua/modules/ble/),
[audio](https://esp-claw.com/en/reference/lua/modules/audio/), [button](https://esp-claw.com/en/reference/lua/modules/button/) and
[lvgl](https://esp-claw.com/en/reference/lua/modules/lvgl/); ESP-IDF
[Bluetooth LE on the ESP32-S31](https://docs.espressif.com/projects/esp-idf/en/latest/esp32s31/api-guides/ble/overview.html);
ESP-SR [spoken commands](https://docs.espressif.com/projects/esp-sr/en/latest/speech_command_recognition/README.html) and
[wake words](https://docs.espressif.com/projects/esp-sr/en/latest/wake_word_engine/README.html).

## Recommendation: no fork

Build our own Idea on Espressif's SDK (see "The new shape"): full control of the application, with the SDK pinned and
updated when we choose. Fork the SDK only if it refuses a change we need: a fork of a project this active costs a
merge every week.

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
