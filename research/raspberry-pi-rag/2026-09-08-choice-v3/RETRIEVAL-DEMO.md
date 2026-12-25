# Choice evidence retrieval smoke demonstration

These are real local Nomic/Chroma retrieval results. They are not generated advisor answers or a held-out score. The application must include ADVISOR-CONTRACT.md separately on every request.

## led-paths

I want to learn electronics by blinking an LED. Compare Pico embedded firmware with compact Linux Pi and a more expandable Linux Pi, and realistic future projects.

### card

**card/T01/01 — Choose the runtime and development path before the board price** · distance 0.1736

Source facts: MicroPython on Pico supplies embedded hardware interfaces and a REPL; a Linux Pi runs an operating system and its supported applications. The C/C++ SDK compiles firmware for a selected board. These are distinct ways of building a project, even when all examples use Python-like syntax or Raspberry Pi branding.

Advisor interpretation: Use the runtime and learning goal already stated to compose three choices. MicroPython on Pico is a direct path to embedded circuits; Linux offers desktop, server and supported browser applications with a different setup burden. For an open-ended LED learner, useful paths can be a Pico, a compact Linux Pi and a more expandable Linux Pi. Explain the practical difference and future project examples instead of ranking them by price. If the user already specifies a working C++ controller, keep compatible firmware candidates prominent. A browser kiosk needs a Linux-capable path; a firmware-driven weather screen can use a microcontroller when its software and display fit. Ask at most the single optional question permitted by C05. Mention additional setup or cost as a limitation of the board choice, without selecting additional parts. These are advisor interpretations of documented runtime capabilities.

Questions to clarify: Optional: do you want to learn embedded circuits or run Linux applications? Skip if you would prefer to see both paths.

Limitations: An inexpensive controller can still need an expensive display, motor driver, enclosure or power system.

**card/F01/01 — Linux computer or Pico microcontroller** · distance 0.1867

Source facts: Raspberry Pi computer families run operating systems; a Pico is a microcontroller board programmed with firmware stored in onboard flash. The Pico series does not run Linux. MicroPython and C/C++ are documented programming routes. A laptop can edit and upload a Pico program, then the board can perform its dedicated task from an appropriate power supply without that laptop remaining connected. GPIO, ADC, PWM, I2C and SPI support common lessons involving buttons, lights and sensors.

Advisor interpretation: Begin with the job and existing software. A blinking LED, moisture reading, or timed pump command does not itself call for a Linux desktop. Conversely, a browser dashboard rendered by Chromium, a normal Linux Python package stack, or a Linux camera detector needs a computer platform. A Pico can be a peripheral controller alongside that computer. This division is an advisor design inference from the documented runtimes, not a claim that every project needs two boards. Account separately for the controller, load interface, sensors and power. A board-level USB connector supplies a development connection, not every interface required by the finished project.

Questions to clarify: Will the board execute a named Linux application, or read inputs and run a small control program?

Limitations: Device-class suitability does not establish accessory compatibility, software performance, timing guarantees or complete cost.

**card/P06/01 — Learn a first blinker, then build motion-triggered stair lighting** · distance 0.2088

Source facts: The official C/C++ getting-started flow uses the onboard LED to prove that a program can be loaded. Pico and Pico 2 put that LED on GP25; wireless models reach it through the radio chip. MicroPython adds interactive GPIO, timing and PWM controls. Raspberry Pi's stair-light showcase describes a Pico, a 30-pixel addressable strip, a PIR motion detector and an LDR that prevents triggering in daylight. That showcase is inspiration for a finished controller, not a complete solder-free parts package.

Advisor interpretation: Recommended learning sequence: first change the onboard LED's on/off timing, then build one external LED circuit with a series resistor, then read a button or motion input, and finally combine input and output. A concrete practice circuit for a conventional red LED is GPIO -> 330-ohm resistor -> LED anode, cathode -> ground; at 3.3 V and an assumed roughly 2 V LED drop this draws about 4 mA. That value is a teaching example derived from Ohm's law; confirm the actual LED rating and pinout. Remove power before rewiring. Use fitted headers, a breadboard and jumper leads if the learner cannot solder.

For the later stair project, specify strip technology, voltage, total pixel count, cable length and desired brightness before sizing power. A GPIO sends control data; it does not supply strip current. The Adafruit NeoPixel power guidance calls for compatible power distribution and level shifting when 5 V pixels are controlled with 3.3 V logic. The PIR's supply voltage and its output-high voltage are different specifications; verify both for the exact module. Add motion-trigger duration and daylight threshold only after each component works alone. Keeping an LED on for a short interval and extending the deadline on later motion is a proposed control policy, not a claim that the linked project already does it.

**card/C01/01 — A Pico peripheral cannot replace a required Linux host** · distance 0.2124

Source facts: Official Pico documentation says these microcontrollers are flashed with firmware and do not run Linux. Having Wi-Fi, USB, more flash or 520 KB SRAM does not change that execution environment. Raspberry Pi computer setup instead includes an operating-system image and appropriate storage/power.

Advisor interpretation: When a requirement names a Linux desktop, Chromium, Home Assistant OS or a conventional Linux camera application, reject Pico for that hosting role. Explain the constraint in the user's project: a Pico can switch a motor driver or report soil readings, while a separate compatible host runs the browser or automation server. Do not buy a second device reflexively; a small offline watering controller or firmware weather display may already accomplish the job without any Linux dependency. Ask whether a named software requirement is fixed or whether an embedded implementation is acceptable. If it is fixed, carry it through later budget comparisons rather than suggesting a cheaper microcontroller that cannot execute it. If the user changes the requirement to local sensors and simple rules, reevaluate the runtime before selecting the board.

Questions to clarify: Is the Linux application essential, or is the intended behaviour what matters?

Limitations: This device-class exclusion is not a current installation guide for Home Assistant or a benchmark for a particular Linux Pi. Consult the selected host application's own requirements.

**card/S02/01 — MicroPython lessons require the exact board firmware and runtime** · distance 0.2343

Source facts: Raspberry Pi documents board-specific MicroPython UF2 downloads, installation through BOOTSEL/USB and an interactive REPL. Pico 2 has its own download page. The USB storage volume used to flash firmware is a bootloader mechanism; a running MicroPython board is normally addressed through the interpreter and file-transfer tools. MicroPython's machine interfaces include Pin, ADC, PWM and buses for sensors. This is an embedded implementation of Python, not a full desktop operating system.

Advisor interpretation: Use a laptop with a data-capable Micro USB cable, load the selected board's firmware, choose the matching interpreter/serial port in the editor and confirm the REPL before connecting external hardware. Begin with onboard blink. For an analogue lesson, a potentiometer between 3.3 V and ground with its wiper on GP26 supplies a controllable input within the standard ADC range; read_u16 returns a scaled integer, not a physical sensor unit. Run a sensor's minimal example before combining it with a display. Python source syntax, firmware target and driver package are separate checks. CircuitPython's adafruit_seesaw driver is not proof of a MicroPython port; select the supported runtime or a verified alternative.

Questions to clarify: Which board image, lesson and sensor driver are you following, and is the example MicroPython, CircuitPython or desktop Python?

Limitations: Latest-development documentation can contain unreleased features. No arbitrary pip package or desktop program compatibility is promised.

**card/F12/01 — Pico and Pico W first-generation hardware** · distance 0.2418

Source facts: Original Pico and Pico H use RP2040: two Cortex-M0+ cores up to 133 MHz, 264 KB SRAM, and 2 MB onboard flash. The board exposes 26 multifunction GPIO, including three analogue inputs; functions overlap across pins and must be assigned using the pinout. SRAM is working memory and flash stores firmware/files. Pico W and WH add single-band 2.4 GHz Wi-Fi and Bluetooth hardware. H denotes presoldered headers; W alone does not. On non-wireless Pico the onboard LED connects to GP25; on W it is connected through the radio chip.

Advisor interpretation: For an established RP2040 lesson or known-good controller, this is still a relevant hardware family; choosing a newer board is not automatically better than retaining a supported build. A first LED program does not need Wi-Fi. An online weather fetch does. Select the exact MicroPython board image and the lesson's required driver, and use an appropriate onboard-LED abstraction instead of blindly copying a GP25 example onto a wireless board. Read the external device's signal and supply requirements independently: GPIO is a control interface, not motor power.

Questions to clarify: Does the example specifically target Pico, Pico W, or an RP2040 accessory library?

Limitations: Headline SRAM is not wholly available as a Python heap; radio hardware does not establish Bluetooth support in every runtime.

### source

**source/v2-b-c-sdk/003/01 — The C/C++ SDK** · distance 0.1919

The first program anyone writes when using a new microcontroller is to blink an LED on and off. The Raspberry Pi Pico boards come with a single LED on-board. The LED is connected to GP25 on the board’s microcontroller for Pico and Pico 2, and WL_GPIO0 on the Infineon 43439 wireless chip for Pico W and Pico 2 W.

Your browser does not support the video tag.

You can blink this on and off by,

Download the Blink UF2 file. This file supports all Pico variants.

Push and hold the BOOTSEL button and plug your Pico into the USB port of your Raspberry Pi or other computer.

It mounts as a Mass Storage Device called RPI-RP2 (Pico) or RP2350 (Pico 2).

Drag and drop the Blink UF2 binary onto the RPI-RP2 volume. Pico reboots.

If it works, the on-board LED blinks.

You can see the code for writing your own blink program on Github.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html#blink-an-led)

**source/v2-b-projects/001/01 — Raspberry Pi Pico projects** · distance 0.2331

All news Search the archive RSS feed

To inspire you this #MakerMonday, we’re showcasing just a few of the best Raspberry Pi Pico projects around — from information dashboards, IoT sensors, and LED lighting to robots, drones, musical instruments, and wearables.

