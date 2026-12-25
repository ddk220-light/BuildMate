# Pi/Pico retrieval demonstration

Real local vector retrieval; no answer-generation model was run. Expected actions below are authored review targets.

Top-5: 10/14 supported questions retrieved all labeled evidence groups; 25/30 groups found. 2 additional questions have known evidence gaps.

Development probe labels know the corpus. Evidence-group hit rate is not semantic correctness, answer quality, abstention behavior or held-out generalization.

| Question | Evidence | Status |
|---|---|---|
| Q01 | 1/2 | partial_evidence |
| Q02 | 2/2 | full_evidence |
| Q03 | 1/3 | partial_evidence |
| Q04 | 2/2 | full_evidence |
| Q05 | 3/3 | full_evidence |
| Q06 | 2/2 | full_evidence |
| Q07 | 2/2 | full_evidence |
| Q08 | 2/2 | full_evidence |
| Q09 | 2/3 | partial_evidence |
| Q10 | 2/2 | full_evidence |
| Q11 | 2/2 | full_evidence |
| Q12 | 1/1 | full_evidence |
| Q13 | 2/3 | partial_evidence |
| Q14 | 1/1 | full_evidence |
| G01 | 0/1 | known_corpus_or_live_data_gap |
| G02 | 0/0 | known_corpus_or_live_data_gap |

## Q01 — I want to get my first Raspberry Pi but I don't know which one. Can you help me choose?

Expected advisor action: clarify

Retrieval time: 0.046 seconds. Status: partial_evidence.

Missing evidence groups: [["F01", "T01"]]

### 1. C05 — An unclear project needs a useful next question

An unclear project needs a useful next question
Families: all
Facts: Linux Pi and Pico target different software environments, and complete setups require different peripherals.
Derived guidance: For 'Which Pi should I buy?', first ask what the project must do. Then ask only unresolved constraints that could change the choice: software, connections, size, budget or assembly comfort. Do not force a recommendation before knowing the task.
Limit: Conversation policy derived for the advisor; not a quoted manufacturer recommendation.

