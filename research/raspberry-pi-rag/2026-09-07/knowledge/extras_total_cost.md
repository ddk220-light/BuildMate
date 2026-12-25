# Required extras and total cost

Agent-authored, source-checked research cards. Human review pending. Checked 2026-09-07.

## E01 — Budget for a usable project, not only the board

Families: linux_pi

**Source facts:** A Linux Pi setup needs suitable power and boot media. Desktop use adds a display, input devices and cables; headless setup uses another computer and a network.

**Derived guidance:** Ask whether the budget covers the board alone or everything. Subtract accessories already owned. Price extras from retailer offers before claiming an all-in total.

**Useful question:** Does your budget include power, storage, cables and a display?

- [Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Hardware prerequisites; Equipment

## E02 — Pi 5 power supply and peripheral load

Families: pi5

**Source facts:** The official 27 W USB-C supply offers 5.1 V at 5 A and is intended for Pi 5, including higher-power USB peripherals. Its other USB-PD voltage profiles do not describe Pi 5's normal input voltage.

**Derived guidance:** Check the supply's actual 5 V capability and peripheral load. A charger's headline wattage alone is insufficient.

**Useful question:** Which power supply and USB devices will you use?

- [27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/) — Raspberry Pi 27W USB-C Power Supply; Specification

## E03 — Pi 5 sustained-load cooling

Families: pi5

**Source facts:** The Active Cooler is designed for sustained heavy loads on Pi 5 and combines a heatsink with a temperature-controlled fan.

**Derived guidance:** Include a compatible cooling arrangement for sustained compute use and ask about enclosure and fan-noise preferences. Do not assume the same cooler fits Pi 4.

- [Active Cooler](https://www.raspberrypi.com/products/active-cooler/) — Raspberry Pi Active Cooler

## E04 — Breadboard connections without soldering

Families: pico, picow, pico2, pico2w, zerow, zero2w

**Source facts:** Pico-family boards are sold with and without fitted headers. Bare Zero 2 W has an unpopulated 40-pin header footprint.

**Derived guidance:** For a solder-free build, select an explicitly presoldered offer. A package containing loose header strips does not meet that requirement.

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Variants
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification

## E05 — Compute Module carrier and boot storage

Families: cm4

**Source facts:** Compute Modules require a suitable carrier to expose interfaces. CM4 Lite lacks onboard eMMC; other CM4 variants include eMMC.

**Derived guidance:** Verify the carrier, power, storage and wireless requirements together. Do not recommend a module alone as a complete plug-in desktop computer.

- [Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html) — Compute Module hardware
- [Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/) — Specification

## E06 — NAS storage power and network extras

Families: pi4, pi5

**Source facts:** The official NAS tutorial uses external USB storage, a powered hub and Ethernet.

**Derived guidance:** Check drive power requirements and network speed. A microSD boot card is not automatically sufficient storage for a home file server.

- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Supplies; Choose the right storage
