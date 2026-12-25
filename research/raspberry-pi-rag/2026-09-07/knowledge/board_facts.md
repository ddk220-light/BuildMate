# Board facts and variants

Agent-authored, source-checked research cards. Human review pending. Checked 2026-09-07.

## F01 — Linux computer or Pico microcontroller

Families: all

**Source facts:** Pi single-board, Zero, keyboard, and Compute Module families are computers. Pico uses RP2040 or RP2350 microcontrollers, runs flashed firmware, and does not run Linux.

**Derived guidance:** Identify the required runtime before comparing RAM or prices.

- [Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards

## F02 — Raspberry Pi 5 compute, memory and connections

Families: pi5

**Source facts:** Pi 5 has a 2.4 GHz quad-core Cortex-A76 CPU. Manufacturer RAM variants are 1, 2, 4, 8 and 16 GB. Interfaces include Gigabit Ethernet, dual-band Wi-Fi, two USB 3 and two USB 2 ports, dual 4K60 HDMI, two MIPI camera/display connectors, and PCIe 2.0 x1 via an adapter.

**Derived guidance:** Choose the RAM variant separately from the board family; PCIe storage requires additional hardware.

- [Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification

## F03 — Raspberry Pi 4 memory and connections

Families: pi4

**Source facts:** Pi 4 uses a quad-core Cortex-A72 processor and offers 1, 2, 4 or 8 GB RAM. It has dual-band Wi-Fi, Gigabit Ethernet, two USB 3 and two USB 2 ports, two micro-HDMI outputs and a 40-pin GPIO header.

**Derived guidance:** A supported application and a lower total kit cost can justify Pi 4. It is not interchangeable with Pi 5 accessories.

- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification

## F04 — Zero 2 W compact Linux computer

Families: zero2w

**Source facts:** Zero 2 W has a 1 GHz quad-core Cortex-A53 CPU, 512 MB RAM, 2.4 GHz Wi-Fi, Bluetooth, microSD, mini-HDMI, micro-USB OTG and CSI camera connection. Its footprint is 65 by 30 mm.

**Derived guidance:** Consider compact Linux projects after checking memory, peripheral and network requirements.

- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification

## F05 — Original Zero and Zero W are different from Zero 2 W

Families: zero, zerow

**Source facts:** Original Zero has a 1 GHz single-core CPU and 512 MB RAM. Zero W adds 2.4 GHz Wi-Fi and Bluetooth. Both use mini-HDMI and micro-USB; the original Zero does not include onboard wireless.

**Derived guidance:** Do not infer wireless support or quad-core performance from the word Zero alone.

- [Raspberry Pi Zero](https://www.raspberrypi.com/products/raspberry-pi-zero/) — Specification
- [Raspberry Pi Zero W](https://www.raspberrypi.com/products/raspberry-pi-zero-w/) — Specification

## F06 — Pi 3 B+ networking has a USB 2 limit

Families: pi3bplus

**Source facts:** Pi 3 B+ has a 1.4 GHz quad-core Cortex-A53 CPU, 1 GB RAM, dual-band Wi-Fi, four USB 2 ports and full-size HDMI. Its Gigabit Ethernet connection runs over USB 2, with manufacturer-stated maximum throughput of 300 Mbps.

**Derived guidance:** Do not promise gigabit file-transfer throughput from the Ethernet label.

- [Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/) — Specification

## F07 — Pi 3 B legacy board profile

Families: pi3b

**Source facts:** Pi 3 B has a 1.2 GHz quad-core 64-bit CPU, 1 GB RAM, onboard wireless, 100 Base Ethernet, four USB 2 ports and full-size HDMI.

**Derived guidance:** Verify application support before choosing it for a new project or reusing an existing kit.

- [Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/) — Specification

## F08 — Pi 3 A+ compact board profile

Families: pi3aplus

**Source facts:** Pi 3 A+ has a 1.4 GHz quad-core Cortex-A53 CPU, 512 MB RAM, dual-band Wi-Fi, one USB 2 port, full-size HDMI, CSI and DSI connections.

**Derived guidance:** Limited memory and USB connectivity matter when comparing it with Pi 3 B+ or Pi 4.

- [Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/) — Specifications

## F09 — Pi 1 B+ legacy board profile

Families: pi1bplus

**Source facts:** Pi 1 B+ has a BCM2835 processor, 512 MB RAM, four USB 2 ports, a 40-pin GPIO connector and microSD storage.

**Derived guidance:** Treat this as a legacy compatibility choice; check a maintained OS and the project's architecture requirements.

- [Raspberry Pi 1 Model B+](https://www.raspberrypi.com/products/raspberry-pi-1-model-b-plus/) — Raspberry Pi 1 Model B+
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — Architecture

## F10 — Pi 400, 500 and 500+ keyboard computers

Families: pi400, pi500, pi500plus

**Source facts:** Pi 400 integrates a keyboard with a 1.8 GHz Cortex-A72 computer and 4 GB RAM. Pi 500 uses a 2.4 GHz Cortex-A76 and 8 GB RAM. Pi 500+ has 16 GB RAM, mechanical keys and an included replaceable 256 GB M.2 SSD.

**Derived guidance:** These simplify a desk setup. A monitor and suitable power remain necessary; distinguish computer-only from kit offers.

- [Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html) — Features; Hardware prerequisites

## F11 — Compute Module 4 variant axes

Families: cm4

**Source facts:** CM4 uses a quad-core Cortex-A72 CPU. Variants differ independently in RAM (1/2/4/8 GB), eMMC (Lite/8/16/32 GB), and wireless. Lite means no onboard eMMC.

**Derived guidance:** Match all three axes to the retailer SKU and check the carrier-board design.

- [Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/) — Specification

## F12 — Pico and Pico W first-generation hardware

Families: pico, picow

**Source facts:** Pico uses RP2040: two Cortex-M0+ cores up to 133 MHz, 264 KB SRAM and 2 MB onboard flash. It exposes analogue inputs and programmable I/O. Pico W/WH add 2.4 GHz Wi-Fi and Bluetooth; plain Pico/H do not.

**Derived guidance:** RAM in KB and flash storage in MB are not comparable to a Linux Pi's GB RAM options.

- [Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/) — Specification

## F13 — Pico 2 and Pico 2 W hardware

Families: pico2, pico2w

**Source facts:** Pico 2 uses RP2350 with two Cortex-M33 or two Hazard3 RISC-V cores up to 150 MHz, 520 KB SRAM and 4 MB onboard flash. Pico 2 W adds 2.4 GHz Wi-Fi and Bluetooth.

**Derived guidance:** More resources can help embedded firmware; they do not turn Pico 2 into a Linux computer.

- [Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/) — Specification
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Raspberry Pi Pico 2; Key features
