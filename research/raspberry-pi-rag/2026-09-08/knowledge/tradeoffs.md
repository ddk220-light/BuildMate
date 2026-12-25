# Selection trade-offs

Expanded source research, checked September 8, 2026. Agent-authored; human review pending.

## T01 — Choose the runtime and development path before the board price

**Source facts**

MicroPython on Pico supplies embedded hardware interfaces and a REPL; a Linux Pi runs an operating system and its supported applications. The C/C++ SDK compiles firmware for a selected board. These are distinct ways of building a project, even when all examples use Python-like syntax or Raspberry Pi branding.

**Advisor interpretation**

Ask what the hobbyist wants to learn as well as what the finished object does. For learning circuits, start with an onboard blink, then one resistor-limited external LED, then a button or sensor. MicroPython lets the learner change timing and inspect inputs interactively. For an existing C++ motor controller, staying with its proven runtime may matter more than changing to the latest board. A weather screen can run firmware if its display and API client fit; a browser-based kiosk needs Linux. A two-board robot is an option when a Linux camera application and separate motor-control firmware have different needs. This is an inferred project architecture, not a universal requirement. Clarify whether budget is for a board or the complete device before narrowing offers.

**Useful questions**

What will run on the board, what hardware does it connect to, and are you learning electronics or reproducing a specific existing project?

**Limitations**

An inexpensive controller can still need an expensive display, motor driver, enclosure or power system.

**Sources**

- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — What is MicroPython?; REPL
- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — SDK setup; Board selection
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Hardware prerequisites

## T02 — Choose Pi 4 or Pi 5 from the actual server job

**Source facts**

Pi 4 has an Arm Cortex-A72 processor, USB 3 and Gigabit Ethernet. Pi 5 uses Cortex-A76 cores and adds a PCIe 2.0 x1 interface. Its PCIe connector needs a suitable adapter for devices such as M.2 storage; a bare Pi is not an NVMe drive enclosure. Pi 5's official cooling options and power requirements are separate parts of a usable sustained-load system. Pi 3 B+ Ethernet is routed over USB 2, with a manufacturer-stated 300 Mbps maximum.

**Advisor interpretation**

For a simple Samba share or dedicated automation hub, an owned Pi 4 can avoid replacing working power, case and storage arrangements. Prefer a Pi 5 candidate when the project has substantial concurrent CPU work, such as a file server that also runs a long compression task, or explicitly needs its PCIe expansion. That preference is inference from processor/interface capabilities; the manufacturer's general performance comparison cannot supply the duration of this particular job. Choose the OS and application architecture before selecting an exact memory SKU. Add a Pi 5-compatible cooling and power arrangement to the comparison. More RAM within a board family does not create additional Ethernet ports or improve the drive's interface. Compare complete practical baskets after subtracting only verified owned equipment.

**Useful questions**

Which programs run at the same time, what is the slow or missing capability, and which board-specific accessories are already owned?

**Limitations**

No matching application benchmark or complete-basket price is available. Do not promise faster end-to-end NAS transfers or compression completion times.

**Sources**

- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification
- [Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/) — Features
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — Power supply
- [Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/) — Specification

## T03 — Separate a documented RAM floor from a suggested working margin

**Source facts**

Home Assistant's recommended Home Assistant OS route on Pi calls for a Pi 4/5 with at least 2 GB RAM. Pi-hole documents 512 MB RAM. These statements describe different applications and installation paths, not a general rule for every Linux server. Home Assistant Recorder retains state history in a database, and its retention/filter settings affect storage activity.

**Advisor interpretation**

First list what runs concurrently: Home Assistant core, installed apps, a database, camera processing, voice services, file serving or a desktop. Then separate the publisher's requirement from our proposed margin. A 4 GB Home Assistant shortlist may be justified by owned hardware or the available catalog variant; label that reason explicitly instead of changing the documented 2 GB floor. A Pi 3 B's 1 GB exceeds Pi-hole's stated requirement and supports trying an owned board for Pi-hole alone. A user's measured memory usage is useful when attributed to the user and to that run. Do not multiply a nominal per-device allowance by a count of sensors or cameras to fabricate capacity. Likewise, long file/history storage belongs in the disk plan; it cannot be satisfied by buying RAM.

**Useful questions**

Is this one service, or which additional programs and database/history settings will be active simultaneously?

**Limitations**

Published minima do not establish latency under load. No workload-specific memory profile, safe camera count or universal headroom percentage is supplied.

