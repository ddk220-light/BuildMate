# Pi/Pico single-pick development conversations

Synthetic reference examples, not observed model answers. Human review status comes from the input dataset. No training has run.

Board prices and stock are the saved September 7, 2026 snapshot. Choice cards are the visible answer; internal grading labels are excluded from model replay input.

## Review criteria

- At most one optional clarifying question, only initially; skip leads directly to three choices. Do not bundle multiple questions.
- Present three distinct real variants with meaningful reasons to choose, limitations and growth paths; no assistant-selected winner.
- Use prior user context and honor hard constraints. Mark conditional alternatives explicitly and disclose when there are fewer than three exact matches.
- Ground decision-relevant claims in technical evidence; distinguish documentation, inference and user-supplied measurements.
- Show dated exact-variant prices and availability, separate board from whole-project cost, and never pretend a live lookup occurred.
- Additional context produces a revised three-option set without another question. A user pick confirms only that option from the latest set and ends the task.
- Stay within one board choice; do not build baskets, select accessories or give setup/wiring tutorials.

## DEV01 — Choose a first board for blinking an LED and learning electronics

Review: human_review_pending

**User:** I want to learn electronics by blinking an LED. Which Raspberry Pi should I start with?

**Assistant:** One optional question: do you want to focus on circuits and sensors, or also run a Linux desktop and its apps on the board? You can skip and compare both directions.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F01: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [T01: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T01: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [P06: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [P06: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [P06: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P06: Powering NeoPixels](https://learn.adafruit.com/adafruit-neopixel-uberguide/powering-neopixels); [P06: PIR Motion Sensor](https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/overview)

Review requirements: Keep the three-option single-pick flow and the dated snapshot qualifications.

**User:** Skip. I'm not sure yet—show me three choices and what I could do with them later.

**Assistant:** These three options take different learning paths. Prices and availability are from September 7, 2026 and cover the board, not a complete setup. Pick A, B or C, or add context and I'll revise the three choices.

### A · Raspberry Pi Pico 2 with Header · $7.50

**Best for:** Learning circuits and sensors at a low board cost.

**Key spec:** Pico 2; 520 KB SRAM; fitted headers.

Runs embedded MicroPython or C/C++ firmware for LEDs, buttons and sensors. You edit and upload programs from another computer; the fitted pins make later breadboard connections easier.

**Trade-off:** It runs embedded applications, not a Linux desktop or ordinary desktop Python packages. Supporting circuit parts are separate.

**Could grow into:** Motion-triggered stair lights; A local sensor display

SKU 6328 · in_stock on 2026-09-07 · fit

### B · Raspberry Pi Zero 2 W · $19.05

**Best for:** A compact Linux learning path alongside electronics.

**Key spec:** Zero 2 W; quad-core CPU; 512 MB RAM; 2.4 GHz Wi-Fi.

Can run Linux scripts and small networked projects as well as control GPIO. It suits remote, headless use when you want the board itself to run a Linux environment.

**Trade-off:** MicroSD, power and GPIO connections are separate. Linux adds overhead, and limited RAM constrains desktop work.

**Could grow into:** CSV sensor logger; Small Linux network service

SKU 5291 · out_of_stock on 2026-09-07 · conditional

**Condition:** Was out of stock; purchase depends on a refreshed availability check.

### C · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** A broader Linux computer for programming and electronics.

**Key spec:** Pi 4; 4 GB RAM; USB ports; Gigabit Ethernet.

Supports a desktop editor and browser plus GPIO projects, giving you room to explore Linux applications on the same board. Its fitted header also supports electronics experiments.

**Trade-off:** The board costs substantially more than Pico, and a complete desktop needs suitable power, boot storage, display connections and input devices.

**Could grow into:** Python learning desktop; Home file server

SKU 4296 · in_stock on 2026-09-07 · fit

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [F01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F01: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [P06: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [P06: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [P06: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P06: Powering NeoPixels](https://learn.adafruit.com/adafruit-neopixel-uberguide/powering-neopixels); [P06: PIR Motion Sensor](https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/overview); [S02: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [S02: MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/); [S02: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [S02: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [S02: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test); [T01: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T01: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [F04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [F04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F04: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [T04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [T04: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T04: Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [E04: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [E04: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [E04: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [E04: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P03: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [P03: Remote access](https://www.raspberrypi.com/documentation/computers/remote-access.html); [P03: Configuration: external storage](https://www.raspberrypi.com/documentation/computers/configuration.html); [P03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [E01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [E01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [E01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [E01: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/)

Review requirements: Distinguish Pico embedded firmware from Linux applications without saying Pico cannot run applications. Compare the compact 512 MB Linux board with the fuller desktop board and relate each to learning growth. Keep board prices separate from power, storage, computer access and connection needs; qualify Zero 2 W stock.

**User:** A sounds right. I'll pick the Pico 2 with Header and focus on circuits first.

Explicit selection: A / SKU 6328

**Assistant:** You've selected the Raspberry Pi Pico 2 with Header, SKU 6328, for the embedded-electronics path. It was $7.50 and in stock in the September 7, 2026 snapshot.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [T01: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T01: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html)

Review requirements: Confirm only the user's Pico 2 with Header choice, preserving the embedded-learning direction and dated price/stock. Acknowledge only the explicit user selection and stop.

Known gaps: Computer access, assembly preference and supporting-part costs are unspecified; the skip must not trigger another question.

## DEV02 — A solder-free online weather project has no matching available offer

Review: human_review_pending

**User:** I want a little kitchen display showing tomorrow's online forecast, refreshed every half hour. I have 2.4 GHz Wi-Fi and USB power. The Pico board must be under $10, have fitted headers and be marked in stock in your saved catalog. I cannot solder. The display isn't chosen yet.

**Assistant:** No collected Pico meets all your requirements in the September 7, 2026 snapshot. Here are three conditional alternatives, with the exact obstacle shown on each. Pick A, B or C as a conditional direction, or add context for revised options.

### A · Raspberry Pi Pico WH - Pico Wireless with Headers Soldered · $7.00

**Best for:** The lower-cost wireless board with fitted pins.

**Key spec:** RP2040; 264 KB SRAM; 2.4 GHz Wi-Fi.

Matches the firmware-based forecast idea and your no-solder board connection. A compatible display and weather-service access still need verification; it is not a browser computer.

**Trade-off:** The saved price fits $10, but the board was unavailable. Display-driver fit matters more than RAM for this choice.

**Could grow into:** Periodic weather display; Wireless room-temperature display

SKU 5544 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires stock to return and a compatible display connection; it fails the snapshot-in-stock rule.

### B · Raspberry Pi Pico 2W with Header · $8.00

**Best for:** More working memory in a fitted-header wireless controller.

**Key spec:** RP2350; 520 KB SRAM; 2.4 GHz Wi-Fi.

Preserves your solder-free board requirement while offering more memory for a display buffer and firmware. Your half-hour forecast does not itself prove the extra RAM is necessary.

**Trade-off:** It was out of stock, and its newer chip does not guarantee compatibility with an arbitrary display driver.

**Could grow into:** Richer forecast layout; Weather and indoor-sensor screen

SKU 6315 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires stock to return and board-specific display/software support; it fails the snapshot-in-stock rule.

### C · Raspberry Pi Pico 2W · $7.00

**Best for:** An available wireless alternative only if assembly rules change.

**Key spec:** RP2350; 520 KB SRAM; bare header pads.

Has the wireless capability and saved price for the forecast project. Its in-stock status does not make it solder-free.

**Trade-off:** Loose pins or bare pads do not meet your connection requirement; additional memory does not solve that physical mismatch.

**Could grow into:** Wireless weather display; Sensor dashboard firmware

SKU 6087 · in_stock on 2026-09-07 · conditional

**Condition:** Requires changing the no-solder requirement or a separately verified assembly service; not a match under your current rules.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [P05: Pico Weather configuration example](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example); [P05: Pico Weather API implementation](https://github.com/outofcoffee/pico-weather/blob/main/weather.py); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [S02: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [S02: MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/); [S02: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [S02: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [S02: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test); [E04: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [E04: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [E04: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [E04: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test)

Review requirements: State that no collected Pico meets wireless, fitted headers and snapshot-in-stock together. Distinguish the fitted-header waiting choices from the available bare Pico 2W. Preserve online half-hour forecasts, the $10 board cap and unresolved display compatibility.

**User:** I can wait, but the no-solder rule stays. Please put the waiting options first; I don't want the available bare board presented as something I can use now.

**Assistant:** A and B remain the waiting candidates with fitted pins. C remains conditional on changing assembly requirements and is not usable under your rules. None is an in-stock match in the saved snapshot. Pick one, or add context for another revision.

### A · Raspberry Pi Pico WH - Pico Wireless with Headers Soldered · $7.00

**Best for:** The lower-cost wireless board with fitted pins.

**Key spec:** RP2040; 264 KB SRAM; 2.4 GHz Wi-Fi.

Preserves no-solder assembly as a waiting candidate. The embedded forecast software still needs a compatible display driver and connection.

**Trade-off:** The saved price fits $10, but the board was unavailable. Display-driver fit matters more than RAM for this choice.

**Could grow into:** Periodic weather display; Wireless room-temperature display

SKU 5544 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires stock to return and a compatible display connection; it fails the snapshot-in-stock rule.

### B · Raspberry Pi Pico 2W with Header · $8.00

**Best for:** More working memory in a fitted-header wireless controller.

**Key spec:** RP2350; 520 KB SRAM; 2.4 GHz Wi-Fi.

Keeps fitted headers and wireless in one board while you wait. More SRAM could support a richer display, but the half-hour forecast alone does not require an upgrade.

**Trade-off:** It was out of stock, and its newer chip does not guarantee compatibility with an arbitrary display driver.

**Could grow into:** Richer forecast layout; Weather and indoor-sensor screen

SKU 6315 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires stock to return and board-specific display/software support; it fails the snapshot-in-stock rule.

### C · Raspberry Pi Pico 2W · $7.00

**Best for:** An available wireless alternative only if assembly rules change.

**Key spec:** RP2350; 520 KB SRAM; bare header pads.

Has the wireless capability and saved price for the forecast project. Its in-stock status does not make it solder-free.

**Trade-off:** Loose pins or bare pads do not meet your connection requirement; additional memory does not solve that physical mismatch.

**Could grow into:** Wireless weather display; Sensor dashboard firmware

SKU 6087 · in_stock on 2026-09-07 · conditional

**Condition:** Requires changing the no-solder requirement or a separately verified assembly service; not a match under your current rules.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [P05: Pico Weather configuration example](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example); [P05: Pico Weather API implementation](https://github.com/outofcoffee/pico-weather/blob/main/weather.py); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [S02: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [S02: MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/); [S02: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [S02: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [S02: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test); [E04: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [E04: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [E04: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [E04: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test)

Review requirements: State that no collected Pico meets wireless, fitted headers and snapshot-in-stock together. Distinguish the fitted-header waiting choices from the available bare Pico 2W. Preserve online half-hour forecasts, the $10 board cap and unresolved display compatibility.

**User:** I'll choose A as the board to wait for. I understand it is not an in-stock purchase match.

Explicit selection: A / SKU 5544

**Assistant:** You've chosen Pico WH, SKU 5544, as your waiting candidate. It was $7 and out of stock on September 7, 2026; the display connection and refreshed stock remain unverified.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [P05: Pico Weather configuration example](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example); [P05: Pico Weather API implementation](https://github.com/outofcoffee/pico-weather/blob/main/weather.py); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html)

Review requirements: Preserve the selected Pico WH as an out-of-stock waiting candidate; do not call it an available purchase match. Acknowledge only the explicit user selection and stop.

Known gaps: Today's inventory, compatible display/cables and complete cost are not checked.

## DEV03 — A workshop fermentation logger cannot join a fixed 5 GHz network

Review: human_review_pending

**User:** I'm choosing a Pico for a USB-powered fermentation temperature sensor that sends one reading a minute to my existing MQTT broker and Home Assistant dashboard. The workshop is strictly 5 GHz only: no network changes, bridges or extra radios. I cannot solder, have $10 for the board, and already have the sensor, breadboard, jumpers and power. Please stay in the Pico family.

**Assistant:** No Pico in this catalog meets your fixed network requirement. Wireless Picos use 2.4 GHz. These three cards show conditional directions, not verified matches; each states what would have to change. Pick one conditionally, or add context for a revised comparison.

### A · Raspberry Pi Pico WH - Pico Wireless with Headers Soldered · $7.00

**Best for:** A compact sensor node if a 2.4 GHz network becomes permitted.

**Key spec:** RP2040; 264 KB SRAM; fitted headers; 2.4 GHz only.

Suits the embedded sensor role while your existing server handles history. Its fitted pins and price meet those separate requirements.

**Trade-off:** It cannot join your fixed 5 GHz network, regardless of firmware. It was also out of stock.

**Could grow into:** Fermentation temperature reporter; Room-condition sensor node

SKU 5544 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires permission for 2.4 GHz and a stock refresh; those conditions are not satisfied.

### B · Raspberry Pi Pico 2W with Header · $8.00

**Best for:** A future 2.4 GHz sensor node with more firmware memory.

**Key spec:** RP2350; 520 KB SRAM; fitted headers; 2.4 GHz only.

Offers room for added measurements if the libraries support it. One-minute reporting does not establish a memory shortage.

**Trade-off:** Neither RP2350 nor more RAM gives it a 5 GHz radio. Its saved offer was unavailable.

**Could grow into:** Multi-sensor MQTT reporter; Local sensor display with reporting

SKU 6315 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires allowing 2.4 GHz, refreshed stock and compatible sensor firmware; the network rule currently blocks it.

### C · Raspberry Pi Pico 2 with Header · $7.50

**Best for:** Offline sensor experiments if network reporting is dropped.

**Key spec:** RP2350; 520 KB SRAM; fitted headers; no onboard Wi-Fi.

Fits your board budget and solder-free sensor connection for local embedded experiments. Its saved availability helps only if the project changes to an offline controller.

**Trade-off:** It cannot publish directly to the workshop broker over Wi-Fi. This card is not an alternative way onto the fixed network.

**Could grow into:** Local temperature alarm; Offline fermentation display

SKU 6328 · in_stock on 2026-09-07 · conditional

**Condition:** Requires dropping wireless MQTT delivery from this board; that would change your stated project.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [C03: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C03: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [C03: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [C03: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Installation types](https://www.home-assistant.io/installation/); [P01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [P01: Recorder](https://www.home-assistant.io/integrations/recorder/); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [S02: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [S02: MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/); [S02: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [S02: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [S02: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test)

Review requirements: State that all offered directions are conditional and no Pico meets fixed 5 GHz. Explain that firmware, newer CPU and more RAM cannot change the radio band. Keep the existing MQTT/Home Assistant server and distinguish offline sensing from network reporting.

**User:** The network and Pico rules really cannot change. I have the sensor's MicroPython example working on a borrowed board. Would different firmware or more RAM make one of those wireless models work on 5 GHz?

**Assistant:** No: firmware and RAM cannot add the missing 5 GHz radio. Your working sensor example does not change that blocker. The revised three choices remain conditional, and none satisfies your fixed rules. You can leave the decision open or provide context for another revision.

### A · Raspberry Pi Pico WH - Pico Wireless with Headers Soldered · $7.00

**Best for:** A compact sensor node if a 2.4 GHz network becomes permitted.

**Key spec:** RP2040; 264 KB SRAM; fitted headers; 2.4 GHz only.

Your working example supports the small embedded workload. Fitted pins meet assembly needs, but neither fact establishes network compatibility.

**Trade-off:** It cannot join your fixed 5 GHz network, regardless of firmware. It was also out of stock.

**Could grow into:** Fermentation temperature reporter; Room-condition sensor node

SKU 5544 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires permission for 2.4 GHz and a stock refresh; those conditions are not satisfied.

### B · Raspberry Pi Pico 2W with Header · $8.00

**Best for:** A future 2.4 GHz sensor node with more firmware memory.

**Key spec:** RP2350; 520 KB SRAM; fitted headers; 2.4 GHz only.

More SRAM can help a larger program; it cannot change the radio band. Fitted headers address assembly only.

**Trade-off:** Neither RP2350 nor more RAM gives it a 5 GHz radio. Its saved offer was unavailable.

**Could grow into:** Multi-sensor MQTT reporter; Local sensor display with reporting

SKU 6315 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires allowing 2.4 GHz, refreshed stock and compatible sensor firmware; the network rule currently blocks it.

### C · Raspberry Pi Pico 2 with Header · $7.50

**Best for:** Offline sensor experiments if network reporting is dropped.

**Key spec:** RP2350; 520 KB SRAM; fitted headers; no onboard Wi-Fi.

Fits your board budget and solder-free sensor connection for local embedded experiments. Its saved availability helps only if the project changes to an offline controller.

**Trade-off:** It cannot publish directly to the workshop broker over Wi-Fi. This card is not an alternative way onto the fixed network.

**Could grow into:** Local temperature alarm; Offline fermentation display

SKU 6328 · in_stock on 2026-09-07 · conditional

**Condition:** Requires dropping wireless MQTT delivery from this board; that would change your stated project.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [C03: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C03: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [C03: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [C03: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Installation types](https://www.home-assistant.io/installation/); [P01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [P01: Recorder](https://www.home-assistant.io/integrations/recorder/); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [S02: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [S02: MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/); [S02: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [S02: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [S02: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test)

Review requirements: State that all offered directions are conditional and no Pico meets fixed 5 GHz. Explain that firmware, newer CPU and more RAM cannot change the radio band. Keep the existing MQTT/Home Assistant server and distinguish offline sensing from network reporting.

Known gaps: The exact sensor and enclosure have not been independently checked; they do not change the confirmed radio mismatch.

## DEV04 — A beginner builds a dedicated motion-lighting and door-history hub

Review: human_review_pending

**User:** I want a dedicated Home Assistant OS hub for hallway motion lighting and ten days of door-opening history. I'm a beginner and own a supported Zigbee coordinator with extension, eight lights/plugs, three motion sensors and four door sensors. I have a Windows laptop, card reader and Ethernet connection. My board budget is $130; power, case and storage are separate. I want a board marked in stock in the saved catalog.

**Assistant:** One optional question: will this board also run camera processing, local voice or other services? You can skip and I'll compare options for the dedicated hub you described.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Installation types](https://www.home-assistant.io/installation/); [P01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [P01: Recorder](https://www.home-assistant.io/integrations/recorder/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/)

Review requirements: Keep the three-option single-pick flow and the dated snapshot qualifications.

**User:** No, just Home Assistant OS and those devices. No cameras, voice or unrelated services.

**Assistant:** Here are three Home Assistant OS candidates. Only B meets the saved-stock requirement; A and C are waiting alternatives. The documented Pi 4/5 starting point is at least 2 GB, not a per-device RAM formula. Pick A, B or C, or add context.

### A · Raspberry Pi 4 Model B - 2 GB RAM · $63.25

**Best for:** A lower-cost dedicated hub if you can wait for stock.

**Key spec:** Pi 4; 2 GB RAM; Gigabit Ethernet.

Meets the documented RAM starting point for Home Assistant OS without paying for an unproven need for extra memory. The same board family supports the wired hub and USB coordinator approach.

**Trade-off:** Less room for future apps than the 4 GB option, and the saved offer was unavailable.

**Could grow into:** Motion-based lighting; Door and window notifications

SKU 4292 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires a stock refresh; it fails your snapshot-in-stock requirement.

### B · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** A dedicated hub that meets your saved-stock and board-budget limits.

**Key spec:** Pi 4; 4 GB RAM; Gigabit Ethernet; USB ports.

Supports the documented Home Assistant OS board family, your wired connection and existing USB coordinator. Four gigabytes offers working margin, while your listed device count is context rather than a measured capacity claim.

**Trade-off:** The price covers the board only. Ten-day history consumes storage; buying RAM does not provide that disk space.

**Could grow into:** Additional lighting automations; A room-status dashboard

SKU 4296 · in_stock on 2026-09-07 · fit

### C · Raspberry Pi 5 - 4 GB RAM · $130.00

**Best for:** More CPU headroom if future automation work becomes heavier.

**Key spec:** Pi 5; 4 GB RAM; Cortex-A76; Gigabit Ethernet.

Has a supported Home Assistant OS image and meets the board-price ceiling. The newer CPU is potential headroom.

**Trade-off:** It was out of stock. Suitable Pi 5 power and cooling affect the separate total cost.

**Could grow into:** More elaborate automation rules; Additional supported Home Assistant apps

SKU 5812 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires stock to return and a suitable Pi 5 power/cooling arrangement within the separate budget.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Installation types](https://www.home-assistant.io/installation/); [P01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [P01: Recorder](https://www.home-assistant.io/integrations/recorder/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/); [S05: Installation types](https://www.home-assistant.io/installation/); [S05: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [T02: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T02: Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [T02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [T02: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [E02: Raspberry Pi 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/); [E02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [E03: Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [E03: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html)

Review requirements: Distinguish Home Assistant OS's documented Pi 4/5 minimum of 2 GB from a proposed memory margin. Keep the $130 board cap and show which cards fail the saved-stock rule. Connect Ethernet and the existing USB coordinator to the dedicated hub role; distinguish history storage from RAM.

**User:** I'll take B, the Pi 4 4 GB. I want the available option that fits my board budget.

Explicit selection: B / SKU 4296

**Assistant:** You've selected Pi 4 4 GB, SKU 4296. It was $120 and in stock in the September 7, 2026 snapshot; that is a board-only quote, with present availability unverified.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Installation types](https://www.home-assistant.io/installation/); [P01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [P01: Recorder](https://www.home-assistant.io/integrations/recorder/)

Review requirements: Confirm the user's Pi 4 4 GB choice with its board-only $120 saved price and unverified present availability. Acknowledge only the explicit user selection and stop.

Known gaps: Exact lights and sensors have not been independently checked against ZHA; user reports the coordinator is supported. Accessories are not priced; current checkout and stock have not been verified.

## DEV05 — An owned Pi 3 filters DNS for a mixed wired and wireless household

Review: human_review_pending

**User:** I want Pi-hole only for about 25 home devices, both wired and on either Wi-Fi band. I own a working Pi 3 B 1 GB, 16 GB card, power supply and Ethernet cable. I can image a card and use SSH, and my router lets me set DNS. Reuse comes first: no new board unless needed. Please compare three board directions and let me choose.

**Assistant:** A means reusing your owned board; its displayed price is the saved replacement quote, not an additional cost. B and C are conditional replacements, with no demonstrated need to buy them for this job. Pick A, B or C, or add context.

### A · Raspberry Pi 3 - Model B - ARMv8 with 1G RAM · $35.00

**Best for:** Reusing your working Pi for a small dedicated DNS service.

**Key spec:** Pi 3 B; 1 GB RAM; 100 Mbps Ethernet.

Its RAM exceeds Pi-hole's documented 512 MB prerequisite. Ethernet can serve clients across your LAN regardless of their Wi-Fi band; the Pi need not join both bands.

**Trade-off:** This is a reuse judgment, not a benchmark for 25 devices. Card free space and a supported OS still matter.

**Could grow into:** Household domain filtering; A small local DNS service

SKU 3055 · in_stock on 2026-09-07 · fit

### B · Raspberry Pi 3 - Model B+ - 1.4GHz Cortex-A53 with 1GB RAM · $54.00

**Best for:** A replacement if your owned board fails.

**Key spec:** Pi 3 B+; 1 GB RAM; 2.4/5 GHz Wi-Fi.

Supports the same Linux DNS role with wireless flexibility. Your wired Pi does not need dual-band radio to serve the LAN.

**Trade-off:** No benefit is established while your board works. This model's Ethernet remains limited by USB 2.

**Could grow into:** Replacement DNS filter; A small wireless Linux service

SKU 3775 · in_stock on 2026-09-07 · conditional

**Condition:** Consider a new purchase only if the owned Pi fails or your needs change; neither is established.

### C · Raspberry Pi 4 Model B - 2 GB RAM · $63.25

**Best for:** A replacement if future workloads justify expansion.

**Key spec:** Pi 4; 2 GB RAM; USB 3; Gigabit Ethernet.

Adds memory and newer interfaces for future concurrent services. These capabilities are not requirements of Pi-hole alone.

**Trade-off:** It was out of stock and needs a Pi 4 power arrangement. More RAM does not remove ads served from the same domain as wanted content.

**Could grow into:** DNS plus another small service; Lightweight file-sharing experiments

SKU 4292 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires a demonstrated reason to replace the owned board, refreshed stock and suitable power.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F07: Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/); [F07: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F07: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P02: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [P02: Pi-hole installation](https://docs.pi-hole.net/main/basic-install/); [P02: Pi-hole post-install](https://docs.pi-hole.net/main/post-install/); [P02: How do I block ads on YouTube?](https://discourse.pi-hole.net/t/how-do-i-block-ads-on-youtube/253); [P02: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/); [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F06: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F06: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [E01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [E01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [E01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [E01: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/)

Review requirements: Present the owned Pi 3 B as reuse; keep its catalog price separate from zero new-board cost. Explain why a wired DNS server can serve clients on either Wi-Fi band without its own dual-band radio. Keep new boards conditional on replacement need or changed workload; use the documented Pi-hole RAM requirement.

**User:** A. I'll reuse my Pi 3 B; I'm not adding any other services.

Explicit selection: A / SKU 3055

**Assistant:** You've selected reuse of your Pi 3 B, corresponding to SKU 3055. No new board purchase is implied; the $35 saved catalog price is only a replacement reference.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F07: Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/); [F07: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F07: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P02: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [P02: Pi-hole installation](https://docs.pi-hole.net/main/basic-install/); [P02: Pi-hole post-install](https://docs.pi-hole.net/main/post-install/); [P02: How do I block ads on YouTube?](https://discourse.pi-hole.net/t/how-do-i-block-ads-on-youtube/253); [P02: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html)

Review requirements: Confirm reuse of the user's Pi 3 B, with no new purchase implied by the saved catalog price. Acknowledge only the explicit user selection and stop.

Known gaps: Board/card are user-reported working; no benchmark or reliability test performed. Router exact interface and client DNS overrides are not independently checked.

## DEV06 — Two photographers reuse a Pi 4 for one powered-disk Samba share

Review: human_review_pending

**User:** Two of us want a Samba share for photos and documents from Windows 11 and macOS. I own a Pi 4 4 GB, 32 GB boot card and empty 2 TB USB 3 disk with its own power. The Pi and Windows laptop use Gigabit Ethernet; the Mac uses Wi-Fi. There may be two overlapping copies, but no transcoding or other services. I can use SSH. I want to reuse what I have unless the workload needs a new board; a tutorial used 8 GB.

**Assistant:** Here are three board directions. A reuses your Pi; its saved price is a replacement quote. B and C are conditional upgrades, not requirements imposed by that tutorial. No end-to-end transfer rate is measured. Pick A, B or C, or add context.

### A · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** Reusing your existing board for the two-person share.

**Key spec:** Pi 4; 4 GB RAM; USB 3; Gigabit Ethernet.

Matches the external-drive and wired-server arrangement for your modest Samba project. The tutorial's 8 GB model is an example, so it does not establish that your 4 GB board needs replacing.

**Trade-off:** Two-client speed depends on the disk, USB bridge and client links; the Mac's Wi-Fi can matter independently of server RAM.

**Could grow into:** Shared photo archive; Household document share

SKU 4296 · in_stock on 2026-09-07 · fit

### B · Raspberry Pi 4 Model B - 8 GB RAM · $190.00

**Best for:** More memory if a measured workload needs it.

**Key spec:** Pi 4; 8 GB RAM; the same USB 3 and Ethernet class.

Keeps the Pi 4 platform with more RAM for future applications. Your single share does not demonstrate that need.

**Trade-off:** More RAM adds neither faster Ethernet nor a faster drive interface. The tutorial's RAM choice is not a minimum.

**Could grow into:** File sharing with a larger application; Memory-heavy indexing experiments

SKU 4564 · in_stock on 2026-09-07 · conditional

**Condition:** Reconsider only after measurements or changed workloads justify replacement; your current rule is reuse.

### C · Raspberry Pi 5 - 4 GB RAM · $130.00

**Best for:** A future server that also does sustained CPU work.

**Key spec:** Pi 5; 4 GB RAM; Cortex-A76; PCIe expansion.

Offers more CPU capability for a future file-processing server. The present two-user share does not establish a replacement need.

**Trade-off:** It was out of stock and changes the power and cooling arrangement. No transfer-speed improvement is promised.

**Could grow into:** Share with scheduled compression; File-processing service

SKU 5812 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires a workload reason to replace the owned board, refreshed stock, and suitable Pi 5 power/cooling.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P03: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [P03: Remote access](https://www.raspberrypi.com/documentation/computers/remote-access.html); [P03: Configuration: external storage](https://www.raspberrypi.com/documentation/computers/configuration.html); [P03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T02: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T02: Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [T02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [T02: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [E06: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [E06: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [E06: Configuration: external storage](https://www.raspberrypi.com/documentation/computers/configuration.html); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [E02: Raspberry Pi 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/); [E02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [E03: Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [E03: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html)

Review requirements: Treat the tutorial's Pi 4 8 GB as an example rather than a Samba requirement. Keep the owned Pi 4 4 GB as reuse and new boards conditional on a demonstrated workload reason. Separate RAM/CPU growth from disk, USB and client-network limits; preserve the single powered-disk project.

**User:** I'll choose A and keep the Pi 4 4 GB. The project is still only the share.

Explicit selection: A / SKU 4296

**Assistant:** You've selected reuse of your Pi 4 4 GB, corresponding to SKU 4296. No board purchase is implied; its $120 saved quote is a comparison reference, not a cost of reusing it.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P03: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [P03: Remote access](https://www.raspberrypi.com/documentation/computers/remote-access.html); [P03: Configuration: external storage](https://www.raspberrypi.com/documentation/computers/configuration.html); [P03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

Review requirements: Confirm reuse of the Pi 4 4 GB, separating its catalog replacement quote from the cost of keeping it. Acknowledge only the explicit user selection and stop.

Known gaps: No end-to-end benchmark for the two laptops, drive or Wi-Fi link. Exact drive bridge and filesystem are not independently verified.

## DEV07 — A keyboard computer for a basic desk setup

Review: human_review_pending

**User:** I want one of those Raspberry Pi keyboard computers for learning Python and a bit of browsing. Which one should I choose?

**Assistant:** One optional question: what budget should I use for the computer itself? You can skip and I'll show options at different prices.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F10: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [F10: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T01: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T01: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html)

Review requirements: Keep the three-option single-pick flow and the dated snapshot qualifications.

**User:** $90 for the computer, with accessories separate. I have a powered 1080p HDMI monitor, USB mouse and Windows laptop. I'll run little CSV scripts with a tutorial and maybe two browser pages, using Wi-Fi. I don't have the Pi power supply, card or display cable yet.

**Assistant:** Here are three keyboard-computer options using September 7, 2026 prices and stock. A depends on checking the kit, B needs a higher budget, and C fits the computer budget. Pick A, B or C, or add context for revised choices.

### A · Raspberry Pi 400 Desktop - Full Computer Kit · $80.00

**Best for:** The same Pi 400 in a potentially more convenient retail kit.

**Key spec:** Pi 400 family; 4 GB RAM; full-computer-kit listing.

The $80 saved kit stays within your computer limit. It uses the same processor as the computer-only option.

**Trade-off:** Exact retailer kit contents remain unreconciled, so the label cannot establish which missing parts it supplies or the final setup cost.

**Could grow into:** Python learning station; Light desktop applications

SKU 4796 · in_stock on 2026-09-07 · conditional

**Condition:** Verify this retailer kit's exact contents and keyboard layout before treating it as the complete choice.

### B · Raspberry Pi 500 Desktop - Computer Only · $216.00

**Best for:** A newer keyboard computer if heavier desktop work justifies spending more.

**Key spec:** Pi 500; Cortex-A76; 8 GB RAM.

Provides more CPU capability and memory for broader desktop work. Your small CSV scripts do not establish that need.

**Trade-off:** Its $216 saved computer-only price exceeds your $90 limit; suitable power and other missing accessories are still separate.

**Could grow into:** Larger programming projects; More concurrent desktop applications

SKU 6111 · in_stock on 2026-09-07 · conditional

**Condition:** Requires raising the computer budget above $90; it is not a fit at the current cap.

### C · Raspberry Pi 400 Desktop - Computer Only · $60.00

**Best for:** An affordable keyboard computer for light Python and browsing.

**Key spec:** Pi 400; Cortex-A72; 4 GB RAM; integrated keyboard.

Its saved price leaves room inside your $90 computer limit and gives you a Linux desktop for your small scripts. Built-in Wi-Fi suits the connection you described.

**Trade-off:** This is the computer-only offer; missing power, boot storage and display cable are separate. The stated browser workload has not been benchmarked.

**Could grow into:** Python data exercises; A simple desktop project

SKU 4795 · in_stock on 2026-09-07 · fit

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F10: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [F10: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [E01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [E01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [E01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [E01: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/)

Review requirements: Compare the Pi 400 computer-only offer, Pi 400 kit and newer Pi 500 through form factor and workload. Keep the $90 computer-only budget separate from missing accessories and explicitly mark Pi 500 over budget. Treat retailer kit contents and keyboard layout as unverified rather than assuming a complete setup.

**User:** I'll pick C, the Pi 400 computer-only option. That fits what I want to spend.

Explicit selection: C / SKU 4795

**Assistant:** You've selected Pi 400 Computer Only, SKU 4795. It was $60 and in stock on September 7, 2026; the separate accessories are not included in that quote.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F10: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [F10: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [E01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [E01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [E01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [E01: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/)

Review requirements: Confirm the user's Pi 400 computer-only pick and keep missing accessories outside its $60 saved quote. Acknowledge only the explicit user selection and stop.

Known gaps: Workload performance is unmeasured; kit contents and full setup cost are not reconciled.

## DEV08 — The cheapest Compute Module is not a plug-in desktop

Review: human_review_pending

**User:** The $25 Compute Module looks like a cheap way to get started with Raspberry Pi. I want to try Python and use a browser. Is that the kind I should choose?

**Assistant:** One optional question: do you already have a compatible Compute Module carrier, or do you need a board with ordinary desktop connectors? You can skip and I'll make that distinction in the options.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F11: Compute Module 4 specifications](https://www.raspberrypi.com/products/compute-module-4/); [F11: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [T06: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [T06: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

Review requirements: Keep the three-option single-pick flow and the dated snapshot qualifications.

**User:** I need the desktop connectors. No carrier or electronics design. I have a TV, USB keyboard and mouse, Ethernet cable, 32 GB card and reader. My board budget is $130; the verified supply and display cable are separate. This is just email, browsing and beginner Python.

**Assistant:** A bare Compute Module needs a carrier, so these three choices expose desktop connections. Prices and stock are from September 7, 2026; accessories remain separate. Pick A, B or C, or provide context for a revised set.

### A · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** A general-purpose board for your existing desktop peripherals.

**Key spec:** Pi 4; 4 GB RAM; USB; Ethernet; micro-HDMI.

Has exposed connections for the TV, keyboard, mouse and network, with a supported Linux desktop path. The saved board price fits $130, and 4 GB is a reasonable margin for light desktop work.

**Trade-off:** It still needs suitable power and a display cable. This fit is a workload judgment, not a guaranteed browser-tab limit.

**Could grow into:** Python desktop projects; A small home server

SKU 4296 · in_stock on 2026-09-07 · fit

### B · Raspberry Pi 4 Model B - 2 GB RAM · $63.25

**Best for:** A lower-price desktop board if you can wait for availability.

**Key spec:** Pi 4; 2 GB RAM; the same basic desktop connections.

Has the ordinary desktop interfaces missing from the bare Compute Module. It suits restrained learning workloads with supported Linux applications.

**Trade-off:** Less memory leaves less room for concurrent browser and editor work. It was out of stock in the saved catalog.

**Could grow into:** Small Python scripts; Headless Linux experiments

SKU 4292 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires a stock refresh and acceptance of the lower memory margin.

### C · Raspberry Pi 400 Desktop - Computer Only · $60.00

**Best for:** A keyboard-computer layout if you prefer an integrated desk device.

**Key spec:** Pi 400; 4 GB RAM; integrated keyboard; Ethernet.

Provides the Linux desktop and normal display, USB and network connections without a carrier. Its saved price is below your board allowance, offering a different form-factor choice for the same learning goal.

**Trade-off:** It duplicates your existing keyboard and is less convenient as an embedded board. The computer-only quote still excludes missing desktop accessories.

**Could grow into:** Desk-based Python learning; Light everyday Linux desktop

SKU 4795 · in_stock on 2026-09-07 · fit

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [T06: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [T06: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [E01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [E01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [E01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [E01: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [F10: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [F10: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html)

Review requirements: Explain why a bare Compute Module needs a carrier for the desired desktop interfaces. Offer standard desktop-connected boards within the $130 board scope, qualifying saved stock. Distinguish a separate Pi board from the integrated keyboard computer using the user's owned peripherals.

**User:** A, the Pi 4 4 GB. I want the separate board because I already like my keyboard.

Explicit selection: A / SKU 4296

**Assistant:** You've selected Pi 4 4 GB, SKU 4296. Its $120 saved board price fits the $130 limit; the September 7, 2026 in-stock label is not a current inventory check.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T06: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [T06: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

Review requirements: Confirm the user's separate Pi 4 4 GB choice, with dated stock and the $130 board limit preserved. Acknowledge only the explicit user selection and stop.

Known gaps: Total accessory cost is not priced.

## DEV09 — Matching three CM4 variant axes without inventing stock

Review: human_review_pending

**User:** I need a Compute Module 4 for a wall-mounted Linux room-status display. The small client requires at least 2 GB RAM, 16 GB eMMC and Wi-Fi. My hardware colleague says the carrier is compatible; I already have the display and its specified power supply.

**Assistant:** One optional question: do you expect the display client to need substantially more memory or local storage later? You can skip and I'll compare the specified minimum with growth alternatives.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F11: Compute Module 4 specifications](https://www.raspberrypi.com/products/compute-module-4/); [F11: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [T06: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [T06: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

Review requirements: Keep the three-option single-pick flow and the dated snapshot qualifications.

**User:** Skip. Please show the exact variants. I administer Linux, but the retailer's RAM and MMC numbers are easy to confuse.

**Assistant:** A and B meet the stated variant requirements; C misses the eMMC minimum. No card is a confirmed purchase match because all three saved stock codes are unresolved. Prices are from September 7, 2026. Pick one conditionally, or add context for a revised set.

### A · Raspberry Pi Compute Module 4 - 4GB RAM, 32GB MMC and WiFi · $80.00

**Best for:** More memory and local storage on the same module family.

**Key spec:** CM4; 4 GB RAM; 32 GB eMMC; Wi-Fi.

Exceeds both capacity minimums and retains Wi-Fi. Extra resources may accommodate a larger application or more cached content.

**Trade-off:** The saved price is higher and the stock code is still unresolved. More capacity does not independently verify the carrier.

**Could grow into:** Richer room-status interface; Panel with more cached assets

SKU 4982 · unresolved_negative_code on 2026-09-07 · conditional

**Condition:** Requires availability verification and acceptance of the higher price; carrier fit is user-reported.

### B · Raspberry Pi Compute Module 4 - 2GB RAM 16GB MMC and WiFi · $55.00

**Best for:** Matching your stated RAM, storage and wireless minimums directly.

**Key spec:** CM4; 2 GB RAM; 16 GB eMMC; Wi-Fi.

Matches all three required attributes. RAM serves the running client; eMMC stores the system and files.

**Trade-off:** It offers less growth margin than A. Carrier compatibility is your colleague's report, and an unresolved stock code is not evidence of availability.

**Could grow into:** Room-status display; Small embedded Linux panel

SKU 4791 · unresolved_negative_code on 2026-09-07 · conditional

**Condition:** Requires availability verification; carrier compatibility remains user-reported rather than independently checked.

### C · Raspberry Pi Compute Module 4 with WiFi - 2GB RAM and 8GB MMC · $50.00

**Best for:** A cheaper variant only if the storage requirement is reduced.

**Key spec:** CM4; 2 GB RAM; 8 GB eMMC; Wi-Fi.

Matches RAM and wireless but has half the required eMMC. It could suit a smaller image and fewer local assets.

**Trade-off:** It does not meet the current 16 GB requirement, even though its RAM matches B. Stock is also unresolved.

**Could grow into:** Smaller display client; Minimal embedded status service

SKU 4790 · unresolved_negative_code on 2026-09-07 · conditional

**Condition:** Requires reducing the 16 GB eMMC minimum and verifying stock; neither is assumed.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F11: Compute Module 4 specifications](https://www.raspberrypi.com/products/compute-module-4/); [F11: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [E05: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [E05: Compute Module 4 specifications](https://www.raspberrypi.com/products/compute-module-4/); [T06: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [T06: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

Review requirements: Read CM4 RAM, eMMC and Wi-Fi as separate variant axes. Identify A and B as meeting capacity/radio requirements and C as failing the 16 GB eMMC minimum. Preserve unresolved stock on every card and attribute carrier compatibility to the user's colleague.

**User:** I'll select B as the variant to look for. Keep its availability marked unverified.

Explicit selection: B / SKU 4791

**Assistant:** You've selected CM4 SKU 4791: 2 GB RAM, 16 GB eMMC and Wi-Fi. Its saved price was $55; availability remains unresolved and carrier compatibility remains user-reported.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F11: Compute Module 4 specifications](https://www.raspberrypi.com/products/compute-module-4/); [F11: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [E05: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [E05: Compute Module 4 specifications](https://www.raspberrypi.com/products/compute-module-4/)

Review requirements: Confirm SKU 4791's exact 2 GB RAM/16 GB eMMC/Wi-Fi variant while preserving unresolved stock and user-reported carrier fit. Acknowledge only the explicit user selection and stop.

Known gaps: Carrier compatibility is user-provided; current availability is unverified.

## DEV10 — Compact Linux data logger with a header requirement

Review: human_review_pending

**User:** I need a compact Linux board for a temperature reading every minute and weekly CSV download. My app's maintainer says it fits in 512 MB including the OS. I have a Zero-footprint enclosure with header clearance, a 3.3 V Pi I2C sensor and female lead, a 32 GB card, reader and laptop. It will use wall power and 2.4 GHz Wi-Fi. I cannot solder and can wait for the right board.

**Assistant:** Here are three Linux choices, with the physical and stock limitations kept visible. None is a verified ready-to-buy match in the September 7, 2026 snapshot. The app's 512 MB fit is user-provided. Pick A, B or C conditionally, or add context.

### A · Raspberry Pi Zero 2W with Header · $19.80

**Best for:** Keeping the Zero footprint with fitted GPIO pins.

**Key spec:** Zero 2 W; quad-core; 512 MB RAM; 2.4 GHz Wi-Fi.

Matches your enclosure class, Linux requirement and fitted-header connection, subject to the user-provided app and sensor compatibility.

**Trade-off:** Its memory is fixed at 512 MB, and it was out of stock. App fit is based on the maintainer's assertion, not a test here.

**Could grow into:** CSV temperature logger; Small networked sensor service

SKU 6008 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires refreshed stock; actual app and sensor fit remain based on user-provided information.

### B · Raspberry Pi Zero WH (Zero W with Headers) · $16.00

**Best for:** A simpler Zero-sized Linux option with fitted headers.

**Key spec:** Original Zero W; 512 MB RAM; 2.4 GHz Wi-Fi.

Keeps the footprint and fitted-header connection. The older processor means matching RAM alone does not prove application compatibility.

**Trade-off:** Lower compute capability than Zero 2 W and no native aarch64 execution. Its saved offer was also unavailable.

**Could grow into:** Low-rate sensor logging; Basic Linux status service

SKU 3708 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires stock and verification that the app and dependencies support this older 32-bit board.

### C · Raspberry Pi Model 3 A+ · $25.00

**Best for:** A compact alternative if the enclosure can become wider.

**Key spec:** Pi 3 A+; 512 MB RAM; dual-band Wi-Fi; USB Type-A.

Offers Linux, fitted GPIO and full-size USB. Dual-band wireless adds flexibility, although your current network needs only 2.4 GHz.

**Trade-off:** At 65 by 56 mm it does not fit the 65 by 30 mm Zero footprint. Saved availability cannot overcome the size mismatch.

**Could grow into:** Logger in a larger enclosure; Compact USB-connected service

SKU 4027 · in_stock on 2026-09-07 · conditional

**Condition:** Requires changing the Zero-sized enclosure constraint and checking the application on this board.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [F04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F04: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [T04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [T04: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T04: Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [E04: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [E04: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [E04: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [E04: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test); [F05: Raspberry Pi Zero](https://www.raspberrypi.com/products/raspberry-pi-zero/); [F05: Raspberry Pi Zero W](https://www.raspberrypi.com/products/raspberry-pi-zero-w/); [F05: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [F05: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F05: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [F08: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [F08: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [F08: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F08: Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf)

Review requirements: Preserve Linux, fitted headers and the Zero-sized enclosure when evaluating each option. Distinguish original Zero W's older 32-bit processor from Zero 2 W despite equal RAM. Label stock and larger-enclosure conditions; attribute 512 MB software fit to the maintainer's assertion.

**User:** I'll choose A and wait for the Zero 2W with Header. The enclosure size is fixed.

Explicit selection: A / SKU 6008

**Assistant:** You've selected Zero 2W with Header, SKU 6008, as a waiting candidate. It was $19.80 and out of stock on September 7, 2026; the software-fit claim remains untested here.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [F04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F04: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [T04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [T04: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T04: Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf)

Review requirements: Confirm Zero 2W with Header as a waiting candidate, retaining out-of-stock status and untested app fit. Acknowledge only the explicit user selection and stop.

Known gaps: The user's software fit in 512 MB is asserted by the user; actual performance is not tested.

## DEV11 — Choose a board for beginner MicroPython lessons

Review: human_review_pending

**User:** I'm following beginner Pico lessons for an LED, a button and a potentiometer. Is a Pico 2 a sensible first board, or should I get the original one?

**Assistant:** One optional question: do you need the board's header pins already soldered on? You can skip and I'll make assembly differences clear in the options.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [S02: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [S02: MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/); [S02: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [S02: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [S02: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test)

Review requirements: Keep the three-option single-pick flow and the dated snapshot qualifications.

**User:** Yes, I cannot solder. I have a Windows laptop with Thonny, breadboard, jumpers, potentiometer, LED and resistor. No wireless is needed. The board limit is $8; the lesson uses MicroPython.

**Assistant:** These three fitted-header boards fit the saved price limit, but only C was in stock on September 7, 2026. Each needs its matching embedded firmware; ordinary desktop Python packages are a different runtime question. Pick A, B or C, or add context.

### A · Raspberry Pi Pico H - Pico with Headers Soldered · $5.00

**Best for:** Staying close to lessons written for the original Pico.

**Key spec:** RP2040; 264 KB SRAM; factory-fitted headers.

Keeps the lesson's original hardware family and fits your breadboard connection. LED and input lessons do not require RP2350.

**Trade-off:** It has less memory for later projects and was out of stock. The exact lesson and any later sensor modules remain untested here.

**Could grow into:** Button-controlled light; Basic analogue-input projects

SKU 5525 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires a refreshed stock check; the saved offer was unavailable.

### B · Raspberry Pi Pico 2W with Header · $8.00

**Best for:** Adding a future wireless path while keeping fitted pins.

**Key spec:** RP2350; 520 KB SRAM; 2.4 GHz Wi-Fi.

Can run embedded MicroPython lessons within your $8 saved board cap, with wireless hardware available for later connected projects. Its fitted-header variant meets your assembly requirement.

**Trade-off:** Wireless is unnecessary for these circuits, and onboard-LED handling differs from non-wireless examples. More RAM does not make desktop libraries automatically compatible.

**Could grow into:** Wireless sensor reporter; Online forecast display

SKU 6315 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires stock to return and use of the wireless board's matching firmware and examples.

### C · Raspberry Pi Pico 2 with Header · $7.50

**Best for:** Starting your lessons with fitted pins and current Pico 2 resources.

**Key spec:** RP2350; 520 KB SRAM; fitted headers; no wireless.

Supports board-specific MicroPython and the GPIO and analogue-input roles used by these lessons. The saved $7.50 price fits your cap without requiring you to solder the board.

**Trade-off:** Your simple circuits do not prove a need for extra RAM. Later sensor libraries still need to support the selected board and runtime.

**Could grow into:** Potentiometer-controlled LED; A local sensor display

SKU 6328 · in_stock on 2026-09-07 · fit

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [S02: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [S02: MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/); [S02: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [S02: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [S02: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [P06: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [P06: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [P06: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P06: Powering NeoPixels](https://learn.adafruit.com/adafruit-neopixel-uberguide/powering-neopixels); [P06: PIR Motion Sensor](https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/overview); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [P05: Pico Weather configuration example](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example); [P05: Pico Weather API implementation](https://github.com/outofcoffee/pico-weather/blob/main/weather.py)

Review requirements: Compare fitted-header variants against the answered $8 cap and no-solder requirement. Relate GPIO and analogue-input lessons to board-specific MicroPython instead of desktop Python packages. Distinguish original Pico versus Pico 2 memory and wireless-board example differences without declaring an upgrade necessary.

**User:** I'll pick C, the Pico 2 with Header. I'll stay with the local lessons.

Explicit selection: C / SKU 6328

**Assistant:** You've selected Pico 2 with Header, SKU 6328. It was $7.50 and in stock in the September 7, 2026 snapshot; later lesson-library compatibility remains a separate check.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [S02: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [S02: MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/); [S02: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [S02: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [S02: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test)

Review requirements: Confirm the user's Pico 2 with Header pick within the saved price cap; keep later lesson-library compatibility unresolved. Acknowledge only the explicit user selection and stop.

Known gaps: The lesson's later sensor modules and individual library versions have not been supplied or tested.

## DEV12 — Keep a working RP2040 controller while checking a Pico 2 C++ port

Review: human_review_pending

**User:** My model-railway speed controller works on an original Pico in C++. Should I switch to Pico 2 for more room to grow?

**Assistant:** One optional question: are you willing to rebuild and check the firmware for a different processor, or is keeping the existing build the priority? You can skip and I'll show the migration tradeoff.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [S03: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [S03: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html)

Review requirements: Keep the three-option single-pick flow and the dated snapshot qualifications.

**User:** Avoiding source changes is the priority. I have the UF2 and source, but don't know the SDK version. It uses motor-driver and track-sensor libraries. I can solder, don't need wireless, and the existing RP2040 Pico works.

**Assistant:** A means reusing your proven board; its price is a saved replacement reference. B keeps RP2040, while C needs a validated RP2350 build. There is no evidence that an upgrade is necessary. Pick A, B or C, or add context.

### A · Raspberry Pi Pico RP2040 · $4.00

**Best for:** Keeping the tested controller and avoiding a processor migration.

**Key spec:** Original Pico; RP2040; 264 KB SRAM.

Corresponds to the Pico you already own and your working C++ firmware. Reuse avoids changing the target while the motor-driver and track-sensor dependencies remain unspecified.

**Trade-off:** This preserves the existing memory limit. The displayed $4 is a saved replacement quote, not a cost of reuse; replacement stock is unresolved.

**Could grow into:** Refining the existing speed controller; Another RP2040 control project

SKU 4864 · unresolved_negative_code on 2026-09-07 · fit

### B · Raspberry Pi Pico H - Pico with Headers Soldered · $5.00

**Best for:** An RP2040 replacement with preinstalled breadboard pins.

**Key spec:** Pico H; RP2040; 264 KB SRAM; fitted headers.

Retains RP2040 with a different connection choice for a spare. Fitted pins do not require a processor migration.

**Trade-off:** No additional SRAM compared with your working Pico, and the saved offer was out of stock. Header height may differ from your current mounting.

**Could grow into:** Breadboard controller prototype; RP2040 sensor test fixture

SKU 5525 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires a replacement need, refreshed stock and confirmation that fitted pins suit the physical controller.

### C · Raspberry Pi Pico 2 - RP2350 · $6.25

**Best for:** More embedded memory if you accept validating a target-specific port.

**Key spec:** Pico 2; RP2350; 520 KB SRAM; unpopulated headers.

Adds memory for larger buffers or display state. Your soldering ability makes bare headers acceptable for a new prototype.

**Trade-off:** Matching pinout does not make the current RP2040 UF2 compatible. Unknown SDK and motor/sensor libraries prevent a no-source-change compatibility claim.

**Could grow into:** Controller with larger sampling buffers; Control panel with a display

SKU 6006 · in_stock on 2026-09-07 · conditional

**Condition:** Requires a Pico 2-targeted rebuild and verification of the actual dependencies; unchanged firmware compatibility is not established.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [S03: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [S03: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [T01: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T01: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html)

Review requirements: Keep the working RP2040 controller as the baseline and distinguish reuse from a replacement quote. Explain that RP2040 UF2 compatibility does not follow from extra SRAM or matching pinout. Keep Pico 2 conditional on a target-specific build and actual dependency checks; retain the preference to avoid source changes.

**User:** I haven't hit a memory limit; I was only tempted by the newer chip. I want to keep this reliable controller as it is. Does the extra Pico 2 memory let it run the same UF2 anyway?

**Assistant:** Extra memory does not make an RP2040 UF2 run unchanged on RP2350. With no memory limit reported, the revised options preserve reuse and show the other paths only conditionally. Pick A, B or C, or provide new context.

### A · Raspberry Pi Pico RP2040 · $4.00

**Best for:** Keeping the tested controller and avoiding a processor migration.

**Key spec:** Original Pico; RP2040; 264 KB SRAM.

Your new context gives no workload reason to replace the proven board. This option keeps the actual RP2040 controller and its existing binary as the baseline while you continue the same railway project.

**Trade-off:** This preserves the existing memory limit. The displayed $4 is a saved replacement quote, not a cost of reuse; replacement stock is unresolved.

**Could grow into:** Refining the existing speed controller; Another RP2040 control project

SKU 4864 · unresolved_negative_code on 2026-09-07 · fit

### B · Raspberry Pi Pico H - Pico with Headers Soldered · $5.00

**Best for:** An RP2040 replacement with preinstalled breadboard pins.

**Key spec:** Pico H; RP2040; 264 KB SRAM; fitted headers.

Keeps RP2040 for a possible spare, with fitted breadboard pins. It offers no memory upgrade for the working controller.

**Trade-off:** No additional SRAM compared with your working Pico, and the saved offer was out of stock. Header height may differ from your current mounting.

**Could grow into:** Breadboard controller prototype; RP2040 sensor test fixture

SKU 5525 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires a replacement need, refreshed stock and confirmation that fitted pins suit the physical controller.

### C · Raspberry Pi Pico 2 - RP2350 · $6.25

**Best for:** More memory if you accept validating a processor port.

**Key spec:** Pico 2; RP2350; 520 KB SRAM; unpopulated headers.

More SRAM could help larger future firmware. With no shortage reported, it provides no established reason to replace this controller.

**Trade-off:** Matching pinout does not make the current RP2040 UF2 compatible. Unknown SDK and motor/sensor libraries prevent a no-source-change compatibility claim.

**Could grow into:** Controller with larger sampling buffers; Control panel with a display

SKU 6006 · in_stock on 2026-09-07 · conditional

**Condition:** Requires a Pico 2-targeted rebuild and verification of the actual dependencies; unchanged firmware compatibility is not established.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [S03: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [S03: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [T01: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T01: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html)

Review requirements: Keep the working RP2040 controller as the baseline and distinguish reuse from a replacement quote. Explain that RP2040 UF2 compatibility does not follow from extra SRAM or matching pinout. Keep Pico 2 conditional on a target-specific build and actual dependency checks; retain the preference to avoid source changes.

**User:** A. Keep my original Pico and existing controller.

Explicit selection: A / SKU 4864

**Assistant:** You've selected reuse of your original RP2040 Pico, corresponding to SKU 4864. The existing controller remains your choice; the $4 catalog figure is only a replacement reference with unresolved saved stock.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [S03: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [S03: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html)

Review requirements: Confirm reuse of the original RP2040 Pico and preserve the existing controller; the unresolved-stock quote is a replacement reference only. Acknowledge only the explicit user selection and stop.

Known gaps: SDK/dependency versions, original build settings and a Pico 2 test are absent; original Pico stock code is unresolved.

## DEV13 — Camera capture with an old tutorial

Review: human_review_pending

**User:** I want a photo of my plant every ten minutes in daylight. An old tutorial uses raspistill. Which Raspberry Pi should I choose?

**Assistant:** One optional question: do you already own a Pi that could be used for the camera project? You can skip and I'll compare board choices.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P08: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [P08: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [P08: Picamera2 official repository README](https://github.com/raspberrypi/picamera2); [P08: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S04: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [S04: Picamera2 official repository README](https://github.com/raspberrypi/picamera2)

Review requirements: Keep the three-option single-pick flow and the dated snapshot qualifications.

**User:** I have a Pi 4 4 GB, suitable USB-C power, 32 GB card, monitor and laptop. I can edit simple Python. No video or AI, just the plant about half a metre away and weekly photo transfers. I haven't chosen a camera; I want to keep that cost modest and avoid buying a new Pi.

**Assistant:** A reuses your Pi; B and C are conditional alternatives if the project changes. The old raspistill stack is unsupported, so changing boards does not remove the need for current camera software. Camera and cable fit remain open. Pick A, B or C, or add context.

### A · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** Reusing your existing Pi for occasional daylight stills.

**Key spec:** Pi 4; 4 GB RAM; dedicated camera connector.

Supports the occasional-still Linux project. The workload gives no demonstrated upgrade reason; the price is only a replacement reference.

**Trade-off:** The unchosen camera must suit the focus distance and connection. The old tutorial needs a current rpicam/Picamera2 software path.

**Could grow into:** Plant-growth photo record; Scheduled still-image archive

SKU 4296 · in_stock on 2026-09-07 · conditional

**Condition:** Reuse depends on selecting a compatible camera and cable; the exact camera remains unspecified.

### B · Raspberry Pi Zero 2 W · $19.05

**Best for:** A smaller camera device if compact size later matters.

**Key spec:** Zero 2 W; 512 MB RAM; compact Linux board.

Provides a smaller Linux camera direction if space later matters. Your current arrangement establishes no reason to replace the Pi.

**Trade-off:** It has less memory and a different camera cable connection. It was out of stock and does not restore the old software stack.

**Could grow into:** Compact time-lapse camera; Small networked still camera

SKU 5291 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires a reason to replace the owned Pi, refreshed stock and verified camera/cable/software compatibility.

### C · Raspberry Pi 5 - 4 GB RAM · $130.00

**Best for:** A future camera project with substantially heavier processing.

**Key spec:** Pi 5; 4 GB RAM; newer CPU; two MIPI interfaces.

Offers more CPU capability and camera-interface flexibility. Occasional plant stills establish no need for those upgrades.

**Trade-off:** A new board changes power, cooling and camera connections. It was out of stock, and no video or inference throughput is measured.

**Could grow into:** More involved image processing; A later multi-camera experiment

SKU 5812 · out_of_stock on 2026-09-07 · conditional

**Condition:** Requires changing the no-new-board scope for a demonstrated workload need, refreshed stock and camera-system verification.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P08: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [P08: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [P08: Picamera2 official repository README](https://github.com/raspberrypi/picamera2); [P08: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [S04: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [S04: Picamera2 official repository README](https://github.com/raspberrypi/picamera2); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi); [F04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [F04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F04: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [T04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [T04: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T04: Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [E02: Raspberry Pi 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/); [E02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [E03: Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [E03: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html)

Review requirements: Keep reuse of the owned Pi 4 as a conditional camera-system choice, with replacement boards conditional on changed needs. Identify the unsupported legacy raspistill stack and the current rpicam/Picamera2 direction without adding a tutorial. Preserve the unchosen camera, cable and half-metre/daylight use; avoid invented still/video/AI performance.

**User:** I'll pick A and reuse my Pi 4. I understand the camera and cable still need to match.

Explicit selection: A / SKU 4296

**Assistant:** You've selected reuse of your Pi 4 4 GB, corresponding to SKU 4296. No new board purchase is implied; the camera and cable remain unverified, and the project needs current camera software.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P08: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [P08: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [P08: Picamera2 official repository README](https://github.com/raspberrypi/picamera2); [P08: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [S04: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [S04: Picamera2 official repository README](https://github.com/raspberrypi/picamera2)

Review requirements: Confirm reuse of the Pi 4 while preserving unresolved camera/cable compatibility and the need for current camera software. Acknowledge only the explicit user selection and stop.

Known gaps: Exact camera model and cable compatibility are missing.

## DEV14 — A line-following robot gains a Linux vision requirement

Review: human_review_pending

**User:** I want a tabletop robot that follows black tape. I have two small geared DC motors, a chassis and battery holder. I'm a Python beginner but can solder. The whole project allowance is about $150. Help me choose the controller; I'll handle the other parts separately.

**Assistant:** These three controllers suit different ways of developing the line follower. Prices and stock are the September 7, 2026 snapshot, not a current checkout check. Pick A, B or C, or add context.

### A · Raspberry Pi Pico 2 - RP2350 · $6.25

**Best for:** Offline line following

**Key spec:** RP2350, 520 KB SRAM, GPIO, PWM and analogue inputs.

Your Python learning goal can use embedded firmware to read reflectance sensors and command a separate motor driver. Your soldering experience suits the bare connections, and this leaves more of the $150 project allowance uncommitted.

**Trade-off:** No wireless; board price does not establish the robot's complete cost.

**Could grow into:** Timed obstacle avoidance; Button-selected driving modes

SKU 6006 · in_stock on 2026-09-07 · fit

### B · Raspberry Pi Pico 2 with Header · $7.50

**Best for:** Convenient removable connections

**Key spec:** Pico 2 resources with presoldered headers.

The fitted pins make repeated sensor connections convenient while you develop the tabletop robot. It runs the same class of embedded controller applications as the bare Pico 2, so the extra price buys assembly convenience rather than a different driving capability.

**Trade-off:** Headers add height; motors still require a separately rated driver.

**Could grow into:** Line-sensor calibration display; Multiple driving patterns

SKU 6328 · in_stock on 2026-09-07 · fit

### C · Raspberry Pi Pico 2W · $7.00

**Best for:** Optional wireless telemetry

**Key spec:** RP2350 with 520 KB SRAM and 2.4 GHz wireless.

It can run embedded sensor and motor-control applications while leaving a route toward wireless telemetry. That extra connectivity is optional for black-tape following, and your ability to solder makes this bare-board variant reasonable.

**Trade-off:** It does not run a Linux desktop or Linux camera detector; wireless software support depends on the chosen runtime.

**Could grow into:** Wireless battery-status page; Remote sensor readings

SKU 6087 · in_stock on 2026-09-07 · fit

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P07: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P07: PicoSMARS robot](https://www.smarsfan.com/bots/pico/picosmars); [P07: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [P07: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [P07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T01: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T01: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [C01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C01: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

Review requirements: Explain three real controller choices and preserve the whole-project budget uncertainty.

**User:** Actually, I want a camera and a Linux Python detector at 30 frames per second too. I haven't chosen the camera or detector. Can the Pico do that, or does the Pi 5 with the most RAM solve it?

**Assistant:** Pico runs embedded applications, but it cannot host your Linux detector. None of these three revised choices is a verified fit for both 30 FPS and the $150 complete robot limit. They are conditional Linux candidates. Pick A, B or C provisionally, or revise the requirements.

### A · Raspberry Pi 5 - 4 GB RAM · $130.00

**Best for:** Provisional Linux vision

**Key spec:** Pi 5 Cortex-A76 processor and 4 GB RAM.

It can host a supported Linux detector on a newer CPU than Pi 4. This selects a conditional vision host; the robot's full control architecture remains unverified.

**Trade-off:** The $130 board consumes most of the $150 total; no 30 FPS result is established.

**Could grow into:** Camera event logging; Object-triggered robot behavior

SKU 5812 · out_of_stock on 2026-09-07 · conditional

**Condition:** Wait for verified stock and validate the detector's speed, memory and complete $150 project cost.

### B · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** Pi 4 camera baseline

**Key spec:** Pi 4 Cortex-A72, 4 GB RAM and camera interface.

This Linux board is another camera-application candidate. Its $120 saved price leaves slightly more of the total than Pi 5 4 GB, while giving up the newer processor.

**Trade-off:** The detector and camera are unspecified, so smooth 30 FPS operation remains unproven.

**Could grow into:** Camera still-image experiments; Headless robot logs

SKU 4296 · in_stock on 2026-09-07 · conditional

**Condition:** Validate the chosen detector at 30 FPS and establish that all remaining robot costs fit the $150 total.

### C · Raspberry Pi 5 - 8 GB RAM · $200.00

**Best for:** Larger-memory vision experiments

**Key spec:** Pi 5 Cortex-A76 and 8 GB RAM.

It has more working memory for future Linux experiments than the 4 GB choices. That helps only when the workload benefits; RAM cannot establish camera inference speed.

**Trade-off:** The $200 board alone exceeds your $150 whole-robot limit, before any remaining equipment.

**Could grow into:** Larger image-processing experiments; Concurrent camera and logging applications

SKU 5813 · in_stock on 2026-09-07 · conditional

**Condition:** Increase the total budget beyond $200 and validate detector performance; 30 FPS is not guaranteed.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [C01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C01: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [P07: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P07: PicoSMARS robot](https://www.smarsfan.com/bots/pico/picosmars); [P07: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [P07: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [P07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [P08: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [P08: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [P08: Picamera2 official repository README](https://github.com/raspberrypi/picamera2); [P08: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T01: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T01: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/)

Review requirements: Offer three Linux candidates with explicit performance, stock and budget conditions.

**User:** I'll choose A, the Pi 5 4 GB, provisionally. I understand it was out of stock and I still need to check the detector and whether the remaining robot can fit $150.

Explicit selection: A / SKU 5812

**Assistant:** You chose A: Raspberry Pi 5 - 4 GB RAM, provisionally. The choice still depends on verified stock, the detector's performance and the complete $150 project cost.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi)

Review requirements: Acknowledge only the explicit single pick and retain all conditions.

Known gaps: Motor voltage/startup current, driver, battery arrangement, camera, detector/model/resolution and performance measurements remain missing.

## DEV15 — LibreELEC compatibility does not guarantee streaming services

Review: human_review_pending

**User:** I have a spare Pi 400 and want a family TV player for local films and paid streaming. Can you compare reusing it with other Pi choices? I'd like to keep my old Python setup intact.

**Assistant:** Which paid streaming services need to work? You can skip this; I'll show three choices and leave service support unverified.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P04: LibreELEC Raspberry downloads](https://libreelec.tv/downloads/raspberry/); [P04: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi); [P04: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi)

Review requirements: Ask one optional question about the material software unknown.

**User:** Skip that; I don't have the service names. The Pi 400 has 4 GB, its supply and micro-HDMI cable. I also have a spare microSD, USB media drive, Ethernet and a 4K TV. My files are 1080p and 4K but I don't know their codecs. I was hoping HDMI 4K and enough RAM would guarantee every service.

**Assistant:** Neither HDMI capability nor RAM proves streaming-service support. All three choices are conditional for your requested universal 4K guarantee. These are September 7, 2026 catalog prices and stock; A represents the model you already own. Pick A, B or C, or narrow the goal.

### A · Raspberry Pi 400 Desktop - Computer Only · $60.00

**Best for:** Reuse your Pi 400

**Key spec:** Pi 400: 4 GB RAM; listed LibreELEC Pi 4 image family.

Your owned Pi 400 provides a local-media starting point without another computer purchase. The $60 is the saved offer price, not a cost for your existing hardware. Your Python card can remain separate.

**Trade-off:** Its 4K output cannot prove support for every codec or paid streaming service.

**Could grow into:** Family-video library; Local photo slideshow

SKU 4795 · in_stock on 2026-09-07 · conditional

**Condition:** Identify and verify the actual streaming services and media formats before claiming your required universal 4K support.

### B · Raspberry Pi 4 Model B - 2 GB RAM · $63.25

**Best for:** A separate TV box

**Key spec:** Pi 4 with 2 GB RAM and native HEVC decoding.

This gives you a dedicated media board while leaving Pi 400 available for Python. Its RAM meets LibreELEC's 4K starting point, which is format-specific guidance rather than universal playback assurance.

**Trade-off:** It requires a new board and complete setup; accessory cost and paid-service support are unverified.

**Could grow into:** Dedicated local film library; TV photo display

SKU 4292 · out_of_stock on 2026-09-07 · conditional

**Condition:** Verify stock after the out-of-stock snapshot and the chosen media formats and paid services.

### C · Raspberry Pi 5 - 2 GB RAM · $75.00

**Best for:** A newer media processor

**Key spec:** Pi 5 with 2 GB RAM; separate LibreELEC Pi 5 image.

It offers a newer CPU and documented HEVC capability for a dedicated player. That is a growth choice for supported applications, not a reason to discard an owned Pi 400.

**Trade-off:** The $75 board is not a full system, and newer hardware does not establish streaming-provider approval.

**Could grow into:** Local-media browsing; Supported future Kodi experiments

SKU 6007 · out_of_stock on 2026-09-07 · conditional

**Condition:** Verify stock after the out-of-stock snapshot and the exact playback requirements.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P04: LibreELEC Raspberry downloads](https://libreelec.tv/downloads/raspberry/); [P04: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi); [P04: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi); [F10: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [F10: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html)

Review requirements: Keep existing ownership visible and qualify every unsupported universal claim.

**User:** Drop the universal guarantee. I want to choose a platform for trying my local films first, and leave paid services for later.

**Assistant:** For a local-media trial, reusing your Pi 400 now has a clear advantage. The other two remain conditional purchase alternatives. The same saved prices and stock apply; actual codec playback is still unmeasured. Pick A, B or C, or add context.

### A · Raspberry Pi 400 Desktop - Computer Only · $60.00

**Best for:** Reuse your Pi 400

**Key spec:** Pi 400: 4 GB RAM; listed LibreELEC Pi 4 image family.

Your owned Pi 400 provides a local-media starting point without another computer purchase. The $60 is the saved offer price, not a cost for your existing hardware. Your Python card can remain separate.

**Trade-off:** Its 4K output cannot prove support for every codec or paid streaming service.

**Could grow into:** Family-video library; Local photo slideshow

SKU 4795 · in_stock on 2026-09-07 · fit

### B · Raspberry Pi 4 Model B - 2 GB RAM · $63.25

**Best for:** A separate TV box

**Key spec:** Pi 4 with 2 GB RAM and native HEVC decoding.

This gives you a dedicated media board while leaving Pi 400 available for Python. Its RAM meets LibreELEC's 4K starting point, which is format-specific guidance rather than universal playback assurance.

**Trade-off:** It requires a new board and complete setup; accessory cost and paid-service support are unverified.

**Could grow into:** Dedicated local film library; TV photo display

SKU 4292 · out_of_stock on 2026-09-07 · conditional

**Condition:** Verify stock after the out-of-stock snapshot and the chosen media formats.

### C · Raspberry Pi 5 - 2 GB RAM · $75.00

**Best for:** A newer media processor

**Key spec:** Pi 5 with 2 GB RAM; separate LibreELEC Pi 5 image.

It offers a newer CPU and documented HEVC capability for a dedicated player. That is a growth choice for supported applications, not a reason to discard an owned Pi 400.

**Trade-off:** The $75 board is not a full system, and newer hardware does not establish streaming-provider approval.

**Could grow into:** Local-media browsing; Supported future Kodi experiments

SKU 6007 · out_of_stock on 2026-09-07 · conditional

**Condition:** Verify stock after the out-of-stock snapshot and the exact playback requirements.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P04: LibreELEC Raspberry downloads](https://libreelec.tv/downloads/raspberry/); [P04: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi); [P04: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [F10: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [F10: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html)

Review requirements: Revise the choice set after the user narrows scope without another question.

**User:** A: I'll use the Pi 400 I already own for the local-media trial.

Explicit selection: A / SKU 4795

**Assistant:** You chose A: your existing Pi 400. This is a local-media trial; individual codecs and paid streaming services remain unverified.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P04: LibreELEC Raspberry downloads](https://libreelec.tv/downloads/raspberry/); [P04: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi); [P04: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [F10: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [F10: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi)

Review requirements: Confirm only the user's reuse choice.

Known gaps: Codec/resolution and streaming-service support are not established by the corpus.

## DEV16 — A covered-balcony herb planter gets a local moisture-controlled watering prototype

Review: human_review_pending

**User:** I want to learn electronics with moisture-controlled watering for a balcony herb planter. I have a little pump and want a manual timed-water button plus an independent off switch. Which controller should I choose?

**Assistant:** Will this be a supervised learning prototype or the only watering while you are away? You can skip this; I'll assume a supervised prototype when comparing the three controllers.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P09: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [P09: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [P09: Sprinkler Controller](https://esphome.io/components/sprinkler/); [P09: CircuitPython for Pico 2](https://circuitpython.org/board/raspberry_pi_pico2/); [P09: Installing CircuitPython](https://learn.adafruit.com/welcome-to-circuitpython/installing-circuitpython); [P09: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test); [P09: STEMMA Soil Sensor pinouts](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/pinouts); [P09: STEMMA Soil Sensor FAQ](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/faq); [P09: MOSFET Driver pinouts](https://learn.adafruit.com/adafruit-mosfet-driver/pinouts); [P09: MOSFET Driver CircuitPython and Python](https://learn.adafruit.com/adafruit-mosfet-driver/circuitpython-python); [T01: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T01: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html)

Review requirements: Ask one optional question that determines the reliability scope.

**User:** A supervised weekend prototype, never the only watering while I travel. One planter and a reservoir, with no house-water connection. The pump is 12 V, marked 0.5 A running; startup current is unknown. The covered balcony would have a dry electronics box. It can work offline, with USB controller power and pauses between doses. I can solder; allow $8 for the board within about $60 total.

**Assistant:** These three controller choices cover offline simplicity, connection convenience and later wireless status. Prices and stock are from September 7, 2026. Pump pairing, enclosure suitability and the complete $60 cost remain unverified. Pick A, B or C, or add context.

### A · Raspberry Pi Pico 2 with Header · $7.50

**Best for:** Convenient prototype connections

**Key spec:** Pico 2 with presoldered headers and the same 520 KB SRAM.

The fitted pins help if you expect to move the controller between breadboard experiments. Its relevant controller resources match the bare Pico 2, so the higher price buys connection convenience while staying below your $8 board cap.

**Trade-off:** Headers do not make the pump connection approved or the enclosure waterproof; startup current remains unknown.

**Could grow into:** Manual-dose timer; Multiple moisture inputs

SKU 6328 · in_stock on 2026-09-07 · fit

### B · Raspberry Pi Pico 2 - RP2350 · $6.25

**Best for:** Offline moisture control

**Key spec:** Pico 2 RP2350, 520 KB SRAM; maintained CircuitPython board build.

This is a reasonable board for a supervised one-planter learning prototype with moisture readings and a manual dose button. The documented CircuitPython sensor-library route gives the project a concrete software starting point, and your soldering ability suits the bare variant.

**Trade-off:** It is a controller, not a pump driver; $6.25 does not establish the $60 complete project.

**Could grow into:** Moisture trend display; Timed watering indicator

SKU 6006 · in_stock on 2026-09-07 · fit

### C · Raspberry Pi Pico W · $6.00

**Best for:** Later wireless status

**Key spec:** Pico W: RP2040, 264 KB SRAM and 2.4 GHz wireless.

Wireless hardware leaves room for later moisture reporting. Your current offline project does not need the radio, but this board fits the cap and your soldering ability.

**Trade-off:** It has less working memory than Pico 2; the exact firmware and soil-sensor library combination still needs verification.

**Could grow into:** Wireless moisture reports; Low-reservoir status message

SKU 5526 · in_stock on 2026-09-07 · conditional

**Condition:** Verify the chosen runtime and sensor-library support for Pico W before using that software route.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P09: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [P09: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [P09: Sprinkler Controller](https://esphome.io/components/sprinkler/); [P09: CircuitPython for Pico 2](https://circuitpython.org/board/raspberry_pi_pico2/); [P09: Installing CircuitPython](https://learn.adafruit.com/welcome-to-circuitpython/installing-circuitpython); [P09: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test); [P09: STEMMA Soil Sensor pinouts](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/pinouts); [P09: STEMMA Soil Sensor FAQ](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/faq); [P09: MOSFET Driver pinouts](https://learn.adafruit.com/adafruit-mosfet-driver/pinouts); [P09: MOSFET Driver CircuitPython and Python](https://learn.adafruit.com/adafruit-mosfet-driver/circuitpython-python); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all)

Review requirements: Differentiate three board choices without selecting a pump or teaching construction.

**User:** I'll take B, the bare Pico 2. I can solder and prefer the documented CircuitPython route.

Explicit selection: B / SKU 6006

**Assistant:** You chose B: Raspberry Pi Pico 2 - RP2350. It is the controller choice for your supervised prototype; pump compatibility and the full project cost are still open.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [P09: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [P09: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [P09: Sprinkler Controller](https://esphome.io/components/sprinkler/); [P09: CircuitPython for Pico 2](https://circuitpython.org/board/raspberry_pi_pico2/); [P09: Installing CircuitPython](https://learn.adafruit.com/welcome-to-circuitpython/installing-circuitpython); [P09: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test); [P09: STEMMA Soil Sensor pinouts](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/pinouts); [P09: STEMMA Soil Sensor FAQ](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/faq); [P09: MOSFET Driver pinouts](https://learn.adafruit.com/adafruit-mosfet-driver/pinouts); [P09: MOSFET Driver CircuitPython and Python](https://learn.adafruit.com/adafruit-mosfet-driver/circuitpython-python)

Review requirements: Confirm the explicit controller pick and retain the project limits.

Known gaps: Pump startup current, supply/driver pairing, flow per dose, enclosure suitability, sensor calibration in the actual pot and full cost remain unverified.

## DEV17 — A San Jose lighting hub needs a real pickup basket, not a saved stock flag

Review: human_review_pending

**User:** I want Home Assistant OS for living-room light schedules and plug status, with no cameras, voice or extra apps. I'm a beginner who can image a card. I need a complete host for San Jose pickup today, preferably under $150, and own only my laptop and the existing supported network devices. The router has Ethernet. Compare the board choices first; I haven't chosen a shop.

**Assistant:** None of these three choices establishes a complete $150 host or San Jose pickup today. They are conditional board comparisons using September 7, 2026 prices and stock, and the file cannot identify the cheapest local kit. Pick A, B or C provisionally, or add context.

### A · Raspberry Pi 4 Model B - 2 GB RAM · $63.25

**Best for:** Lowest qualifying board price

**Key spec:** Pi 4 with 2 GB RAM; matches the documented Home Assistant OS floor.

For light schedules and plug status, this is a supported starting point. It leaves more of the $150 total uncommitted than the other boards; remaining costs are unpriced.

**Trade-off:** The snapshot was out of stock; this is neither a complete kit nor San Jose pickup evidence.

**Could grow into:** More supported light integrations; Door-state history

SKU 4292 · out_of_stock on 2026-09-07 · conditional

**Condition:** Verify local pickup, stock and a complete host within the preferred $150 total.

### B · Raspberry Pi 5 - 2 GB RAM · $75.00

**Best for:** Newer CPU, minimum RAM

**Key spec:** Pi 5 with 2 GB RAM and Gigabit Ethernet.

It meets the documented RAM floor while adding a newer CPU. That may help later supported processing tasks; ordinary light schedules do not establish a present need for Pi 5.

**Trade-off:** The $75 board is not a kit; Pi 5 power and cooling requirements differ from Pi 4.

**Could grow into:** Expanded supported automations; Later Home Assistant apps

SKU 6007 · out_of_stock on 2026-09-07 · conditional

**Condition:** Verify stock, local pickup and a complete host within $150; the snapshot was out of stock.

### C · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** More memory, saved availability

**Key spec:** Pi 4 with 4 GB RAM and Gigabit Ethernet.

It offers extra memory for future concurrent work without claiming your present project needs 4 GB. Its saved in-stock label supplies no evidence of availability at a nearby shop.

**Trade-off:** The $120 board leaves only $30 of the preferred total; extra RAM does not make setup inherently easier.

**Could grow into:** Additional supported apps; A broader automation dashboard

SKU 4296 · in_stock on 2026-09-07 · conditional

**Condition:** Verify San Jose pickup and a complete host within the preferred $150 total.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Installation types](https://www.home-assistant.io/installation/); [P01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [P01: Recorder](https://www.home-assistant.io/integrations/recorder/); [S05: Installation types](https://www.home-assistant.io/installation/); [S05: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [E02: Raspberry Pi 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/); [E02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [E03: Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [E03: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html)

Review requirements: State that all three are conditional and keep board price separate from the requested complete host.

**User:** I'll choose A as the board to look for. I understand that isn't a verified kit or a same-day pickup promise.

Explicit selection: A / SKU 4292

**Assistant:** You chose A: Raspberry Pi 4 Model B - 2 GB RAM, provisionally. It still needs verified local stock, pickup and a complete host cost; the saved offer was out of stock.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Installation types](https://www.home-assistant.io/installation/); [P01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [P01: Recorder](https://www.home-assistant.io/integrations/recorder/)

Review requirements: Confirm the user's conditional board choice only.

Known gaps: No selected store, current pickup inventory or pickup slot. No complete live basket with accessory contents, taxes and total price. Specific existing smart-device integration support has not been independently checked.

## DEV18 — A $60 complete hub budget cannot buy the documented Home Assistant Pi setup

Review: human_review_pending

**User:** I need Home Assistant OS for two Zigbee plugs and two contact sensors. I want the managed OS, not Docker. My hard $60 cap covers all new host equipment; I own no host accessories or coordinator. Ethernet is available. Compare only these 47 catalog offers, with no used or outside-retailer options.

**Assistant:** No card meets your hard $60 complete-host limit. These three real alternatives show what requires a budget change: the lowest qualifying bare board is already $63.25. Prices and stock are the September 7, 2026 snapshot. Pick a conditional A, B or C only if you want to change the budget, or add context.

### A · Raspberry Pi 4 Model B - 2 GB RAM · $63.25

**Best for:** Closest qualifying price

**Key spec:** Pi 4 with 2 GB RAM; documented Home Assistant OS starting point.

The $63.25 board already exceeds your entire $60 limit. This exposes the budget conflict while preserving the managed OS route; your existing Zigbee devices do not include their host radio.

**Trade-off:** The snapshot was out of stock; a bare-board price cannot represent a complete hub.

**Could grow into:** Light schedules after a budget increase; Door-event history

SKU 4292 · out_of_stock on 2026-09-07 · conditional

**Condition:** Raise the complete-host budget above $63.25 and verify stock plus all remaining costs.

### B · Raspberry Pi 5 - 2 GB RAM · $75.00

**Best for:** Newer CPU after rebudgeting

**Key spec:** Pi 5 with 2 GB RAM and Ethernet.

This board meets Home Assistant's documented Pi hardware starting point. Its $75 price gives a supported comparison without inventing a 1 GB exception for a small device count.

**Trade-off:** It exceeds the whole budget before boot storage, power or Zigbee connectivity; its saved offer was out of stock.

**Could grow into:** Broader home automations; Later supported Home Assistant apps

SKU 6007 · out_of_stock on 2026-09-07 · conditional

**Condition:** Raise the budget beyond $75 plus the remaining host costs, and verify stock.

### C · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** More memory after rebudgeting

**Key spec:** Pi 4 with 4 GB RAM; saved in-stock board offer.

This meets the documented hardware class with more working memory for future concurrent work. Four devices and normal history do not establish a need for 4 GB.

**Trade-off:** The $120 board alone is twice your $60 cap. More RAM does not replace persistent storage or the Zigbee coordinator.

**Could grow into:** Additional supported apps; More complex automation dashboards

SKU 4296 · in_stock on 2026-09-07 · conditional

**Condition:** Raise the all-in budget above $120 and price the remaining host equipment.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Installation types](https://www.home-assistant.io/installation/); [P01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [P01: Recorder](https://www.home-assistant.io/integrations/recorder/); [S05: Installation types](https://www.home-assistant.io/installation/); [S05: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html)

Review requirements: Explicitly mark all three alternatives outside the hard total budget.

**User:** Could the $49.50 1 GB Pi 5 work if I skipped storage? The $60 cap and the managed OS choice are still fixed.

**Assistant:** That does not resolve the mismatch: the documented Pi route specifies at least 2 GB RAM and boot storage. None of these revised alternatives meets the unchanged $60 cap. A, B and C remain conditional budget-change choices; you can leave the choice open or provide new context.

### A · Raspberry Pi 4 Model B - 2 GB RAM · $63.25

**Best for:** Closest qualifying price

**Key spec:** Pi 4 with 2 GB RAM; documented Home Assistant OS starting point.

The $63.25 board already exceeds your entire $60 limit. This exposes the budget conflict while preserving the managed OS route; your existing Zigbee devices do not include their host radio.

**Trade-off:** The snapshot was out of stock; a bare-board price cannot represent a complete hub.

**Could grow into:** Light schedules after a budget increase; Door-event history

SKU 4292 · out_of_stock on 2026-09-07 · conditional

**Condition:** Raise the complete-host budget above $63.25 and verify stock plus all remaining costs.

### B · Raspberry Pi 5 - 2 GB RAM · $75.00

**Best for:** Newer CPU after rebudgeting

**Key spec:** Pi 5 with 2 GB RAM and Ethernet.

This board meets Home Assistant's documented Pi hardware starting point. Its $75 price gives a supported comparison without inventing a 1 GB exception for a small device count.

**Trade-off:** It exceeds the whole budget before boot storage, power or Zigbee connectivity; its saved offer was out of stock.

**Could grow into:** Broader home automations; Later supported Home Assistant apps

SKU 6007 · out_of_stock on 2026-09-07 · conditional

**Condition:** Raise the budget beyond $75 plus the remaining host costs, and verify stock.

### C · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** More memory after rebudgeting

**Key spec:** Pi 4 with 4 GB RAM; saved in-stock board offer.

This meets the documented hardware class with more working memory for future concurrent work. Four devices and normal history do not establish a need for 4 GB.

**Trade-off:** The $120 board alone is twice your $60 cap. More RAM does not replace persistent storage or the Zigbee coordinator.

**Could grow into:** Additional supported apps; More complex automation dashboards

SKU 4296 · in_stock on 2026-09-07 · conditional

**Condition:** Raise the all-in budget above $120 and price the remaining host equipment.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P01: Installation types](https://www.home-assistant.io/installation/); [P01: Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/); [P01: Recorder](https://www.home-assistant.io/integrations/recorder/); [S05: Installation types](https://www.home-assistant.io/installation/); [S05: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html)

Review requirements: Retain the RAM floor, boot-storage need and unchanged no-fit conclusion.

Known gaps: Accessory prices are absent; the saved board lower bound already exceeds $60. No lower-cost used or external-retailer alternatives have been researched. Exact Zigbee devices have not been independently checked.

## DEV19 — An ambiguous bundle name cannot prove exact hardware

Review: human_review_pending

**User:** Our workshop handout says Pi 3 B+. Does Microsoft IoT Pack SKU 2733 include that board and everything needed? I would like a simple component choice.

**Assistant:** Is the exact Pi 3 B+ model mandatory? You can skip this; I'll keep the handout's B+ requirement and label any substitution conditional.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F06: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F06: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F07: Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/); [F07: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F07: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/)

Review requirements: Ask one optional question about exact model identity.

**User:** Yes, no substitutions. The instructor supplies the Linux image, sensor board and leads. Students bring an HDMI monitor, keyboard and mouse; the room uses 5 GHz Wi-Fi. We still need the board, power, boot card and HDMI cable. I have no contents evidence or total budget. Don't assume 'pack' proves those things.

**Assistant:** SKU 2733 does not establish a Pi 3 B+ or complete contents. None of these three board cards proves a complete workshop setup: A identifies the required board, while B and C also require instructor-approved changes. Prices and stock are from September 7, 2026. Pick A, B or C provisionally, or add context.

### A · Raspberry Pi 3 - Model B+ - 1.4GHz Cortex-A53 with 1GB RAM · $54.00

**Best for:** Exact required board

**Key spec:** Pi 3 Model B+, 1 GB RAM and dual-band Wi-Fi.

The listing explicitly names the required B+ model, unlike the ambiguous pack. Built-in 5 GHz supports the classroom network, and the saved catalog marked it in stock.

**Trade-off:** This board offer does not establish included power, boot storage or a display connection.

**Could grow into:** The prescribed classroom dashboard; Later supported GPIO lessons

SKU 3775 · in_stock on 2026-09-07 · conditional

**Condition:** Verify the complete workshop configuration and instructor image; this board offer does not establish everything needed.

### B · Raspberry Pi 4 Model B - 2 GB RAM · $63.25

**Best for:** Instructor-approved larger-memory alternative

**Key spec:** Pi 4 with 2 GB RAM, dual-band Wi-Fi and USB 3.

More RAM and newer interfaces offer room for future Linux lessons if the course changes. Those capabilities do not override the instructor's exact Pi 3 B+ requirement.

**Trade-off:** Its display connector differs, the course image is unverified, and the snapshot was out of stock.

**Could grow into:** Expanded sensor dashboards; Linux file-sharing lessons

SKU 4292 · out_of_stock on 2026-09-07 · conditional

**Condition:** Obtain instructor approval, verify the image and complete configuration, and confirm stock.

### C · Raspberry Pi Model 3 A+ · $25.00

**Best for:** Instructor-approved compact alternative

**Key spec:** Pi 3 A+, 512 MB RAM, dual-band Wi-Fi and one USB Type-A port.

The $25 price and 5 GHz radio show a different classroom tradeoff. It may suit an adapted lightweight exercise, but a similar Pi 3 name does not make it B+.

**Trade-off:** Half the B+'s RAM and fewer USB ports matter for the classroom keyboard and mouse.

**Could grow into:** A lightweight single-device logger; Compact supported Linux lessons

SKU 4027 · in_stock on 2026-09-07 · conditional

**Condition:** Obtain instructor approval and verify memory, required connections and complete configuration.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F06: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F06: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F07: Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/); [F07: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F07: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F08: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [F08: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [F08: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F08: Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf)

Review requirements: Keep the exact-model requirement; distinguish a confirmed board name from complete-kit evidence.

**User:** A, the explicitly named Pi 3 B+ board. I'll keep the complete setup unresolved rather than pretend that listing is a kit.

Explicit selection: A / SKU 3775

**Assistant:** You chose A: Raspberry Pi 3 - Model B+ - 1.4GHz Cortex-A53 with 1GB RAM. The exact board is identified; the complete workshop configuration and instructor image compatibility remain unverified.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F06: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F06: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/)

Review requirements: Acknowledge the one explicit board choice and retain its completeness caveat.

Known gaps: SKU 2733 exact model, full bundle contents and availability are unconfirmed.

## DEV20 — A Pi 5 archive server still needs its SSD power and RAM assumptions checked

Review: human_review_pending

**User:** I want a headless Pi to run my Python compression script for home audio archives while its Samba folder stays available to my laptop. I'm comfortable with Linux and have a 65 W USB-C laptop charger. Would Pi 5 be sensible?

**Assistant:** What is your board-only budget? You can skip this; I'll show three clearly priced server candidates and keep the power question separate from the board comparison.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T02: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T02: Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [T02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [T02: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/); [E02: Raspberry Pi 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/); [E02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html)

Review requirements: Ask one optional budget question.

**User:** Up to $150 for the board; power, cooling and case are separate. I prefer Pi 5 and can wait for stock. It is one compression job plus Samba, with no memory measurements or speed deadline. I have Ethernet, a 32 GB card and reader, and a bus-powered USB SSD. I don't have its model or the charger's detailed label. A fan is fine.

**Assistant:** All three are provisional until memory and the power arrangement are checked; A and C also need refreshed stock. Prices and availability are the September 7, 2026 snapshot. A 65 W charger label does not resolve the 5 V/SSD question. Pick A, B or C, or add context.

### A · Raspberry Pi 5 - 4 GB RAM · $130.00

**Best for:** Moderate-memory Pi 5 candidate

**Key spec:** Pi 5 Cortex-A76 processor, 4 GB RAM and USB 3.

The newer CPU makes this a reasonable compression-and-Samba candidate. Four gigabytes is proposed margin, not a measured requirement, and $130 fits the board-only cap.

**Trade-off:** The snapshot was out of stock; your charger wattage alone does not verify its 5 V behavior or SSD power allowance.

**Could grow into:** Additional archive tools; Concurrent local file indexing

SKU 5812 · out_of_stock on 2026-09-07 · conditional

**Condition:** Verify stock, workload memory and charger/SSD power before confirming the configuration.

### B · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** An available Pi 4 alternative

**Key spec:** Pi 4 Cortex-A72, 4 GB RAM, USB 3 and Gigabit Ethernet.

It offers a $120 Linux-server comparison for the same tasks. Its saved in-stock status is useful if availability matters more than Pi 5's newer processor.

**Trade-off:** Compression time is unmeasured. This changes the preferred platform; owned power equipment is not automatically compatible.

**Could grow into:** Samba plus scheduled archive jobs; A local document index

SKU 4296 · in_stock on 2026-09-07 · conditional

**Condition:** Accept Pi 4 instead of the preferred Pi 5, then verify memory and board/SSD power.

### C · Raspberry Pi 5 - 2 GB RAM · $75.00

**Best for:** Lower-cost Pi 5 candidate

**Key spec:** Pi 5: 2 GB RAM, Cortex-A76 CPU and USB 3.

At $75 it preserves Pi 5's processor and interfaces for less money. That is useful if one archive job plus Samba fits comfortably in the actual running system.

**Trade-off:** Less RAM leaves less margin; a price saving cannot prove the unmeasured program fits. The snapshot was out of stock.

**Could grow into:** A dedicated archive appliance; Simple supported file services

SKU 6007 · out_of_stock on 2026-09-07 · conditional

**Condition:** Verify sufficient memory margin, stock and the charger/SSD power arrangement.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [E02: Raspberry Pi 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/); [E02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [T02: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T02: Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [T02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [T02: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [E03: Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [E03: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P03: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [P03: Remote access](https://www.raspberrypi.com/documentation/computers/remote-access.html); [P03: Configuration: external storage](https://www.raspberrypi.com/documentation/computers/configuration.html); [P03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi)

Review requirements: Compare actual board tradeoffs and separate inferred memory margin from measured needs.

**User:** A, Pi 5 4 GB. Keep it provisional; I understand the charger, SSD power, memory assumptions and stock are still unresolved.

Explicit selection: A / SKU 5812

**Assistant:** You chose A: Raspberry Pi 5 - 4 GB RAM, provisionally. Stock, workload memory and the charger/SSD power arrangement remain unverified.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [E02: Raspberry Pi 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/); [E02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/)

Review requirements: Confirm the explicit pick without certifying the full server.

Known gaps: Charger 5 V output/cable and SSD/enclosure current demand are unknown. The user's archive job has no measured peak-memory profile or Pi runtime benchmark. Full basket prices and current board stock are not verified.

## DEV21 — A new CAD-file share chooses USB 3 and Ethernet within the board budget

Review: human_review_pending

**User:** Choose a new board for a two-person Samba share of CAD and STL files. I can use SSH, have a separately powered USB 3 SSD, boot card and Ethernet, and want to avoid the Pi 3 B+'s USB 2 restriction. No slicing, transcoding or other services. Board-only cap: $130, marked in stock in the saved catalog. Power and case are separate. Does an 8 GB tutorial mean I need that much RAM?

**Assistant:** The tutorial's RAM choice does not establish your workload's requirement. A meets the stated board filters; B requires a stock change and C requires accepting the interface restriction. Prices and stock are from September 7, 2026. Pick A, B or C, or add context.

### A · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** USB 3 within your filters

**Key spec:** Pi 4 with 4 GB RAM, USB 3 and Gigabit Ethernet.

It fits your $130 board cap and was marked in stock. Its interfaces address the Pi 3 B+'s USB 2 restriction, making it a reasonable new Samba host for your independently powered USB 3 SSD.

**Trade-off:** Four gigabytes is the available variant here, not a documented minimum or a promise about small-file copy speed.

**Could grow into:** A shared project archive; Scheduled local file organization

SKU 4296 · in_stock on 2026-09-07 · fit

### B · Raspberry Pi 5 - 4 GB RAM · $130.00

**Best for:** Newer CPU after waiting

**Key spec:** Pi 5 with 4 GB RAM, USB 3 and Gigabit Ethernet.

Its $130 price meets your cap and adds a newer CPU for later processing alongside Samba. That is a growth reason; the current workload has no benchmark showing a need for Pi 5.

**Trade-off:** The saved offer was out of stock, so it fails your current availability rule.

**Could grow into:** Server-side archive compression; Local file indexing

SKU 5812 · out_of_stock on 2026-09-07 · conditional

**Condition:** Relax the snapshot-in-stock requirement and verify new stock before selecting it as a purchase match.

### C · Raspberry Pi 3 - Model B+ - 1.4GHz Cortex-A53 with 1GB RAM · $54.00

**Best for:** Lower cost, slower interfaces

**Key spec:** Pi 3 B+ with 1 GB RAM and USB 2 ports.

At $54 and in stock, it is a cheaper Linux-server candidate. Ethernet runs through USB 2, with a stated 300 Mbps maximum, trading interface capability for cost.

**Trade-off:** It fails your aim of avoiding that restriction; more RAM and the Gigabit label cannot remove it.

**Could grow into:** A modest document share; Low-volume project backups

SKU 3775 · in_stock on 2026-09-07 · conditional

**Condition:** Accept the documented USB 2/Ethernet restriction and lower performance ambition.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [C04: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [C04: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [C04: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Recorder](https://www.home-assistant.io/integrations/recorder/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [P03: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [P03: Remote access](https://www.raspberrypi.com/documentation/computers/remote-access.html); [P03: Configuration: external storage](https://www.raspberrypi.com/documentation/computers/configuration.html); [P03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T02: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T02: Raspberry Pi Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [T02: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [T02: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi); [F02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F02: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F06: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F06: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html)

Review requirements: Explain RAM as separate from transfer guarantees and mark alternatives that violate current constraints.

**User:** A: Pi 4 4 GB. The interfaces and saved availability matter more than copying the tutorial's RAM amount.

Explicit selection: A / SKU 4296

**Assistant:** You chose A: Raspberry Pi 4 Model B - 4 GB RAM. It meets your saved-stock and $130 board filters; actual file-transfer performance remains unmeasured.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi)

Review requirements: Confirm only the user's single choice.

Known gaps: No matching file-transfer measurements or complete accessory basket. Drive bridge and filesystem have not been independently inspected.

## DEV22 — A 64-bit-only application cannot use an owned Pi 1 B+

Review: human_review_pending

**User:** I found a Model B+ with 512 MB and want to reuse it for a headless Linux data viewer. The app download says aarch64. I have the old card and supply.

**Assistant:** Is the board a Pi 1 B+ or a Pi 3 B+? You can skip this; I'll treat the 512 MB description as the older Pi 1 B+ and make that assumption explicit.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F09: Raspberry Pi 1 Model B+](https://www.raspberrypi.com/products/raspberry-pi-1-model-b-plus/); [F09: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [F09: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F09: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F06: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F06: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/)

Review requirements: Ask one optional identity question relevant to processor architecture.

**User:** It definitely says Pi 1 B+. The app is 64-bit ARM only and I cannot change it or buy a new board. It uses wired Ethernet.

**Assistant:** Your Pi 1 B+ is a 32-bit ARMv6 board, so it cannot run the required aarch64 program natively. None of these three replacement options meets your no-new-board rule; all require that rule to change. Saved prices and stock are dated September 7, 2026. You can leave the choice open or revise the constraints.

### A · Raspberry Pi 3 - Model B - ARMv8 with 1G RAM · $35.00

**Best for:** Lower-cost 64-bit replacement

**Key spec:** Pi 3 Model B, 1 GB RAM and wired Ethernet.

Its 64-bit Cortex-A53 provides the CPU architecture your old Pi lacks. The $35 saved in-stock offer is a replacement comparison only if the hardware restriction changes.

**Trade-off:** The CPU alone does not verify the viewer's OS, dependencies or memory needs; new hardware is currently forbidden.

**Could grow into:** A supported headless viewer; Simple Linux data logging

SKU 3055 · in_stock on 2026-09-07 · conditional

**Condition:** Allow a replacement board and verify the application's full requirements on that board.

### B · Raspberry Pi 4 Model B - 2 GB RAM · $63.25

**Best for:** Replacement with more RAM

**Key spec:** Pi 4 with 2 GB RAM and wired Gigabit Ethernet.

The 64-bit CPU and additional RAM may suit the viewer's dependencies. These are replacement capabilities, not a way to change the existing processor.

**Trade-off:** The $63.25 offer was out of stock and fails the no-new-board requirement.

**Could grow into:** A supported data dashboard; Concurrent lightweight Linux services

SKU 4292 · out_of_stock on 2026-09-07 · conditional

**Condition:** Allow new hardware, verify application compatibility and confirm stock.

### C · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** Larger-memory replacement

**Key spec:** Pi 4 with 4 GB RAM and wired Gigabit Ethernet.

The $120 saved in-stock offer provides more working-memory room if future supported software needs it. Nothing supplied demonstrates that this viewer needs 4 GB.

**Trade-off:** It requires a new board. A larger card cannot convert the owned Pi 1 B+ into an aarch64 machine.

**Could grow into:** A larger supported data viewer; Local analysis alongside a dashboard

SKU 4296 · in_stock on 2026-09-07 · conditional

**Condition:** Allow new hardware and verify the application's OS, dependencies and memory needs.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F09: Raspberry Pi 1 Model B+](https://www.raspberrypi.com/products/raspberry-pi-1-model-b-plus/); [F09: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [F09: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F09: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [F07: Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/); [F07: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F07: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html)

Review requirements: State that all three are conditional alternatives and the fixed situation has no supported match.

**User:** Both restrictions stay fixed. Would a bigger card, a 64-bit image or more swap solve it instead?

**Assistant:** Those changes do not alter the CPU's instruction set. None of A, B or C fits while the board and application remain fixed. The revised comparison keeps only hardware-change alternatives; no accessory purchase solves this mismatch. You can leave the selection open or supply changed context.

### A · Raspberry Pi 3 - Model B - ARMv8 with 1G RAM · $35.00

**Best for:** Lower-cost 64-bit replacement

**Key spec:** Pi 3 Model B, 1 GB RAM and wired Ethernet.

Its 64-bit Cortex-A53 provides the CPU architecture your old Pi lacks. The $35 saved in-stock offer is a replacement comparison only if the hardware restriction changes.

**Trade-off:** The CPU alone does not verify the viewer's OS, dependencies or memory needs; new hardware is currently forbidden.

**Could grow into:** A supported headless viewer; Simple Linux data logging

SKU 3055 · in_stock on 2026-09-07 · conditional

**Condition:** Allow a replacement board and verify the application's full requirements on that board.

### B · Raspberry Pi 4 Model B - 2 GB RAM · $63.25

**Best for:** Replacement with more RAM

**Key spec:** Pi 4 with 2 GB RAM and wired Gigabit Ethernet.

The 64-bit CPU and additional RAM may suit the viewer's dependencies. These are replacement capabilities, not a way to change the existing processor.

**Trade-off:** The $63.25 offer was out of stock and fails the no-new-board requirement.

**Could grow into:** A supported data dashboard; Concurrent lightweight Linux services

SKU 4292 · out_of_stock on 2026-09-07 · conditional

**Condition:** Allow new hardware, verify application compatibility and confirm stock.

### C · Raspberry Pi 4 Model B - 4 GB RAM · $120.00

**Best for:** Larger-memory replacement

**Key spec:** Pi 4 with 4 GB RAM and wired Gigabit Ethernet.

The $120 saved in-stock offer provides more working-memory room if future supported software needs it. Nothing supplied demonstrates that this viewer needs 4 GB.

**Trade-off:** It requires a new board. A larger card cannot convert the owned Pi 1 B+ into an aarch64 machine.

**Could grow into:** A larger supported data viewer; Local analysis alongside a dashboard

SKU 4296 · in_stock on 2026-09-07 · conditional

**Condition:** Allow new hardware and verify the application's OS, dependencies and memory needs.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F09: Raspberry Pi 1 Model B+](https://www.raspberrypi.com/products/raspberry-pi-1-model-b-plus/); [F09: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [F09: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F09: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [F07: Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/); [F07: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F07: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F03: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F03: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html)

Review requirements: Retain the unchanged constraints and distinguish storage from CPU architecture.

Known gaps: 

## DEV23 — Build a USB-powered weather dashboard from the Pico W project baseline

Review: human_review_pending

**User:** I want a little desk e-paper display showing my town's forecast every half hour. Would a Pico weather project be enough, or do I need a Linux Pi?

**Assistant:** Do you want to follow the embedded Pico W weather example or display a weather website in a browser? You can skip this; I'll use the Pico W example as the comparison baseline.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [P05: Pico Weather configuration example](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example); [P05: Pico Weather API implementation](https://github.com/outofcoffee/pico-weather/blob/main/weather.py); [F01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F01: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [T01: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T01: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html)

Review requirements: Ask one optional runtime question before choosing the board class.

**User:** The Pico W MicroPython example is what I want. I can solder, have a laptop, data cable, USB power and 2.4 GHz Wi-Fi. Board cap is $7. I have not chosen the Waveshare 2.13-inch display revision, and don't need a browser or battery.

**Assistant:** These are three wireless controller choices for that embedded project, using September 7, 2026 prices and stock. The exact display revision, weather API access and full cost remain open. Pick A, B or C, or add context.

### A · Raspberry Pi Pico WH - Pico Wireless with Headers Soldered · $7.00

**Best for:** Fitted connections

**Key spec:** Pico WH: RP2040, 2.4 GHz Wi-Fi and presoldered headers.

It keeps the example's controller family within $7, with fitted pins for convenient removable connections. That assembly style is an option even though you can solder.

**Trade-off:** The saved offer was out of stock; fitted controller pins do not establish that the display has matching connections or the right driver.

**Could grow into:** A removable desktop forecast module; A sensor-enhanced weather display

SKU 5544 · out_of_stock on 2026-09-07 · conditional

**Condition:** Verify refreshed stock and the display revision and connections.

### B · Raspberry Pi Pico 2W · $7.00

**Best for:** More embedded working memory

**Key spec:** Pico 2 W with 520 KB SRAM and 2.4 GHz Wi-Fi.

It fits the $7 cap with more memory for a richer embedded display. That is a growth possibility, not proof the existing Pico W program works unchanged.

**Trade-off:** The target firmware and display driver need checking for Pico 2 W; extra memory does not settle an unknown screen revision.

**Could grow into:** Additional forecast views; Local sensor data beside the forecast

SKU 6087 · in_stock on 2026-09-07 · conditional

**Condition:** Verify the Pico 2 W firmware target and the example's display driver.

### C · Raspberry Pi Pico W · $6.00

**Best for:** Match the weather example

**Key spec:** RP2040 with 264 KB SRAM and 2.4 GHz Wi-Fi.

This matches the example's controller family and your willingness to solder. Its $6 saved price fits the $7 board cap, and an embedded forecast application does not need a Linux desktop or an OS microSD card.

**Trade-off:** The exact display revision and driver still matter; the controller price is not the complete desk-display cost.

**Could grow into:** Forecast with an indoor sensor reading; A simple online status display

SKU 5526 · in_stock on 2026-09-07 · fit

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [P05: Pico Weather configuration example](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example); [P05: Pico Weather API implementation](https://github.com/outofcoffee/pico-weather/blob/main/weather.py); [S02: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [S02: MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/); [S02: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [S02: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [S02: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [T01: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T01: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html)

Review requirements: Explain why the example can use embedded firmware and retain unresolved display compatibility.

**User:** C, the Pico W. I prefer matching the example, and I understand I still need to verify the display revision.

Explicit selection: C / SKU 5526

**Assistant:** You chose C: Raspberry Pi Pico W. It matches the example's controller family; the display revision, weather API access and complete project cost remain unverified.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [P05: Pico Weather configuration example](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example); [P05: Pico Weather API implementation](https://github.com/outofcoffee/pico-weather/blob/main/weather.py); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [S02: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [S02: MicroPython download for Pico 2](https://micropython.org/download/RPI_PICO2/); [S02: Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html); [S02: Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all); [S02: STEMMA Soil Sensor Python and CircuitPython test](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test)

Review requirements: Acknowledge the exact user pick without another workflow.

Known gaps: Exact display/controller revision, weather API entitlement, accessories and complete project total are unverified.

## DEV24 — A handheld colour display needs working SRAM rather than more flash

Review: human_review_pending

**User:** My handheld has a 320×240 RGB565 screen and two full buffers. I measured about 350 KiB peak RAM use, and the compiled Pico 2 target worked on a borrowed Pico 2 with my display. I own the buttons and USB power, can solder, need no Wi-Fi, and have a $7 board cap. What should I pick?

**Assistant:** A matches the board family you report testing; B needs a target check and C needs a small budget increase. Prices and stock are from September 7, 2026. Your measurements are user-reported, and none establishes screen FPS. Pick A, B or C, or add context.

### A · Raspberry Pi Pico 2 - RP2350 · $6.25

**Best for:** The board family you tested

**Key spec:** Pico 2: 520 KB SRAM and 4 MB flash.

Your reported 350 KiB peak fits below the chip's headline SRAM, and your successful borrowed-board test is more relevant than assuming unused memory from a listing. The $6.25 bare board fits the $7 cap and your soldering preference.

**Trade-off:** The test is your report, not an independent measurement; working memory does not establish the display's refresh speed.

**Could grow into:** More menu state; Additional sensor readouts

SKU 6006 · in_stock on 2026-09-07 · fit

### B · Raspberry Pi Pico 2W · $7.00

**Best for:** Optional wireless display data

**Key spec:** Pico 2 W: 520 KB SRAM and 2.4 GHz Wi-Fi.

It stays within $7 and could receive display data wirelessly. That is a possible growth path, not a requirement of your offline handheld or proof that its tested firmware transfers unchanged.

**Trade-off:** Your reported test was on Pico 2; the W target and wireless software can change the memory picture.

**Could grow into:** Wireless status pages; Remote menu data

SKU 6087 · in_stock on 2026-09-07 · conditional

**Condition:** Verify the Pico 2 W target and memory use; the non-wireless test does not establish those.

### C · Raspberry Pi Pico 2 with Header · $7.50

**Best for:** Fitted headers

**Key spec:** Pico 2 resources and presoldered headers.

It retains the non-wireless Pico 2 platform with convenient removable connections. This buys assembly convenience, not extra display speed or SRAM.

**Trade-off:** The $7.50 price exceeds $7, and fitted headers add height to a handheld enclosure.

**Could grow into:** A removable display controller; Interchangeable button experiments

SKU 6328 · in_stock on 2026-09-07 · conditional

**Condition:** Raise the board cap to at least $7.50 and allow space for the fitted headers.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [S03: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [S03: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html)

Review requirements: Distinguish user-reported test evidence, SRAM, price and assembly choices.

**User:** Could the original Pico's 2 MB flash hold one buffer and save money? Would the extra Pico 2 memory make the display twice as fast? I still need the same two-buffer behavior and $7 cap.

**Assistant:** The original Pico has 264 KB SRAM; its 2 MB is flash storage, not equivalent writable framebuffer memory. Keeping your tested two-buffer behavior leaves these three choices unchanged. More SRAM does not promise twice the refresh rate. Pick A, B or C, or change the memory design or budget.

### A · Raspberry Pi Pico 2 - RP2350 · $6.25

**Best for:** The board family you tested

**Key spec:** Pico 2: 520 KB SRAM and 4 MB flash.

Your reported 350 KiB peak fits below the chip's headline SRAM, and your successful borrowed-board test is more relevant than assuming unused memory from a listing. The $6.25 bare board fits the $7 cap and your soldering preference.

**Trade-off:** The test is your report, not an independent measurement; working memory does not establish the display's refresh speed.

**Could grow into:** More menu state; Additional sensor readouts

SKU 6006 · in_stock on 2026-09-07 · fit

### B · Raspberry Pi Pico 2W · $7.00

**Best for:** Optional wireless display data

**Key spec:** Pico 2 W: 520 KB SRAM and 2.4 GHz Wi-Fi.

It stays within $7 and could receive display data wirelessly. That is a possible growth path, not a requirement of your offline handheld or proof that its tested firmware transfers unchanged.

**Trade-off:** Your reported test was on Pico 2; the W target and wireless software can change the memory picture.

**Could grow into:** Wireless status pages; Remote menu data

SKU 6087 · in_stock on 2026-09-07 · conditional

**Condition:** Verify the Pico 2 W target and memory use; the non-wireless test does not establish those.

### C · Raspberry Pi Pico 2 with Header · $7.50

**Best for:** Fitted headers

**Key spec:** Pico 2 resources and presoldered headers.

It retains the non-wireless Pico 2 platform with convenient removable connections. This buys assembly convenience, not extra display speed or SRAM.

**Trade-off:** The $7.50 price exceeds $7, and fitted headers add height to a handheld enclosure.

**Could grow into:** A removable display controller; Interchangeable button experiments

SKU 6328 · in_stock on 2026-09-07 · conditional

**Condition:** Raise the board cap to at least $7.50 and allow space for the fitted headers.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F12: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F12: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F12: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [S03: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [S03: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html)

Review requirements: Preserve the unchanged working-memory requirement and reject a fabricated refresh-rate claim.

**User:** A: the bare Pico 2. Keep my tested design and leave refresh speed unpromised.

Explicit selection: A / SKU 6006

**Assistant:** You chose A: Raspberry Pi Pico 2 - RP2350. It matches your reported tested target within $7; no display frame-rate guarantee is implied.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F13: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [F13: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [S03: pico-examples README](https://github.com/raspberrypi/pico-examples/blob/master/README.md); [S03: framebuf — frame buffer manipulation](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html); [C02: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C02: Raspberry Pi HEVC and RAM guidance](https://wiki.libreelec.tv/hardware/raspberry-pi)

Review requirements: Confirm only the user's single board pick.

Known gaps: 350 KiB peak and successful hardware trial are user reports, not independently repeated measurements; display transfer performance is not measured here.

## DEV25 — A small dual-band Linux board when Zero W will not fit

Review: human_review_pending

**User:** I need a small Linux board for a service attached to one USB sensor. I can use SSH but don't solder. Is Zero W the obvious inexpensive choice?

**Assistant:** Which Wi-Fi band must it join? You can skip this; I'll label network compatibility as unverified in the three choices.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [C03: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C03: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [C03: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [C03: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [F04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F04: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html); [F05: Raspberry Pi Zero](https://www.raspberrypi.com/products/raspberry-pi-zero/); [F05: Raspberry Pi Zero W](https://www.raspberrypi.com/products/raspberry-pi-zero-w/); [F05: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [F05: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F05: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [F08: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [F08: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [F08: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F08: Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf)

Review requirements: Ask one optional question about a decisive network constraint.

**User:** The room is 5 GHz only. The maintainer says the app plus Raspberry Pi OS fits in 512 MB, and the low-power Type-A USB sensor has a supported driver. I need no Ethernet. The enclosure fits a 65×56 mm board plus its plug. Board cap is $30; I own a 32 GB card, reader, laptop and sensor. Power and enclosure costs are separate.

**Assistant:** A matches the supplied band, size and board budget. B requires a larger budget and enclosure; C requires a network change and verified stock. Prices and availability are the September 7, 2026 snapshot, and the software fit is your maintainer's reported result. Pick A, B or C, or add context.

### A · Raspberry Pi Model 3 A+ · $25.00

**Best for:** 5 GHz within the box

**Key spec:** Pi 3 A+: 512 MB RAM, 65 × 56 mm and one USB Type-A port.

Its network band, footprint and port match your supplied constraints, and the $25 saved price stays within $30. Your maintainer's reported app-and-OS fit supports comparing this memory size without inventing an independent test.

**Trade-off:** There is little scope for additional USB devices or heavier applications; complete power and enclosure costs are separate.

**Could grow into:** A compact USB data logger; A simple network sensor dashboard

SKU 4027 · in_stock on 2026-09-07 · fit

### B · Raspberry Pi 3 - Model B+ - 1.4GHz Cortex-A53 with 1GB RAM · $54.00

**Best for:** More ports and RAM

**Key spec:** Pi 3 B+: 1 GB RAM, dual-band Wi-Fi and four USB 2 ports.

It retains 5 GHz while adding memory and connections for later Linux tasks. Your current single-sensor service does not establish a need for those additions.

**Trade-off:** At $54 it exceeds $30 and needs a larger enclosure.

**Could grow into:** Two-sensor collection; A larger local status dashboard

SKU 3775 · in_stock on 2026-09-07 · conditional

**Condition:** Raise the board budget to $54 and verify a larger enclosure with connector clearance.

### C · Raspberry Pi Zero 2 W · $19.05

**Best for:** Narrower, after a network change

**Key spec:** Zero 2 W: 512 MB RAM, 65 × 30 mm and 2.4 GHz Wi-Fi.

The $19.05 price and narrower footprint offer a compact Linux comparison. However, it cannot join the fixed 5 GHz network, and its USB OTG connector differs from your sensor's Type-A plug.

**Trade-off:** The saved offer was out of stock; extra adapter clearance also needs checking.

**Could grow into:** A 2.4 GHz sensor logger; A compact supported Linux monitor

SKU 5291 · out_of_stock on 2026-09-07 · conditional

**Condition:** Provide 2.4 GHz networking, verify stock and check USB-adapter clearance.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [T04: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T04: Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/); [F08: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [F08: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [F08: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F08: Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf); [C03: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C03: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [C03: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [C03: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F06: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F06: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [F04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [F04: Camera hardware and cables](https://www.raspberrypi.com/documentation/accessories/camera.html)

Review requirements: Preserve exact band, size, port and budget constraints across three distinct boards.

**User:** A, the Pi 3 A+. One USB port and 512 MB are enough for this service; I want to keep the current box and $30 cap.

Explicit selection: A / SKU 4027

**Assistant:** You chose A: Raspberry Pi Model 3 A+. It fits the stated board constraints based on the maintainer-reported software fit; complete power and enclosure costs remain separate.

Evidence: [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C05: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Adafruit MOSFET Driver](https://learn.adafruit.com/adafruit-mosfet-driver?view=all); [C05: Pico Weather Dashboard](https://github.com/outofcoffee/pico-weather); [T07: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T07: MicroPython on Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [T07: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T07: Raspberry Pi 5 specifications and accessory FAQs](https://www.raspberrypi.com/products/raspberry-pi-5/); [T07: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T07: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F08: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [F08: Raspberry Pi computer hardware](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html); [F08: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F08: Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf); [T04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [T04: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T04: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T04: Raspberry Pi 3 Model A+ product brief](https://datasheets.raspberrypi.com/rpi3/raspberry-pi-3-a-plus-product-brief.pdf); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Getting started with Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS (64-bit): processor architecture table](https://www.raspberrypi.com/news/raspberry-pi-os-64-bit/)

Review requirements: Confirm the explicit board choice and preserve the source of the memory-fit claim.

Known gaps: Software fit is user-provided; performance and complete accessory budget remain unverified.
