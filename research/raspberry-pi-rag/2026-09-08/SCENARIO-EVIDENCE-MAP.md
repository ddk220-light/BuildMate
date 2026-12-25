# Scenario-to-evidence map

25 synthetic development scenarios. Reference links establish traceability, not independent proof that every answer is correct. Human review is pending.

## DEV01 — Learn the first LED circuit before building motion-triggered stair lights

**Opening request:** I'm new to electronics and want to understand what I'm doing, rather than just copy a finished kit. I have a Windows laptop and have written a few Python loops. Which Raspberry Pi should I start with? I see boards with wildly different amounts of RAM.

**Final request:** No soldering. Up to $10 for the board and about $30 for the whole starter setup if possible, excluding my laptop. I'd rather choose the real strip and motion sensor after I've learned the basics.

**Reference outcome:** recommend. 604 words across three exchanges.

**Research cards:** C05, E04, F01, F13, P06, S02, T01, T05

**Sources:**

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — v2-b-c-sdk
- [pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md) — v2-b-examples
- [framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html) — v2-b-framebuf
- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — v2-b-micropython
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — v2-b-mosfet
- [Powering NeoPixels](https://learn.adafruit.com/adafruit-neopixel-uberguide/powering-neopixels) — v2-b-neopixel-power
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/) — v2-b-pico2-firmware
- [PIR Motion Sensor](https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/overview) — v2-b-pir
- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — v2-b-projects
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — v2-b-rp2-quickref
- [Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all) — v2-b-soil
- [STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test) — v2-b-soil-python
- [Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather) — v2-b-weather
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started

**Known gaps:** Strip voltage/count, PIR model, final supply and full lighting cost remain unspecified; proposed breadboard steps have not been physically tested.

## DEV02 — A solder-free online weather project has no matching available offer

**Opening request:** I want a little kitchen screen that shows tomorrow's forecast, refreshed every half hour. A full computer seems excessive. Could a Pico do it? I don't own a screen yet and would like to avoid soldering anything.

**Final request:** Yes. Only a board marked in stock, and please don't swap in a bare board. I can wait if needed, but I'd like to know what I'd do once the correct parts are available.

**Reference outcome:** no_match. 538 words across three exchanges.

**Research cards:** E04, F12, F13, P05, S02, T05

