# Board facts and variants

Expanded source research, checked September 8, 2026. Agent-authored; human review pending.

## F01 — Linux computer or Pico microcontroller

**Source facts**

Raspberry Pi computer families run operating systems; a Pico is a microcontroller board programmed with firmware stored in onboard flash. The Pico series does not run Linux. MicroPython and C/C++ are documented programming routes. A laptop can edit and upload a Pico program, then the board can perform its dedicated task from an appropriate power supply without that laptop remaining connected. GPIO, ADC, PWM, I2C and SPI support common lessons involving buttons, lights and sensors.

**Advisor interpretation**

Begin with the job and existing software. A blinking LED, moisture reading, or timed pump command does not itself call for a Linux desktop. Conversely, a browser dashboard rendered by Chromium, a normal Linux Python package stack, or a Linux camera detector needs a computer platform. A Pico can be a peripheral controller alongside that computer. This division is an advisor design inference from the documented runtimes, not a claim that every project needs two boards. Account separately for the controller, load interface, sensors and power. A board-level USB connector supplies a development connection, not every interface required by the finished project.

**Useful questions**

Will the board execute a named Linux application, or read inputs and run a small control program?

**Limitations**

Device-class suitability does not establish accessory compatibility, software performance, timing guarantees or complete cost.

**Sources**

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Introduction
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series; Hardware prerequisites
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — GPIO; ADC; PWM; I2C

## F02 — Raspberry Pi 5 compute, memory and connections

**Source facts**

Raspberry Pi 5 uses a 2.4 GHz quad-core 64-bit Cortex-A76 and VideoCore VII GPU. The checked product page lists 1, 2, 4, 8 and 16 GB LPDDR4X RAM. It exposes Gigabit Ethernet, dual-band 802.11ac Wi-Fi, Bluetooth 5.0, two USB 3 ports and two USB 2 ports. Two micro-HDMI outputs support 4K60 with HDR; the specified HEVC decoder also supports 4K60. Two four-lane MIPI connectors can each serve a camera or display. PCIe 2.0 x1 requires a separate adapter, such as an appropriate M.2 HAT. It also has a microSD slot, 40-pin GPIO header, power button and RTC with an external battery connection.

**Advisor interpretation**

Choose RAM from the actual application footprint, concurrency and future workload: a desktop and browser need a different allowance from one headless daemon. More RAM cannot add a missing codec accelerator or make every ARM package supported. Budget for a suitable 5 V/5 A USB-C supply, boot storage and active cooling for sustained work. Add the exact PCIe adapter and compatible drive only if needed. Pi 4 cases do not fit Pi 5; camera cables also differ. These are component requirements, not a benchmark or complete kit quote.

**Useful questions**

Which applications run together, what storage and peripherals are connected, and does the budget include power, cooling and adapters?

**Limitations**

Do not translate the product's generation-level speed claims into task-specific FPS or latency. Manufacturer family options and the September 7 retailer snapshot are separate records.

**Sources**

- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification; Your questions answered
- [Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html) — Install a Raspberry Pi camera

## F03 — Raspberry Pi 4 memory and connections

**Source facts**

Pi 4 Model B has a quad-core 64-bit Cortex-A72, dual-band 802.11ac Wi-Fi, Bluetooth 5.0, true Gigabit Ethernet, two USB 3 ports, two USB 2 ports and a fitted 40-pin GPIO header. Its display outputs are micro-HDMI. It has separate two-lane CSI camera and DSI display ports, microSD storage and a four-pole audio/composite connector. The saved manufacturer specification states 1.8 GHz and lists 1, 2, 3, 4 and 8 GB RAM; only 1/2/4/8 GB offers occur in this retailer snapshot. It lists HEVC 4K60 decode, H.264 1080p60 decode and 1080p30 encode.

**Advisor interpretation**

For a modest Python desktop, 4 GB is a defensible starting selection when the user describes light browsing and a few applications; that is an advisor judgment rather than a measured tab limit. Reuse a working Pi 4 for still-image capture or a supported small service before paying for an upgrade without a workload reason. Required desktop items are a suitable 5 V/3 A USB-C supply, boot storage, a micro-HDMI cable, powered display and input devices. Choose a Pi 4 enclosure and any needed cooling around the actual installation. A larger SD card increases storage, not RAM.

