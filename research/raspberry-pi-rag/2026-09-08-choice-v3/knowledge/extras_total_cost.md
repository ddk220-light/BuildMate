# Required extras and total cost

Expanded source research, checked September 8, 2026. Agent-authored; human review pending.

## E01 — Build a project basket from what is actually missing

**Source facts**

A usable Pi computer requires suitable power and boot media. Raspberry Pi's getting-started guide distinguishes headless setup from a desktop with display and input devices. Home Assistant's Pi route additionally names at least 32 GB microSD storage, a reader and Ethernet. A file server needs data storage beyond whatever boot card was selected. Direct Zigbee devices require a compatible coordinator for ZHA.

**Advisor interpretation**

Ask which items are already owned, including their board fit and capacities, then make a short missing-parts list. A Pi 4 household hub might need the board, Pi 4 supply, A2 card, case and radio extension, while the laptop, Ethernet lead and coordinator are already owned. A Pi 5 processing server also needs a compatible cooling plan; an old Pi 4 case is not a verified substitute. A headless project need not buy a dedicated display just to follow an imaging guide. Quote a bare-board price as a board price, and compare kits only after reading the actual bill of materials: a kit with a 16 GB card does not by itself meet Home Assistant's 32 GB card path. Date retailer evidence and leave unpriced extras as a list rather than inventing a total.

**Useful questions**

Does the budget cover just the board or the complete setup, and which exact parts can be reused?

**Limitations**

A dated online stock flag does not show a local store's inventory, pickup slot, current checkout total, or that every required accessory is in a kit.

**Sources**

- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Hardware prerequisites; Set up a headless Raspberry Pi
- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — Introduction
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Supplies

## E02 — Pi 5 supply profiles, USB disks and the shared peripheral budget

**Source facts**

The official 27 W Pi supply specifies 5.1 V at 5 A. Raspberry Pi's hardware documentation says Pi 5 can boot from a good 5 V/3 A supply, but then restricts downstream USB current to 600 mA. A detected suitable 5 V/5 A supply permits 1.6 A for peripherals. The USB ports and fan header share the peripheral power budget; it is not a separate full allowance per USB port.

**Advisor interpretation**

A laptop charger's 65 W headline is insufficient to approve a Pi 5 plus bus-powered SSD. Ask for its output table at 5 V, the cable and the SSD/enclosure power requirements. Its largest wattage may be available at a higher voltage. A known official Pi supply is a concrete alternative when the user wants to finish a parts list without researching that charger, but it does not prove that every combination of disks fits the available USB budget. A powered drive/enclosure or appropriate powered USB hub can provide the drive's power separately. Keep memory selection independent of this issue: more RAM cannot make a weak supply power an SSD. For a sustained server, evaluate the fan and storage together rather than approving each against an imagined separate budget.

**Useful questions**

What does the supply label offer at 5 V, which cable is used, and is the SSD bus-powered or independently powered?

**Limitations**

An unknown charger may be usable, but wattage alone does not verify it. No SSD startup/current measurement or complete accessory price is supplied.

**Sources**

- [Raspberry Pi 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/) — Specification
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — Power supply; USB; Raspberry Pi 5

## E03 — Cooling a Pi 5 that also processes files for long periods

**Source facts**

The Raspberry Pi Active Cooler is made for Pi 5 and combines an aluminium heatsink, thermal pads and a temperature-controlled blower. It mounts with push pins and connects to the Pi 5 four-pin fan header. Raspberry Pi documents thermal throttling when the processor becomes hot; cooling can reduce throttling. Its hardware guide lists the Active Cooler and the Pi 5 fan case as official options, and notes that the fan draws from the same current budget as USB peripherals.

**Advisor interpretation**

For a server that spends long periods compressing backups while Samba remains available, include a Pi 5-compatible cooling option in the initial parts list. That is an inference from a sustained workload, not evidence that its particular job will run at a fixed clock or complete within a stated time. Confirm whether a fan is acceptable and choose the enclosure and cooler together so their mounting and airflow work. Do not silently reuse a Pi 4 enclosure or assume every HAT/case leaves the cooler enough room. If the user wants passive-only operation, leave performance conditional on the actual enclosure and load instead of promising an unmeasured silent equivalent. RAM capacity does not remove thermal limits.

**Useful questions**

Will the processing run for long periods, is a fan acceptable, and which enclosure or expansion board must fit?

**Limitations**

No temperature, noise, throttling or processing-time measurements exist for the proposed finished enclosure. Cooling is not proof of sufficient power for the attached disks.

**Sources**

- [Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/) — Features; Specifications
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — Temperature management; Add heat sinks; Raspberry Pi 5 fans

