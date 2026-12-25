# Software compatibility

Expanded source research, checked September 8, 2026. Agent-authored; human review pending.

## S01 — Raspberry Pi OS editions and processor architecture

**Source facts**

Raspberry Pi OS offers a desktop edition with basic applications, a Full edition adding recommended applications, and Lite without a graphical desktop. Current documentation lists Chromium, Firefox, VLC and the Thonny Python environment in the basic desktop edition; Full adds applications including LibreOffice, KiCad and Scratch. Architecture is a separate choice from edition. The 32-bit image serves older 32-bit boards and can use less memory; a compatible 64-bit board can run a 64-bit image. Pi 1/Zero BCM2835 hardware cannot execute aarch64 instructions natively.

**Advisor interpretation**

For a desk-based Python beginner, choose the desktop edition so an editor and browser are available. For a compact logger administered through SSH, Lite avoids an unnecessary local desktop. Match the exact application distribution: arm64/aarch64-only binaries require the suitable CPU and 64-bit userspace; a 64-bit processor running a 32-bit OS is not by itself enough. Check Python native extensions and USB device drivers as well as Python source compatibility. On 512 MB boards, retaining a compatible 32-bit app path may reduce memory demand, but select it only when supported. Use Imager's selected-device options and a current supported image. Preserve existing data before writing an OS image because it replaces the selected boot medium.

**Useful questions**

Does your application require arm64, a particular OS release or compiled packages, and do you need a local graphical desktop?

**Limitations**

No blanket compatibility is claimed for arbitrary old SD images, third-party binaries, Windows x86 applications or every package labelled ARM.

**Sources**

- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — OS installation; Editions; Architecture
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Install using Imager
- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — Product architecture table and arm6hf explanation

## S02 — MicroPython lessons require the exact board firmware and runtime

**Source facts**

Raspberry Pi documents board-specific MicroPython UF2 downloads, installation through BOOTSEL/USB and an interactive REPL. Pico 2 has its own download page. The USB storage volume used to flash firmware is a bootloader mechanism; a running MicroPython board is normally addressed through the interpreter and file-transfer tools. MicroPython's machine interfaces include Pin, ADC, PWM and buses for sensors. This is an embedded implementation of Python, not a full desktop operating system.

**Advisor interpretation**

Use a laptop with a data-capable Micro USB cable, load the selected board's firmware, choose the matching interpreter/serial port in the editor and confirm the REPL before connecting external hardware. Begin with onboard blink. For an analogue lesson, a potentiometer between 3.3 V and ground with its wiper on GP26 supplies a controllable input within the standard ADC range; read_u16 returns a scaled integer, not a physical sensor unit. Run a sensor's minimal example before combining it with a display. Python source syntax, firmware target and driver package are separate checks. CircuitPython's adafruit_seesaw driver is not proof of a MicroPython port; select the supported runtime or a verified alternative.

**Useful questions**

Which board image, lesson and sensor driver are you following, and is the example MicroPython, CircuitPython or desktop Python?

**Limitations**

Latest-development documentation can contain unreleased features. No arbitrary pip package or desktop program compatibility is promised.

**Sources**

- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — Drag-and-drop; REPL
- [MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/) — Installation
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — ADC; Pins and GPIO
- [Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all) — Python and CircuitPython
- [STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test) — CircuitPython wiring, libraries and readings

## S03 — C/C++ target selection and memory-aware porting

**Source facts**

The Pico SDK uses PICO_BOARD and PICO_PLATFORM to select a target. Official examples state that most apply to RP2040 and RP2350, while chip-specific and wireless examples have narrower applicability. PICO_BOARD=pico2 selects RP2350; the examples also document a distinct RP2350 RISC-V platform. A shared project name or pinout is therefore not proof that an arbitrary existing RP2040 binary will run on Pico 2.

**Advisor interpretation**

