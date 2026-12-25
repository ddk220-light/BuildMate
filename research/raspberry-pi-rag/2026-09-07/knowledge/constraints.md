# Constraints and unsuitable choices

Agent-authored, source-checked research cards. Human review pending. Checked 2026-09-07.

## C01 — Pico cannot run a Linux desktop or Home Assistant OS

Families: pico, picow, pico2, pico2w

**Source facts:** Pico runs flashed microcontroller firmware and does not run Linux.

**Derived guidance:** If the required application is a Linux desktop or Home Assistant OS, reject Pico for that role and explain the relevant Linux-board choices. Pico may still serve as a peripheral sensor.

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware

## C02 — No exact battery life, game FPS or AI speed from specifications alone

Families: all

**Source facts:** Manufacturer specifications describe processors, memory and interfaces; they do not provide measurements for the customer's particular software and peripherals.

**Derived guidance:** This corpus has no workload-specific battery, emulator FPS, multi-camera AI or SSD-throughput benchmark set. Ask for the workload and mark the requested number unknown rather than inventing it.

**Limit:** Evidence-boundary rule authored for this spike; not a performance claim from the publishers.

- [Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification

## C03 — 2.4 GHz wireless is not 5 GHz support

Families: picow, pico2w, zero2w, zerow

**Source facts:** Pico W/WH, Pico 2 W and Zero 2 W list 2.4 GHz wireless. Pi 4/5 list dual-band wireless.

**Derived guidance:** If the project must connect directly to a 5 GHz-only network, these 2.4 GHz-only boards do not satisfy that requirement without changing the networking plan.

- [Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/) — Specification
- [Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/) — Specification
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification

## C04 — A tutorial's example board is not a minimum requirement

Families: all

**Source facts:** The NAS tutorial demonstrates Pi 4 8 GB. Home Assistant separately publishes an at-least-2-GB recommendation for its Pi installation.

**Derived guidance:** Label example configurations, documented minimums and our suggested headroom separately. Do not infer a universal memory requirement from a project photograph or shopping list.

- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Choose the right Raspberry Pi
- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware

## C05 — An unclear project needs a useful next question

Families: all

**Source facts:** Linux Pi and Pico target different software environments, and complete setups require different peripherals.

**Derived guidance:** For 'Which Pi should I buy?', first ask what the project must do. Then ask only unresolved constraints that could change the choice: software, connections, size, budget or assembly comfort. Do not force a recommendation before knowing the task.

**Limit:** Conversation policy derived for the advisor; not a quoted manufacturer recommendation.

- [Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series; Hardware prerequisites
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