## E04 — Budget the complete solder-free connection path

**Source facts**

Pico variants are available with bare castellated pads or presoldered headers. First-generation H/WH and explicitly named Pico 2 with-headers versions provide fitted pin connections. The official beginner workflow uses USB for programming; external lessons add a breadboard and connections. A presoldered controller is only one part of a solder-free system.

**Advisor interpretation**

Inspect each item in the path from board pin to accessory: controller headers, breadboard spacing, jumper ends, sensor connector and any display breakout. Loose header strips in a package do not become a solder-free solution. A bare e-paper panel, terminal block, STEMMA cable and Raspberry Pi HAT are different connection arrangements. Select accessories with documented connectors and an appropriate cable rather than assuming they fit because both say Raspberry Pi. For a beginner blinker, itemise the controller, data cable, breadboard, leads, LED and resistor; for later lighting include sensor, strip, driver/level shift and power. Keep taxes, shipping and non-catalog parts separate from the saved board quote. Where a no-solder user requires a wireless fitted-header offer and none is available in the dated catalog, state that constrained no-match instead of quietly dropping assembly requirements.

**Useful questions**

Do you need only the board assembled, or must the entire project avoid soldering?

**Limitations**

This card expands Pico assembly guidance. Zero-family connector and offer details must still be checked in their own board references; no accessory pricing or current stock is asserted.

**Sources**

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Variants; Board layouts
- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — Your first binaries
- [Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all) — Wiring
- [Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather) — Hardware
- [STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test) — CircuitPython wiring, libraries and readings

## E05 — Compute Module carrier and boot storage

**Source facts**

A usable CM4 system needs a compatible carrier to provide power and physical I/O. Lite variants lack onboard eMMC and need a carrier-supported boot medium. On the official CM4IO the microSD slot serves Lite only; eMMC models use the onboard device attached to that SD interface. Flashing eMMC requires an appropriate carrier/programming connection and another computer. The documented flow enters USB boot mode, exposes storage through rpiboot, writes an OS image, then restores normal boot. This is different from simply inserting a desktop Pi's prepared microSD card.

**Advisor interpretation**

Build the shopping list around the actual carrier: matching CM4 RAM/eMMC/radio variant; carrier-specified power supply; mounting hardware and thermal solution; programming-capable USB cable and host; storage for Lite or the selected eMMC capacity; required display, USB and sensor cables; enclosure; and antenna arrangement where the design needs it. Ask whether the carrier allows access to the USB boot control and whether wireless clearance is maintained. An external antenna is conditional, not compulsory for every wireless module. Use the carrier documentation for voltage and connector details, because the reference IO board's power socket does not define third-party boards. Count local application data and updates when sizing persistent storage, distinct from RAM.

**Useful questions**

What exact carrier, boot medium, host computer and power arrangement will the assembled system use?

**Limitations**

Third-party carrier compatibility, antenna performance, cooling adequacy and accessory costs remain unverified. A module-only price does not establish complete system cost.

**Sources**

- [Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html) — Compute Module 4 IO Board; Flash an image to a Compute Module
- [Compute Module 4 specifications](https://www.raspberrypi.com/products/compute-module-4/) — Specification

## E06 — Keep the NAS boot card, data disk and disk power distinct

**Source facts**

The Raspberry Pi NAS tutorial lists a microSD boot card, external USB storage, powered USB hub and Ethernet. A powered hub in that example is a way to supply the disk independently; it is not a statement that every separately powered enclosure needs an additional hub. Pi 4's total USB peripheral allowance is 1.2 A. Pi 5's allowance depends on the supply, so a USB connector alone does not establish adequate disk power.

**Advisor interpretation**

Inventory the data drive's capacity, USB bridge/cable and its actual power arrangement before spending on a board. For one already independently powered USB SSD, reuse that supply and connect its data path to USB 3 on the selected Pi; do not add a hub solely because it appears in the tutorial. Keep the OS on a boot microSD for the straightforward setup and mount the data partition at its own persistent path. Check whether the disk already holds files before selecting a preparation step. Include an Ethernet lead and a usable LAN port, while remembering that a laptop still connected through slow Wi-Fi can limit the transfer. Charge only missing items to the project budget and leave their prices unknown until a retailer basket exists.

**Useful questions**

Which drive, bridge and power supply are owned, and must the existing data remain on the disk?

**Limitations**

USB link rates and current allowances are not measured copy performance. A boot card is not automatically enough data capacity, and a single stored copy is not an independent backup.

**Sources**

- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Supplies; Choose the right storage
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — Power supply
- [Configuration: external storage](https://www.raspberrypi.com/documentation/computers/configuration.html) — External storage; Mount a storage device