**Useful questions**

Is this desktop work, a headless service or media capture, and which accessories are already owned?

**Limitations**

The captured manufacturer clock specification does not establish the configured clock or firmware of every older owned Pi 4. No 3 GB retailer offer or present stock is inferred.

**Sources**

- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specifications
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Set up your Raspberry Pi
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — Editions

## F04 — Zero 2 W compact Linux computer

**Source facts**

Zero 2 W fits a 65 × 30 mm board with a 1 GHz quad-core 64-bit Cortex-A53 and 512 MB SDRAM. Networking is 2.4 GHz 802.11 b/g/n Wi-Fi plus Bluetooth 4.2/BLE; it has no onboard 5 GHz radio or Ethernet connector. Interfaces include mini-HDMI, one micro-USB OTG data port, a separate micro-USB power input, microSD and a mini CSI camera connector. The bare-board specification describes an unpopulated 40-pin header footprint. The saved retailer separately offers a fitted-header version, which matters for users who cannot solder.

**Advisor interpretation**

It suits a compact Linux logger or modest capture task when the application and dependencies fit in 512 MB with the OS running. Start with Raspberry Pi OS Lite when no local desktop is needed. Check whether the app needs a 32-bit or 64-bit userland; the 64-bit processor does not increase its fixed memory. Budget for microSD boot media and suitable micro-USB power, then an OTG adapter only for USB peripherals, and a standard-to-mini cable for an official CSI camera. Account for plugs, header height and cable bends in the enclosure. Treat low power or battery endurance as unmeasured until the complete project is tested.

**Useful questions**

Must the enclosure stay Zero-sized, are fitted headers required, and does the software need USB devices or a particular Wi-Fi band?

**Limitations**

Bare SKU 5291 and fitted-header SKU 6008 were both out of stock on September 7; no restock date or full project price is known.

**Sources**

- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — Editions; Architecture
- [Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html) — Install a Raspberry Pi camera

## F05 — Original Zero and Zero W are different from Zero 2 W

**Source facts**

The original Raspberry Pi Zero and Zero W use a 1 GHz single-core processor and 512 MB RAM. Zero W adds 2.4 GHz Wi-Fi and Bluetooth; the non-W Zero has no onboard wireless. Their BCM2835 generation uses 32-bit ARM instructions. Zero 2 W is a distinct quad-core 64-bit design with the same 512 MB capacity, so the names do not identify interchangeable software targets. Zero-family display output is mini-HDMI; USB data and power use separate micro-USB connectors. The saved non-wireless Zero offer is specifically revision 1.3.

**Advisor interpretation**

When reusing an original Zero, first inspect the exact board revision and app architecture. A Python source script can still depend on compiled libraries that lack ARMv6 builds. Use a supported 32-bit Raspberry Pi OS image for the original Zero or Zero W, usually Lite for a headless task. A USB Wi-Fi adapter on non-W Zero consumes its only USB data connection and may introduce hub and power costs. A WH/fitted-header offer addresses soldering; it does not add CPU cores, RAM or 5 GHz. For a new compact Linux application, compare Zero 2 W only after checking architecture, actual memory demand and availability.

**Useful questions**

Which exact Zero model and revision is it, and is your software source code or a prebuilt ARM binary?

**Limitations**

Do not infer fitted headers, camera support on an unspecified early revision, modern browser suitability or equal app performance from the shared form factor.

**Sources**