**Sources:**

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — v2-b-c-sdk
- [pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md) — v2-b-examples
- [framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html) — v2-b-framebuf
- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — v2-b-micropython
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — v2-b-mosfet
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/) — v2-b-pico2-firmware
- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — v2-b-projects
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — v2-b-rp2-quickref
- [Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all) — v2-b-soil
- [STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test) — v2-b-soil-python
- [Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather) — v2-b-weather
- [Pico Weather API implementation](https://github.com/outofcoffee/pico-weather/blob/main/weather.py) — v2-b-weather-code
- [Pico Weather configuration example](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example) — v2-b-weather-config

**Known gaps:** Today's inventory, compatible display/cables and complete cost are not checked.

## DEV03 — A workshop fermentation logger cannot join a fixed 5 GHz network

**Opening request:** I want to monitor a fermentation cabinet in my workshop. The display is on my existing Home Assistant dashboard; this new board only needs to read a temperature sensor once a minute and publish it to my existing MQTT broker. I'm new to boards but have the sensor's MicroPython example working over USB on a borrowed Pico. Should I buy Pico W or Pico 2 W? I already have the sensor breakout with fitted headers, a laptop and USB power.

**Final request:** They are fixed. This is a shared workshop and the manager will not enable 2.4 GHz. No extra radio, bridge, phone hotspot or new router. Please keep it in the Pico family and don't suggest a soldering workaround. Can I install different firmware or buy the one with more RAM?

**Reference outcome:** no_match. 522 words across three exchanges.

**Research cards:** C03, F01, F12, F13, P01, T05

**Sources:**

- [Installation types](https://www.home-assistant.io/installation/) — v2-a-ha-install
- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Recorder](https://www.home-assistant.io/integrations/recorder/) — v2-a-ha-recorder
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — v2-a-ha-zha
- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — v2-b-c-sdk
- [pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md) — v2-b-examples
- [framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html) — v2-b-framebuf
- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — v2-b-micropython
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — v2-b-mosfet
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — v2-b-rp2-quickref
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — v2-c-hardware
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — v2-c-pi4
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — v2-c-pi5
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — v2-c-zero2

**Known gaps:** The exact sensor and enclosure have not been independently checked; they do not change the confirmed radio mismatch.

## DEV04 — A beginner builds a dedicated motion-lighting and door-history hub

**Opening request:** Could I use the cheap Pico 2 for Home Assistant? I want a hallway light to turn on when a motion sensor triggers and a dashboard showing when the front and back doors opened. I have eight Zigbee lights/plugs, three motion sensors and four contact sensors from a previous hub. This would be my first Linux board. I can follow an imaging guide from my Windows laptop but would rather not manage Docker.

**Final request:** Please give me the practical setup order. I don't want to buy 8 GB just because I'm inexperienced. I also want to know whether ten days of history means adding a separate database computer.

**Reference outcome:** recommend. 609 words across three exchanges.

**Research cards:** C01, E01, F03, P01, S05, T03

**Sources:**

- [Installation types](https://www.home-assistant.io/installation/) — v2-a-ha-install
- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Recorder](https://www.home-assistant.io/integrations/recorder/) — v2-a-ha-recorder
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — v2-a-ha-zha
- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — v2-a-pihole-prerequisites
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — v2-a-rpi-nas
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — v2-b-projects
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — v2-c-pi4

**Known gaps:** Exact lights and sensors have not been independently checked against ZHA; user reports the coordinator is supported.; Accessories are not priced; current checkout and stock have not been verified.

## DEV05 — An owned Pi 3 filters DNS for a mixed wired and wireless household

**Opening request:** Would buying a Pi 5 with 16 GB make Pi-hole block more ads? We have around 25 phones, laptops, smart plugs and TVs at home. Most are on Wi-Fi, but the router has a spare Ethernet port. I can image a card and use SSH, although I've never run a DNS service. I mainly want fewer advertising and tracking domains across the house, including the TVs.

**Final request:** Please outline how I make the TVs and laptops actually use it. There are no other apps planned. If YouTube ads still appear, would that mean the Pi 3 is too slow and I should buy more RAM?

**Reference outcome:** recommend. 594 words across three exchanges.

**Research cards:** E01, F07, P02, S01, T03

**Sources:**

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Recorder](https://www.home-assistant.io/integrations/recorder/) — v2-a-ha-recorder
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — v2-a-ha-zha
- [Pi-hole installation](https://docs.pi-hole.net/main/basic-install/) — v2-a-pihole-install
- [Pi-hole post-install](https://docs.pi-hole.net/main/post-install/) — v2-a-pihole-post
- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — v2-a-pihole-prerequisites
- [How do I block ads on YouTube?](https://discourse.pi-hole.net/t/how-do-i-block-ads-on-youtube/253) — v2-a-pihole-video-limits
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — v2-a-rpi-nas
- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — v2-c-arm-architecture
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/) — v2-c-pi3b
- [Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/) — v2-c-pi3bplus

**Known gaps:** Board/card are user-reported working; no benchmark or reliability test performed.; Router exact interface and client DNS overrides are not independently checked.

## DEV06 — Two photographers reuse a Pi 4 for one powered-disk Samba share

**Opening request:** My partner and I want a shared place for photo shoots and household documents. I saw Raspberry Pi's NAS tutorial using 8 GB. I already own a Pi 4 with 4 GB, its supply and case, plus a 32 GB boot card. I can use SSH but haven't configured Samba. Should I replace the board before setting this up? We copy weekly batches of photos and a few video files; we edit them on the laptops.

**Final request:** Give me the installation outline and a simple way to decide whether it is good enough. Can you promise it fills the gigabit connection, or should I buy more memory if the first copy is slow?

**Reference outcome:** recommend. 624 words across three exchanges.

**Research cards:** C02, C04, E06, F03, P03, T02

**Sources:**

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — v2-a-pihole-prerequisites
- [Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/) — v2-a-rpi-cooler
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — v2-a-rpi-nas
- [Remote access](https://www.raspberrypi.com/documentation/computers/remote-access.html) — v2-a-rpi-remote
- [Configuration: external storage](https://www.raspberrypi.com/documentation/computers/configuration.html) — v2-a-rpi-storage
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — v2-c-hardware
- [Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi) — v2-c-libreelec-hardware
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/) — v2-c-pi3bplus
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — v2-c-pi4
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — v2-c-pi5
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — v2-c-zero2

**Known gaps:** No end-to-end benchmark for the two laptops, drive or Wi-Fi link.; Exact drive bridge and filesystem are not independently verified.

## DEV07 — A keyboard computer for a basic desk setup

**Opening request:** I want a computer built into a keyboard for learning Python at my kitchen desk. I've only used a Windows laptop and would like to make small scripts that read CSV files and plot household expenses. The desk is small, so I don't want a separate loose board and keyboard.

**Final request:** Yes, the full Pi 400 kit in your file is $80. My $90 limit is for the computer, but I'd prefer the kit if the extra $20 really covers the missing parts. Is it definitely everything I need, and how would I get started?

**Reference outcome:** recommend. 654 words across three exchanges.

**Research cards:** E01, F10, S01

**Sources:**

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — v2-a-ha-zha
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — v2-a-rpi-nas
- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — v2-c-arm-architecture
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html) — v2-c-keyboard
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os

**Known gaps:** Workload performance is unmeasured; kit contents and full setup cost are not reconciled.

## DEV08 — The cheapest Compute Module is not a plug-in desktop

**Opening request:** The $25 Compute Module 4 in your list sounds like the cheapest way to put a Linux computer on my TV. I'd use it for a browser, writing emails and following beginner Python lessons. Can I connect an HDMI cable straight to the module?

**Final request:** Keep those. I only have ordinary full-size HDMI cables and an old phone charger whose output I haven't checked. So the module wouldn't save all the setup work? Please give me the actual remaining parts and a simple software path.

**Reference outcome:** recommend. 646 words across three exchanges.

**Research cards:** E01, E05, F03, F11, S01, T06

**Sources:**

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — v2-a-ha-zha
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — v2-a-rpi-nas
- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — v2-c-arm-architecture
- [Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html) — v2-c-cm-hardware
- [Compute Module 4 specifications](https://www.raspberrypi.com/products/compute-module-4/) — v2-c-cm4
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — v2-c-pi4

**Known gaps:** Total accessory cost is not priced.

## DEV09 — Matching three CM4 variant axes without inventing stock

**Opening request:** I'm putting a CM4 into a carrier for a wall-mounted room-status display. I can administer Linux and our application already exists, but the retailer has several very similar modules. Which one should I choose? We want the unit to boot from internal storage rather than a removable card.

**Final request:** Both. We can follow the carrier's flashing instructions and have a Windows laptop, but I don't want to discover another essential part after ordering. Is 4791 ready to buy from your data, and does a microSD card give us extra eMMC space?

**Reference outcome:** recommend. 648 words across three exchanges.

**Research cards:** E05, F11, S01, T06

**Sources:**

- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — v2-c-arm-architecture
- [Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html) — v2-c-cm-hardware
- [Compute Module 4 specifications](https://www.raspberrypi.com/products/compute-module-4/) — v2-c-cm4
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — v2-c-pi4

**Known gaps:** Carrier compatibility is user-provided; current availability is unverified.

## DEV10 — Compact Linux data logger with a header requirement

**Opening request:** I want a tiny Linux board for a temperature logger in a box beside my plant shelf. I have a Python program from another Linux machine and a sensor breakout with a plug-in lead. Is any board called Pi Zero effectively the same? I'm new to the Pi hardware.

**Final request:** I can wait; don't enlarge the board just to find stock. The enclosure has room for the fitted header and lead. I own a 32 GB card and reader but need power. I'll log in from my laptop over Wi-Fi and don't want to connect a monitor. What should I actually buy and install?

**Reference outcome:** recommend. 683 words across three exchanges.

**Research cards:** C02, E04, F04, F05, S01, T04

**Sources:**

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — v2-b-c-sdk
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all) — v2-b-soil
- [STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test) — v2-b-soil-python
- [Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather) — v2-b-weather
- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — v2-c-arm-architecture
- [Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html) — v2-c-camera-hardware
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi) — v2-c-libreelec-hardware
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/) — v2-c-pi3aplus
- [Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf) — v2-c-pi3aplus-brief
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — v2-c-pi4
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — v2-c-pi5
- [Raspberry Pi Zero](https://www.raspberrypi.com/products/raspberry-pi-zero/) — v2-c-zero
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — v2-c-zero2
- [Raspberry Pi Zero W](https://www.raspberrypi.com/products/raspberry-pi-zero-w/) — v2-c-zerow

**Known gaps:** The user's software fit in 512 MB is asserted by the user; actual performance is not tested.

## DEV11 — Move a beginner Pico lesson to Pico 2 with a clear MicroPython setup

**Opening request:** I'm following a beginner lesson that says Raspberry Pi Pico and MicroPython. The shop also has Pico 2. Is that the same thing for a learner? I already use Thonny on my Windows laptop, but I've never loaded firmware.

**Final request:** I can do that. Could I then copy one of my desktop Python scripts onto it? It uses pandas to read a CSV and plot it. Or should I learn the analogue input first?

**Reference outcome:** recommend. 554 words across three exchanges.

**Research cards:** E04, F01, F12, F13, P06, S02, T01, T05

**Sources:**

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — v2-b-c-sdk
- [pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md) — v2-b-examples
- [framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html) — v2-b-framebuf
- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — v2-b-micropython
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — v2-b-mosfet
- [Powering NeoPixels](https://learn.adafruit.com/adafruit-neopixel-uberguide/powering-neopixels) — v2-b-neopixel-power
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/) — v2-b-pico2-firmware
- [PIR Motion Sensor](https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/overview) — v2-b-pir
- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — v2-b-projects
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — v2-b-rp2-quickref
- [Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all) — v2-b-soil
- [STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test) — v2-b-soil-python
- [Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather) — v2-b-weather
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started

**Known gaps:** The lesson's later sensor modules and individual library versions have not been supplied or tested.

## DEV12 — Keep a working RP2040 controller while checking a Pico 2 C++ port

**Opening request:** I wrote C++ for an original Pico to control a small model railway motor driver and read a track sensor. It works. I'm building a second one and saw Pico 2 advertised as compatible. Should I buy it because it's newer?

**Final request:** The names and pins look so similar. Can you confirm that I can just drag my current UF2 onto Pico 2? I don't want to buy a board and discover I need to rewrite the railway code.

**Reference outcome:** clarify. 566 words across three exchanges.

**Research cards:** C05, F12, F13, P07, S03, T05

**Sources:**

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — v2-b-c-sdk
- [pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md) — v2-b-examples
- [framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html) — v2-b-framebuf
- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — v2-b-micropython
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — v2-b-mosfet
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [PicoSMARS robot](https://www.smarsfan.com/bots/pico/picosmars) — v2-b-picosmars
- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — v2-b-projects
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — v2-b-rp2-quickref
- [Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather) — v2-b-weather
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started

**Known gaps:** SDK/dependency versions, original build settings and a Pico 2 test are absent; original Pico stock code is unresolved.

## DEV13 — Camera capture with an old tutorial

**Opening request:** I want to photograph a plant every ten minutes in daylight and make a progress record. An old tutorial says to use raspistill and then a Python script. It recommends buying a Pi, but I don't know which model or camera. I can edit simple Python and already have some Pi equipment.

**Final request:** Only the tutorial so far. I want Python to schedule it eventually, but first I need one good photo. Can I follow every old step if I buy a new Camera Module later? Please explain the parts and the updated starting path without making me buy a new Pi.

**Reference outcome:** recommend. 690 words across three exchanges.

**Research cards:** C02, F03, P08, S01, S04

**Sources:**

- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — v2-c-arm-architecture
- [Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html) — v2-c-camera-hardware
- [Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html) — v2-c-camera-software
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi) — v2-c-libreelec-hardware
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — v2-c-pi4
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — v2-c-pi5
- [Picamera2 official repository README](https://github.com/raspberrypi/picamera2) — v2-c-picamera2
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — v2-c-zero2

**Known gaps:** Exact camera model and cable compatibility are missing.

## DEV14 — A line-following robot gains a Linux vision requirement

**Opening request:** I want to build a tabletop robot that follows black tape. I have a small chassis, two geared DC motors and a battery holder. I'm new to hardware but know some Python and can solder. Would a Pico be enough?

**Final request:** I haven't chosen the detector or camera. I just want it to react smoothly when it sees something. Could I get the Pi 5 with the most RAM and assume that solves it, then keep the Pico for motors?

**Reference outcome:** clarify. 625 words across three exchanges.

**Research cards:** C01, C02, F01, F02, P07, P08, S03, T01

**Sources:**

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — v2-b-c-sdk
- [pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md) — v2-b-examples
- [framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html) — v2-b-framebuf
- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — v2-b-micropython
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — v2-b-mosfet
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [PicoSMARS robot](https://www.smarsfan.com/bots/pico/picosmars) — v2-b-picosmars
- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — v2-b-projects
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — v2-b-rp2-quickref
- [Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html) — v2-c-camera-hardware
- [Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html) — v2-c-camera-software
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi) — v2-c-libreelec-hardware
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — v2-c-pi4
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — v2-c-pi5
- [Picamera2 official repository README](https://github.com/raspberrypi/picamera2) — v2-c-picamera2
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — v2-c-zero2

**Known gaps:** Motor voltage/startup current, driver, battery arrangement, camera, detector/model/resolution and performance measurements remain missing.

## DEV15 — LibreELEC compatibility does not guarantee streaming services

**Opening request:** Can I turn my spare Pi 400 into a TV box instead of buying another computer? It has 4 GB RAM and I used it for Python. I'd like the family to play local films and our paid streaming subscriptions on the living-room 4K television.

**Final request:** I can't give you the service names yet. I want a guarantee that all paid services work in 4K before deciding. Can't the 4K HDMI output and 4 GB RAM prove it? Tell me what I can actually establish with the equipment I own.

**Reference outcome:** clarify. 652 words across three exchanges.

**Research cards:** C02, F10, P04, S01

**Sources:**

- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — v2-c-arm-architecture
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html) — v2-c-keyboard
- [LibreELEC Raspberry downloads](https://libreelec.tv/downloads/raspberry/) — v2-c-libreelec-downloads
- [Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi) — v2-c-libreelec-hardware
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — v2-c-pi5
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — v2-c-zero2

**Known gaps:** Codec/resolution and streaming-service support are not established by the corpus.

## DEV16 — A covered-balcony herb planter gets a local moisture-controlled watering prototype

**Opening request:** I'd like to learn electronics by making an automatic watering system for my herb planter. It's on a balcony and I have a little pump already. I want a moisture probe and a button so I can water it myself too. Which Raspberry Pi should I get?

**Final request:** Yes, one short dose per button press and a separate off switch. I can solder. At most $8 for the board and around $60 including the remaining parts; I already own the pump and reservoir. I'd like the automatic mode to stop, let water soak in, and check again rather than run constantly.

**Reference outcome:** recommend. 729 words across three exchanges.

**Research cards:** C05, E04, F01, F13, P09, T01, T05

**Sources:**

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — v2-b-c-sdk
- [Installing CircuitPython](https://learn.adafruit.com/welcome-to-circuitpython/installing-circuitpython) — v2-b-circuitpython-install
- [CircuitPython for Pico 2](https://circuitpython.org/board/raspberry_pi_pico2/) — v2-b-circuitpython-pico2
- [pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md) — v2-b-examples
- [framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html) — v2-b-framebuf
- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — v2-b-micropython
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — v2-b-mosfet
- [MOSFET Driver pinouts](https://learn.adafruit.com/adafruit-mosfet-driver/pinouts) — v2-b-mosfet-pinouts
- [MOSFET Driver CircuitPython and Python](https://learn.adafruit.com/adafruit-mosfet-driver/circuitpython-python) — v2-b-mosfet-python
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — v2-b-rp2-quickref
- [Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all) — v2-b-soil
- [STEMMA Soil Sensor FAQ](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/faq) — v2-b-soil-faq
- [STEMMA Soil Sensor pinouts](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/pinouts) — v2-b-soil-pinouts
- [STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test) — v2-b-soil-python
- [Sprinkler Controller](https://esphome.io/components/sprinkler/) — v2-b-sprinkler
- [Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather) — v2-b-weather
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started

**Known gaps:** Pump startup current, supply/driver pairing, flow per dose, enclosure suitability, sensor calibration in the actual pot and full cost remain unverified.

## DEV17 — A San Jose lighting hub needs a real pickup basket, not a saved stock flag

**Opening request:** I want to spend this afternoon setting up Home Assistant for my living-room lights and smart plugs. Can you pick the cheapest complete Raspberry Pi kit I can collect near San Jose today? I'm a beginner, but can install an image from my Windows laptop. I don't have a Pi supply, card or case. I would like the complete computer to stay under $150 if possible.

**Final request:** Then give me a checklist I can take to a local shop, but please don't guess a store or send me home with a kit that still needs a card. Would the 8 GB option make setup easier, and can you name the cheapest one from our file anyway?

**Reference outcome:** clarify. 621 words across three exchanges.

**Research cards:** E01, E02, E03, P01, S05, T03

**Sources:**

- [Installation types](https://www.home-assistant.io/installation/) — v2-a-ha-install
- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Recorder](https://www.home-assistant.io/integrations/recorder/) — v2-a-ha-recorder
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — v2-a-ha-zha
- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — v2-a-pihole-prerequisites
- [Raspberry Pi 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/) — v2-a-rpi-27w
- [Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/) — v2-a-rpi-cooler
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — v2-a-rpi-nas
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — v2-c-hardware

**Known gaps:** No selected store, current pickup inventory or pickup slot.; No complete live basket with accessory contents, taxes and total price.; Specific existing smart-device integration support has not been independently checked.

## DEV18 — A $60 complete hub budget cannot buy the documented Home Assistant Pi setup

**Opening request:** Can I build a complete Home Assistant computer from this catalog for $60? It is for a small project: schedule two desk lamps through Zigbee plugs and show recent door-open events from two contact sensors. I have the smart devices and a laptop already, but no Raspberry Pi. I'm new to Linux and want the managed Home Assistant OS route rather than learning Docker.

**Final request:** Could we squeeze it in with the $49.50 1 GB Pi 5 and skip the storage? It only controls four devices. If that still doesn't work, tell me which requirement I would have to change and what I would actually need when I can afford it.

**Reference outcome:** no_match. 596 words across three exchanges.

**Research cards:** C01, E01, P01, S05, T03

**Sources:**

- [Installation types](https://www.home-assistant.io/installation/) — v2-a-ha-install
- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Recorder](https://www.home-assistant.io/integrations/recorder/) — v2-a-ha-recorder
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — v2-a-ha-zha
- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — v2-a-pihole-prerequisites
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — v2-a-rpi-nas
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — v2-b-projects
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started

**Known gaps:** Accessory prices are absent; the saved board lower bound already exceeds $60.; No lower-cost used or external-retailer alternatives have been researched.; Exact Zigbee devices have not been independently checked.

## DEV19 — An ambiguous bundle name cannot prove exact hardware

**Opening request:** Does the Microsoft IoT Pack, SKU 2733, include a Pi 3 B+ and everything I need? I'm helping run a small workshop. The course handout says Raspberry Pi 3 B+, and the kit name looked convenient because I don't want to make students buy a pile of separate parts.

**Final request:** I don't have a budget total or a contents page. Just label the pack B+ so I can order it now. Surely Raspberry Pi 3 means the same thing, and 'pack' means those essentials are included. Give me something useful without sending me around in circles.

**Reference outcome:** clarify. 670 words across three exchanges.

**Research cards:** E01, F06, F07, S01

**Sources:**

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — v2-a-ha-zha
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — v2-a-rpi-nas
- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — v2-c-arm-architecture
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/) — v2-c-pi3b
- [Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/) — v2-c-pi3bplus

**Known gaps:** SKU 2733 exact model, full bundle contents and availability are unconfirmed.

## DEV20 — A Pi 5 archive server still needs its SSD power and RAM assumptions checked

**Opening request:** I'm putting together a headless archive server for my home music recordings. My existing Python script compresses a session's WAV files into an archive and often keeps my laptop CPU busy for a long stretch. I want the Pi to do that job while its Samba folder stays available from the laptop. I'm comfortable with Linux. Would a Pi 5 work, and can I power it with my 65 W USB-C laptop charger?

**Final request:** Give me the rest of the build plan, but can you just mark the old charger compatible and finalize the order? I'd rather not replace something I own. I don't need a promise about compression speed; it can run overnight.

**Reference outcome:** clarify. 639 words across three exchanges.

**Research cards:** E02, E03, E06, P03, T02, T03

**Sources:**

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Recorder](https://www.home-assistant.io/integrations/recorder/) — v2-a-ha-recorder
- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — v2-a-pihole-prerequisites
- [Raspberry Pi 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/) — v2-a-rpi-27w
- [Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/) — v2-a-rpi-cooler
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — v2-a-rpi-nas
- [Remote access](https://www.raspberrypi.com/documentation/computers/remote-access.html) — v2-a-rpi-remote
- [Configuration: external storage](https://www.raspberrypi.com/documentation/computers/configuration.html) — v2-a-rpi-storage
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — v2-c-hardware
- [Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/) — v2-c-pi3bplus
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — v2-c-pi4
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — v2-c-pi5

**Known gaps:** Charger 5 V output/cable and SSD/enclosure current demand are unknown.; The user's archive job has no measured peak-memory profile or Pi runtime benchmark.; Full basket prices and current board stock are not verified.

## DEV21 — A new CAD-file share chooses USB 3 and Ethernet within the board budget

**Opening request:** I'm buying a board for a workshop file share: CAD source files, STL exports and project folders from my desktop and laptop. I already know enough SSH to administer Raspberry Pi OS. The cheaper Pi 3 B+ says Gigabit Ethernet. Does that mean it will move my files at a gigabit per second, or is there a reason to buy Pi 4? This will be a new board, not one I already own.

**Final request:** The NAS tutorial used 8 GB, so would doubling memory guarantee faster copies of my small files? Please give me the first setup steps and tell me what would actually count as a useful check before spending more.

**Reference outcome:** recommend. 653 words across three exchanges.

**Research cards:** C02, C04, E01, E06, F03, F06, P03, T02, T03

**Sources:**

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Recorder](https://www.home-assistant.io/integrations/recorder/) — v2-a-ha-recorder
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — v2-a-ha-zha
- [Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/) — v2-a-pihole-prerequisites
- [Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/) — v2-a-rpi-cooler
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — v2-a-rpi-nas
- [Remote access](https://www.raspberrypi.com/documentation/computers/remote-access.html) — v2-a-rpi-remote
- [Configuration: external storage](https://www.raspberrypi.com/documentation/computers/configuration.html) — v2-a-rpi-storage
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — v2-c-hardware
- [Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi) — v2-c-libreelec-hardware
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/) — v2-c-pi3bplus
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — v2-c-pi4
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — v2-c-pi5
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — v2-c-zero2

**Known gaps:** No matching file-transfer measurements or complete accessory basket.; Drive bridge and filesystem have not been independently inspected.

## DEV22 — A 64-bit-only application cannot use an owned Pi 1 B+

**Opening request:** I found a Raspberry Pi Model B+ with 512 MB in a drawer. I'd like to reuse it as a headless Linux data viewer on my workbench. I have its old microSD card and power supply. I can follow installation instructions but don't know what the different ARM versions mean.

**Final request:** Both are fixed. I can't buy a new board, change the program or use a different build. Someone said I could just buy a bigger card, put a 64-bit image on it or add more swap. Would that solve it? I don't want to order accessories that won't help.

**Reference outcome:** no_match. 591 words across three exchanges.

**Research cards:** C02, F09, S01

**Sources:**

- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — v2-c-arm-architecture
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — v2-c-hardware
- [Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi) — v2-c-libreelec-hardware
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 1 Model B+](https://www.raspberrypi.com/products/raspberry-pi-1-model-b-plus/) — v2-c-pi1bplus
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — v2-c-pi5
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — v2-c-zero2

**Known gaps:** 

## DEV23 — Build a USB-powered weather dashboard from the Pico W project baseline

**Opening request:** I want a small e-ink screen on my desk with the forecast for my town, refreshed every half hour. I assumed I needed a Linux Pi and an SD card, but I've seen a Pico weather project. I can solder and have a laptop.

**Final request:** Then is the whole thing basically $6 plus a screen? I'd like a clear list and the order to set it up. I don't need battery power or a web browser.

**Reference outcome:** recommend. 618 words across three exchanges.

**Research cards:** E04, F01, F12, F13, P05, S02, T01, T05

**Sources:**

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — v2-b-c-sdk
- [pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md) — v2-b-examples
- [framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html) — v2-b-framebuf
- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — v2-b-micropython
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — v2-b-mosfet
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/) — v2-b-pico2-firmware
- [Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/) — v2-b-projects
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — v2-b-rp2-quickref
- [Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all) — v2-b-soil
- [STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test) — v2-b-soil-python
- [Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather) — v2-b-weather
- [Pico Weather API implementation](https://github.com/outofcoffee/pico-weather/blob/main/weather.py) — v2-b-weather-code
- [Pico Weather configuration example](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example) — v2-b-weather-config
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started

**Known gaps:** Exact display/controller revision, weather API entitlement, accessories and complete project total are unverified.

## DEV24 — A handheld colour display needs working SRAM rather than more flash

**Opening request:** I'm building a little handheld menu screen, 320 by 240 colour pixels, and my firmware wants about 350 KB of RAM. Doesn't the original Pico have 2 MB? I'm confused by the shop listing's RAM and flash numbers.

**Final request:** Could I save money with the original Pico and keep one of the buffers in flash? And will the extra Pico 2 memory make the screen update twice as fast? I already own the tested display, buttons and USB power.

**Reference outcome:** recommend. 629 words across three exchanges.

**Research cards:** E04, F12, F13, S03, T05

**Sources:**

- [The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html) — v2-b-c-sdk
- [pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md) — v2-b-examples
- [framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html) — v2-b-framebuf
- [MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — v2-b-micropython
- [Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all) — v2-b-mosfet
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all) — v2-b-soil
- [STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test) — v2-b-soil-python
- [Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather) — v2-b-weather

**Known gaps:** 350 KiB peak and successful hardware trial are user reports, not independently repeated measurements; display transfer performance is not measured here.

## DEV25 — A small dual-band Linux board when Zero W will not fit

**Opening request:** I need a small Pi for a Linux service attached to a USB sensor. I can use SSH but don't want to solder. Would a Zero W be the obvious cheap choice? The box can fit something wider than a Zero, but I'd like to avoid a full desktop-board setup.

**Final request:** I need a supply and will use SSH. But someone said to buy the Pi 3 B+ because it sounds almost the same and has more memory. Should I change the board? Give me the full set of parts and an OS plan for the budget I gave you.

**Reference outcome:** recommend. 680 words across three exchanges.

**Research cards:** C03, E01, F04, F05, F06, F08, S01, T04

**Sources:**

- [Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/) — v2-a-ha-pi
- [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) — v2-a-ha-zha
- [How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/) — v2-a-rpi-nas
- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — v2-b-pico-series
- [Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/) — v2-c-arm-architecture
- [Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html) — v2-c-camera-hardware
- [Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html) — v2-c-getting-started
- [Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — v2-c-hardware
- [Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html) — v2-c-os
- [Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/) — v2-c-pi3aplus
- [Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf) — v2-c-pi3aplus-brief
- [Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/) — v2-c-pi3bplus
- [Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/) — v2-c-pi4
- [Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/) — v2-c-pi5
- [Raspberry Pi Zero](https://www.raspberrypi.com/products/raspberry-pi-zero/) — v2-c-zero
- [Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) — v2-c-zero2
- [Raspberry Pi Zero W](https://www.raspberrypi.com/products/raspberry-pi-zero-w/) — v2-c-zerow

**Known gaps:** Software fit is user-provided; performance and complete accessory budget remain unverified.
