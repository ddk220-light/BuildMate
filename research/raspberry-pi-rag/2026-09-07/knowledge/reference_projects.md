# Reference projects

Agent-authored, source-checked research cards. Human review pending. Checked 2026-09-07.

## P01 — Home automation server with Home Assistant

Families: pi4, pi5

**Source facts:** The maintainer's installation guide uses Pi 4/5 with at least 2 GB RAM, at least 32 GB microSD storage and appropriate power. Ethernet is required for installation and recommended afterward.

**Derived guidance:** This is an evidence-backed home automation server archetype. Ask about added workloads before choosing more RAM.

**Useful question:** Is this just Home Assistant, or also cameras, voice processing or other services?

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware

## P02 — Network DNS filtering with Pi-hole

Families: zero2w, pi3b, pi3bplus, pi4, pi5

**Source facts:** Pi-hole documents 512 MB RAM, 2 GB free storage (4 GB recommended), a maintained supported OS and a stable IP address. Raspberry Pi OS is supported.

**Derived guidance:** For DNS filtering alone, compare inexpensive compatible Linux options and network connectivity; a Pi 5 is not required merely because it is newer.

**Useful question:** Can you configure your network's DNS, and will this run anything besides Pi-hole?

- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — Hardware; Supported Operating Systems; IP Addressing

## P03 — Home file server or NAS

Families: pi4, pi5

**Source facts:** Raspberry Pi's NAS tutorial demonstrates a Pi 4 8 GB, external USB storage, a powered USB hub, Ethernet and Samba.

**Derived guidance:** The demonstrated 8 GB board is an example, not a published minimum. Ask about drives, concurrent users and transfer targets; include storage and power in the budget.

**Useful question:** How many drives and users, and is this simple file sharing or also media processing?

- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Supplies; Choose the right Raspberry Pi; Choose the right storage; Share drive over your network

## P04 — TV media player with LibreELEC

Families: pi3b, pi3bplus, pi4, pi5, pi400, cm4

**Source facts:** LibreELEC's download page lists separate Pi 5 and Pi 4 images, with Pi 400 and CM4 using the Pi 4 image. Pi 3 uses the listed Pi 2 image.

**Derived guidance:** Check the software image for the selected board. Resolution, codec, audio and streaming-service requirements still need clarification.

**Useful question:** Are these local files or a streaming service, and what resolution and codecs do you need?

- [LibreELEC Raspberry downloads](https://libreelec.tv/downloads/raspberry/) — Latest Stable Version; Raspberry Pi boards and devices

## P05 — Pico wireless weather or information dashboard

Families: picow, pico2w

**Source facts:** The official Pico project collection describes a Pico W weather dashboard using an e-ink display and an online weather API.

**Derived guidance:** A wireless microcontroller can fetch small amounts of information for a display without a Linux desktop. Include the display, service access and firmware support.

**Useful question:** Will it read a local sensor or fetch online data, and which display will you use?

- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — Information dashboard; Simple weather dashboard

## P06 — Pico LED lighting and sensor-triggered effects

Families: pico, picow, pico2, pico2w

**Source facts:** The official project collection includes Pico-controlled addressable LEDs and PIR-triggered stair lighting.

**Derived guidance:** Choose wireless only for remote control or online data. Identify the LED strip, sensor and external power needs before promising a complete kit.

**Useful question:** How many LEDs, which sensors, and do you need remote control?

- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — LED lighting; Stair lights

## P07 — Pico robotics and wearable controllers

Families: pico, picow, pico2, pico2w

**Source facts:** Raspberry Pi's project collection includes robots and wearable controllers using Pico-family hardware.

**Derived guidance:** Use these as project references, not proof that a bare Pico supplies motors, cameras or a battery solution. Determine control, sensing and processing requirements.

**Useful question:** Does the robot need simple sensor control, or camera processing and Linux software?

- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — Robots and drones; Wearables

## P08 — Linux Pi camera capture project

Families: zero2w, pi3b, pi3bplus, pi4, pi5

**Source facts:** Raspberry Pi provides rpicam applications for still images and video on supported camera modules.

**Derived guidance:** Clarify stills versus recording versus image inference, the camera module, resolution and frame rate. An example capture tool does not establish an AI performance guarantee.

**Useful question:** Which camera and capture task do you have in mind?

- [Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html) — rpicam-apps