- [Raspberry Pi Zero](https://www.raspberrypi.com/products/raspberry-pi-zero/) — Specification
- [Raspberry Pi Zero W](https://www.raspberrypi.com/products/raspberry-pi-zero-w/) — Specification
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — Architecture
- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — Product architecture table and arm6hf explanation

## F06 — Pi 3 B+ networking has a USB 2 limit

**Source facts**

Pi 3 Model B+ combines a 1.4 GHz quad-core 64-bit Cortex-A53 with 1 GB RAM, dual-band 2.4/5 GHz 802.11ac Wi-Fi, Bluetooth 4.2/BLE, four USB 2 ports and a 40-pin GPIO header. It provides full-size HDMI, CSI and DSI, microSD storage and micro-USB power. Its Ethernet controller is described as Gigabit Ethernet over USB 2.0, with a manufacturer maximum of 300 Mbps. That is materially different from the Pi 4's network connection and from the Pi 3 B's 100 Base Ethernet.

**Advisor interpretation**

It is a candidate for an existing B+-specific project or light Linux service that benefits from 1 GB RAM and several USB peripherals. Verify the OS and compiled dependencies before buying for an older tutorial. For desktop use, count the limited RAM and shared USB bandwidth; neither a Gigabit label nor four physical ports establishes full simultaneous device throughput. Required extras include suitable micro-USB power, microSD, and the actual project peripherals; desktop use adds an HDMI cable, display and input devices. A Pi 3 B bundle cannot be relabelled B+ just because it has a similar name. Check the explicit board label and carrier/HAT requirements.

**Useful questions**

Is B+ an exact hardware requirement, or do you mainly need 5 GHz, wired networking, more USB ports or more memory?

**Limitations**

No benchmark is supplied for network shares, USB disks or application responsiveness. Kit identity and contents require offer-specific evidence.

**Sources**

- [Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/) — Specification
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Set up your Raspberry Pi
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — Architecture

## F07 — Pi 3 B legacy board profile

**Source facts**

Pi 3 Model B has a 1.2 GHz quad-core 64-bit processor, 1 GB RAM, 2.4 GHz Wi-Fi, Bluetooth 4.1/BLE and 100 Base Ethernet. It includes four USB 2 ports, full-size HDMI, a 40-pin GPIO header, camera and display connectors, microSD storage and micro-USB power. Pi 3 B+ changes the CPU clock, wireless capabilities and Ethernet implementation; the model suffix therefore matters. A retailer name saying only Raspberry Pi 3 does not settle whether the kit contains B or B+.

**Advisor interpretation**

Reusing a known working B is reasonable for a lightweight supported Linux application or older hardware project when its 1 GB memory and network interfaces meet the stated needs. Select an appropriate current Raspberry Pi OS image and check that any vendor binaries and peripherals support it. The 64-bit CPU does not mean an old 32-bit OS installation can run an aarch64-only binary unchanged. For a new purchase, compare the complete build with current alternatives rather than the board price alone: include micro-USB supply, microSD and display/input parts if needed. Where 5 GHz Wi-Fi is mandatory, the B's onboard radio fails that requirement; USB network additions need explicit consideration.

**Useful questions**

Do you already own a confirmed Pi 3 B, and is 2.4 GHz or 100 Mbps Ethernet sufficient for the application?

**Limitations**

This is a hardware profile, not verification of the ambiguous Microsoft IoT bundle SKU 2733 or of a legacy tutorial's software availability.

**Sources**

- [Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/) — Specification
- [Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/) — Specification
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — Architecture

## F08 — Pi 3 A+ compact board profile

**Source facts**

Pi 3 A+ uses a 1.4 GHz quad-core 64-bit Cortex-A53 and 512 MB RAM. It includes dual-band 2.4/5 GHz 802.11ac Wi-Fi, Bluetooth 4.2/BLE, one USB 2 Type-A port, a full-size HDMI port, fitted 40-pin GPIO header, CSI camera and DSI display connections, microSD storage and micro-USB power. It has no Ethernet socket. Its compact 65 × 56 mm footprint is wider than a Zero board. The distinguishing combination is built-in 5 GHz Wi-Fi with a small board and only 512 MB memory.

**Advisor interpretation**

For a small headless Linux service whose total memory fit is established, the A+ can satisfy 5 GHz networking without an extra USB Wi-Fi adapter. The single Type-A port can directly serve one compatible USB device; a keyboard and USB sensor together would require a hub or temporary setup arrangement. Configure remote access and Wi-Fi when preparing the OS image if the final installation is headless. Add a suitable micro-USB supply, microSD and a case sized for the A+, plus the project's USB device. Compare the B+ only if extra RAM, ports or Ethernet matter enough to change budget or size. Similar model names are not sufficient reason to upgrade.

**Useful questions**

Is one USB device the complete peripheral list, does the app fit alongside the OS in 512 MB, and will 65 × 56 mm fit?

**Limitations**

The September 7 SKU 4027 board price of $25 does not cover peripherals. Wi-Fi throughput, application RAM use and antenna performance in the enclosure are not measured.

**Sources**

- [Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/) — Specifications
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — Board specifications
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — OS customisation
- [Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf) — Physical Specification, page 4

## F09 — Pi 1 B+ legacy board profile

**Source facts**

Pi 1 Model B+ is the older BCM2835/ARM11 generation with a 32-bit ARMv6 processor and 512 MB RAM. It has four USB 2 ports, a 40-pin GPIO connector, microSD boot storage, full-size HDMI and wired Ethernet. It is not Pi 3 Model B+, which has a different processor and architecture. A microSD image provides the operating system and files; it cannot change the instruction set implemented by the CPU or increase soldered RAM.

**Advisor interpretation**

Inspect the printed model before choosing an image. A lightweight project can reuse the board only if the application, OS and native dependencies support this older architecture and memory limit. Raspberry Pi OS 32-bit/Lite is the relevant starting path for a supported headless program. The label 32-bit alone is insufficient for arbitrary third-party ARM binaries: ARMv7-only code is not the same as ARMv6 support. An aarch64-only application cannot run natively on this CPU. If both the board and that application are fixed, state no supported match rather than prescribe a 64-bit SD image, a bigger card or more swap. For an approved different project, power, microSD and actual peripheral needs still have to be checked.

**Useful questions**

What model is printed on the board, and does the application publish an ARMv6-compatible 32-bit build?

**Limitations**

No application-specific performance is established. A theoretical emulation workaround is not a supported recommendation in this corpus.

**Sources**

- [Raspberry Pi 1 Model B+](https://www.raspberrypi.com/products/raspberry-pi-1-model-b-plus/) — Raspberry Pi 1 Model B+
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — Board specifications
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — Architecture
- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — Product architecture table and arm6hf explanation

## F10 — Pi 400, 500 and 500+ keyboard computers

**Source facts**

Pi 400 integrates a 1.8 GHz Cortex-A72, 4 GB RAM and keyboard; Pi 500 uses a 2.4 GHz Cortex-A76 and 8 GB; Pi 500+ adds 16 GB, mechanical keys and a replaceable 256 GB M.2 SSD preloaded with Raspberry Pi OS. All three have integrated aluminium heatsinks, two USB 3 ports, one USB 2 port, dual-band Wi-Fi, Gigabit Ethernet and a horizontal 40-pin header. All use micro-HDMI. Pi 400 supports one 4K60 or two 4K30 displays; 500/500+ support two 4K60 displays. Recommended power differs: 5 V/3 A USB-C for 400 versus 5 V/5 A for 500/500+.

**Advisor interpretation**

For a desk that needs a keyboard anyway, these reduce separate enclosure and keyboard purchases. Select 400 for a modest workload when its lower saved offer price meets budget; select more RAM and newer CPU for a demonstrated need, not an assumed browser-tab benchmark. Check keyboard language/layout before purchase. A computer-only offer still needs appropriate power, a mouse, display cable and boot storage unless explicitly included. The official kits list accessories, but the exact retailer SKU must be reconciled separately. An HDMI monitor is still required.

**Useful questions**

Which keyboard layout, workload, monitor and accessories do you already have, and is the limit computer-only or complete setup?

**Limitations**

Official kit contents do not independently verify a retailer's listing. No measured desktop workload or full kit price comparison is available.

**Sources**

- [Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html) — Features; Keyboard computer kits; Hardware prerequisites
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — Editions

## F11 — Compute Module 4 variant axes

**Source facts**

CM4 has a quad-core 64-bit Cortex-A72 at 1.5 GHz and variants with 1/2/4/8 GB RAM. The product page lists Lite/no eMMC or 8/16/32 GB eMMC and optional wireless. Wireless variants add dual-band 802.11ac and Bluetooth 5.0 with onboard/external antenna selection. RAM, eMMC and radio are independent purchasing axes: 16 GB eMMC is persistent storage, not 16 GB RAM. Two high-density 100-pin connectors interface to a carrier; they are not the SODIMM form factor of CM4S. On CM4IO, the microSD slot is usable with Lite variants only.

**Advisor interpretation**

Read all three axes in the offer. In the saved catalog, SKU 4782 is 1 GB/Lite/no Wi-Fi; 4790 is 2 GB/8 GB/Wi-Fi; 4791 is 2 GB/16 GB/Wi-Fi; 4982 is 4 GB/32 GB/Wi-Fi. A project requiring at least 2 GB RAM, 16 GB eMMC and Wi-Fi matches 4791; 4790 fails storage despite equal RAM. Check the named carrier's power, connectors, boot provisioning and radio clearance. More RAM/eMMC can be useful for measured growth, but does not establish that an unspecified carrier works.

**Useful questions**

What are the minimum RAM, eMMC and wireless requirements, and what exact carrier model/revision is supported?

**Limitations**

Current CM hardware documentation lists 64 GB eMMC while the checked CM4 product page lists up to 32 GB. This discrepancy is preserved; no 64 GB offer is added or recommended. Saved CM4 stock codes remain unresolved.

**Sources**

- [Compute Module 4 specifications](https://www.raspberrypi.com/products/compute-module-4/) — Specification
- [Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html) — Compute Module 4; Compute Module 4 IO Board

## F12 — Pico and Pico W first-generation hardware

**Source facts**

Original Pico and Pico H use RP2040: two Cortex-M0+ cores up to 133 MHz, 264 KB SRAM, and 2 MB onboard flash. The board exposes 26 multifunction GPIO, including three analogue inputs; functions overlap across pins and must be assigned using the pinout. SRAM is working memory and flash stores firmware/files. Pico W and WH add single-band 2.4 GHz Wi-Fi and Bluetooth hardware. H denotes presoldered headers; W alone does not. On non-wireless Pico the onboard LED connects to GP25; on W it is connected through the radio chip.

**Advisor interpretation**

For an established RP2040 lesson or known-good controller, this is still a relevant hardware family; choosing a newer board is not automatically better than retaining a supported build. A first LED program does not need Wi-Fi. An online weather fetch does. Select the exact MicroPython board image and the lesson's required driver, and use an appropriate onboard-LED abstraction instead of blindly copying a GP25 example onto a wireless board. Read the external device's signal and supply requirements independently: GPIO is a control interface, not motor power.

**Useful questions**

Does the example specifically target Pico, Pico W, or an RP2040 accessory library?

**Limitations**

Headline SRAM is not wholly available as a Python heap; radio hardware does not establish Bluetooth support in every runtime.

**Sources**

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico key features; Variants; Board layouts
- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — Board-specific firmware
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — Overview

## F13 — Pico 2 resources and their practical meaning

**Source facts**

Pico 2 uses RP2350 with a choice of dual Arm Cortex-M33 or dual Hazard3 RISC-V execution, up to 150 MHz, 520 KB SRAM, and 4 MB flash. These are alternative CPU architectures, not four simultaneously usable application cores. Pico 2 W adds 2.4 GHz wireless. Presoldered-header versions are separate offers. The original Pico and Pico 2 non-wireless layouts share a pinout; physical pin compatibility does not mean any existing binary can be copied unchanged. Pico SDK board selection sets the intended platform.

**Advisor interpretation**

Use the extra SRAM when a measured embedded workload needs it: display framebuffers, sampling buffers and runtime objects compete for it. More flash helps store code and assets, but it is not the same resource. For example, a user-reported 350 KB total live SRAM requirement exceeds original Pico's 264 KB and can justify evaluating Pico 2. Still check stack, heap and driver overhead in the actual build. An LED and button lesson does not establish that extra RAM is necessary; headers, firmware support and the saved offer may be the deciding factors.

**Useful questions**

Is the memory figure total runtime use, a framebuffer alone, a file size, or a guessed requirement?

**Limitations**

No board-specific test was performed here; do not promise a particular free heap or throughput from the headline specification.

**Sources**

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico 2 key features; Variants; Architecture switching
- [pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md) — Notes on different boards and platforms
- [framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html) — FrameBuffer constructor; RGB565