For a working C++ controller, collect the SDK version, CMake target, dependency versions, any direct register access, PIO programs and available source before recommending migration. Keep its working RP2040 build as the baseline. A sensible port sequence is to build an official blink for the target, rebuild the project against a supporting SDK in a separate build directory, then check the actual sensor/driver behaviour. This is proportionate port validation, not a claim of universal compatibility. Consult the build's memory usage and runtime allocation when extra SRAM motivates the change. A 320 by 240 RGB565 framebuffer uses 153,600 bytes before other state; double buffering uses 307,200 bytes. These arithmetic examples explain why a graphics task can need more RAM even though its saved image file is small.

**Useful questions**

Do you have source and a reproducible build, and which hardware-specific libraries or memory requirement motivates changing boards?

**Limitations**

No project binary, source build or physical test was supplied. More SRAM does not prove faster SPI refresh, higher FPS or a successful port.

**Sources**

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — Board selection; Build outputs
- [pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md) — Notes on different boards and platforms
- [framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html) — RGB565; Constructor

## S04 — Old camera tutorials may use an unsupported stack

**Source facts**

The legacy Raspberry Pi camera stack consists of raspistill, raspivid and the original Picamera Python library. Current official documentation marks it unsupported and limits its camera coverage to Module 1, Module 2 and HQ, with no support for newer modules. Since Bookworm, the supported capture application names are rpicam-*. rpicam-still emulates many old still-capture features but is not an assurance that every old option works. Picamera2 is the modern Python replacement and its maintainers recommend distro APT packages to keep it matched to the underlying libcamera libraries.

**Advisor interpretation**

Preserve the useful project idea from an old tutorial, then replace its software path deliberately. First identify the camera model and current OS release. Establish one image with the supported rpicam command, then port interval timing, file naming and processing separately. An import picamera script needs an API migration; renaming the executable does not convert that Python code. Legacy annotations, rotation and other features can differ, so check each feature actually used rather than assume command-for-command equivalence. Use current documentation for package presence: the general camera guide and the Picamera2 README differ in how they describe inclusion on Lite images. Install the appropriate documented package if it is missing.

**Useful questions**

Does the tutorial use shell commands, original Picamera imports or special image effects, and which parts does your project need?

**Limitations**

The corpus does not include a tested migration of the user's script. Package inclusion can vary by image version; no automatic compatibility with a newly purchased camera is implied.

**Sources**

- [Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html) — Camera software; Differences between rpicam and raspicam; Use libcamera from Python with Picamera2
- [Picamera2 official repository README](https://github.com/raspberrypi/picamera2) — Installation

## S05 — Install Home Assistant OS for the selected Pi, or knowingly choose Container

**Source facts**

Home Assistant offers Home Assistant OS and Home Assistant Container as distinct installation types. OS is recommended for most users and includes management of the environment and apps. Container uses a host and container runtime managed by the user, who also handles updates; it has no Home Assistant apps. The Home Assistant Raspberry Pi installation guide offers separate OS images for Pi 4 and Pi 5.

**Advisor interpretation**

For a beginner who wants a dedicated home hub, choose the matching Home Assistant OS image in Raspberry Pi Imager, write it to the intended boot card, boot with Ethernet and reach the web interface from a computer on the same LAN. The image supplies its own operating system; installing Raspberry Pi OS first is not an additional required step for this path. Retain the board distinction when replacing hardware: do not blindly copy the Pi 4 image choice to a Pi 5 order. If an experienced user wants general Linux software alongside Home Assistant, explain the Container maintenance and app differences before recommending it. Integrations and apps are different concepts, so missing the app system does not mean that all device integrations disappear.

**Useful questions**

Do you want a dedicated managed hub or to administer your own Linux and container host?

**Limitations**

These Pi 4/5 instructions do not make Pico firmware boards compatible. Older supported board images and Container routes must not be silently substituted for the user's chosen beginner OS path.

**Sources**

- [Installation types](https://www.home-assistant.io/installation/) — About installation types
- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — Write the image to your SD card; Install Home Assistant Container
