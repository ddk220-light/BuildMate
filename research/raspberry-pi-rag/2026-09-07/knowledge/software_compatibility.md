# Software compatibility

Agent-authored, source-checked research cards. Human review pending. Checked 2026-09-07.

## S01 — Raspberry Pi OS editions and processor architecture

Families: linux_pi

**Source facts:** Raspberry Pi OS has desktop, Full and command-line-only Lite editions. It has 32-bit and 64-bit builds; newer 64-bit boards and older 32-bit boards require an appropriate image.

**Derived guidance:** Check the exact application and architecture. Lite is a useful starting point for headless services; do not assume every old image or desktop package works on every board.

- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — Editions; Architecture

## S02 — MicroPython on Pico needs the correct firmware

Families: pico, picow, pico2, pico2w

**Source facts:** Official MicroPython instructions provide board-specific UF2 downloads, USB installation and an interactive prompt. MicroPython runs on embedded hardware.

**Derived guidance:** Verify the firmware and needed libraries for the selected Pico variant. Desktop Python familiarity alone does not establish compatibility with a desktop application.

- [MicroPython](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — What is MicroPython?; Drag-and-Drop MicroPython

## S03 — Pico C/C++ development and board selection

Families: pico, picow, pico2, pico2w

**Source facts:** The official C/C++ SDK documents Pico development and selection of a target board through PICO_BOARD; examples and tooling support embedded programs.

**Derived guidance:** Check the chosen board target and required SDK support, especially when porting an existing RP2040 project to RP2350.

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — The C/C++ SDK; Building a project

## S04 — Old camera tutorials may use an unsupported stack

Families: linux_pi

**Source facts:** Current camera documentation uses rpicam-apps and libcamera. It identifies raspistill, raspivid and the original Picamera library as the unsupported legacy stack; newer camera modules are not supported there.

**Derived guidance:** Use current camera instructions for a new project, and check old tutorial dependencies before choosing hardware.

- [Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html) — Camera software; rpicam-apps

## S05 — Home Assistant OS image must match the board

Families: pi4, pi5

**Source facts:** The current Home Assistant Raspberry Pi installation guide provides distinct Pi 4 and Pi 5 images and recommends Home Assistant OS for most users.

**Derived guidance:** Do not treat the suggested installation as proof that any Pi or Pico can run that image.

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — Install Home Assistant Operating System; Downloading the Home Assistant image