If you need a tiny, low-cost microcontroller board with ultra-low power drain to embed in a project, Raspberry Pi Pico is ideal. It comes in several flavours, depending on how much processing power you need and whether you require wireless connectivity. All models feature a couple of bonus features: analogue inputs and PIO (programmable input/output) state machines that can handle some tasks in the background.

[Source section](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

**source/v2-b-examples/003/01 — pico-examples README** · distance 0.2365

App Description Link to prebuilt UF2

hello_serial The obligatory Hello World program for Pico (output over serial version).

hello_usb The obligatory Hello World program for Pico (output over USB version). https://rptl.io/pico-hello-usb

blink Blink a LED on and off. Works on both boards with regular LEDs and boards like Pico W where the LED is connected via the Wi-Fi chip. https://rptl.io/pico-blink

blink_simple Blink a LED on and off. Does not work on boards like Pico W where the LED is connected via the Wi-Fi chip.

picow_blink Blinks the on-board LED on boards like Pico W where the LED is connected via the Wi-Fi chip. http://rptl.io/pico-w-blink

[Source section](https://github.com/raspberrypi/pico-examples/blob/master/README.md)

**source/v2-b-projects/008/01 — Raspberry Pi Pico projects** · distance 0.2451

Gamepad 2.0

Microcontrollers like Pico are ideal for powering a gamepad or other control device. You could try building your own from scratch, but this kit from Kevin McAleer makes it a lot easier and is ideal for controlling robots via Bluetooth or Wi-Fi.

The custom PCB enables you to simply solder a Raspberry Pi Pico W or 2 W onto it, along with eleven tactile switches for two D-pads and three UI buttons. There are also connections for a LiPo battery and an optional mini OLED display. A MicroPython library makes programming easy.

An alternative kit is the Alpakka 1, which is based around an RP2040-powered module.

Macro pad

A macro pad can be a very useful addition to a computer setup, enabling you to easily trigger custom keyboard shortcuts and sequences with the press of a single key.

There are some RP2040/Pico-based macro pad kits available from the likes of Pimoroni and Adafruit. Or you can build your own, like this nine-key example made using a Raspberry Pi Pico, an Arduino Nano R3, some Gateron switches, and a few keycaps. Programmed in CircuitPython, it enables you to record macros to trigger with each key.

Alternatively, you can even build a full keyboard powered by Pico, such as with the pi40 kit.

[Source section](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

**source/v2-b-examples/033/01 — pico-examples README** · distance 0.2481

App Description

status_blink Blink the onboard LED using the status_led API.

color_blink Blink the onboard colored (WS2812) LED using the colored_status_led API if supported by the board.

[Source section](https://github.com/raspberrypi/pico-examples/blob/master/README.md)

**source/v2-b-examples/016/01 — pico-examples README** · distance 0.2481

App Description

hello_7segment Use the GPIOs to drive a seven segment LED display.

hello_gpio_irq Register an interrupt handler to run when a GPIO is toggled.

dht_sensor Use GPIO to bitbang the serial protocol for a DHT temperature/humidity sensor.

See also: blink, blinking an LED attached to a GPIO.

[Source section](https://github.com/raspberrypi/pico-examples/blob/master/README.md)

### linked_source

**source/v2-b-micropython/002/01 — MicroPython on Raspberry Pi Pico** · distance 0.2992

You can program your Pico by connecting it to a computer through USB, then dragging and dropping a file onto it so we’ve put together a downloadable UF2 file to let you install MicroPython more easily.

Your browser does not support the video tag.

Download the correct MicroPython UF2 file for your board:

Pico

Pico W

Pico 2

Pico 2 W

For more information about using Wi-Fi and Bluetooth on Raspberry Pi Pico W-series devices with C/C++ or MicroPython, see Wi-Fi and Bluetooth connectivity on Pico W-series devices.

For more information about supported Bluetooth protocols and profiles, see the Blue Kitchen BTStack Github repository.

Note MicroPython distributions for other RP2040- and RP2350-based boards are available on the MicroPython download page.

To program your device, follow these steps:

Push and hold the BOOTSEL button while connecting your Pico with a USB cable to a computer. Release the BOOTSEL button when your Pico appears as a Mass Storage Device called RPI-RP2 (Pico) or RP2350 (Pico 2).

Drag and drop the MicroPython UF2 file onto the mounted volume. Your Pico reboots. You are now running MicroPython.

Access the REPL through USB Serial.

The Raspberry Pi Pico-series Python SDK book contains step-by-step instructions for connecting to your Pico and programming it in MicroPython using both the command line and the Thonny IDE.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html#drag-and-drop-micropython)

**source/v2-b-micropython/001/01 — MicroPython on Raspberry Pi Pico** · distance 0.3017

MicroPython is a full implementation of the Python 3 programming language that runs directly on embedded hardware like Raspberry Pi Pico. You get an interactive prompt (the REPL) to execute commands immediately through USB Serial, and a built-in filesystem. The Pico port of MicroPython includes modules for accessing low-level chip-specific hardware.

The MicroPython Wiki

The MicroPython Forums

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html#what-is-micropython)

**source/v2-b-c-sdk/003/01 — The C/C++ SDK** · distance 0.1919

The first program anyone writes when using a new microcontroller is to blink an LED on and off. The Raspberry Pi Pico boards come with a single LED on-board. The LED is connected to GP25 on the board’s microcontroller for Pico and Pico 2, and WL_GPIO0 on the Infineon 43439 wireless chip for Pico W and Pico 2 W.

Your browser does not support the video tag.

You can blink this on and off by,

Download the Blink UF2 file. This file supports all Pico variants.

Push and hold the BOOTSEL button and plug your Pico into the USB port of your Raspberry Pi or other computer.

It mounts as a Mass Storage Device called RPI-RP2 (Pico) or RP2350 (Pico 2).

Drag and drop the Blink UF2 binary onto the RPI-RP2 volume. Pico reboots.

If it works, the on-board LED blinks.

You can see the code for writing your own blink program on Github.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html#blink-an-led)

**source/v2-b-c-sdk/002/01 — The C/C++ SDK** · distance 0.3069

Our official C SDK can be used from the command line, or from popular integrated development environments like Visual Studio Code and CLion. To get started, download our C/C++ SDK and examples, and take a look at our getting started documentation. Or for a quick setup see the next section.

You can find documentation around the C/C++ SDK at:

Raspberry Pi Pico C/C++ SDK API documentation

Getting started with Raspberry Pi Pico-series

Wi-Fi and Bluetooth connectivity on Pico W-series devices

Raspberry Pi Pico-series C/C++ SDK

The pico-examples repository

SDK source code is open source and available in the pico-sdk Github repository.

Note

To build applications with the C/C++ SDK for a board other than the Raspberry Pi Pico, pass -DPICO_BOARD=boardname to CMake, where boardname is the name of your board. For example:

To build an application for the Adafruit Feather RP2040, pass -DPICO_BOARD=adafruit_feather_rp2040.

To build an application for Pico W, pass -DPICO_BOARD=pico_w (in addition to -DWIFI_SSID="Your Network" -DWIFI_PASSWORD="Your Password", if you want to connect to a wireless network).

For more information, see the boards/ directory in the Raspberry Pi Pico SDK and the forums.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html#raspberry-pi-pico-cc-sdk)

**source/v2-c-getting-started/001/01 — Getting started with Raspberry Pi** · distance 0.276

A Raspberry Pi device is a compact computer that is commonly used in two main ways: either as a desktop computer or as a headless (remote) computer. For more information about these options, see Set up your Raspberry Pi.

Raspberry Pi devices are available in several series:

Raspberry Pi single-board computers (SBC). Classic or 'flagship' Raspberry Pi devices that you can connect to a monitor, keyboard, and mouse like a desktop computer.

Raspberry Pi Zero. A smaller version of flagship Raspberry Pi devices with fewer USB ports and lower power consumption.

Raspberry Pi keyboard computers. Devices that have the computer built into a keyboard case, designed to be plugged into a monitor and mouse.

Raspberry Pi compute modules. Small system-on-module versions of Raspberry Pi computers designed for industrial and embedded applications.

Raspberry Pi Pico. A microcontroller board that uses Raspberry Pi microcontrollers (RP2040 or RP2350).

This page focuses on flagship SBCs, but much of the information also applies to Raspberry Pi Zero and keyboard computers. For detailed information about the full range of Raspberry Pi computer devices, see Raspberry Pi computer hardware.

[Source section](https://www.raspberrypi.com/documentation/computers/getting-started.html)

**source/v2-c-getting-started/003/01 — Getting started with Raspberry Pi** · distance 0.3254

To function as a computer, your Raspberry Pi requires non-volatile storage containing an operating system (OS) image. This storage is called boot media, and the most common type is a microSD card. Some newer Raspberry Pi models can boot from other media, such as USB Mass Storage, network boot (PXE), and NVMe storage through PCIe.

You must configure your boot media before you assemble your Raspberry Pi, unless you are using a network install on Raspberry Pi 4B, 5, 500, or 500+, in which case you use the Raspberry Pi itself to configure the boot media.

Whichever storage device you choose for your boot media, it must have enough storage and speed to act as a hard-drive that holds your OS image. An OS image is pre-packaged software that, when installed onto your boot image, transforms your Raspberry Pi from a blank board into a working computer.

For step-by-step guidance on configuring the boot media for your Raspberry Pi, see Install an OS onto boot media.

Faster storage devices with higher read and write speeds improve the overall performance of your Raspberry Pi, making it run more smoothly. If you’re unsure which SD card to buy, consider an official Raspberry Pi microSD card. You might also need an SD card reader so that you can connect your microSD card to your computer to install an OS.

An official 128 GB Raspberry Pi microSD card

All models since Raspberry Pi Model B+ have a microSD card slot; these Raspberry Pi devices automatically boot from an inserted microSD card with a valid OS image.

If you have a Raspberry Pi keyboard computer (Raspberry Pi 400, 500, or 500+), or if you have a Raspberry Pi computer as part of a kit, your OS is already configured. You can change your configuration from the Control Centre or using raspi-config from the Terminal. For instructions, see Configuration.

[Source section](https://www.raspberrypi.com/documentation/computers/getting-started.html#boot-media)

**source/v2-b-pico-series/001/01 — Pico microcontroller boards** · distance 0.2495

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html)

**source/v2-b-pico-series/004/01 — Pico microcontroller boards** · distance 0.2695

Raspberry Pi Pico and Pico H offer the following key features:

RP2040 microcontroller chip, including:

Dual-core M0+ processor.

Flexible clock running up to 133 MHz.

264 kB of SRAM.

USB 1.1 controller and PHY with device and host support.

Low-power sleep and dormant modes.

Accurate clock and timer.

Accelerated floating-point libraries.

Temperature sensor.

Eight Programmable I/O (PIO) state machines for custom peripheral support.

Flexible, user-programmable high-speed I/O.

Can emulate interfaces such as SD card and VGA.

Board features:

Drag-and-drop programming using mass storage over USB.

2 MB of on-board flash memory.

26 multi-function GPIO pins. For more information, see Non-wireless board layout.

Debug connector. For more information, see Debug connector (SWD).

Peripheral interfaces:

Two SPI

Two I2C

Two UART

Three 12-bit ADC

16 PWM channels

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features)

**source/v2-b-rp2-quickref/009/01 — Quick reference for the RP2** · distance 0.2737

PIO is useful to build low-level IO interfaces from scratch. See the rp2 module for detailed explanation of the assembly instructions.

Example using PIO to blink an LED at 1Hz:

from machine import Pin import rp2 @rp2.asm_pio(set_init=rp2.PIO.OUT_LOW) def blink_1hz(): # Cycles: 1 + 7 + 32 * (30 + 1) = 1000 set(pins, 1) set(x, 31) [6] label("delay_high") nop() [29] jmp(x_dec, "delay_high") # Cycles: 1 + 7 + 32 * (30 + 1) = 1000 set(pins, 0) set(x, 31) [6] label("delay_low") nop() [29] jmp(x_dec, "delay_low") # Create and start a StateMachine with blink_1hz, outputting on Pin(25) sm = rp2.StateMachine(0, blink_1hz, freq=2000, set_base=Pin(25)) sm.active(1)

[Source section](https://docs.micropython.org/en/latest/rp2/quickref.html)

**source/v2-b-rp2-quickref/002/01 — Quick reference for the RP2** · distance 0.3519

The Raspberry Pi Pico Development Board (image attribution: Raspberry Pi Foundation).

Below is a quick reference for Raspberry Pi RP2xxx boards. If it is your first time working with this board it may be useful to get an overview of the microcontroller:

General information about the RP2xxx port

Getting started with MicroPython on the RP2xxx

[Source section](https://docs.micropython.org/en/latest/rp2/quickref.html)

## pihole-memory

I want a Raspberry Pi for Pi-hole only. Compare memory and runtime requirements and reasons to choose a board without pretending extra RAM improves DNS filtering.

### card

**card/P02/01 — Reuse a Pi 3 as a household DNS filter** · distance 0.1589

Source facts: Pi-hole's prerequisites list 512 MB RAM and 2 GB free disk space, with 4 GB free recommended. The space is what remains for Pi-hole on the installed OS, not the label printed on the card. Maintained Raspberry Pi OS releases are supported. Pi-hole requires a stable address; a DHCP reservation is acceptable. Its post-install instructions require configuring clients to use Pi-hole as DNS: advertise its address through the router's DHCP settings, configure individual clients, or use Pi-hole DHCP if the router's DHCP can be disabled. Installing Pi-hole by itself does not redirect the household's queries. The maintainer FAQ says it cannot reliably remove YouTube in-video ads; DNS cannot selectively distinguish an ad from wanted content on the same domain.

Advisor interpretation: For a household that already has a Pi 3 B, a working supply, Ethernet and a 16 GB microSD, start with reuse for Pi-hole alone. This is a practical recommendation based on the requirement and the owned 1 GB board, not a benchmark or guaranteed household size. Flash a maintained Raspberry Pi OS Lite image, enable SSH in Imager for headless administration, boot on Ethernet and confirm available storage. Reserve its LAN address, follow the official normal installer, select the upstream resolver and retain the displayed administration details. First point one test client at Pi-hole and confirm its requests appear in the query log; then set the router to advertise that DNS address and renew client leases. Treat the count of clients as context rather than an automatic RAM formula: query activity, lists, logging and simultaneous services matter. A new Pi 5 or 16 GB RAM does not solve an inability to change DNS or extend DNS filtering to ads on the same content domain.

Questions to clarify: Can your router advertise a custom DNS server to clients, and are Pi-hole, its lists and logging the only intended workloads?

**card/T03/01 — Separate a documented RAM floor from a suggested working margin** · distance 0.2472

Source facts: Home Assistant's recommended Home Assistant OS route on Pi calls for a Pi 4/5 with at least 2 GB RAM. Pi-hole documents 512 MB RAM. These statements describe different applications and installation paths, not a general rule for every Linux server. Home Assistant Recorder retains state history in a database, and its retention/filter settings affect storage activity.

Advisor interpretation: First list what runs concurrently: Home Assistant core, installed apps, a database, camera processing, voice services, file serving or a desktop. Then separate the publisher's requirement from our proposed margin. A 4 GB Home Assistant shortlist may be justified by owned hardware or the available catalog variant; label that reason explicitly instead of changing the documented 2 GB floor. A Pi 3 B's 1 GB exceeds Pi-hole's stated requirement and supports trying an owned board for Pi-hole alone. A user's measured memory usage is useful when attributed to the user and to that run. Do not multiply a nominal per-device allowance by a count of sensors or cameras to fabricate capacity. Likewise, long file/history storage belongs in the disk plan; it cannot be satisfied by buying RAM.

Questions to clarify: Is this one service, or which additional programs and database/history settings will be active simultaneously?

Limitations: Published minima do not establish latency under load. No workload-specific memory profile, safe camera count or universal headroom percentage is supplied.

**card/P02/02 — Reuse a Pi 3 as a household DNS filter** · distance 0.2521

Limitations: Clients using other DNS services are outside this filtering path. No throughput, latency, saved bandwidth or reliability measurements are supplied. An owned board and card still need a normal boot/setup check.

**card/T02/01 — Choose Pi 4 or Pi 5 from the actual server job** · distance 0.2577

Source facts: Pi 4 has an Arm Cortex-A72 processor, USB 3 and Gigabit Ethernet. Pi 5 uses Cortex-A76 cores and adds a PCIe 2.0 x1 interface. Its PCIe connector needs a suitable adapter for devices such as M.2 storage; a bare Pi is not an NVMe drive enclosure. Pi 5's official cooling options and power requirements are separate parts of a usable sustained-load system. Pi 3 B+ Ethernet is routed over USB 2, with a manufacturer-stated 300 Mbps maximum.

Advisor interpretation: For a simple Samba share or dedicated automation hub, an owned Pi 4 can avoid replacing working power, case and storage arrangements. Prefer a Pi 5 candidate when the project has substantial concurrent CPU work, such as a file server that also runs a long compression task, or explicitly needs its PCIe expansion. That preference is inference from processor/interface capabilities; the manufacturer's general performance comparison cannot supply the duration of this particular job. Choose the OS and application architecture before selecting an exact memory SKU. Add a Pi 5-compatible cooling and power arrangement to the comparison. More RAM within a board family does not create additional Ethernet ports or improve the drive's interface. Explain any unpriced power, storage or cooling implications alongside the board price. This advisor stops at one board choice and does not assemble a basket. An owned board can be a reuse option when its exact variant is known.

Questions to clarify: Optional: what is the main workload you expect to run on this server? You can skip for a general comparison.

Limitations: No matching application benchmark or complete-basket price is available. Do not promise faster end-to-end NAS transfers or compression completion times.

**card/C04/01 — Read an example configuration without turning it into a hardware rule** · distance 0.2634

Source facts: Raspberry Pi's NAS tutorial says it uses a Pi 4 8 GB for its demonstration. The supplies and walkthrough do not publish 8 GB as the minimum for every Samba installation. Home Assistant, separately, explicitly directs the Home Assistant OS installation reader to a Pi 4/5 with at least 2 GB. Pi-hole's prerequisites publish their own 512 MB RAM requirement. These are different kinds of evidence.

Advisor interpretation: When extracting a project, record the demonstrated board, a documented requirement if one is stated, and the reason for our recommendation as separate claims. For two people sharing documents from one USB disk, an owned Pi 4 4 GB is a reasonable trial; label that as our scope-and-reuse judgment. Do not cite the NAS shopping list to insist on 8 GB or claim an 8 GB board guarantees twice the transfer speed. Conversely, do not lower an application's explicit requirements just to fit an offer. Ask about concurrent work, drive, network and budget, then give an installable parts plan. A tutorial is valuable for the software sequence and connections even when its chosen memory variant is unnecessary for the user's narrower task.

Questions to clarify: Is the cited capacity explicitly a requirement, a tested configuration, or simply what the tutorial author used?

Limitations: No universal Samba RAM floor or benchmark for the user's exact file mix is established. A tutorial's age and concrete OS instructions should be distinguished from current installation documentation.

**card/F02/01 — Raspberry Pi 5 compute, memory and connections** · distance 0.2684

Source facts: Raspberry Pi 5 uses a 2.4 GHz quad-core 64-bit Cortex-A76 and VideoCore VII GPU. The checked product page lists 1, 2, 4, 8 and 16 GB LPDDR4X RAM. It exposes Gigabit Ethernet, dual-band 802.11ac Wi-Fi, Bluetooth 5.0, two USB 3 ports and two USB 2 ports. Two micro-HDMI outputs support 4K60 with HDR; the specified HEVC decoder also supports 4K60. Two four-lane MIPI connectors can each serve a camera or display. PCIe 2.0 x1 requires a separate adapter, such as an appropriate M.2 HAT. It also has a microSD slot, 40-pin GPIO header, power button and RTC with an external battery connection.

Advisor interpretation: Choose RAM from the actual application footprint, concurrency and future workload: a desktop and browser need a different allowance from one headless daemon. More RAM cannot add a missing codec accelerator or make every ARM package supported. Budget for a suitable 5 V/5 A USB-C supply, boot storage and active cooling for sustained work. Add the exact PCIe adapter and compatible drive only if needed. Pi 4 cases do not fit Pi 5; camera cables also differ. These are component requirements, not a benchmark or complete kit quote.

Questions to clarify: Which applications run together, what storage and peripherals are connected, and does the budget include power, cooling and adapters?

Limitations: Do not translate the product's generation-level speed claims into task-specific FPS or latency. Manufacturer family options and the September 7 retailer snapshot are separate records.

### source

**source/v2-a-pihole-prerequisites/001/01 — Pi-hole prerequisites** · distance 0.2036

Pi-hole is very lightweight and does not require much processing power

Min. 2GB free space, 4GB recommended

512MB RAM

Info

A Pi-hole branded kit, including everything you need to get started, can be purchased from The Pi Hut, here.

Despite the name, you are not limited to running Pi-hole on a Raspberry Pi. Any hardware that runs one of the supported operating systems will do!

[Source section](https://docs.pi-hole.net/main/prerequisites/#hardware)

**source/v2-a-pihole-post/001/01 — Pi-hole post-install** · distance 0.2466

Once the installer has been run, you will need to configure your router to have DHCP clients use Pi-hole as their DNS server which ensures all devices connected to your network will have content blocked without any further intervention.

If your router does not support setting the DNS server, you can use Pi-hole's built-in DHCP server; just be sure to disable DHCP on your router first (if it has that feature available).

As a last resort, you can manually set each device to use Pi-hole as its DNS server.

[Source section](https://docs.pi-hole.net/main/post-install/#making-your-network-take-advantage-of-pi-hole)

**source/v2-a-pihole-prerequisites/003/01 — Pi-hole prerequisites** · distance 0.2536

The following operating systems are officially supported:

Alpine

Armbian OS

Debian

CentOS Stream

Fedora

Raspberry Pi OS (formerly Raspbian)

Ubuntu

Pi-hole only supports actively maintained versions of these systems.

Info

Pi-hole may be able to install and run on variants of the above, but we cannot test all of them. It's possible that the installation may still fail due to an unsupported configuration or specific OS version.

Also, if you are using an operating system not on this list Pi-hole may not work.

[Source section](https://docs.pi-hole.net/main/prerequisites/#supported-operating-systems)

**source/v2-a-pihole-prerequisites/006/01 — Pi-hole prerequisites** · distance 0.2732

Service Port Protocol Notes

pihole-FTL 53 (DNS) TCP/UDP If you happen to have another DNS server running, such as BIND, you will need to turn it off in order for Pi-hole to respond to DNS queries.

pihole-FTL 67 (DHCP) IPv4 UDP The DHCP server is an optional feature that requires additional ports.

pihole-FTL 547 (DHCPv6) IPv6 UDP The DHCP server is an optional feature that requires additional ports.

pihole-FTL 80 (HTTP) 443 (HTTPS) TCP If you have another webserver already listening on port 80/443, then pihole-FTL will attempt to bind to 8080/8443 instead. If neither of these ports are available, pihole-FTL's webserver will be unavailable until ports are configured manually (see configuration option webserver.port)

pihole-FTL 123 (NTP) UDP The NTP server is an optional feature that requires an additional port.

Info

The use of pihole-FTL on ports 67 or 547 is optional, but required if you use the DHCP functions of Pi-hole. The use of port 123 is required when using pihole-FTL as NTP-Server.

[Source section](https://docs.pi-hole.net/main/prerequisites/#ports)

**source/v2-a-pihole-post/002/01 — Pi-hole post-install** · distance 0.2756

Pi-hole will not be used by the host automatically after installation. To have the host resolve through Pi-hole and your configured blocking lists, you can make the host use Pi-hole as upstream DNS server:

Warning

If your Pi-hole host is using Pi-hole as upstream DNS server and Pi-hole fails, your host loses DNS resolution. This can prevent successful repair attempts, e.g. by pihole -r as it needs a working internet connection.

If your OS uses dhcpcd for network configuration, you can add to your /etc/dhcpcd.conf

static domain_name_servers=127.0.0.1

[Source section](https://docs.pi-hole.net/main/post-install/#making-your-pi-hole-host-use-pi-hole)

**source/v2-a-pihole-prerequisites/007/01 — Pi-hole prerequisites** · distance 0.277

Below are some examples of firewall rules that will need to be set on your Pi-hole server in order to use the functions available. These are only shown as guides, the actual commands used will be found with your distribution's documentation. Because Pi-hole was designed to work inside a local network, the following rules will block the traffic from the Internet for security reasons. 192.168.0.0/16 is the most common local network IP range for home users but it can be different in your case, for example other common local network IPs are 10.0.0.0/8 and 172.16.0.0/12.

Check your local network settings before applying these rules.

[Source section](https://docs.pi-hole.net/main/prerequisites/#firewalls)

### linked_source

**source/v2-a-pihole-prerequisites/001/01 — Pi-hole prerequisites** · distance 0.2036

Pi-hole is very lightweight and does not require much processing power

Min. 2GB free space, 4GB recommended

512MB RAM

Info

A Pi-hole branded kit, including everything you need to get started, can be purchased from The Pi Hut, here.

Despite the name, you are not limited to running Pi-hole on a Raspberry Pi. Any hardware that runs one of the supported operating systems will do!

[Source section](https://docs.pi-hole.net/main/prerequisites/#hardware)

**source/v2-a-pihole-prerequisites/003/01 — Pi-hole prerequisites** · distance 0.2536

The following operating systems are officially supported:

Alpine

Armbian OS

Debian

CentOS Stream

Fedora

Raspberry Pi OS (formerly Raspbian)

Ubuntu

Pi-hole only supports actively maintained versions of these systems.

Info

Pi-hole may be able to install and run on variants of the above, but we cannot test all of them. It's possible that the installation may still fail due to an unsupported configuration or specific OS version.

Also, if you are using an operating system not on this list Pi-hole may not work.

[Source section](https://docs.pi-hole.net/main/prerequisites/#supported-operating-systems)

**source/v2-a-pihole-install/001/01 — Pi-hole installation** · distance 0.3262

Those who want to get started quickly and conveniently may install Pi-hole using the following command:

curl -sSL https://install.pi-hole.net | bash

Info

Piping to bash is a controversial topic, as it prevents you from reading code that is about to run on your system.

If you would prefer to review the code before installation, we provide these alternative installation methods.

[Source section](https://docs.pi-hole.net/main/basic-install/#one-step-automated-install)

**source/v2-a-pihole-install/004/01 — Pi-hole installation** · distance 0.3386

Please refer to the Docker docs section to use the Official Docker Images.

December 13, 2025

Back to top

[Source section](https://docs.pi-hole.net/main/basic-install/#alternative-3-use-docker-to-deploy-pi-hole)

**source/v2-a-pihole-post/001/01 — Pi-hole post-install** · distance 0.2466

Once the installer has been run, you will need to configure your router to have DHCP clients use Pi-hole as their DNS server which ensures all devices connected to your network will have content blocked without any further intervention.

If your router does not support setting the DNS server, you can use Pi-hole's built-in DHCP server; just be sure to disable DHCP on your router first (if it has that feature available).

As a last resort, you can manually set each device to use Pi-hole as its DNS server.

[Source section](https://docs.pi-hole.net/main/post-install/#making-your-network-take-advantage-of-pi-hole)

**source/v2-a-pihole-post/002/01 — Pi-hole post-install** · distance 0.2756

Pi-hole will not be used by the host automatically after installation. To have the host resolve through Pi-hole and your configured blocking lists, you can make the host use Pi-hole as upstream DNS server:

Warning

If your Pi-hole host is using Pi-hole as upstream DNS server and Pi-hole fails, your host loses DNS resolution. This can prevent successful repair attempts, e.g. by pihole -r as it needs a working internet connection.

If your OS uses dhcpcd for network configuration, you can add to your /etc/dhcpcd.conf

static domain_name_servers=127.0.0.1

[Source section](https://docs.pi-hole.net/main/post-install/#making-your-pi-hole-host-use-pi-hole)

**source/v2-a-pihole-video-limits/001/01 — How do I block ads on YouTube?** · distance 0.3657

It's not likely that you'll be able to block in-video ads with Pi-hole. For that, you'll need something like uBlock origin for desktop, or vanced for android (Now defunct), or pay for premium

This thread has been closed as there is not much more discussion to be had around the topic.

[Source section](https://discourse.pi-hole.net/t/how-do-i-block-ads-on-youtube/253)

**source/v2-a-pihole-video-limits/003/01 — How do I block ads on YouTube?** · distance 0.375

Blocking ads on YouTube is hit or miss with Pi-hole. The reason for this is because ads are typically served from the same domain as the video is.

Many users see unique domains in the logs such as r4---sn-vgqs7nez.googlevideo.com and have had some success in blocking these, but there are so many and it's different for different people, so it's not foolproof.

Also, within this thread, you'll find lots of scripts and regexs, which may or may not work for you. Feel free to explore and report your findings on this thread.

Bottom line: blocking YouTube ads is a moving target, and you'll probably have the best luck crafting a complex regex to add to your blocklist.

[Source section](https://discourse.pi-hole.net/t/how-do-i-block-ads-on-youtube/253)

**source/v2-c-getting-started/001/01 — Getting started with Raspberry Pi** · distance 0.2816

A Raspberry Pi device is a compact computer that is commonly used in two main ways: either as a desktop computer or as a headless (remote) computer. For more information about these options, see Set up your Raspberry Pi.

Raspberry Pi devices are available in several series:

Raspberry Pi single-board computers (SBC). Classic or 'flagship' Raspberry Pi devices that you can connect to a monitor, keyboard, and mouse like a desktop computer.

Raspberry Pi Zero. A smaller version of flagship Raspberry Pi devices with fewer USB ports and lower power consumption.

Raspberry Pi keyboard computers. Devices that have the computer built into a keyboard case, designed to be plugged into a monitor and mouse.

Raspberry Pi compute modules. Small system-on-module versions of Raspberry Pi computers designed for industrial and embedded applications.

Raspberry Pi Pico. A microcontroller board that uses Raspberry Pi microcontrollers (RP2040 or RP2350).

This page focuses on flagship SBCs, but much of the information also applies to Raspberry Pi Zero and keyboard computers. For detailed information about the full range of Raspberry Pi computer devices, see Raspberry Pi computer hardware.

[Source section](https://www.raspberrypi.com/documentation/computers/getting-started.html)

**source/v2-c-getting-started/005/01 — Getting started with Raspberry Pi** · distance 0.3096

You can use any SD card with a capacity of less than 2 TB. Cards with capacities above 2 TB aren’t supported because they exceed the limitations of the Master Boot Record (MBR). MBR is a partitioning system used on the SD card that tells your Raspberry Pi where to find the OS so that it can start up.

Some older Raspberry Pi devices can only boot from a boot partition of 256 GB or less. These include:

Raspberry Pi Zero.

The first flagship Raspberry Pi device.

Early Raspberry Pi 2 models with the BCM2836 SoC.

[Source section](https://www.raspberrypi.com/documentation/computers/getting-started.html#maximum-supported-capacity)

**source/v2-a-ha-pi/001/01 — Raspberry Pi installation** · distance 0.2981

We will need a few things to get started with installing Home Assistant.

Raspberry Pi 5 or Raspberry Pi 4 with power supply (make sure to choose a model with at least 2 GB of RAM).

Micro SD Card.

Ideally get one that is Application Class 2. Check for the label A2 on the card. Application Class 2 cards perform better especially on small read and write operations and are better suited to host applications.

Make sure to use a card that provides at least 32 GB.

SD Card reader. This is already part of most laptops, but you can purchase a standalone USB adapter if you don’t have one. The brand doesn’t matter, just pick the cheapest.

Ethernet cable. Required for installation. After installation, Home Assistant can work with Wi-Fi, but an Ethernet connection is more reliable and highly recommended.

Note

Remember to ensure you’re using an appropriate power supply with your Raspberry Pi. Mobile chargers may not be suitable, since some are designed to only provide the full power with that manufacturer’s handsets. USB ports on your computer also will not supply enough power and must not be used.

[Source section](https://www.home-assistant.io/installation/raspberrypi/)

**source/v2-a-ha-pi/008/01 — Raspberry Pi installation** · distance 0.3322

Suggest an edit to this page, or provide/view feedback for this page.

Edit

Provide feedback

View given feedback

[Source section](https://www.home-assistant.io/installation/raspberrypi/)

**source/v2-a-ha-recorder/010/01 — Recorder** · distance 0.3768

Warning

SQLite is the most tested, and newer version of Home Assistant are highly optimized to perform well when using SQLite.

When choosing another option, you should be comfortable in the role of the database administrator, including making backups of the external database.

Here are examples to use with the db_url configuration option.

SQLite

sqlite:////PATH/TO/DB_NAME

MariaDB (omit pymysql)

mysql://user:password@SERVER_IP/DB_NAME?charset=utf8mb4

MariaDB (omit pymysql, using TLS encryption)

mysql://user:password@SERVER_IP/DB_NAME?charset=utf8mb4&ssl_mode=REQUIRED

MariaDB (omit pymysql, Socket)

mysql://user:password@SERVER_IP/DB_NAME?unix_socket=/var/run/mysqld/mysqld.sock&charset=utf8mb4

MySQL

mysql://user:password@SERVER_IP/DB_NAME?charset=utf8mb4

MySQL (using TLS encryption)

mysql://user:password@SERVER_IP/DB_NAME?charset=utf8mb4&ssl_mode=REQUIRED

MySQL (Socket)

mysql://user:password@localhost/DB_NAME?unix_socket=/var/run/mysqld/mysqld.sock&charset=utf8mb4

MariaDB

mysql+pymysql://user:password@SERVER_IP/DB_NAME?charset=utf8mb4

MariaDB (Socket)

mysql+pymysql://user:password@localhost/DB_NAME?unix_socket=/var/run/mysqld/mysqld.sock&charset=utf8mb4

PostgreSQL

postgresql://user:password@SERVER_IP/DB_NAME

PostgreSQL (Socket)

postgresql://@/DB_NAME

PostgreSQL (Custom socket dir)

postgresql://@/DB_NAME?host=/path/to/dir

Note

Some installations of MariaDB/MySQL may require an ALTERNATE_PORT (3rd-party hosting providers or parallel installations) to be added to the SERVER_IP, e.g., mysql://user:password@SERVER_IP:ALTERNATE_PORT/DB_NAME?charset=utf8mb4.

Note

When using a MariaDB or MySQL server, adding +pymysql to the URL will use the pure Python MySQL library, which is slower but may be required if the C MySQL library is not available.

When using the official Docker image, the C MySQL library will always be available. pymysql is most commonly used with venv where the C MySQL library is not installed.

Tip

Unix Socket connections always bring performance advantages over TCP, if the database is on the same host as the recorder instance (that is, localhost).

Note

If you want to use Unix Sockets for PostgreSQL you need to modify the pg_hba.conf. See PostgreSQL

[Source section](https://www.home-assistant.io/integrations/recorder/)

**source/v2-a-ha-recorder/002/01 — Recorder** · distance 0.3797

The Recorder integration is enabled by default as a dependency of the History integration.

Important

This integration constantly saves data. If you use the default configuration, the data will be saved on the media Home Assistant is installed on. In case of Raspberry Pi with an SD card, it might affect your system’s reaction time and life expectancy of the storage medium (the SD card). It is therefore recommended to set the commit_interval to higher value, e.g. 30s, limit the amount of stored data (e.g., by excluding devices) or store the data elsewhere (e.g., another system).

Home Assistant uses SQLAlchemy, which is an Object Relational Mapper (ORM). This makes it possible to use several database solutions.

The supported database solutions are:

MariaDB ≥ 10.3

MySQL ≥ 8.0

PostgreSQL ≥ 12

SQLite ≥ 3.40.1

Although SQLAlchemy supports database solutions in addition to the ones supported by Home Assistant, it will behave differently on different databases, and features relied on by the recorder may work differently, or not at all, in different databases.

The default, and recommended, database engine is SQLite which does not require any configuration. The database is stored in your Home Assistant configuration directory (’/config/’) and is named home-assistant_v2.db.

Caution

Changing database used by the recorder may result in losing your existing history. Migrating data is not supported.

[Source section](https://www.home-assistant.io/integrations/recorder/)

## pico-network

I need a Pico project on a 5 GHz-only wireless network. Which choices are conditional and what must change?

### card

**card/C03/01 — Verify the sensor's Wi-Fi band before choosing its controller** · distance 0.1965

Source facts: Raspberry Pi documents single-band 2.4 GHz Wi-Fi for Pico W/WH and Pico 2 W variants, including versions with headers. More SRAM in Pico 2 W does not change that radio band. Zero W and Zero 2 W also have 2.4 GHz single-band wireless; they are Linux computers, so their software role is different from a Pico. Pi 4/5 have dual-band Wi-Fi.

Advisor interpretation: For a workshop temperature node sending readings to an existing home server, ask about the access point's available bands, whether a separate 2.4 GHz network can reach that server, and whether the board must remain a Pico. A phone using 5 GHz does not itself prove the router is 5-GHz-only; get the actual network constraint. Once the user confirms that only 5 GHz is allowed and excludes a network change, bridge or additional radio, stop recommending Pico variants: there is no onboard-radio match. This is a radio mismatch, not a memory shortage, and no firmware image changes it. If they later relax the constraint, a 2.4 GHz connection can reopen the Pico shortlist; a dual-band Linux board is a different project basket, with boot storage, power and OS work.

Questions to clarify: Is 2.4 GHz available to this sensor and able to reach its destination, or is direct 5 GHz a fixed requirement?

Limitations: These specifications do not establish coverage through walls or compatibility with an unexamined login/captive portal. Do not silently change the network or board-family constraint.

**card/T05/01 — Wireless and fitted headers solve different requirements** · distance 0.238

Source facts: The documented Pico variant matrix separates wireless connectivity from presoldered headers. Pico H and Pico WH have fitted pins; Pico 2 offers explicitly named with-headers versions. W indicates Wi-Fi/Bluetooth, not a solder-free assembly. A retailer bundle containing loose pin strips still needs soldering to make a reliable board-to-breadboard connection. Wireless Pico boards provide 2.4 GHz connectivity rather than 5 GHz-only network access.

Advisor interpretation: Apply these filters independently: required runtime, network, assembly, then saved price/stock. Bare Pico W can be sensible for someone who already solders; it does not satisfy a non-soldering buyer just because it is cheaper or available. Nor does a non-wireless header board satisfy an online data project merely because it fits a breadboard. Identify how the display or sensor connects at both ends: fitted Pico pins do not guarantee that an accessory has headers or a matching cable. Someone learning the onboard LED can start over USB without external headers; the need arises when moving to external components.

Questions to clarify: Do you need online access, and must every external connection work without soldering?

Limitations: No-match conclusions must be limited to the collected offers and their dated stock information; these variant facts do not establish today's inventory.

**card/T07/02 — Compose three meaningful board options and revise from context** · distance 0.2577

Advisor interpretation: Build each comparison from the person’s current project, stated hard constraints and exact catalog variants. First identify technically plausible boards; then compose three different reasons to choose, such as focused embedded learning, compact Linux experimentation and a broader desktop/server platform. These are examples, not fixed price tiers or a requirement to mix Pico and Linux when the task clearly needs one runtime. For a Pi-hole-only request, compare sufficient supported Linux paths and explain when spending on RAM buys room for other services rather than better DNS filtering. For Home Assistant OS, remain within its documented supported platform requirements; do not insert Pico as a host to fill a third slot. For an LED learner, Pico can be the focused firmware path while Linux boards allow other application projects at higher cost and setup effort. Write each card as exact product/variant, best-for label, decisive spec, reason it fits, main trade-off, realistic growth examples, snapshot price and availability. Do not invent growth performance, a future compatibility guarantee or a complete system price. Mark an out-of-stock or constraint-changing candidate conditional and name the condition. When none meets all constraints, state that in the introduction before explaining three real alternatives. A fixed 5 GHz-only Pico request has no direct Pico match; it requires changing network or platform. When the user adds context, preserve it and revise the set: retire unsuitable candidates, update the reasons, and retain a relevant candidate when useful. A lower memory option can remain if a different workload or explicit measurement makes it plausible, but never call it an exact match to a known excessive memory demand. When the user picks, identify only that SKU from the most recent set and stop. Do not rank one option as the system’s winner or infer a purchase from discussion.

**card/F12/01 — Pico and Pico W first-generation hardware** · distance 0.2681

Source facts: Original Pico and Pico H use RP2040: two Cortex-M0+ cores up to 133 MHz, 264 KB SRAM, and 2 MB onboard flash. The board exposes 26 multifunction GPIO, including three analogue inputs; functions overlap across pins and must be assigned using the pinout. SRAM is working memory and flash stores firmware/files. Pico W and WH add single-band 2.4 GHz Wi-Fi and Bluetooth hardware. H denotes presoldered headers; W alone does not. On non-wireless Pico the onboard LED connects to GP25; on W it is connected through the radio chip.

Advisor interpretation: For an established RP2040 lesson or known-good controller, this is still a relevant hardware family; choosing a newer board is not automatically better than retaining a supported build. A first LED program does not need Wi-Fi. An online weather fetch does. Select the exact MicroPython board image and the lesson's required driver, and use an appropriate onboard-LED abstraction instead of blindly copying a GP25 example onto a wireless board. Read the external device's signal and supply requirements independently: GPIO is a control interface, not motor power.

Questions to clarify: Does the example specifically target Pico, Pico W, or an RP2040 accessory library?

Limitations: Headline SRAM is not wholly available as a Python heap; radio hardware does not establish Bluetooth support in every runtime.

**card/C01/01 — A Pico peripheral cannot replace a required Linux host** · distance 0.2849

Source facts: Official Pico documentation says these microcontrollers are flashed with firmware and do not run Linux. Having Wi-Fi, USB, more flash or 520 KB SRAM does not change that execution environment. Raspberry Pi computer setup instead includes an operating-system image and appropriate storage/power.

Advisor interpretation: When a requirement names a Linux desktop, Chromium, Home Assistant OS or a conventional Linux camera application, reject Pico for that hosting role. Explain the constraint in the user's project: a Pico can switch a motor driver or report soil readings, while a separate compatible host runs the browser or automation server. Do not buy a second device reflexively; a small offline watering controller or firmware weather display may already accomplish the job without any Linux dependency. Ask whether a named software requirement is fixed or whether an embedded implementation is acceptable. If it is fixed, carry it through later budget comparisons rather than suggesting a cheaper microcontroller that cannot execute it. If the user changes the requirement to local sensors and simple rules, reevaluate the runtime before selecting the board.

Questions to clarify: Is the Linux application essential, or is the intended behaviour what matters?

Limitations: This device-class exclusion is not a current installation guide for Home Assistant or a benchmark for a particular Linux Pi. Consult the selected host application's own requirements.

**card/P05/01 — A small online weather display built around Pico W** · distance 0.3044

Source facts: Raspberry Pi's project collection links Pete Cornish's Pico Weather Dashboard. Its README names Pico W, a Waveshare 2.13-inch e-Paper HAT, MicroPython and an OpenWeather API key. Setup starts by copying config.txt.example to config.txt. The configuration includes Wi-Fi credentials, latitude/longitude, API key, refresh interval, cache interval and small/large display choice. The implementation reviewed calls OpenWeather One Call 3.0; therefore an unspecified weather-service account is not evidence of access to the endpoint this code uses. The example configuration has separate refresh_mins and cache_mins values, so changing display refresh does not necessarily mean a fresh network request every time.

Advisor interpretation: Use this as a concrete baseline when the user wants a small, periodically updated forecast without a web browser. Identify the exact display revision and its driver before buying: a 2.13-inch label alone does not establish controller, pinout or library compatibility. Budget for the display, connections/header work, data-capable Micro USB cable, USB power and stand/enclosure as well as the board. A Raspberry Pi 40-pin HAT connector should not be assumed to plug straight into a Pico.

Suggested build sequence: load Pico W MicroPython, verify the USB REPL, run the selected display's own test, confirm network association, then fetch and print a weather result before integrating layout and periodic refresh. Copy the current project's required driver and asset directories, not merely an old list of Python filenames. Start with USB power so battery power adds no extra unknown during display/API integration. Show a last-update time as an advisor design choice so an old e-paper image is not mistaken for fresh data. A Pico 2 W is an alternative after verifying the selected runtime and display driver; extra SRAM is useful only if the measured application needs it.

Questions to clarify: Do you want local readings or an online forecast, which exact display revision do you own, and what Wi-Fi and service access are available?

### source

**source/v2-b-pico-series/017/01 — Pico microcontroller boards** · distance 0.2923

Wireless Raspberry Pi Pico models use the Infineon CYW43439 wireless chip, connected to the on-board microcontroller through an SPI interface operating at up to 33 MHz. Wireless Raspberry Pi Pico models also feature an on-board antenna licensed from ABRACON (formerly ProAnt).

Because this wireless subsystem shares some of the pins, some interface signals are multiplexed with other board functions.

The SPI clock line (CLK) is shared with the VSYS voltage monitor, and so the ADC can only read VSYS when no SPI transaction is in progress.

The Infineon CYW43439 DIN/OUT and IRQ signals share a pin, so you can only check for interrupt requests (IRQ) when no SPI transaction is in progress.

For optimal wireless performance, keep the antenna space free. Placing metal near or under the antenna can significantly reduce signal gain and bandwidth; grounded metal placed along the sides of the antenna can improve the antenna’s bandwidth.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless-hardware-and-antenna)

**source/v2-b-pico-series/007/01 — Pico microcontroller boards** · distance 0.3041

Raspberry Pi Pico W and Pico WH offer the same key features as Raspberry Pi Pico and Pico H, but with added wireless functionality. Specifically, Raspberry Pi Pico W and Pico WH offer the following key features:

RP2040 microcontroller chip, including:

Dual-core M0+ processor.

Flexible clock running up to 133 MHz.

264 kB of SRAM.

USB 1.1 controller and PHY with device and host support.

Low-power sleep and dormant modes.

Accurate clock and timer.

Accelerated floating-point libraries.

Temperature sensor.

Eight Programmable I/O (PIO) state machines for custom peripheral support.

Flexible, user-programmable high-speed I/O.

Can emulate interfaces such as SD card and VGA.

Board features:

Drag-and-drop programming using mass storage over USB.

2 MB of on-board flash memory.

26 multi-function GPIO pins. For more information, see Wireless board layout.

Debug connector. For more information, see Debug connector (SWD).

Peripheral interfaces:

Two SPI

Two I2C

Two UART

Three 12-bit ADC

16 PWM channels

Wireless connectivity:

Wi-Fi (802.11n):

Single-band (2.4 GHz).

WPA3, a modern security protocol for wireless connectivity.

Soft access point for broadcasting a Wi-Fi network, supporting up to four clients.

Bluetooth 5.2:

Support for Bluetooth Low Energy (BLE) Central and Peripheral roles.

Support for Bluetooth Classic.

For more information about the wireless hardware and functionality of Raspberry Pi Pico W and Pico WH, see Wireless models.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-2)

**source/v2-b-projects/001/01 — Raspberry Pi Pico projects** · distance 0.3045

All news Search the archive RSS feed

To inspire you this #MakerMonday, we’re showcasing just a few of the best Raspberry Pi Pico projects around — from information dashboards, IoT sensors, and LED lighting to robots, drones, musical instruments, and wearables.

If you need a tiny, low-cost microcontroller board with ultra-low power drain to embed in a project, Raspberry Pi Pico is ideal. It comes in several flavours, depending on how much processing power you need and whether you require wireless connectivity. All models feature a couple of bonus features: analogue inputs and PIO (programmable input/output) state machines that can handle some tasks in the background.

[Source section](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

**source/v2-b-pico-series/001/01 — Pico microcontroller boards** · distance 0.3133

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html)

**source/v2-b-projects/002/01 — Raspberry Pi Pico projects** · distance 0.314

Simple weather dashboard

With its wireless connectivity, Raspberry Pi Pico W (or 2 W) can retrieve information from the World Wide Web, such as the current weather conditions. A weather dashboard is a popular Pico project, and Pete Cornish’s simple example is easy to replicate. All you need is a Pico W and a small screen to show the info — he’s used a Waveshare 2.13-inch e-ink display.

To connect Pico W to the web, you’ll need to add your wireless router’s name and password to a config file. In this example, the latter also contains the latitude and longitude of set a location for local weather info. To fetch data, you’ll usually need to obtain a key for the API of whatever online database you’re using — in this case, OpenWeatherMap.

Inky Dashboard

As showcased in issue 152 of Raspberry Pi Official Magazine, Jaeheon Shim’s Inky Dashboard features a calendar and a to-do list. It runs on a Raspberry Pi Pico–powered 7.3-inch Inky Frame colour e-ink display. Since the calendar layout uses the LVGL graphics library, modifying the code to work with other e-ink displays shouldn’t be too difficult.

Calendar data is fetched from iCal, but it can work with other services such as Google Calendar or Microsoft Outlook. Since Pico W can’t handle this directly, it fetches data via a server running on a computer or hosted in the cloud. As Pico W only fetches data every 30 minutes or so, going into a deep sleep in between, it’s a very power-efficient project.

[Source section](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

**source/v2-b-pico-series/016/01 — Pico microcontroller boards** · distance 0.3187

Wireless Raspberry Pi Pico models (Raspberry Pi Pico W, Pico WH, Pico 2 W, and Pico 2 W with headers) integrate Wi-Fi and Bluetooth connectivity directly into the board, making them suitable for connected and IoT applications, without requiring external radio modules.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless_models)

### linked_source

**source/v2-b-pico-series/017/01 — Pico microcontroller boards** · distance 0.2923

Wireless Raspberry Pi Pico models use the Infineon CYW43439 wireless chip, connected to the on-board microcontroller through an SPI interface operating at up to 33 MHz. Wireless Raspberry Pi Pico models also feature an on-board antenna licensed from ABRACON (formerly ProAnt).

Because this wireless subsystem shares some of the pins, some interface signals are multiplexed with other board functions.

The SPI clock line (CLK) is shared with the VSYS voltage monitor, and so the ADC can only read VSYS when no SPI transaction is in progress.

The Infineon CYW43439 DIN/OUT and IRQ signals share a pin, so you can only check for interrupt requests (IRQ) when no SPI transaction is in progress.

For optimal wireless performance, keep the antenna space free. Placing metal near or under the antenna can significantly reduce signal gain and bandwidth; grounded metal placed along the sides of the antenna can improve the antenna’s bandwidth.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless-hardware-and-antenna)

**source/v2-b-pico-series/007/01 — Pico microcontroller boards** · distance 0.3041

Raspberry Pi Pico W and Pico WH offer the same key features as Raspberry Pi Pico and Pico H, but with added wireless functionality. Specifically, Raspberry Pi Pico W and Pico WH offer the following key features:

RP2040 microcontroller chip, including:

Dual-core M0+ processor.

Flexible clock running up to 133 MHz.

264 kB of SRAM.

USB 1.1 controller and PHY with device and host support.

Low-power sleep and dormant modes.

Accurate clock and timer.

Accelerated floating-point libraries.

Temperature sensor.

Eight Programmable I/O (PIO) state machines for custom peripheral support.

Flexible, user-programmable high-speed I/O.

Can emulate interfaces such as SD card and VGA.

Board features:

Drag-and-drop programming using mass storage over USB.

2 MB of on-board flash memory.

26 multi-function GPIO pins. For more information, see Wireless board layout.

Debug connector. For more information, see Debug connector (SWD).

Peripheral interfaces:

Two SPI

Two I2C

Two UART

Three 12-bit ADC

16 PWM channels

Wireless connectivity:

Wi-Fi (802.11n):

Single-band (2.4 GHz).

WPA3, a modern security protocol for wireless connectivity.

Soft access point for broadcasting a Wi-Fi network, supporting up to four clients.

Bluetooth 5.2:

Support for Bluetooth Low Energy (BLE) Central and Peripheral roles.

Support for Bluetooth Classic.

For more information about the wireless hardware and functionality of Raspberry Pi Pico W and Pico WH, see Wireless models.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-2)

**source/v2-c-hardware/006/01 — Raspberry Pi computer hardware** · distance 0.3259

The first generation of Raspberry Pi Pico that include the H suffix have header pins pre-soldered to the GPIO header. Raspberry Pi Pico 2 specifies with headers instead of using the H suffix. Models that lack the H or with headers suffix don’t come with header pins attached to the GPIO header; the user must solder pins manually or attach a third-party pin kit.

Raspberry Pi Pico boards that include the W suffix come with wireless connectivity.

Model SoC Memory Storage GPIO Wireless Connectivity

Raspberry Pi Pico

RP2040

264 kB

2 MB

two 20-pin GPIO headers (unpopulated)

none

Raspberry Pi Pico H

RP2040

264 kB

2 MB

two 20-pin GPIO headers

none

Raspberry Pi Pico W

RP2040

264 kB

2 MB

two 20-pin GPIO headers (unpopulated)

2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s)

Bluetooth 5.2, Bluetooth Low Energy (BLE)

Raspberry Pi Pico WH

RP2040

264 kB

2 MB

two 20-pin GPIO headers

2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s)

Bluetooth 5.2, Bluetooth Low Energy (BLE)

Raspberry Pi Pico 2

RP2350

520 kB

4 MB

two 20-pin GPIO headers (unpopulated)

none

Raspberry Pi Pico 2 W

RP2350

520 kB

4 MB

two 20-pin GPIO headers (unpopulated)

2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s)

Bluetooth 5.2, Bluetooth Low Energy (BLE)

Raspberry Pi Pico 2 with headers

RP2350

520 kB

4 MB

two 20-pin GPIO headers (unpopulated)

none

Raspberry Pi Pico 2 W with headers

RP2350

520 kB

4 MB

two 20-pin GPIO headers (unpopulated)

2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s)

Bluetooth 5.2, Bluetooth Low Energy (BLE)

For more information about Raspberry Pi Pico models, see the Pico documentation.

[Source section](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#pico-series)

**source/v2-c-hardware/004/01 — Raspberry Pi computer hardware** · distance 0.3983

The first generation of Raspberry Pi Zero that include the H suffix have header pins pre-soldered to the GPIO header. Raspberry Pi Zero 2 specifies with headers instead of using the H suffix. Models that lack the H or with headers suffix don’t come with header pins attached to the GPIO header; the user must solder pins manually or attach a third-party pin kit.

Raspberry Pi Zero boards that include the W suffix come with wireless connectivity. Aside from wireless, all Zero models have the following connectivity:

A microSD card slot

A mini HDMI port

2 × micro-USB ports (one for input power, one for external devices)

Since version 1.3 of the original Zero, all Zero models also include a mini 22-pin, 0.5 mm (fine) pitch, 11.5 mm width, CSI (camera) port.

Model SoC Memory GPIO Wireless Connectivity

Raspberry Pi Zero

BCM2835

512 MB

40-pin GPIO header (unpopulated)

none

Raspberry Pi Zero W

BCM2835

512 MB

40-pin GPIO header (unpopulated)

2.4 GHz single-band 802.11n Wi-Fi (35 Mb/s)

Bluetooth 4.0, Bluetooth Low Energy (BLE)

Raspberry Pi Zero WH

BCM2835

512 MB

40-pin GPIO header

2.4 GHz single-band 802.11n Wi-Fi (35 Mb/s)

Bluetooth 4.0, Bluetooth Low Energy (BLE)

Raspberry Pi Zero 2 W

RP3A0

512 MB

40-pin GPIO header (unpopulated)

2.4 GHz single-band 802.11n Wi-Fi (35 Mb/s)

Bluetooth 4.2, Bluetooth Low Energy (BLE)

Raspberry Pi Zero 2 W with headers

RP3A0

512 MB

40-pin GPIO header

2.4 GHz single-band 802.11n Wi-Fi (35 Mb/s)

Bluetooth 4.2, Bluetooth Low Energy (BLE)

[Source section](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#zero-series)

**source/v2-c-zero2/001/01 — Raspberry Pi Zero 2 W** · distance 0.4243

Buy a Raspberry Pi Zero 2 W – Raspberry PiRaspberry Pi For industry For home Hardware Software Documentation News Forums Foundation Contact Tech specsBuy now Raspberry Pi Zero 2 W Tech specsBuy now Just as small. Five times as fast. At the heart of Raspberry Pi Zero 2 W is RP3A0, a custom-built system-in-package designed by Raspberry Pi in the UK. With a quad-core 64-bit ARM Cortex-A53 processor clocked at 1GHz and 512MB of SDRAM, Zero 2 is up to five times as fast as the original Raspberry Pi Zero. Wireless LAN is built into a shielded enclosure with improved RF compliance, giving you more flexibility when designing with Raspberry Pi Zero 2 W. All in the same tiny 65mm × 30mm form factor. Little genius Raspberry Pi Zero 2 W is perfect for a range of smart home applications and other IoT projects. From security cameras to Bluetooth speakers, Zero 2 W has the tiny form factor and impressive power that make it an ideal computer for your projects. Explore projects Making connections Like the original Raspberry Pi Zero, Raspberry Pi Zero 2 W features a mini HDMI port, a micro USB port, and a micro USB power port. Raspberry Pi offers a wide range of high-quality, low-cost cables and adapters to get you up and running on your Raspberry Pi Zero 2 W. Cables and adapters We’ve got the power The official Raspberry Pi Micro USB Power Supply is designed to be the most reliable source of power for your Raspberry Pi Zero 2 W. It is also compatible with any other Raspberry Pi that features a micro USB connector. Micro USB power supply Specification 1GHz quad-core 64-bit Arm Cortex-A53 CPU 512MB SDRAM 2.4GHz 802.11 b/g/n wireless LAN Bluetooth 4.2, Bluetooth Low Energy (BLE), onboard antenna Mini HDMI® port and micro USB On-The-Go (OTG) port microSD card slot CSI-2 camera connector HAT-compatible 40-pin header footprint (unpopulated) H.264, MPEG-4

[Source section](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/)

**source/v2-c-zero2/001/02 — Raspberry Pi Zero 2 W** · distance 0.4356

Arm Cortex-A53 CPU 512MB SDRAM 2.4GHz 802.11 b/g/n wireless LAN Bluetooth 4.2, Bluetooth Low Energy (BLE), onboard antenna Mini HDMI® port and micro USB On-The-Go (OTG) port microSD card slot CSI-2 camera connector HAT-compatible 40-pin header footprint (unpopulated) H.264, MPEG-4 decode (1080p30); H.264 encode (1080p30) OpenGL ES 1.1, 2.0 graphics Micro USB power Composite video and reset pins via solder test points 65mm x 30mm Documents Getting started guide Raspberry Pi Zero 2 W product brief Compliance Raspberry Pi Zero 2 W has undergone extensive compliance testing and meets a number of regional and international standards. View and download relevant certificates and conformity documents. If you require any further information regarding compliance, please contact us at [email protected] The terms HDMI®, HDMI High-Definition Multimedia Interface, and the HDMI Logo are trademarks or registered trademarks of HDMI Licensing Administrator, Inc. Obsolescence Raspberry Pi Zero 2 W will remain in production until at least January 2030 Buy Raspberry Pi Zero 2 W JavaScript is required to find your local resellers. Please enable JavaScript and refresh the page. Select a model:Raspberry Pi Zero 2 WRaspberry Pi Zero 2 W with headersRegion:Rest of the world Related products Raspberry Pi 12.5W Micro USB Power Supply The official and recommended micro USB power supply for all micro USB-powered Raspberry Pi computers More infoMini HDMI® to HDMI® Cable The official Raspberry Pi Mini HDMI C/Male to HDMI A/Male cable designed for use with Raspberry Pi Zero computers More infoMini HDMI Male to HDMI Female Adapter The official Raspberry Pi Mini HDMI C/Male to HDMI A/Female adapter designed for use with Raspberry Pi Zero computers More infoMicro USB/Male to USB A/Female cable The official Raspberry Pi Micro USB/Male to USB A/Female cable designed for use with Raspberry Pi Zero computers More infoUSB A/Male to Micro USB/Male cable The official Raspberry Pi USB A/Male to Micro USB/Male cable More infoView all products → Follow us Sign up to newsletter

[Source section](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/)

**source/v2-c-pi4/001/01 — Raspberry Pi 4 Model B specifications** · distance 0.4838

Raspberry Pi 4 Model B specifications – Raspberry PiRaspberry Pi For industry For home Hardware Software Documentation News Forums Foundation Contact ← OverviewBuy now Raspberry Pi 4 Tech Specs ← OverviewBuy now Specifications Broadcom BCM2711, Quad core Cortex-A72 (ARM v8) 64-bit SoC @ 1.8GHz 1GB, 2GB, 3GB, 4GB or 8GB LPDDR4-3200 SDRAM (depending on model) 2.4 GHz and 5.0 GHz IEEE 802.11ac wireless, Bluetooth 5.0, BLE Gigabit Ethernet 2 USB 3.0 ports; 2 USB 2.0 ports. Raspberry Pi standard 40 pin GPIO header (fully backwards compatible with previous boards) 2 × micro-HDMI® ports (up to 4kp60 supported) 2-lane MIPI DSI display port 2-lane MIPI CSI camera port 4-pole stereo audio and composite video port H.265 (4kp60 decode), H264 (1080p60 decode, 1080p30 encode) OpenGL ES 3.1, Vulkan 1.0 Micro-SD card slot for loading operating system and data storage 5V DC via USB-C connector (minimum 3A*) 5V DC via GPIO header (minimum 3A*) Power over Ethernet (PoE) enabled (requires separate PoE HAT) Operating temperature: 0 – 50 degrees C ambient * A good quality 2.5A power supply can be used if downstream USB peripherals consume less than 500mA in total. Documents Raspberry Pi 4 Model B product brief Raspberry Pi 4 Model B schematic diagrams Raspberry Pi 4 Model B mechanical drawing Documentation including hardware and configuration Notices All product change notices (PCNs) for Raspberry Pi 4 Model B can be found here. Software & OS Raspberry Pi OS (previously called Raspbian) is the recommended operating system for normal use on a Raspberry Pi. Raspberry Pi Imager is the quick and easy way to install Raspberry Pi OS and other operating systems to a microSD card, ready to use with your Raspberry Pi. Find help with installing Raspberry Pi OS on your Raspberry Pi in our online Getting started guide. You can browse basic examples to help you get started with some of the software available in Raspberry Pi OS, find more

[Source section](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

**source/v2-c-pi4/001/02 — Raspberry Pi 4 Model B specifications** · distance 0.4912

Pi. Find help with installing Raspberry Pi OS on your Raspberry Pi in our online Getting started guide. You can browse basic examples to help you get started with some of the software available in Raspberry Pi OS, find more detail about Raspberry Pi OS, or read information on fundamental Linux usage and commands for navigating the Raspberry Pi and managing its file system and users. Compliance The Raspberry Pi 4 has undergone extensive compliance testing and meets a number of regional and international standards. View and download relevant certificates and conformity documents. The Adopted Trademarks HDMI®, HDMI High-Definition Multimedia Interface, and the HDMI Logo are trademarks or registered trademarks of HDMI Licensing Administrator, Inc. in the United States and other countries. If you require any further information regarding compliance, please contact us at [email protected] Obsolescence Statement Raspberry Pi 4 Model B will remain in production until at least January 2034 Buy Raspberry Pi 4 Model B JavaScript is required to find your local resellers. Please enable JavaScript and refresh the page. Select a model:1GB RAM2GB RAM3GB RAM4GB RAM8GB RAMRegion:Rest of the world Add-ons for your Raspberry Pi 4 Raspberry Pi 4 Desktop Kit Full desktop computer kit - just connect to HDMI display(s) More infoRaspberry Pi 15W USB-C Power Supply Our recommended power supply for Raspberry Pi 4 and Raspberry Pi 400 More infoRaspberry Pi 4 Case Designed by Raspberry Pi for Raspberry Pi 4 More infoMicro HDMI® to HDMI® Cable The official Raspberry Pi micro HDMI to standard HDMI (A/M) cable More infoView all products → Follow us Sign up to newsletter X Threads TikTok YouTube Instagram LinkedIn Facebook About Raspberry Pi News Investor relations Contact us Trademark About us Our Approved Resellers Jobs Accessibility Sustainability Modern slavery statement Site use terms and conditions Acceptable use Cookies Licensing Terms and conditions of sale Privacy Security Verify our bank details For home Raspberry Pi for home Tutorials For

[Source section](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

**source/v2-c-pi5/010/01 — Raspberry Pi 5 specifications and accessory FAQs** · distance 0.4131

Broadcom BCM2712 2.4GHz quad-core 64-bit Arm Cortex-A76 CPU, with cryptography extensions, 512KB per-core L2 caches and a 2MB shared L3 cache

VideoCore VII GPU, supporting OpenGL ES 3.1, Vulkan 1.3

Dual 4Kp60 HDMI® display output with HDR support

4Kp60 HEVC decoder

LPDDR4X-4267 SDRAM (1GB, 2GB, 4GB, 8GB, and 16GB)

Dual-band 802.11ac Wi-Fi®

Bluetooth 5.0 / Bluetooth Low Energy (BLE)

microSD card slot, with support for high-speed SDR104 mode

2 × USB 3.0 ports, supporting simultaneous 5Gbps operation

2 × USB 2.0 ports

Gigabit Ethernet, with PoE+ support (requires separate PoE+ HAT)

2 × 4-lane MIPI camera/display transceivers

PCIe 2.0 x1 interface for fast peripherals (requires separate M.2 HAT or other adapter)

5V/5A DC power via USB-C, with Power Delivery support

Raspberry Pi standard 40-pin header

Real-time clock (RTC), powered from external battery

Power button

[Source section](https://www.raspberrypi.com/products/raspberry-pi-5/#specification)

**source/v2-c-pi5/005/01 — Raspberry Pi 5 specifications and accessory FAQs** · distance 0.4162

Raspberry Pi 5 features the Broadcom BCM2712 quad-core Arm Cortex A76 processor @ 2.4GHz, making it up to three times faster than the previous generation. With RAM variants up to 16GB, this is the fastest, smoothest Raspberry Pi experience yet.

[Source section](https://www.raspberrypi.com/products/raspberry-pi-5/#soc-heading)

**source/v2-b-c-sdk/005/02 — The C/C++ SDK** · distance 0.3576

Doing so sets up various compiler defines (for example, default pin numbers for UART and other hardware) and in certain cases also enables the use of additional libraries (for example, wireless support when building for PICO_BOARD=pico_w) which cannot be built without a board which provides the requisite functionality.

For a list of boards defined in the SDK itself, look in this directory which has a header for each named board.

Make your target from the build directory you created.

Copy to Clipboard

$ make hello_world

You now have hello_world.elf to load by using a debugger, or hello_world.uf2 that can be installed and run on your Raspberry Pi Pico through drag and drop.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html#quick-start-your-own-project)

**source/v2-b-c-sdk/002/01 — The C/C++ SDK** · distance 0.3639

Our official C SDK can be used from the command line, or from popular integrated development environments like Visual Studio Code and CLion. To get started, download our C/C++ SDK and examples, and take a look at our getting started documentation. Or for a quick setup see the next section.

You can find documentation around the C/C++ SDK at:

Raspberry Pi Pico C/C++ SDK API documentation

Getting started with Raspberry Pi Pico-series

Wi-Fi and Bluetooth connectivity on Pico W-series devices

Raspberry Pi Pico-series C/C++ SDK

The pico-examples repository

SDK source code is open source and available in the pico-sdk Github repository.

Note

To build applications with the C/C++ SDK for a board other than the Raspberry Pi Pico, pass -DPICO_BOARD=boardname to CMake, where boardname is the name of your board. For example:

To build an application for the Adafruit Feather RP2040, pass -DPICO_BOARD=adafruit_feather_rp2040.

To build an application for Pico W, pass -DPICO_BOARD=pico_w (in addition to -DWIFI_SSID="Your Network" -DWIFI_PASSWORD="Your Password", if you want to connect to a wireless network).

For more information, see the boards/ directory in the Raspberry Pi Pico SDK and the forums.

[Source section](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html#raspberry-pi-pico-cc-sdk)
