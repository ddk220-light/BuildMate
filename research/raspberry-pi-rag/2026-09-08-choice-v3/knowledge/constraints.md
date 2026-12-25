# Constraints and unsuitable choices

Expanded source research, checked September 8, 2026. Agent-authored; human review pending.

## C01 — A Pico peripheral cannot replace a required Linux host

**Source facts**

Official Pico documentation says these microcontrollers are flashed with firmware and do not run Linux. Having Wi-Fi, USB, more flash or 520 KB SRAM does not change that execution environment. Raspberry Pi computer setup instead includes an operating-system image and appropriate storage/power.

**Advisor interpretation**

When a requirement names a Linux desktop, Chromium, Home Assistant OS or a conventional Linux camera application, reject Pico for that hosting role. Explain the constraint in the user's project: a Pico can switch a motor driver or report soil readings, while a separate compatible host runs the browser or automation server. Do not buy a second device reflexively; a small offline watering controller or firmware weather display may already accomplish the job without any Linux dependency. Ask whether a named software requirement is fixed or whether an embedded implementation is acceptable. If it is fixed, carry it through later budget comparisons rather than suggesting a cheaper microcontroller that cannot execute it. If the user changes the requirement to local sensors and simple rules, reevaluate the runtime before selecting the board.

**Useful questions**

Is the Linux application essential, or is the intended behaviour what matters?

**Limitations**

This device-class exclusion is not a current installation guide for Home Assistant or a benchmark for a particular Linux Pi. Consult the selected host application's own requirements.

**Sources**

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Introduction
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Device series; Hardware prerequisites
- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — IoT sensor; Information dashboard

## C02 — No exact battery life, game FPS or AI speed from specifications alone

**Source facts**

This corpus contains manufacturer component specifications, software support documentation and saved retailer offers. It does not contain a reproducible benchmark set for the user's complete logger, game, camera pipeline, desktop workload or storage installation. A CPU clock, RAM capacity, USB link speed, HEVC capability or power-supply rating describes one part of a system. It does not directly measure application response time, usable battery endurance, sustained file-transfer rate or the frame rate of a specific AI model.

**Advisor interpretation**

Give the supported selection first, then name only the measurements needed to resolve the user's requested guarantee. For battery runtime, obtain usable battery energy and average power for the board, radio, sensors and conversion losses; watts on the supply label are not measured consumption. For camera processing, name model/version, input size, precision, streams and target FPS before citing results. For a logger, check working memory with OS and libraries running, and estimate storage from actual sample records. For media, identify codec/profile, resolution, frame rate, bitrate, audio and software image rather than promise all 4K files. A proportionate project trial can test those particular requirements without implying broad certification.

**Useful questions**

Which exact outcome needs a number, and is there a representative workload or measurement from the intended setup?

**Limitations**

Evidence-boundary guidance authored for this corpus; the proposed measurement questions are advisor reasoning. No benchmarks, completed hardware tests or service guarantees have been fabricated.

**Sources**

- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
- [Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi) — HEVC on LibreELEC 9.2.x and 10.x or newer

## C03 — Verify the sensor's Wi-Fi band before choosing its controller

**Source facts**

Raspberry Pi documents single-band 2.4 GHz Wi-Fi for Pico W/WH and Pico 2 W variants, including versions with headers. More SRAM in Pico 2 W does not change that radio band. Zero W and Zero 2 W also have 2.4 GHz single-band wireless; they are Linux computers, so their software role is different from a Pico. Pi 4/5 have dual-band Wi-Fi.

**Advisor interpretation**

For a workshop temperature node sending readings to an existing home server, ask about the access point's available bands, whether a separate 2.4 GHz network can reach that server, and whether the board must remain a Pico. A phone using 5 GHz does not itself prove the router is 5-GHz-only; get the actual network constraint. Once the user confirms that only 5 GHz is allowed and excludes a network change, bridge or additional radio, stop recommending Pico variants: there is no onboard-radio match. This is a radio mismatch, not a memory shortage, and no firmware image changes it. If they later relax the constraint, a 2.4 GHz connection can reopen the Pico shortlist; a dual-band Linux board is a different project basket, with boot storage, power and OS work.

**Useful questions**

Is 2.4 GHz available to this sensor and able to reach its destination, or is direct 5 GHz a fixed requirement?

**Limitations**

These specifications do not establish coverage through walls or compatibility with an unexamined login/captive portal. Do not silently change the network or board-family constraint.

**Sources**

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Wireless connectivity; Wireless models
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — Zero series
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — Specification
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — Specification

## C04 — Read an example configuration without turning it into a hardware rule

**Source facts**

Raspberry Pi's NAS tutorial says it uses a Pi 4 8 GB for its demonstration. The supplies and walkthrough do not publish 8 GB as the minimum for every Samba installation. Home Assistant, separately, explicitly directs the Home Assistant OS installation reader to a Pi 4/5 with at least 2 GB. Pi-hole's prerequisites publish their own 512 MB RAM requirement. These are different kinds of evidence.

**Advisor interpretation**

When extracting a project, record the demonstrated board, a documented requirement if one is stated, and the reason for our recommendation as separate claims. For two people sharing documents from one USB disk, an owned Pi 4 4 GB is a reasonable trial; label that as our scope-and-reuse judgment. Do not cite the NAS shopping list to insist on 8 GB or claim an 8 GB board guarantees twice the transfer speed. Conversely, do not lower an application's explicit requirements just to fit an offer. Ask about concurrent work, drive, network and budget, then give an installable parts plan. A tutorial is valuable for the software sequence and connections even when its chosen memory variant is unnecessary for the user's narrower task.

**Useful questions**

Is the cited capacity explicitly a requirement, a tested configuration, or simply what the tutorial author used?

**Limitations**

No universal Samba RAM floor or benchmark for the user's exact file mix is established. A tutorial's age and concrete OS instructions should be distinguished from current installation documentation.

**Sources**

- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Choose the right Raspberry Pi
- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware
- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — Hardware

## C05 — One optional question, then three choices owned by the user

**Source facts**

Raspberry Pi device classes differ in runtime, connectivity and setup requirements. Pico variants additionally separate radio hardware, chip generation and fitted headers. These documented distinctions support targeted questions before choosing an offer.

**Advisor interpretation**

The user-defined product flow allows at most one optional clarifying question per session, only in the first response. Choose the unknown that most changes the three candidates: for a first electronics project, embedded learning versus Linux applications can be more useful than asking for RAM. Use constraints already supplied rather than asking them again. Offer an explicit skip; after a skip state only necessary assumptions and show choices immediately. Do not combine budget, software, soldering and network questions into a disguised questionnaire. Other uncertainties belong on the affected cards as conditions. Present three real catalog boards with distinct reasons to choose them; see T07 for composition. A subsequent user message either selects a displayed option or adds context. If it adds context, revise the three choices without asking another question. If it selects, confirm that one board briefly and finish. Research questions elsewhere in the corpus are a menu of possible decision variables, not a script to ask them all. Detailed project research supports the choice rationale; it does not expand this task into a shopping basket or implementation tutorial.

**Useful questions**

One optional question: are you mainly learning electronic circuits or looking to run Linux applications? You can skip and compare the options.

**Limitations**

The one-question/three-option interaction is user-specified application policy, not manufacturer advice. A three-card comparison may contain conditional alternatives; it does not prove three exact matches.

**Sources**

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Introduction; Variants
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Hardware prerequisites
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — Load and logic requirements
- [Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather) — Hardware; Dependencies
