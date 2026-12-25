# Reference projects

Expanded source research, checked September 8, 2026. Agent-authored; human review pending.

## P01 — A local Home Assistant hub for lights, motion and door sensors

**Source facts**

The Home Assistant OS installation path for Raspberry Pi specifies Pi 4 or Pi 5 with at least 2 GB RAM, a microSD card of at least 32 GB (A2 preferred), a card reader and suitable power. Ethernet is required during installation and recommended afterward. Home Assistant OS is the recommended installation type for most people and manages the host environment and apps; Container requires maintaining a separate host and container environment. ZHA connects compatible Zigbee devices through a supported coordinator, normally a USB radio. The Pi's Wi-Fi or Bluetooth does not replace that coordinator. Recorder stores entity state changes and events; its history retention and filters affect the amount of data written. Recorder's default history retention is ten days.

**Advisor interpretation**

For a beginner automating hallway lights and logging door openings, establish the actual device models, whether an existing bridge will stay in use, and whether cameras, local voice or other servers share the computer. A dedicated Pi 4 4 GB is a reasonable starting selection if already owned or the suitable available offer; the extra RAM is our headroom/availability judgment, not Home Assistant's minimum or a promise of a device count. Use Imager's Home Assistant OS image matching Pi 4 or Pi 5, write the boot card, attach Ethernet and power, then open homeassistant.local:8123 from the same LAN and finish onboarding. Add the relevant integration; for direct Zigbee, attach the coordinator and complete ZHA setup before pairing a sensor and testing one automation. Use a USB extension and USB 2 port for the radio, separated from USB 3 equipment as ZHA recommends. Choose history retention intentionally instead of assuming RAM makes long histories free. Keep an existing usable Pi before buying larger memory solely because the user is new.

**Useful questions**

Which lights/sensors and bridge or radio do you own, how much history matters, and will camera or voice processing run on this same machine?

**Limitations**

No source here establishes a universal sensors-per-GB limit, a camera capacity, or guaranteed automation latency. Specific device compatibility and all accessory prices remain separate checks.