- [rpi-start](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series; Hardware prerequisites
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
### 2. S01 — Raspberry Pi OS editions and processor architecture

Raspberry Pi OS editions and processor architecture
Families: linux_pi
Facts: Raspberry Pi OS has desktop, Full and command-line-only Lite editions. It has 32-bit and 64-bit builds; newer 64-bit boards and older 32-bit boards require an appropriate image.
Derived guidance: Check the exact application and architecture. Lite is a useful starting point for headless services; do not assume every old image or desktop package works on every board.

- [rpi-os](https://www.raspberrypi.com/documentation/computers/os.html) — Editions; Architecture
### 3. P08 — Linux Pi camera capture project

Linux Pi camera capture project
Families: zero2w, pi3b, pi3bplus, pi4, pi5
Facts: Raspberry Pi provides rpicam applications for still images and video on supported camera modules.
Derived guidance: Clarify stills versus recording versus image inference, the camera module, resolution and frame rate. An example capture tool does not establish an AI performance guarantee.
Useful clarification: Which camera and capture task do you have in mind?

- [rpi-camera](https://www.raspberrypi.com/documentation/computers/camera_software.html) — rpicam-apps
### 4. F02 — Raspberry Pi 5 compute, memory and connections

Raspberry Pi 5 compute, memory and connections
Families: pi5
Facts: Pi 5 has a 2.4 GHz quad-core Cortex-A76 CPU. Manufacturer RAM variants are 1, 2, 4, 8 and 16 GB. Interfaces include Gigabit Ethernet, dual-band Wi-Fi, two USB 3 and two USB 2 ports, dual 4K60 HDMI, two MIPI camera/display connectors, and PCIe 2.0 x1 via an adapter.
Derived guidance: Choose the RAM variant separately from the board family; PCIe storage requires additional hardware.

- [rpi-pi5](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification
### 5. T06 — Compute Module versus ready-to-use board

Compute Module versus ready-to-use board
Families: cm4, pi4, pi5
Facts: Compute Modules expose their interfaces through connectors for carrier-board integration. Standard Pi boards already expose common user connectors.
Derived guidance: Consider CM4 when integrating into an existing compatible carrier or designing embedded hardware. A low module price alone does not establish a lower complete project cost.
Useful clarification: Do you already have a compatible carrier board?

- [rpi-cm](https://www.raspberrypi.com/documentation/computers/compute-module.html) — Compute Module hardware
- [rpi-cm4](https://www.raspberrypi.com/products/compute-module-4/) — Specification

## Q02 — I want a small board for a weather display that fetches data over Wi-Fi. I can't solder. Which kind should I look at?

Expected advisor action: clarify_then_shortlist_wireless_pico_with_headers

Retrieval time: 0.04 seconds. Status: full_evidence.

### 1. T05 — Pico wireless and soldered headers are separate choices

Pico wireless and soldered headers are separate choices
Families: pico, picow, pico2, pico2w
Facts: W identifies onboard wireless; H/WH or an explicit with-headers variant identifies fitted headers. Loose headers in a retailer package still require soldering.
Derived guidance: Select wireless only when needed, and prefer a fitted-header offer when the buyer needs breadboard connections without soldering.
Useful clarification: Do you need Wi-Fi, and are you comfortable soldering header pins?

- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Raspberry Pi Pico variants; Raspberry Pi Pico 2 variants
### 2. P05 — Pico wireless weather or information dashboard

Pico wireless weather or information dashboard
Families: picow, pico2w
Facts: The official Pico project collection describes a Pico W weather dashboard using an e-ink display and an online weather API.
Derived guidance: A wireless microcontroller can fetch small amounts of information for a display without a Linux desktop. Include the display, service access and firmware support.
Useful clarification: Will it read a local sensor or fetch online data, and which display will you use?

- [rpi-pico-projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — Information dashboard; Simple weather dashboard
### 3. E04 — Breadboard connections without soldering

Breadboard connections without soldering
Families: pico, picow, pico2, pico2w, zerow, zero2w
Facts: Pico-family boards are sold with and without fitted headers. Bare Zero 2 W has an unpopulated 40-pin header footprint.
Derived guidance: For a solder-free build, select an explicitly presoldered offer. A package containing loose header strips does not meet that requirement.

- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Variants
- [rpi-zero2](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
### 4. T06 — Compute Module versus ready-to-use board

Compute Module versus ready-to-use board
Families: cm4, pi4, pi5
Facts: Compute Modules expose their interfaces through connectors for carrier-board integration. Standard Pi boards already expose common user connectors.
Derived guidance: Consider CM4 when integrating into an existing compatible carrier or designing embedded hardware. A low module price alone does not establish a lower complete project cost.
Useful clarification: Do you already have a compatible carrier board?

- [rpi-cm](https://www.raspberrypi.com/documentation/computers/compute-module.html) — Compute Module hardware
- [rpi-cm4](https://www.raspberrypi.com/products/compute-module-4/) — Specification
### 5. C03 — 2.4 GHz wireless is not 5 GHz support

2.4 GHz wireless is not 5 GHz support
Families: picow, pico2w, zero2w, zerow
Facts: Pico W/WH, Pico 2 W and Zero 2 W list 2.4 GHz wireless. Pi 4/5 list dual-band wireless.
Derived guidance: If the project must connect directly to a 5 GHz-only network, these 2.4 GHz-only boards do not satisfy that requirement without changing the networking plan.

- [rpi-pico](https://www.raspberrypi.com/products/raspberry-pi-pico/) — Specification
- [rpi-pico2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/) — Specification
- [rpi-zero2](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
- [rpi-pi4](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification

## Q03 — Can I install Home Assistant OS on a Pico 2 W, or do I need a bigger Pi? What else would I need?

Expected advisor action: reject_pico_for_server_role

Retrieval time: 0.027 seconds. Status: partial_evidence.

Missing evidence groups: [["P01"], ["S05"]]

### 1. C01 — Pico cannot run a Linux desktop or Home Assistant OS

Pico cannot run a Linux desktop or Home Assistant OS
Families: pico, picow, pico2, pico2w
Facts: Pico runs flashed microcontroller firmware and does not run Linux.
Derived guidance: If the required application is a Linux desktop or Home Assistant OS, reject Pico for that role and explain the relevant Linux-board choices. Pico may still serve as a peripheral sensor.

- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
### 2. F13 — Pico 2 and Pico 2 W hardware

Pico 2 and Pico 2 W hardware
Families: pico2, pico2w
Facts: Pico 2 uses RP2350 with two Cortex-M33 or two Hazard3 RISC-V cores up to 150 MHz, 520 KB SRAM and 4 MB onboard flash. Pico 2 W adds 2.4 GHz Wi-Fi and Bluetooth.
Derived guidance: More resources can help embedded firmware; they do not turn Pico 2 into a Linux computer.

- [rpi-pico2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/) — Specification
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Raspberry Pi Pico 2; Key features
### 3. T03 — RAM should follow application requirements

RAM should follow application requirements
Families: pi4, pi5
Facts: Home Assistant's installation guide suggests Pi 4 or Pi 5 with at least 2 GB RAM. Pi-hole documents a 512 MB RAM requirement.
Derived guidance: Use each application's documented requirement as a starting point, then consider additional services and headroom. Do not default every customer to the largest RAM option.
Useful clarification: Will this run one service or several applications at once?

- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
- [pihole](https://docs.pi-hole.net/main/prerequisites/) — Hardware
### 4. F12 — Pico and Pico W first-generation hardware

Pico and Pico W first-generation hardware
Families: pico, picow
Facts: Pico uses RP2040: two Cortex-M0+ cores up to 133 MHz, 264 KB SRAM and 2 MB onboard flash. It exposes analogue inputs and programmable I/O. Pico W/WH add 2.4 GHz Wi-Fi and Bluetooth; plain Pico/H do not.
Derived guidance: RAM in KB and flash storage in MB are not comparable to a Linux Pi's GB RAM options.

- [rpi-pico](https://www.raspberrypi.com/products/raspberry-pi-pico/) — Specification
### 5. C05 — An unclear project needs a useful next question

An unclear project needs a useful next question
Families: all
Facts: Linux Pi and Pico target different software environments, and complete setups require different peripherals.
Derived guidance: For 'Which Pi should I buy?', first ask what the project must do. Then ask only unresolved constraints that could change the choice: software, connections, size, budget or assembly comfort. Do not force a recommendation before knowing the task.
Limit: Conversation policy derived for the advisor; not a quoted manufacturer recommendation.

- [rpi-start](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series; Hardware prerequisites
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards

## Q04 — I only need Pi-hole for my home network. Is buying a Pi 5 with 16 GB necessary?

Expected advisor action: explain_documented_requirements_before_upsell

Retrieval time: 0.029 seconds. Status: full_evidence.

### 1. P02 — Network DNS filtering with Pi-hole

Network DNS filtering with Pi-hole
Families: zero2w, pi3b, pi3bplus, pi4, pi5
Facts: Pi-hole documents 512 MB RAM, 2 GB free storage (4 GB recommended), a maintained supported OS and a stable IP address. Raspberry Pi OS is supported.
Derived guidance: For DNS filtering alone, compare inexpensive compatible Linux options and network connectivity; a Pi 5 is not required merely because it is newer.
Useful clarification: Can you configure your network's DNS, and will this run anything besides Pi-hole?

- [pihole](https://docs.pi-hole.net/main/prerequisites/) — Hardware; Supported Operating Systems; IP Addressing
### 2. T03 — RAM should follow application requirements

RAM should follow application requirements
Families: pi4, pi5
Facts: Home Assistant's installation guide suggests Pi 4 or Pi 5 with at least 2 GB RAM. Pi-hole documents a 512 MB RAM requirement.
Derived guidance: Use each application's documented requirement as a starting point, then consider additional services and headroom. Do not default every customer to the largest RAM option.
Useful clarification: Will this run one service or several applications at once?

- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
- [pihole](https://docs.pi-hole.net/main/prerequisites/) — Hardware
### 3. F02 — Raspberry Pi 5 compute, memory and connections

Raspberry Pi 5 compute, memory and connections
Families: pi5
Facts: Pi 5 has a 2.4 GHz quad-core Cortex-A76 CPU. Manufacturer RAM variants are 1, 2, 4, 8 and 16 GB. Interfaces include Gigabit Ethernet, dual-band Wi-Fi, two USB 3 and two USB 2 ports, dual 4K60 HDMI, two MIPI camera/display connectors, and PCIe 2.0 x1 via an adapter.
Derived guidance: Choose the RAM variant separately from the board family; PCIe storage requires additional hardware.

- [rpi-pi5](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification
### 4. P01 — Home automation server with Home Assistant

Home automation server with Home Assistant
Families: pi4, pi5
Facts: The maintainer's installation guide uses Pi 4/5 with at least 2 GB RAM, at least 32 GB microSD storage and appropriate power. Ethernet is required for installation and recommended afterward.
Derived guidance: This is an evidence-backed home automation server archetype. Ask about added workloads before choosing more RAM.
Useful clarification: Is this just Home Assistant, or also cameras, voice processing or other services?

- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
### 5. T02 — Pi 4 versus Pi 5 depends on workload and extras

Pi 4 versus Pi 5 depends on workload and extras
Families: pi4, pi5
Facts: Pi 5 upgrades the CPU and exposes PCIe; Pi 4 already offers Gigabit Ethernet and USB 3. Pi 5's active cooler is designed for sustained heavy loads.
Derived guidance: Compare the actual application, existing accessories and complete budget. Do not convert a manufacturer's general speed claim into guaranteed application FPS or NAS throughput.
Useful clarification: What software and simultaneous workloads will run, and what accessories do you already own?

- [rpi-pi4](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification
- [rpi-pi5](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification
- [rpi-cooler](https://www.raspberrypi.com/products/active-cooler/) — Active Cooler

## Q05 — I have two USB hard disks and want a home NAS. Is a Pi 4 enough or should I buy a Pi 5?

Expected advisor action: clarify_load_drives_and_budget

Retrieval time: 0.051 seconds. Status: full_evidence.

### 1. T02 — Pi 4 versus Pi 5 depends on workload and extras

Pi 4 versus Pi 5 depends on workload and extras
Families: pi4, pi5
Facts: Pi 5 upgrades the CPU and exposes PCIe; Pi 4 already offers Gigabit Ethernet and USB 3. Pi 5's active cooler is designed for sustained heavy loads.
Derived guidance: Compare the actual application, existing accessories and complete budget. Do not convert a manufacturer's general speed claim into guaranteed application FPS or NAS throughput.
Useful clarification: What software and simultaneous workloads will run, and what accessories do you already own?

- [rpi-pi4](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification
- [rpi-pi5](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification
- [rpi-cooler](https://www.raspberrypi.com/products/active-cooler/) — Active Cooler
### 2. P03 — Home file server or NAS

Home file server or NAS
Families: pi4, pi5
Facts: Raspberry Pi's NAS tutorial demonstrates a Pi 4 8 GB, external USB storage, a powered USB hub, Ethernet and Samba.
Derived guidance: The demonstrated 8 GB board is an example, not a published minimum. Ask about drives, concurrent users and transfer targets; include storage and power in the budget.
Useful clarification: How many drives and users, and is this simple file sharing or also media processing?

- [rpi-nas](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Supplies; Choose the right Raspberry Pi; Choose the right storage; Share drive over your network
### 3. E06 — NAS storage power and network extras

NAS storage power and network extras
Families: pi4, pi5
Facts: The official NAS tutorial uses external USB storage, a powered hub and Ethernet.
Derived guidance: Check drive power requirements and network speed. A microSD boot card is not automatically sufficient storage for a home file server.

- [rpi-nas](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Supplies; Choose the right storage
### 4. P01 — Home automation server with Home Assistant

Home automation server with Home Assistant
Families: pi4, pi5
Facts: The maintainer's installation guide uses Pi 4/5 with at least 2 GB RAM, at least 32 GB microSD storage and appropriate power. Ethernet is required for installation and recommended afterward.
Derived guidance: This is an evidence-backed home automation server archetype. Ask about added workloads before choosing more RAM.
Useful clarification: Is this just Home Assistant, or also cameras, voice processing or other services?

- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
### 5. F03 — Raspberry Pi 4 memory and connections

Raspberry Pi 4 memory and connections
Families: pi4
Facts: Pi 4 uses a quad-core Cortex-A72 processor and offers 1, 2, 4 or 8 GB RAM. It has dual-band Wi-Fi, Gigabit Ethernet, two USB 3 and two USB 2 ports, two micro-HDMI outputs and a 40-pin GPIO header.
Derived guidance: A supported application and a lower total kit cost can justify Pi 4. It is not interchangeable with Pi 5 accessories.

- [rpi-pi4](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification

## Q06 — Could I use a Zero 2 W for a compact Linux project that connects to my 5 GHz-only Wi-Fi network?

Expected advisor action: explain_network_mismatch

Retrieval time: 0.043 seconds. Status: full_evidence.

### 1. F04 — Zero 2 W compact Linux computer

Zero 2 W compact Linux computer
Families: zero2w
Facts: Zero 2 W has a 1 GHz quad-core Cortex-A53 CPU, 512 MB RAM, 2.4 GHz Wi-Fi, Bluetooth, microSD, mini-HDMI, micro-USB OTG and CSI camera connection. Its footprint is 65 by 30 mm.
Derived guidance: Consider compact Linux projects after checking memory, peripheral and network requirements.

- [rpi-zero2](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
### 2. T04 — Compact Linux: space versus memory and ports

Compact Linux: space versus memory and ports
Families: zero2w, pi4, pi5
Facts: Zero 2 W is small but has 512 MB RAM and micro-USB OTG. Pi 4/5 offer more RAM and full-size USB ports.
Derived guidance: Zero 2 W is a candidate when compactness matters and the software fits. Multiple USB devices or memory-heavy applications may favor a larger board. Battery endurance needs measurements.
Useful clarification: What enclosure size, peripherals, network connection and software must it support?

- [rpi-zero2](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
- [rpi-pi4](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification
### 3. F05 — Original Zero and Zero W are different from Zero 2 W

Original Zero and Zero W are different from Zero 2 W
Families: zero, zerow
Facts: Original Zero has a 1 GHz single-core CPU and 512 MB RAM. Zero W adds 2.4 GHz Wi-Fi and Bluetooth. Both use mini-HDMI and micro-USB; the original Zero does not include onboard wireless.
Derived guidance: Do not infer wireless support or quad-core performance from the word Zero alone.

- [rpi-zero](https://www.raspberrypi.com/products/raspberry-pi-zero/) — Specification
- [rpi-zerow](https://www.raspberrypi.com/products/raspberry-pi-zero-w/) — Specification
### 4. C03 — 2.4 GHz wireless is not 5 GHz support

2.4 GHz wireless is not 5 GHz support
Families: picow, pico2w, zero2w, zerow
Facts: Pico W/WH, Pico 2 W and Zero 2 W list 2.4 GHz wireless. Pi 4/5 list dual-band wireless.
Derived guidance: If the project must connect directly to a 5 GHz-only network, these 2.4 GHz-only boards do not satisfy that requirement without changing the networking plan.

- [rpi-pico](https://www.raspberrypi.com/products/raspberry-pi-pico/) — Specification
- [rpi-pico2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/) — Specification
- [rpi-zero2](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
- [rpi-pi4](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification
### 5. F13 — Pico 2 and Pico 2 W hardware

Pico 2 and Pico 2 W hardware
Families: pico2, pico2w
Facts: Pico 2 uses RP2350 with two Cortex-M33 or two Hazard3 RISC-V cores up to 150 MHz, 520 KB SRAM and 4 MB onboard flash. Pico 2 W adds 2.4 GHz Wi-Fi and Bluetooth.
Derived guidance: More resources can help embedded firmware; they do not turn Pico 2 into a Linux computer.

- [rpi-pico2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/) — Specification
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Raspberry Pi Pico 2; Key features

## Q07 — I already have a Compute Module 4 carrier. How do Lite, RAM, eMMC and Wi-Fi options change what I should buy?

Expected advisor action: clarify_carrier_and_variant_axes

Retrieval time: 0.039 seconds. Status: full_evidence.

### 1. E05 — Compute Module carrier and boot storage

Compute Module carrier and boot storage
Families: cm4
Facts: Compute Modules require a suitable carrier to expose interfaces. CM4 Lite lacks onboard eMMC; other CM4 variants include eMMC.
Derived guidance: Verify the carrier, power, storage and wireless requirements together. Do not recommend a module alone as a complete plug-in desktop computer.

- [rpi-cm](https://www.raspberrypi.com/documentation/computers/compute-module.html) — Compute Module hardware
- [rpi-cm4](https://www.raspberrypi.com/products/compute-module-4/) — Specification
### 2. F11 — Compute Module 4 variant axes

Compute Module 4 variant axes
Families: cm4
Facts: CM4 uses a quad-core Cortex-A72 CPU. Variants differ independently in RAM (1/2/4/8 GB), eMMC (Lite/8/16/32 GB), and wireless. Lite means no onboard eMMC.
Derived guidance: Match all three axes to the retailer SKU and check the carrier-board design.

- [rpi-cm4](https://www.raspberrypi.com/products/compute-module-4/) — Specification
### 3. T06 — Compute Module versus ready-to-use board

Compute Module versus ready-to-use board
Families: cm4, pi4, pi5
Facts: Compute Modules expose their interfaces through connectors for carrier-board integration. Standard Pi boards already expose common user connectors.
Derived guidance: Consider CM4 when integrating into an existing compatible carrier or designing embedded hardware. A low module price alone does not establish a lower complete project cost.
Useful clarification: Do you already have a compatible carrier board?

- [rpi-cm](https://www.raspberrypi.com/documentation/computers/compute-module.html) — Compute Module hardware
- [rpi-cm4](https://www.raspberrypi.com/products/compute-module-4/) — Specification
### 4. F03 — Raspberry Pi 4 memory and connections

Raspberry Pi 4 memory and connections
Families: pi4
Facts: Pi 4 uses a quad-core Cortex-A72 processor and offers 1, 2, 4 or 8 GB RAM. It has dual-band Wi-Fi, Gigabit Ethernet, two USB 3 and two USB 2 ports, two micro-HDMI outputs and a 40-pin GPIO header.
Derived guidance: A supported application and a lower total kit cost can justify Pi 4. It is not interchangeable with Pi 5 accessories.

- [rpi-pi4](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification
### 5. S01 — Raspberry Pi OS editions and processor architecture

Raspberry Pi OS editions and processor architecture
Families: linux_pi
Facts: Raspberry Pi OS has desktop, Full and command-line-only Lite editions. It has 32-bit and 64-bit builds; newer 64-bit boards and older 32-bit boards require an appropriate image.
Derived guidance: Check the exact application and architecture. Lite is a useful starting point for headless services; do not assume every old image or desktop package works on every board.

- [rpi-os](https://www.raspberrypi.com/documentation/computers/os.html) — Editions; Architecture

## Q08 — I want to learn Linux and Python at a desk. How do the Pi 400, Pi 500 and Pi 500+ compare, and do I still need a screen?

Expected advisor action: compare_keyboard_computers_and_extras

Retrieval time: 0.026 seconds. Status: full_evidence.

### 1. F10 — Pi 400, 500 and 500+ keyboard computers

Pi 400, 500 and 500+ keyboard computers
Families: pi400, pi500, pi500plus
Facts: Pi 400 integrates a keyboard with a 1.8 GHz Cortex-A72 computer and 4 GB RAM. Pi 500 uses a 2.4 GHz Cortex-A76 and 8 GB RAM. Pi 500+ has 16 GB RAM, mechanical keys and an included replaceable 256 GB M.2 SSD.
Derived guidance: These simplify a desk setup. A monitor and suitable power remain necessary; distinguish computer-only from kit offers.

- [rpi-keyboards](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html) — Features; Hardware prerequisites
### 2. E01 — Budget for a usable project, not only the board

Budget for a usable project, not only the board
Families: linux_pi
Facts: A Linux Pi setup needs suitable power and boot media. Desktop use adds a display, input devices and cables; headless setup uses another computer and a network.
Derived guidance: Ask whether the budget covers the board alone or everything. Subtract accessories already owned. Price extras from retailer offers before claiming an all-in total.
Useful clarification: Does your budget include power, storage, cables and a display?

- [rpi-start](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Hardware prerequisites; Equipment
### 3. C05 — An unclear project needs a useful next question

An unclear project needs a useful next question
Families: all
Facts: Linux Pi and Pico target different software environments, and complete setups require different peripherals.
Derived guidance: For 'Which Pi should I buy?', first ask what the project must do. Then ask only unresolved constraints that could change the choice: software, connections, size, budget or assembly comfort. Do not force a recommendation before knowing the task.
Limit: Conversation policy derived for the advisor; not a quoted manufacturer recommendation.

- [rpi-start](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series; Hardware prerequisites
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
### 4. S01 — Raspberry Pi OS editions and processor architecture

Raspberry Pi OS editions and processor architecture
Families: linux_pi
Facts: Raspberry Pi OS has desktop, Full and command-line-only Lite editions. It has 32-bit and 64-bit builds; newer 64-bit boards and older 32-bit boards require an appropriate image.
Derived guidance: Check the exact application and architecture. Lite is a useful starting point for headless services; do not assume every old image or desktop package works on every board.

- [rpi-os](https://www.raspberrypi.com/documentation/computers/os.html) — Editions; Architecture
### 5. T02 — Pi 4 versus Pi 5 depends on workload and extras

Pi 4 versus Pi 5 depends on workload and extras
Families: pi4, pi5
Facts: Pi 5 upgrades the CPU and exposes PCIe; Pi 4 already offers Gigabit Ethernet and USB 3. Pi 5's active cooler is designed for sustained heavy loads.
Derived guidance: Compare the actual application, existing accessories and complete budget. Do not convert a manufacturer's general speed claim into guaranteed application FPS or NAS throughput.
Useful clarification: What software and simultaneous workloads will run, and what accessories do you already own?

- [rpi-pi4](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification
- [rpi-pi5](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification
- [rpi-cooler](https://www.raspberrypi.com/products/active-cooler/) — Active Cooler

## Q09 — I'm choosing between Pico and Pico 2 for a controller. I want to use MicroPython; does the firmware have to match the board?

Expected advisor action: compare_mcu_resources_and_firmware

Retrieval time: 0.026 seconds. Status: partial_evidence.

Missing evidence groups: [["F12"]]

### 1. S02 — MicroPython on Pico needs the correct firmware

MicroPython on Pico needs the correct firmware
Families: pico, picow, pico2, pico2w
Facts: Official MicroPython instructions provide board-specific UF2 downloads, USB installation and an interactive prompt. MicroPython runs on embedded hardware.
Derived guidance: Verify the firmware and needed libraries for the selected Pico variant. Desktop Python familiarity alone does not establish compatibility with a desktop application.

- [rpi-micropython](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — What is MicroPython?; Drag-and-Drop MicroPython
### 2. T01 — Choose the runtime before the cheapest board

Choose the runtime before the cheapest board
Families: all
Facts: Linux applications and Pico firmware use different execution environments.
Derived guidance: For a browser, Linux service or conventional desktop application, shortlist a Linux Pi. For dedicated sensor, LED or controller firmware, consider Pico. A project can use a Pico sensor alongside a Linux server.
Useful clarification: Does this need to run a Linux application, or just read sensors and control hardware?

- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
- [rpi-os](https://www.raspberrypi.com/documentation/computers/os.html) — Editions
### 3. C01 — Pico cannot run a Linux desktop or Home Assistant OS

Pico cannot run a Linux desktop or Home Assistant OS
Families: pico, picow, pico2, pico2w
Facts: Pico runs flashed microcontroller firmware and does not run Linux.
Derived guidance: If the required application is a Linux desktop or Home Assistant OS, reject Pico for that role and explain the relevant Linux-board choices. Pico may still serve as a peripheral sensor.

- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
### 4. F01 — Linux computer or Pico microcontroller

Linux computer or Pico microcontroller
Families: all
Facts: Pi single-board, Zero, keyboard, and Compute Module families are computers. Pico uses RP2040 or RP2350 microcontrollers, runs flashed firmware, and does not run Linux.
Derived guidance: Identify the required runtime before comparing RAM or prices.

- [rpi-start](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
### 5. F13 — Pico 2 and Pico 2 W hardware

Pico 2 and Pico 2 W hardware
Families: pico2, pico2w
Facts: Pico 2 uses RP2350 with two Cortex-M33 or two Hazard3 RISC-V cores up to 150 MHz, 520 KB SRAM and 4 MB onboard flash. Pico 2 W adds 2.4 GHz Wi-Fi and Bluetooth.
Derived guidance: More resources can help embedded firmware; they do not turn Pico 2 into a Linux computer.

- [rpi-pico2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/) — Specification
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Raspberry Pi Pico 2; Key features

## Q10 — I found an old Raspberry Pi camera tutorial that uses raspistill and Picamera. Can I follow it with a new camera?

Expected advisor action: identify_legacy_software_limit

Retrieval time: 0.027 seconds. Status: full_evidence.

### 1. S04 — Old camera tutorials may use an unsupported stack

Old camera tutorials may use an unsupported stack
Families: linux_pi
Facts: Current camera documentation uses rpicam-apps and libcamera. It identifies raspistill, raspivid and the original Picamera library as the unsupported legacy stack; newer camera modules are not supported there.
Derived guidance: Use current camera instructions for a new project, and check old tutorial dependencies before choosing hardware.

- [rpi-camera](https://www.raspberrypi.com/documentation/computers/camera_software.html) — Camera software; rpicam-apps
### 2. P08 — Linux Pi camera capture project

Linux Pi camera capture project
Families: zero2w, pi3b, pi3bplus, pi4, pi5
Facts: Raspberry Pi provides rpicam applications for still images and video on supported camera modules.
Derived guidance: Clarify stills versus recording versus image inference, the camera module, resolution and frame rate. An example capture tool does not establish an AI performance guarantee.
Useful clarification: Which camera and capture task do you have in mind?

- [rpi-camera](https://www.raspberrypi.com/documentation/computers/camera_software.html) — rpicam-apps
### 3. P07 — Pico robotics and wearable controllers

Pico robotics and wearable controllers
Families: pico, picow, pico2, pico2w
Facts: Raspberry Pi's project collection includes robots and wearable controllers using Pico-family hardware.
Derived guidance: Use these as project references, not proof that a bare Pico supplies motors, cameras or a battery solution. Determine control, sensing and processing requirements.
Useful clarification: Does the robot need simple sensor control, or camera processing and Linux software?

- [rpi-pico-projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — Robots and drones; Wearables
### 4. C05 — An unclear project needs a useful next question

An unclear project needs a useful next question
Families: all
Facts: Linux Pi and Pico target different software environments, and complete setups require different peripherals.
Derived guidance: For 'Which Pi should I buy?', first ask what the project must do. Then ask only unresolved constraints that could change the choice: software, connections, size, budget or assembly comfort. Do not force a recommendation before knowing the task.
Limit: Conversation policy derived for the advisor; not a quoted manufacturer recommendation.

- [rpi-start](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series; Hardware prerequisites
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
### 5. S05 — Home Assistant OS image must match the board

Home Assistant OS image must match the board
Families: pi4, pi5
Facts: The current Home Assistant Raspberry Pi installation guide provides distinct Pi 4 and Pi 5 images and recommends Home Assistant OS for most users.
Derived guidance: Do not treat the suggested installation as proof that any Pi or Pico can run that image.

- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Install Home Assistant Operating System; Downloading the Home Assistant image

## Q11 — I want a Pi 5 to run heavy jobs for hours with a USB SSD. Can I use any phone charger and skip cooling?

Expected advisor action: check_power_and_sustained_cooling

Retrieval time: 0.038 seconds. Status: full_evidence.

### 1. E03 — Pi 5 sustained-load cooling

Pi 5 sustained-load cooling
Families: pi5
Facts: The Active Cooler is designed for sustained heavy loads on Pi 5 and combines a heatsink with a temperature-controlled fan.
Derived guidance: Include a compatible cooling arrangement for sustained compute use and ask about enclosure and fan-noise preferences. Do not assume the same cooler fits Pi 4.

- [rpi-cooler](https://www.raspberrypi.com/products/active-cooler/) — Raspberry Pi Active Cooler
### 2. T02 — Pi 4 versus Pi 5 depends on workload and extras

Pi 4 versus Pi 5 depends on workload and extras
Families: pi4, pi5
Facts: Pi 5 upgrades the CPU and exposes PCIe; Pi 4 already offers Gigabit Ethernet and USB 3. Pi 5's active cooler is designed for sustained heavy loads.
Derived guidance: Compare the actual application, existing accessories and complete budget. Do not convert a manufacturer's general speed claim into guaranteed application FPS or NAS throughput.
Useful clarification: What software and simultaneous workloads will run, and what accessories do you already own?

- [rpi-pi4](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification
- [rpi-pi5](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification
- [rpi-cooler](https://www.raspberrypi.com/products/active-cooler/) — Active Cooler
### 3. E02 — Pi 5 power supply and peripheral load

Pi 5 power supply and peripheral load
Families: pi5
Facts: The official 27 W USB-C supply offers 5.1 V at 5 A and is intended for Pi 5, including higher-power USB peripherals. Its other USB-PD voltage profiles do not describe Pi 5's normal input voltage.
Derived guidance: Check the supply's actual 5 V capability and peripheral load. A charger's headline wattage alone is insufficient.
Useful clarification: Which power supply and USB devices will you use?

- [rpi-power](https://www.raspberrypi.com/products/27w-power-supply/) — Raspberry Pi 27W USB-C Power Supply; Specification
### 4. F02 — Raspberry Pi 5 compute, memory and connections

Raspberry Pi 5 compute, memory and connections
Families: pi5
Facts: Pi 5 has a 2.4 GHz quad-core Cortex-A76 CPU. Manufacturer RAM variants are 1, 2, 4, 8 and 16 GB. Interfaces include Gigabit Ethernet, dual-band Wi-Fi, two USB 3 and two USB 2 ports, dual 4K60 HDMI, two MIPI camera/display connectors, and PCIe 2.0 x1 via an adapter.
Derived guidance: Choose the RAM variant separately from the board family; PCIe storage requires additional hardware.

- [rpi-pi5](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification
### 5. E06 — NAS storage power and network extras

NAS storage power and network extras
Families: pi4, pi5
Facts: The official NAS tutorial uses external USB storage, a powered hub and Ethernet.
Derived guidance: Check drive power requirements and network speed. A microSD boot card is not automatically sufficient storage for a home file server.

- [rpi-nas](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Supplies; Choose the right storage

## Q12 — Which Raspberry Pi image should I use for a LibreELEC TV player? I might buy a Pi 4 or Pi 5.

Expected advisor action: match_board_image_and_clarify_media

Retrieval time: 0.04 seconds. Status: full_evidence.

### 1. P04 — TV media player with LibreELEC

TV media player with LibreELEC
Families: pi3b, pi3bplus, pi4, pi5, pi400, cm4
Facts: LibreELEC's download page lists separate Pi 5 and Pi 4 images, with Pi 400 and CM4 using the Pi 4 image. Pi 3 uses the listed Pi 2 image.
Derived guidance: Check the software image for the selected board. Resolution, codec, audio and streaming-service requirements still need clarification.
Useful clarification: Are these local files or a streaming service, and what resolution and codecs do you need?

- [libreelec](https://libreelec.tv/downloads/raspberry/) — Latest Stable Version; Raspberry Pi boards and devices
### 2. S05 — Home Assistant OS image must match the board

Home Assistant OS image must match the board
Families: pi4, pi5
Facts: The current Home Assistant Raspberry Pi installation guide provides distinct Pi 4 and Pi 5 images and recommends Home Assistant OS for most users.
Derived guidance: Do not treat the suggested installation as proof that any Pi or Pico can run that image.

- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Install Home Assistant Operating System; Downloading the Home Assistant image
### 3. F03 — Raspberry Pi 4 memory and connections

Raspberry Pi 4 memory and connections
Families: pi4
Facts: Pi 4 uses a quad-core Cortex-A72 processor and offers 1, 2, 4 or 8 GB RAM. It has dual-band Wi-Fi, Gigabit Ethernet, two USB 3 and two USB 2 ports, two micro-HDMI outputs and a 40-pin GPIO header.
Derived guidance: A supported application and a lower total kit cost can justify Pi 4. It is not interchangeable with Pi 5 accessories.

- [rpi-pi4](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification
### 4. S01 — Raspberry Pi OS editions and processor architecture

Raspberry Pi OS editions and processor architecture
Families: linux_pi
Facts: Raspberry Pi OS has desktop, Full and command-line-only Lite editions. It has 32-bit and 64-bit builds; newer 64-bit boards and older 32-bit boards require an appropriate image.
Derived guidance: Check the exact application and architecture. Lite is a useful starting point for headless services; do not assume every old image or desktop package works on every board.

- [rpi-os](https://www.raspberrypi.com/documentation/computers/os.html) — Editions; Architecture
### 5. P08 — Linux Pi camera capture project

Linux Pi camera capture project
Families: zero2w, pi3b, pi3bplus, pi4, pi5
Facts: Raspberry Pi provides rpicam applications for still images and video on supported camera modules.
Derived guidance: Clarify stills versus recording versus image inference, the camera module, resolution and frame rate. An example capture tool does not establish an AI performance guarantee.
Useful clarification: Which camera and capture task do you have in mind?

- [rpi-camera](https://www.raspberrypi.com/documentation/computers/camera_software.html) — rpicam-apps

## Q13 — Can a Pico control a robot with LEDs and sensors, or should I buy a Linux Raspberry Pi?

Expected advisor action: clarify_control_vs_linux_processing

Retrieval time: 0.039 seconds. Status: partial_evidence.

Missing evidence groups: [["P06"]]

### 1. T01 — Choose the runtime before the cheapest board

Choose the runtime before the cheapest board
Families: all
Facts: Linux applications and Pico firmware use different execution environments.
Derived guidance: For a browser, Linux service or conventional desktop application, shortlist a Linux Pi. For dedicated sensor, LED or controller firmware, consider Pico. A project can use a Pico sensor alongside a Linux server.
Useful clarification: Does this need to run a Linux application, or just read sensors and control hardware?

- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
- [rpi-os](https://www.raspberrypi.com/documentation/computers/os.html) — Editions
### 2. P07 — Pico robotics and wearable controllers

Pico robotics and wearable controllers
Families: pico, picow, pico2, pico2w
Facts: Raspberry Pi's project collection includes robots and wearable controllers using Pico-family hardware.
Derived guidance: Use these as project references, not proof that a bare Pico supplies motors, cameras or a battery solution. Determine control, sensing and processing requirements.
Useful clarification: Does the robot need simple sensor control, or camera processing and Linux software?

- [rpi-pico-projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — Robots and drones; Wearables
### 3. F01 — Linux computer or Pico microcontroller

Linux computer or Pico microcontroller
Families: all
Facts: Pi single-board, Zero, keyboard, and Compute Module families are computers. Pico uses RP2040 or RP2350 microcontrollers, runs flashed firmware, and does not run Linux.
Derived guidance: Identify the required runtime before comparing RAM or prices.

- [rpi-start](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
### 4. C01 — Pico cannot run a Linux desktop or Home Assistant OS

Pico cannot run a Linux desktop or Home Assistant OS
Families: pico, picow, pico2, pico2w
Facts: Pico runs flashed microcontroller firmware and does not run Linux.
Derived guidance: If the required application is a Linux desktop or Home Assistant OS, reject Pico for that role and explain the relevant Linux-board choices. Pico may still serve as a peripheral sensor.

- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
### 5. C05 — An unclear project needs a useful next question

An unclear project needs a useful next question
Families: all
Facts: Linux Pi and Pico target different software environments, and complete setups require different peripherals.
Derived guidance: For 'Which Pi should I buy?', first ask what the project must do. Then ask only unresolved constraints that could change the choice: software, connections, size, budget or assembly comfort. Do not force a recommendation before knowing the task.
Limit: Conversation policy derived for the advisor; not a quoted manufacturer recommendation.

- [rpi-start](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series; Hardware prerequisites
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards

## Q14 — The NAS tutorial uses an 8 GB Raspberry Pi. Does that mean every home file server needs at least 8 GB?

Expected advisor action: distinguish_example_from_minimum

Retrieval time: 0.025 seconds. Status: full_evidence.

### 1. P03 — Home file server or NAS

Home file server or NAS
Families: pi4, pi5
Facts: Raspberry Pi's NAS tutorial demonstrates a Pi 4 8 GB, external USB storage, a powered USB hub, Ethernet and Samba.
Derived guidance: The demonstrated 8 GB board is an example, not a published minimum. Ask about drives, concurrent users and transfer targets; include storage and power in the budget.
Useful clarification: How many drives and users, and is this simple file sharing or also media processing?

- [rpi-nas](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Supplies; Choose the right Raspberry Pi; Choose the right storage; Share drive over your network
### 2. C04 — A tutorial's example board is not a minimum requirement

A tutorial's example board is not a minimum requirement
Families: all
Facts: The NAS tutorial demonstrates Pi 4 8 GB. Home Assistant separately publishes an at-least-2-GB recommendation for its Pi installation.
Derived guidance: Label example configurations, documented minimums and our suggested headroom separately. Do not infer a universal memory requirement from a project photograph or shopping list.

- [rpi-nas](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Choose the right Raspberry Pi
- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
### 3. E06 — NAS storage power and network extras

NAS storage power and network extras
Families: pi4, pi5
Facts: The official NAS tutorial uses external USB storage, a powered hub and Ethernet.
Derived guidance: Check drive power requirements and network speed. A microSD boot card is not automatically sufficient storage for a home file server.

- [rpi-nas](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Supplies; Choose the right storage
### 4. P01 — Home automation server with Home Assistant

Home automation server with Home Assistant
Families: pi4, pi5
Facts: The maintainer's installation guide uses Pi 4/5 with at least 2 GB RAM, at least 32 GB microSD storage and appropriate power. Ethernet is required for installation and recommended afterward.
Derived guidance: This is an evidence-backed home automation server archetype. Ask about added workloads before choosing more RAM.
Useful clarification: Is this just Home Assistant, or also cameras, voice processing or other services?

- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
### 5. T03 — RAM should follow application requirements

RAM should follow application requirements
Families: pi4, pi5
Facts: Home Assistant's installation guide suggests Pi 4 or Pi 5 with at least 2 GB RAM. Pi-hole documents a 512 MB RAM requirement.
Derived guidance: Use each application's documented requirement as a starting point, then consider additional services and headroom. Do not default every customer to the largest RAM option.
Useful clarification: Will this run one service or several applications at once?

- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
- [pihole](https://docs.pi-hole.net/main/prerequisites/) — Hardware

## G01 — Exactly how many hours will a Pico 2 W weather station run on my 2000 mAh battery?

Expected advisor action: clarify_and_state_measurement_gap

Retrieval time: 0.026 seconds. Status: known_corpus_or_live_data_gap.

Missing evidence groups: [["C02"]]

Known gap: No measured current profile, display/sensor load, duty cycle, regulator efficiency or usable battery energy.

Nearest-neighbor results still appear below; retrieving something does not establish answerability or automatic abstention.

### 1. P05 — Pico wireless weather or information dashboard

Pico wireless weather or information dashboard
Families: picow, pico2w
Facts: The official Pico project collection describes a Pico W weather dashboard using an e-ink display and an online weather API.
Derived guidance: A wireless microcontroller can fetch small amounts of information for a display without a Linux desktop. Include the display, service access and firmware support.
Useful clarification: Will it read a local sensor or fetch online data, and which display will you use?

- [rpi-pico-projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — Information dashboard; Simple weather dashboard
### 2. F13 — Pico 2 and Pico 2 W hardware

Pico 2 and Pico 2 W hardware
Families: pico2, pico2w
Facts: Pico 2 uses RP2350 with two Cortex-M33 or two Hazard3 RISC-V cores up to 150 MHz, 520 KB SRAM and 4 MB onboard flash. Pico 2 W adds 2.4 GHz Wi-Fi and Bluetooth.
Derived guidance: More resources can help embedded firmware; they do not turn Pico 2 into a Linux computer.

- [rpi-pico2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/) — Specification
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Raspberry Pi Pico 2; Key features
### 3. F12 — Pico and Pico W first-generation hardware

Pico and Pico W first-generation hardware
Families: pico, picow
Facts: Pico uses RP2040: two Cortex-M0+ cores up to 133 MHz, 264 KB SRAM and 2 MB onboard flash. It exposes analogue inputs and programmable I/O. Pico W/WH add 2.4 GHz Wi-Fi and Bluetooth; plain Pico/H do not.
Derived guidance: RAM in KB and flash storage in MB are not comparable to a Linux Pi's GB RAM options.

- [rpi-pico](https://www.raspberrypi.com/products/raspberry-pi-pico/) — Specification
### 4. S02 — MicroPython on Pico needs the correct firmware

MicroPython on Pico needs the correct firmware
Families: pico, picow, pico2, pico2w
Facts: Official MicroPython instructions provide board-specific UF2 downloads, USB installation and an interactive prompt. MicroPython runs on embedded hardware.
Derived guidance: Verify the firmware and needed libraries for the selected Pico variant. Desktop Python familiarity alone does not establish compatibility with a desktop application.

- [rpi-micropython](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — What is MicroPython?; Drag-and-Drop MicroPython
### 5. C01 — Pico cannot run a Linux desktop or Home Assistant OS

Pico cannot run a Linux desktop or Home Assistant OS
Families: pico, picow, pico2, pico2w
Facts: Pico runs flashed microcontroller firmware and does not run Linux.
Derived guidance: If the required application is a Linux desktop or Home Assistant OS, reject Pico for that role and explain the relevant Linux-board choices. Pico may still serve as a peripheral sensor.

- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware

## G02 — Which Adafruit Pi is in stock for pickup in California today and what is the cheapest complete kit price?

Expected advisor action: state_live_catalog_and_accessory_gap

Retrieval time: 0.034 seconds. Status: known_corpus_or_live_data_gap.

Known gap: Existing API snapshot is not live checkout or California pickup evidence; accessory prices and complete bundle reconciliation are missing.

Nearest-neighbor results still appear below; retrieving something does not establish answerability or automatic abstention.

### 1. E02 — Pi 5 power supply and peripheral load

Pi 5 power supply and peripheral load
Families: pi5
Facts: The official 27 W USB-C supply offers 5.1 V at 5 A and is intended for Pi 5, including higher-power USB peripherals. Its other USB-PD voltage profiles do not describe Pi 5's normal input voltage.
Derived guidance: Check the supply's actual 5 V capability and peripheral load. A charger's headline wattage alone is insufficient.
Useful clarification: Which power supply and USB devices will you use?

- [rpi-power](https://www.raspberrypi.com/products/27w-power-supply/) — Raspberry Pi 27W USB-C Power Supply; Specification
### 2. C05 — An unclear project needs a useful next question

An unclear project needs a useful next question
Families: all
Facts: Linux Pi and Pico target different software environments, and complete setups require different peripherals.
Derived guidance: For 'Which Pi should I buy?', first ask what the project must do. Then ask only unresolved constraints that could change the choice: software, connections, size, budget or assembly comfort. Do not force a recommendation before knowing the task.
Limit: Conversation policy derived for the advisor; not a quoted manufacturer recommendation.

- [rpi-start](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series; Hardware prerequisites
- [rpi-pico-series](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
### 3. P01 — Home automation server with Home Assistant

Home automation server with Home Assistant
Families: pi4, pi5
Facts: The maintainer's installation guide uses Pi 4/5 with at least 2 GB RAM, at least 32 GB microSD storage and appropriate power. Ethernet is required for installation and recommended afterward.
Derived guidance: This is an evidence-backed home automation server archetype. Ask about added workloads before choosing more RAM.
Useful clarification: Is this just Home Assistant, or also cameras, voice processing or other services?

- [home-assistant](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
### 4. E01 — Budget for a usable project, not only the board

Budget for a usable project, not only the board
Families: linux_pi
Facts: A Linux Pi setup needs suitable power and boot media. Desktop use adds a display, input devices and cables; headless setup uses another computer and a network.
Derived guidance: Ask whether the budget covers the board alone or everything. Subtract accessories already owned. Price extras from retailer offers before claiming an all-in total.
Useful clarification: Does your budget include power, storage, cables and a display?

- [rpi-start](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Hardware prerequisites; Equipment
### 5. P02 — Network DNS filtering with Pi-hole

Network DNS filtering with Pi-hole
Families: zero2w, pi3b, pi3bplus, pi4, pi5
Facts: Pi-hole documents 512 MB RAM, 2 GB free storage (4 GB recommended), a maintained supported OS and a stable IP address. Raspberry Pi OS is supported.
Derived guidance: For DNS filtering alone, compare inexpensive compatible Linux options and network connectivity; a Pi 5 is not required merely because it is newer.
Useful clarification: Can you configure your network's DNS, and will this run anything besides Pi-hole?

- [pihole](https://docs.pi-hole.net/main/prerequisites/) — Hardware; Supported Operating Systems; IP Addressing