**Sources**

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — Hardware
- [Recorder](https://www.home-assistant.io/integrations/recorder/) — Configuration Variables; Configure filter

## T04 — Compact Linux: space versus memory and ports

**Source facts**

A compact Linux design must fit the board, the connectors and the running software. Zero 2 W is 65 × 30 mm, quad-core and fixed at 512 MB RAM, with 2.4 GHz Wi-Fi and one micro-USB OTG port. Pi 3 A+ is wider at 65 × 56 mm but adds built-in 5 GHz and one USB Type-A port while retaining 512 MB. Pi 4 and Pi 5 offer larger memory choices, several USB ports and wired Ethernet. None of those dimensions includes a tall GPIO header, a USB plug or a camera ribbon's bend.

**Advisor interpretation**

Ask for the actual logger or service: language, native dependencies, data rate, simultaneous tasks and storage retention. Choose Lite when the user will administer it remotely and needs no desktop. A Zero 2 W with fitted headers is a practical candidate for a 2.4 GHz GPIO logger whose app fits; an A+ is a different candidate when 5 GHz is mandatory and one USB device is sufficient. List microSD, regulated power and connections explicitly. Storage must hold the OS plus the required logs; determine retention from sample record size and interval. An 8 GB card is not an 8 GB RAM upgrade. If the project runs on batteries, measure the whole system rather than infer runtime from CPU specifications.

**Useful questions**

What must fit inside the enclosure, which network band and devices are fixed, and how much data must remain locally between downloads?

**Limitations**

These selections are workload-based inferences. App memory and battery life remain unmeasured unless the user supplies trustworthy measurements.

**Sources**

- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
- [Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/) — Specifications
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specifications
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — Editions
- [Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf) — Physical Specification, page 4

## T05 — Wireless and fitted headers solve different requirements

**Source facts**

The documented Pico variant matrix separates wireless connectivity from presoldered headers. Pico H and Pico WH have fitted pins; Pico 2 offers explicitly named with-headers versions. W indicates Wi-Fi/Bluetooth, not a solder-free assembly. A retailer bundle containing loose pin strips still needs soldering to make a reliable board-to-breadboard connection. Wireless Pico boards provide 2.4 GHz connectivity rather than 5 GHz-only network access.

**Advisor interpretation**

Apply these filters independently: required runtime, network, assembly, then saved price/stock. Bare Pico W can be sensible for someone who already solders; it does not satisfy a non-soldering buyer just because it is cheaper or available. Nor does a non-wireless header board satisfy an online data project merely because it fits a breadboard. Identify how the display or sensor connects at both ends: fitted Pico pins do not guarantee that an accessory has headers or a matching cable. Someone learning the onboard LED can start over USB without external headers; the need arises when moving to external components.

**Useful questions**

Do you need online access, and must every external connection work without soldering?

**Limitations**

No-match conclusions must be limited to the collected offers and their dated stock information; these variant facts do not establish today's inventory.

**Sources**

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico variants; Pico 2 variants; Wireless models
- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — Your first binaries

## T06 — Compute Module versus ready-to-use board

**Source facts**

A Compute Module packages CPU, RAM and optional storage/radio for integration through a carrier. A standard Pi board already exposes common desktop connectors. CM4 needs a matching carrier with power, the desired interfaces and a boot path; a cheap Lite module has no onboard eMMC. The official CM4IO has HDMI, USB, Ethernet and a microSD slot for Lite, but a custom compact carrier can expose a different selection. CM4S uses a SODIMM connector, so its similar name does not make it a plug-in substitute for CM4.

**Advisor interpretation**

Choose the standard board when the user wants to connect a TV, mouse and keyboard without designing hardware. Choose a CM4 when a compatible carrier already exists or the project deliberately calls for an embedded connector layout. Ask for carrier model and revision before specifying cables or power: do not apply Pi 4 USB-C power instructions to every carrier. Compare complete configurations, including carrier, mounting, cooling, boot storage, programming connection and antenna requirements. Reusing an established carrier can justify a CM4 even when a bare SBC looks cheaper; starting from zero can add integration work. That is a practical tradeoff, not a priced savings claim.

**Useful questions**

Do you already have a compatible carrier and provisioning method, or do you want exposed HDMI and USB connectors with minimal assembly?

**Limitations**

CM4IO specifications establish one reference carrier's behavior only. No compatibility certification or cost estimate exists for an unnamed third-party carrier.

**Sources**

- [Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html) — Compute Module 4; Compute Module 4S; IO Boards; Flash an image to a Compute Module
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specifications
