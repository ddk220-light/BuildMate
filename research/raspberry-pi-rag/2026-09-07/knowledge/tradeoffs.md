# Selection trade-offs

Agent-authored, source-checked research cards. Human review pending. Checked 2026-09-07.

## T01 — Choose the runtime before the cheapest board

Families: all

**Source facts:** Linux applications and Pico firmware use different execution environments.

**Derived guidance:** For a browser, Linux service or conventional desktop application, shortlist a Linux Pi. For dedicated sensor, LED or controller firmware, consider Pico. A project can use a Pico sensor alongside a Linux server.

**Useful question:** Does this need to run a Linux application, or just read sensors and control hardware?

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Pico microcontroller boards
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — Editions

## T02 — Pi 4 versus Pi 5 depends on workload and extras

Families: pi4, pi5

**Source facts:** Pi 5 upgrades the CPU and exposes PCIe; Pi 4 already offers Gigabit Ethernet and USB 3. Pi 5's active cooler is designed for sustained heavy loads.

**Derived guidance:** Compare the actual application, existing accessories and complete budget. Do not convert a manufacturer's general speed claim into guaranteed application FPS or NAS throughput.

**Useful question:** What software and simultaneous workloads will run, and what accessories do you already own?

- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification
- [Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification
- [Active Cooler](https://www.raspberrypi.com/products/active-cooler/) — Active Cooler

## T03 — RAM should follow application requirements

Families: pi4, pi5

**Source facts:** Home Assistant's installation guide suggests Pi 4 or Pi 5 with at least 2 GB RAM. Pi-hole documents a 512 MB RAM requirement.

**Derived guidance:** Use each application's documented requirement as a starting point, then consider additional services and headroom. Do not default every customer to the largest RAM option.

**Useful question:** Will this run one service or several applications at once?

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — Hardware

## T04 — Compact Linux: space versus memory and ports

Families: zero2w, pi4, pi5

**Source facts:** Zero 2 W is small but has 512 MB RAM and micro-USB OTG. Pi 4/5 offer more RAM and full-size USB ports.

**Derived guidance:** Zero 2 W is a candidate when compactness matters and the software fits. Multiple USB devices or memory-heavy applications may favor a larger board. Battery endurance needs measurements.

**Useful question:** What enclosure size, peripherals, network connection and software must it support?

- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification

## T05 — Pico wireless and soldered headers are separate choices

Families: pico, picow, pico2, pico2w

**Source facts:** W identifies onboard wireless; H/WH or an explicit with-headers variant identifies fitted headers. Loose headers in a retailer package still require soldering.

**Derived guidance:** Select wireless only when needed, and prefer a fitted-header offer when the buyer needs breadboard connections without soldering.

**Useful question:** Do you need Wi-Fi, and are you comfortable soldering header pins?

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Raspberry Pi Pico variants; Raspberry Pi Pico 2 variants

## T06 — Compute Module versus ready-to-use board

Families: cm4, pi4, pi5

**Source facts:** Compute Modules expose their interfaces through connectors for carrier-board integration. Standard Pi boards already expose common user connectors.

**Derived guidance:** Consider CM4 when integrating into an existing compatible carrier or designing embedded hardware. A low module price alone does not establish a lower complete project cost.

**Useful question:** Do you already have a compatible carrier board?

- [Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html) — Compute Module hardware
- [Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/) — Specification