**Sources**

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — Suggested hardware; Write the image to your SD card; Access Home Assistant
- [Installation types](https://www.home-assistant.io/installation/) — About installation types
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — Introduction; Configuration; interference avoidance
- [Recorder](https://www.home-assistant.io/integrations/recorder/) — Configuration Variables; Configure filter

## P02 — Reuse a Pi 3 as a household DNS filter

**Source facts**

Pi-hole's prerequisites list 512 MB RAM and 2 GB free disk space, with 4 GB free recommended. The space is what remains for Pi-hole on the installed OS, not the label printed on the card. Maintained Raspberry Pi OS releases are supported. Pi-hole requires a stable address; a DHCP reservation is acceptable. Its post-install instructions require configuring clients to use Pi-hole as DNS: advertise its address through the router's DHCP settings, configure individual clients, or use Pi-hole DHCP if the router's DHCP can be disabled. Installing Pi-hole by itself does not redirect the household's queries. The maintainer FAQ says it cannot reliably remove YouTube in-video ads; DNS cannot selectively distinguish an ad from wanted content on the same domain.

**Advisor interpretation**

For a household that already has a Pi 3 B, a working supply, Ethernet and a 16 GB microSD, start with reuse for Pi-hole alone. This is a practical recommendation based on the requirement and the owned 1 GB board, not a benchmark or guaranteed household size. Flash a maintained Raspberry Pi OS Lite image, enable SSH in Imager for headless administration, boot on Ethernet and confirm available storage. Reserve its LAN address, follow the official normal installer, select the upstream resolver and retain the displayed administration details. First point one test client at Pi-hole and confirm its requests appear in the query log; then set the router to advertise that DNS address and renew client leases. Treat the count of clients as context rather than an automatic RAM formula: query activity, lists, logging and simultaneous services matter. A new Pi 5 or 16 GB RAM does not solve an inability to change DNS or extend DNS filtering to ads on the same content domain.

**Useful questions**

Can your router advertise a custom DNS server to clients, and are Pi-hole, its lists and logging the only intended workloads?

**Limitations**

Clients using other DNS services are outside this filtering path. No throughput, latency, saved bandwidth or reliability measurements are supplied. An owned board and card still need a normal boot/setup check.

**Sources**

- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — Hardware; Supported Operating Systems; IP Addressing
- [Pi-hole installation](https://docs.pi-hole.net/main/basic-install/) — Installation
- [Pi-hole post-install](https://docs.pi-hole.net/main/post-install/) — Making your network take advantage of Pi-hole
- [How do I block ads on YouTube?](https://discourse.pi-hole.net/t/how-do-i-block-ads-on-youtube/253) — FAQ bot top post
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — Set up a headless Raspberry Pi

## P03 — A two-person photo and document share over Samba

**Source facts**

Raspberry Pi's NAS tutorial demonstrates a Pi 4 8 GB with external USB storage, separate peripheral power through a powered USB hub, Ethernet and Samba. That is a worked configuration, not a universal 8 GB requirement. Pi 4 provides two USB 3 ports and Gigabit Ethernet. Samba shares folders with Windows, macOS and Linux. The current Raspberry Pi storage documentation explains mounting a partition at a chosen directory and using its UUID in /etc/fstab for mounting at startup. The NAS tutorial's partition/format steps erase the chosen drive; existing files must not be treated as expendable just because the example starts with an empty disk.

**Advisor interpretation**

A concrete starting project is two laptops copying photo folders and office documents to one separately powered USB drive, with no video transcoding or camera analysis. Reuse an owned Pi 4 4 GB and use Raspberry Pi OS Lite; choosing 4 GB for this modest service is inference from scope and reuse, not a measured minimum. Image the boot microSD with a hostname, user and SSH access, connect wired Ethernet, and connect the data drive through USB 3 using its existing power arrangement. Identify the actual disk and filesystem, create a mount point and configure its persistent mount. Only prepare/format an empty drive when that is intended. Install Samba, add a Samba login for the intended OS user, and point a share in smb.conf at a folder on the mounted data drive. Connect from each laptop using that account, write/read a test file and confirm the drive/share return after a reboot. Compare a representative large file and a folder of small files, including the expected two-client overlap. Those checks answer this household's needs better than assuming more RAM guarantees line-rate transfers. Keep originals elsewhere if this share is meant to be a backup destination.

**Useful questions**

How many simultaneous clients, what file sizes, which drive/interface/power supply, and is this file sharing only or also media processing?

**Limitations**

Interface labels are upper-level capabilities, not measured Samba results. Client Wi-Fi, drive/USB bridge, filesystem and concurrent work affect transfers. A lone copy on a NAS is not a second copy; drive capacity and accessory costs are not included in a bare-board quote.

**Sources**

- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — Supplies; Choose the right Raspberry Pi; Configure storage; Share drive over your network
- [Remote access](https://www.raspberrypi.com/documentation/computers/remote-access.html) — Samba (SMB/CIFS); Sharing a Folder from your Raspberry Pi
- [Configuration: external storage](https://www.raspberrypi.com/documentation/computers/configuration.html) — Mount a storage device; Automatically mount a storage device
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specification

## P04 — TV media player with LibreELEC

**Source facts**

LibreELEC is a dedicated Kodi media-player path. Its Raspberry Pi download page lists a separate Pi 5 image, a Pi 4 image also used by Pi 400 and CM4, and a Pi 2 image for listed Pi 3 devices. LibreELEC's hardware guide documents native HEVC decoding on Pi 4/400 and Pi 5-class hardware, including 4K output; it says 1 GB variants are effectively limited to 1080p for normal 4K media and identifies 2 GB or more for its 4K guidance. Older Pi 2/3 HEVC support is software based and materially limited. These statements are specific to video formats and the LibreELEC software path, not every media file or streaming provider.

**Advisor interpretation**

Project example: reuse an owned Pi 400 with 4 GB for a local video player connected to an HDMI TV. Its existing RAM clears the maintainer's 2 GB HEVC guidance, so buying a higher-memory board is not justified solely by the word 4K. Required components are the computer, appropriate USB-C supply, dedicated microSD boot media, micro-HDMI-to-HDMI cable, TV and its power, a control method, and either a USB media drive or reachable network share. Keyboard controls can establish the initial test; CEC/other remotes require their own setup and compatibility checks. Use a fresh card if retaining the existing desktop installation.

Download the image mapped to the exact board, write it to the intended card, boot the first-run setup, connect the network if needed and add a local or shared media source in Kodi. Test a representative file and record codec, resolution, frame rate, bit depth, bitrate, audio format and subtitles. Then check whether hardware decoding is actually used and whether playback is satisfactory in that configuration. Compare local playback and network playback separately if both are intended.

For paid services, obtain the service names and check their current supported playback methods, DRM, permitted resolution and add-on requirements. A Kodi/LibreELEC image, an HDMI 4K output and an active subscription do not together prove an approved 4K streaming path. Without named services, keep the recommendation limited to the documented local-player baseline.

**Useful questions**

Which services and sample files matter, and what TV/audio hardware, resolution, frame rate and content storage will you use?

**Limitations**

No universal streaming, Dolby format, arbitrary codec/profile or measured playback guarantee is available. The maintainer's minimum RAM guidance is not a promise for every skin, add-on or file.

**Sources**

- [LibreELEC Raspberry downloads](https://libreelec.tv/downloads/raspberry/) — Raspberry Pi boards and devices
- [Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi) — HEVC on LibreELEC 9.2.x and 10.x or newer
- [Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html) — Features; Hardware prerequisites

## P05 — A small online weather display built around Pico W

**Source facts**

Raspberry Pi's project collection links Pete Cornish's Pico Weather Dashboard. Its README names Pico W, a Waveshare 2.13-inch e-Paper HAT, MicroPython and an OpenWeather API key. Setup starts by copying config.txt.example to config.txt. The configuration includes Wi-Fi credentials, latitude/longitude, API key, refresh interval, cache interval and small/large display choice. The implementation reviewed calls OpenWeather One Call 3.0; therefore an unspecified weather-service account is not evidence of access to the endpoint this code uses. The example configuration has separate refresh_mins and cache_mins values, so changing display refresh does not necessarily mean a fresh network request every time.

**Advisor interpretation**

Use this as a concrete baseline when the user wants a small, periodically updated forecast without a web browser. Identify the exact display revision and its driver before buying: a 2.13-inch label alone does not establish controller, pinout or library compatibility. Budget for the display, connections/header work, data-capable Micro USB cable, USB power and stand/enclosure as well as the board. A Raspberry Pi 40-pin HAT connector should not be assumed to plug straight into a Pico.

Suggested build sequence: load Pico W MicroPython, verify the USB REPL, run the selected display's own test, confirm network association, then fetch and print a weather result before integrating layout and periodic refresh. Copy the current project's required driver and asset directories, not merely an old list of Python filenames. Start with USB power so battery power adds no extra unknown during display/API integration. Show a last-update time as an advisor design choice so an old e-paper image is not mistaken for fresh data. A Pico 2 W is an alternative after verifying the selected runtime and display driver; extra SRAM is useful only if the measured application needs it.

**Useful questions**

Do you want local readings or an online forecast, which exact display revision do you own, and what Wi-Fi and service access are available?

**Limitations**

The source demonstrates a project, not a tested current kit. API entitlement/cost, current display support, refresh behaviour and battery duration require project-specific verification. No complete bill total is available.

**Sources**

- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — Information dashboard
- [Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather) — Hardware; Setup; Deploy and run
- [Pico Weather configuration example](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example) — Configuration
- [Pico Weather API implementation](https://github.com/outofcoffee/pico-weather/blob/main/weather.py) — fetch_weather

## P06 — Learn a first blinker, then build motion-triggered stair lighting

**Source facts**

The official C/C++ getting-started flow uses the onboard LED to prove that a program can be loaded. Pico and Pico 2 put that LED on GP25; wireless models reach it through the radio chip. MicroPython adds interactive GPIO, timing and PWM controls. Raspberry Pi's stair-light showcase describes a Pico, a 30-pixel addressable strip, a PIR motion detector and an LDR that prevents triggering in daylight. That showcase is inspiration for a finished controller, not a complete solder-free parts package.

**Advisor interpretation**

Recommended learning sequence: first change the onboard LED's on/off timing, then build one external LED circuit with a series resistor, then read a button or motion input, and finally combine input and output. A concrete practice circuit for a conventional red LED is GPIO -> 330-ohm resistor -> LED anode, cathode -> ground; at 3.3 V and an assumed roughly 2 V LED drop this draws about 4 mA. That value is a teaching example derived from Ohm's law; confirm the actual LED rating and pinout. Remove power before rewiring. Use fitted headers, a breadboard and jumper leads if the learner cannot solder.

For the later stair project, specify strip technology, voltage, total pixel count, cable length and desired brightness before sizing power. A GPIO sends control data; it does not supply strip current. The Adafruit NeoPixel power guidance calls for compatible power distribution and level shifting when 5 V pixels are controlled with 3.3 V logic. The PIR's supply voltage and its output-high voltage are different specifications; verify both for the exact module. Add motion-trigger duration and daylight threshold only after each component works alone. Keeping an LED on for a short interval and extending the deadline on later motion is a proposed control policy, not a claim that the linked project already does it.

**Useful questions**

Are you learning your first LED circuit or installing the final lights, and what strip voltage/count, PIR, assembly skills and controller budget apply?

**Limitations**

Do not infer a strip's current from length alone, assume all PIR outputs are safe, or describe a bare controller as a complete lighting system. No installation certification or hardware test is supplied.

**Sources**

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — Your first binaries
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — Pins and GPIO; PWM
- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — Stair lights
- [Powering NeoPixels](https://learn.adafruit.com/adafruit-neopixel-uberguide/powering-neopixels) — Power; 3.3 V controllers
- [PIR Motion Sensor](https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/overview) — Example specifications

## P07 — A sensor-driven robot and a later Linux vision upgrade

**Source facts**

Raspberry Pi describes PicoSMARS as a modular robot using Pico, a motor board and an ultrasonic distance sensor. The project owner's page links code and a printable Pico holder. This establishes a real microcontroller robotics pattern: read sensors, compute a decision, and command an external motor driver. Pico's PWM, GPIO, ADC and serial interfaces are relevant building blocks. A motor or solenoid cannot be powered directly from a GPIO; a suitable switching stage and load power are required.

**Advisor interpretation**

For a tabletop line follower, first identify sensor outputs, number of motors, motor voltage and startup/stall current, battery and driver. A practical staged plan is to read each reflectance sensor over light and dark surfaces, verify forward/reverse and stop with the wheels raised, then connect steering decisions at a slow trial speed. Use the sensor's measured contrast in the actual room; copying another robot's threshold is not proof of calibration. These steps are advisor guidance, not measured results from the showcase.

A camera requirement may change the architecture. If the chosen object detector needs Linux, that application belongs on a Linux computer; the Pico can remain the existing motor/sensor controller. A serial command link is one possible division, to be matched to the program and connectors. A simple stop command and local manual stop belong in the proposed control behaviour; do not imply a USB lead supplies the motors or that all serial connections are electrically interchangeable. For a claimed 30 FPS detector, collect the exact model, input resolution, camera pipeline, accelerator and measured end-to-end rate before selecting RAM. Camera capture rate, inference throughput and robot reaction time are distinct. More RAM can solve an allocation problem but does not independently prove any of those timings.

**Useful questions**

What motors, driver, sensor outputs and battery do you have, and does camera processing require Linux or a particular frame rate?

**Limitations**

No source-backed universal 30 FPS board choice or complete robot price is available. Specific motors, driver sizing, communication code and inference performance remain project-dependent.

**Sources**

- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — Robots and drones
- [PicoSMARS robot](https://www.smarsfan.com/bots/pico/picosmars) — Code and STL files
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — PWM; UART; ADC
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — Overview
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — Introduction

## P08 — Linux Pi camera capture project

**Source facts**

Current Raspberry Pi camera software uses libcamera and rpicam-apps. The basic applications include preview, JPEG/still capture, video and raw-frame capture. Picamera2 supplies a Python API over the modern stack. Supported official sensors include Camera Modules 1, 2 and 3, HQ, Global Shutter and AI Camera; their intended capture behavior differs. Official camera modules have a standard 15-pin connector. Pi 4 and earlier flagship boards use a standard 15-pin camera connector, while Pi 5, Zero boards and Compute Module IO boards use a mini 22-pin connector. The latter need the corresponding standard-to-mini camera cable.

**Advisor interpretation**

Project example: an owned Pi 4 4 GB taking one daylight photo every ten minutes for a plant-growth record. Reuse the Pi 4 as the first candidate because capture frequency and the absence of AI do not establish a need for a new CPU or more RAM. Required items are a supported camera with the appropriate lens, correct cable, camera mounting, Pi power, boot media with space for retained images and an access method for setup/download. An HQ camera additionally requires a suitable lens; a camera with an integrated lens does not automatically need that extra purchase. Choose field of view, focus distance and lighting before a camera SKU. A NoIR option is not itself night illumination.

Use a supported current Raspberry Pi OS image. Power off before connecting the ribbon, insert it in the board's camera connector with the documented orientation, and restart. Verify a preview or one JPEG with rpicam before adding scheduling. For example, the official basic still command is rpicam-jpeg --output test.jpg. Use the documented no-preview option for a headless run. Once a test photo has the required focus/exposure, implement interval capture through the selected application's scheduling approach or Picamera2, with filenames that preserve each image. Estimate storage from a sample JPEG and the planned number of captures; RAW files need a separate estimate.

The software plan changes for continuous recording or image inference: ask about resolution, frame rate, encoding, model and concurrent streams before deciding CPU/RAM or an accelerator. A connector match and successful still do not establish video or AI throughput.

**Useful questions**

Which exact camera/lens, focus distance, lighting, capture interval or frame rate, retention and processing steps are required?

**Limitations**

Exact camera accessory prices and mounting compatibility are not in the board catalog. No FPS, inference latency, battery endurance or image-size measurement is supplied.

**Sources**

- [Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html) — Install a Raspberry Pi camera; Camera comparison
- [Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html) — rpicam-apps; rpicam-jpeg; nopreview
- [Picamera2 official repository README](https://github.com/raspberrypi/picamera2) — Installation
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — Specifications

## P09 — One-zone hobby irrigation with moisture sensing and manual watering

**Source facts**

The Adafruit STEMMA capacitive soil sensor provides relative capacitance over I2C, with manufacturer examples using seesaw address 0x36. Its readings depend on soil and packing; the FAQ explicitly does not promise conversion into calibrated volumetric water content. The CircuitPython example uses adafruit_seesaw and adafruit_bus_device. Pico 2 has a maintained CircuitPython board download, providing a concrete route to this sensor library. Adafruit's MOSFET guide documents why a motor or solenoid requires a driver and flyback protection, with logic and load-power ratings checked separately. ESPHome's sprinkler component documents timed valve runs, manual single-valve starts and shutdown actions; these are useful behaviour references, not evidence that an arbitrary Pico firmware build includes ESPHome.

**Advisor interpretation**

First ask pump/valve voltage, operating and starting current, whether it is a pump or latching/non-latching valve, water source, exposure, power availability and consequences of a missed or excessive watering. A small reservoir-fed balcony prototype differs from household mains irrigation. A proposed single-zone design uses local sensor decisions and a timed manual-water button, with an independent off control. Select wireless only when remote status/control is actually needed. Choose a driver rated for the actual load and 3.3 V logic; do not guess an actuator SKU from the word 'pump'. Keep actuator supply voltage away from Pico GPIO and use the driver's documented grounding/power arrangement.

Prototype with USB powering the Pico and a separately appropriate low-voltage pump supply. Install the sensor library, log readings in that pot at useful dry and recently watered states, then choose relative thresholds. Replace the pump with a status LED while developing IDLE, WATERING and SOAK behaviour. On a dry reading, run a measured small dose, stop, allow absorption, and re-read; duration and soak time are to be established for the pot and flow, not universal gardening constants. Manual watering should use the same bounded dose and obey off. Keep electronics and cable joins dry; a capacitive probe label is not a weatherproof rating. This is a proposed hobby design awaiting parts verification and supervised wet testing.

**Useful questions**

What are the actuator voltage/current and water source, where will it be exposed, and must it work unattended or through Wi-Fi loss?

**Limitations**

No approved actuator pairing, waterproof assembly, calibrated moisture percentage, flow guarantee or unattended reliability claim. Pump startup current and enclosure details can block final parts selection without blocking a sensor/LED prototype.

**Sources**

- [Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all) — Overview; CircuitPython; FAQ
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — Overview; Pinouts
- [Sprinkler Controller](https://esphome.io/components/sprinkler/) — Timed runs; Manual actions
- [CircuitPython for Pico 2](https://circuitpython.org/board/raspberry_pi_pico2/) — Board download
- [Installing CircuitPython](https://learn.adafruit.com/welcome-to-circuitpython/installing-circuitpython) — Firmware installation
- [STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test) — CircuitPython wiring, libraries and readings
- [STEMMA Soil Sensor pinouts](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/pinouts) — Voltage and default I2C address
- [STEMMA Soil Sensor FAQ](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/faq) — No guaranteed volumetric water-content calibration
- [MOSFET Driver pinouts](https://learn.adafruit.com/adafruit-mosfet-driver/pinouts) — Separate load/logic ratings and common ground
- [MOSFET Driver CircuitPython and Python](https://learn.adafruit.com/adafruit-mosfet-driver/circuitpython-python) — GPIO controls the external driver
