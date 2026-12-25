# Source-only retrieval demonstration

Actual local Nomic/Chroma results for each answered and skipped branch. No answer model or training was run. Similarity is not proof that an answer is supported.

## JT01-A

I'm shopping for a Pi or Pico and the names are confusing. What should I buy?
Mostly buttons and sensors; I already have a laptop.

### source/J-S01/004/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features) · cosine distance 0.2826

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

### source/J-S01/001/01 · page_text

[Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) · cosine distance 0.2885

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

### source/J-S01/007/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-2) · cosine distance 0.2907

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

### source/J-S03/001/01 · page_text

[Raspberry Pi computer hardware / Introduction](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#introduction) · cosine distance 0.3023

Raspberry Pi makes computers in several different series:

Single-board computers (SBCs). The flagship Raspberry Pi series offers high-performance hardware, a full Linux operating system, and a variety of common ports in a form factor roughly the size of a credit card.

Keyboard computers (X00). Raspberry Pi keyboard computers combine SBC hardware, a full Linux operating system, and common ports inside a compact keyboard case.

Zero. Small and affordable models in a minimal form factor that provide a full Linux operating system and essential ports with low power consumption.

Compute Module (CM). Boards designed for embedded and industrial applications that provide the same hardware as flagship SBCs but in a smaller form factor with no on-board connectors. Instead, they connect to a separate baseboard that supplies the necessary ports and pins.

Pico (microcontroller boards). Small and versatile microcontroller boards that don’t run Linux. Instead of removable storage, programs are flashed directly onto on-board memory. Pico microcontrollers are ideal for real-time control and lightweight embedded projects.

### source/J-S03/006/01 · page_text

[Raspberry Pi computer hardware / Introduction / Pico microcontroller boards](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#pico-series) · cosine distance 0.3055

The first generation of Raspberry Pi Pico that include the H suffix have header pins pre-soldered to the GPIO header. Raspberry Pi Pico 2 specifies with headers instead of using the H suffix. Models that lack the H or with headers suffix don’t come with header pins attached to the GPIO header; the user must solder pins manually or attach a third-party pin kit.

Raspberry Pi Pico boards that include the W suffix come with wireless connectivity.

Model: Raspberry Pi Pico; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico H; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers; Wireless Connectivity: none

Model: Raspberry Pi Pico W; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico WH; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers; Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico 2; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico 2 W; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico 2 with headers; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico 2 W with headers; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

For more information about Raspberry Pi Pico models, see the Pico documentation.

### source/J-S01/002/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#pico1) · cosine distance 0.3057

The first generation of Raspberry Pi Pico is based on the RP2040 microcontroller chip. It comes in four variants, listed in Table 1. For more detail about the variants, see Non-wireless Raspberry Pi Pico boards (Raspberry Pi Pico and Pico H) and Wireless Raspberry Pi Pico boards (Raspberry Pi Pico W and Pico WH).

: Raspberry Pi Pico; Wireless: No; Headers: No

: Raspberry Pi Pico H; Wireless: No; Headers: Yes (presoldered)

: Raspberry Pi Pico W; Wireless: Yes (Wi-Fi and Bluetooth); Headers: No

: Raspberry Pi Pico WH; Wireless: Yes (Wi-Fi and Bluetooth); Headers: Yes (presoldered)

Figure 1 provides a visual reference for the four Raspberry Pi Pico variants as seen from the top. Visually, these variants differ most obviously based on:

The presence or absence of a wireless component.

The presence or absence of presoldered header pins.

The location and type of Serial Wire Debug (SWD) interface.

For more information about these differences, see Non-wireless Raspberry Pi Pico boards and Wireless Raspberry Pi Pico boards.

The four Raspberry Pi Pico variants; from left to right: Raspberry Pi Pico, Raspberry Pi Pico H, Raspberry Pi Pico W, and Raspberry Pi Pico WH

## JT01-S

I'm shopping for a Pi or Pico and the names are confusing. What should I buy?
Skip for now—show me the options.

### source/J-S01/001/01 · page_text

[Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) · cosine distance 0.3136

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

### source/J-S01/002/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#pico1) · cosine distance 0.3287

The first generation of Raspberry Pi Pico is based on the RP2040 microcontroller chip. It comes in four variants, listed in Table 1. For more detail about the variants, see Non-wireless Raspberry Pi Pico boards (Raspberry Pi Pico and Pico H) and Wireless Raspberry Pi Pico boards (Raspberry Pi Pico W and Pico WH).

: Raspberry Pi Pico; Wireless: No; Headers: No

: Raspberry Pi Pico H; Wireless: No; Headers: Yes (presoldered)

: Raspberry Pi Pico W; Wireless: Yes (Wi-Fi and Bluetooth); Headers: No

: Raspberry Pi Pico WH; Wireless: Yes (Wi-Fi and Bluetooth); Headers: Yes (presoldered)

Figure 1 provides a visual reference for the four Raspberry Pi Pico variants as seen from the top. Visually, these variants differ most obviously based on:

The presence or absence of a wireless component.

The presence or absence of presoldered header pins.

The location and type of Serial Wire Debug (SWD) interface.

For more information about these differences, see Non-wireless Raspberry Pi Pico boards and Wireless Raspberry Pi Pico boards.

The four Raspberry Pi Pico variants; from left to right: Raspberry Pi Pico, Raspberry Pi Pico H, Raspberry Pi Pico W, and Raspberry Pi Pico WH

### source/J-S01/004/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features) · cosine distance 0.3288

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

### source/J-S01/007/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-2) · cosine distance 0.3339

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

### source/J-S01/005/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Resources for non-wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources-for-non-wireless-raspberry-pi-pico-boards) · cosine distance 0.3389

Raspberry Pi offers additional technical documentation relevant to Raspberry Pi Pico and Pico H:

RP2040 Datasheet: A microcontroller by Raspberry Pi

Raspberry Pi Pico Datasheet: An RP2040-based microcontroller board

Hardware design with RP2040: Using RP2040 microcontrollers to build boards and products

Getting started with Raspberry Pi Pico-series microcontrollers: C/C++ development with Raspberry Pi Pico-series and other Raspberry Pi microcontroller-based boards

Additionally, Raspberry Pi provides the following supporting hardware design resources:

Design files (Cadence Allegro): PCB design files for studying or reproducing the board layout.

STEP file: a 3-dimensional CAD model of the board for enclosure and mechanical design.

Fritzing parts: components for use in Fritzing, an electronics design tool for layouts and schematics:

Fritzing part for Raspberry Pi Pico

Fritzing part for Raspberry Pi Pico H

Important Design files for Raspberry Pi Pico and Pico H are openly available with no limitations. Raspberry Pi grants permission to use, copy, modify, and distribute the following designs for any purpose, with or without fee. Designs are provided 'as-is' and the author disclaims all warranties with regard to the design, including all implied warranties of merchantability and fitness. In no event shall the author be liable for any special, direct, indirect, or consequential damages or any damages whatsoever resulting from loss of use, data, or profits, whether in an action of contract, negligence, or other tortious action, arising out of or in connection with the use or performance of the design.

### source/J-S01/011/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico 2 / Non-wireless Raspberry Pi Pico 2 boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-3) · cosine distance 0.3403

Raspberry Pi Pico 2 and Pico 2 with headers offer the following key features:

RP2350 microcontroller chip, including:

A choice of CPU architecture that can run tasks in parallel. For more information, see Architecture switching:

Dual-core Arm Cortex-M33.

Dual-core Hazard3 RISC-V processor.

Flexible clock running up to 150 MHz.

520 kB of SRAM.

USB 1.1 controller and PHY with device and host support.

Low-power sleep and dormant modes.

Accurate clock and timer.

Temperature sensor.

Twelve Programmable I/O (PIO) state machines for custom peripheral support.

Flexible, user-programmable high-speed I/O.

Can emulate interfaces such as SD card and VGA.

Board features:

Drag-and-drop programming using mass storage over USB.

4 MB of on-board flash memory.

26 multi-function GPIO pins. For more information, see Non-wireless board layout.

Hardware and software compatibility with Raspberry Pi Pico 1.

Two timers with 4 alarms, and an AON timer.

Debug connector. For more information, see Debug connector (SWD).

Peripheral interfaces:

Two SPI

Two I2C

Two UART

Three 12-bit ADC

16 PWM channels

## JT02-A

I want a Pi or Pico I can use with my laptop without a lot of setup surprises.
I don't want to solder anything.

### source/J-S03/006/01 · page_text

[Raspberry Pi computer hardware / Introduction / Pico microcontroller boards](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#pico-series) · cosine distance 0.2807

The first generation of Raspberry Pi Pico that include the H suffix have header pins pre-soldered to the GPIO header. Raspberry Pi Pico 2 specifies with headers instead of using the H suffix. Models that lack the H or with headers suffix don’t come with header pins attached to the GPIO header; the user must solder pins manually or attach a third-party pin kit.

Raspberry Pi Pico boards that include the W suffix come with wireless connectivity.

Model: Raspberry Pi Pico; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico H; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers; Wireless Connectivity: none

Model: Raspberry Pi Pico W; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico WH; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers; Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico 2; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico 2 W; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico 2 with headers; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico 2 W with headers; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

For more information about Raspberry Pi Pico models, see the Pico documentation.

### source/J-S01/001/01 · page_text

[Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) · cosine distance 0.2827

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

### source/J-S02/001/01 · page_text

[Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html) · cosine distance 0.2864

A Raspberry Pi device is a compact computer that is commonly used in two main ways: either as a desktop computer or as a headless (remote) computer. For more information about these options, see Set up your Raspberry Pi.

Raspberry Pi devices are available in several series:

Raspberry Pi single-board computers (SBC). Classic or 'flagship' Raspberry Pi devices that you can connect to a monitor, keyboard, and mouse like a desktop computer.

Raspberry Pi Zero. A smaller version of flagship Raspberry Pi devices with fewer USB ports and lower power consumption.

Raspberry Pi keyboard computers. Devices that have the computer built into a keyboard case, designed to be plugged into a monitor and mouse.

Raspberry Pi compute modules. Small system-on-module versions of Raspberry Pi computers designed for industrial and embedded applications.

Raspberry Pi Pico. A microcontroller board that uses Raspberry Pi microcontrollers (RP2040 or RP2350).

This page focuses on flagship SBCs, but much of the information also applies to Raspberry Pi Zero and keyboard computers. For detailed information about the full range of Raspberry Pi computer devices, see Raspberry Pi computer hardware.

### source/J-S03/001/01 · page_text

[Raspberry Pi computer hardware / Introduction](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#introduction) · cosine distance 0.288

Raspberry Pi makes computers in several different series:

Single-board computers (SBCs). The flagship Raspberry Pi series offers high-performance hardware, a full Linux operating system, and a variety of common ports in a form factor roughly the size of a credit card.

Keyboard computers (X00). Raspberry Pi keyboard computers combine SBC hardware, a full Linux operating system, and common ports inside a compact keyboard case.

Zero. Small and affordable models in a minimal form factor that provide a full Linux operating system and essential ports with low power consumption.

Compute Module (CM). Boards designed for embedded and industrial applications that provide the same hardware as flagship SBCs but in a smaller form factor with no on-board connectors. Instead, they connect to a separate baseboard that supplies the necessary ports and pins.

Pico (microcontroller boards). Small and versatile microcontroller boards that don’t run Linux. Instead of removable storage, programs are flashed directly onto on-board memory. Pico microcontrollers are ideal for real-time control and lightweight embedded projects.

### source/J-S01/019/01 · page_text

[Pico microcontroller boards / Board layouts](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#layouts) · cosine distance 0.2889

Raspberry Pi Pico boards provide minimal external circuitry to support the microcontroller chip. This section describes the physical layout and pin assignments (pinouts) of Raspberry Pi Pico boards. Non-wireless Raspberry Pi Pico boards share a common layout and pinout, as do wireless Raspberry Pi Pico boards.

### source/J-S01/004/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features) · cosine distance 0.2926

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

## JT02-S

I want a Pi or Pico I can use with my laptop without a lot of setup surprises.
Skip for now—show me the options.

### source/J-S02/001/01 · page_text

[Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html) · cosine distance 0.2595

A Raspberry Pi device is a compact computer that is commonly used in two main ways: either as a desktop computer or as a headless (remote) computer. For more information about these options, see Set up your Raspberry Pi.

Raspberry Pi devices are available in several series:

Raspberry Pi single-board computers (SBC). Classic or 'flagship' Raspberry Pi devices that you can connect to a monitor, keyboard, and mouse like a desktop computer.

Raspberry Pi Zero. A smaller version of flagship Raspberry Pi devices with fewer USB ports and lower power consumption.

Raspberry Pi keyboard computers. Devices that have the computer built into a keyboard case, designed to be plugged into a monitor and mouse.

Raspberry Pi compute modules. Small system-on-module versions of Raspberry Pi computers designed for industrial and embedded applications.

Raspberry Pi Pico. A microcontroller board that uses Raspberry Pi microcontrollers (RP2040 or RP2350).

This page focuses on flagship SBCs, but much of the information also applies to Raspberry Pi Zero and keyboard computers. For detailed information about the full range of Raspberry Pi computer devices, see Raspberry Pi computer hardware.

### source/J-S01/001/01 · page_text

[Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) · cosine distance 0.2771

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

### source/J-S01/004/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features) · cosine distance 0.2785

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

### source/J-S02/018/01 · page_text

[Getting started / Set up your Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html#setup) · cosine distance 0.2828

A Raspberry Pi is commonly used in two ways:

As a desktop computer. An interactive system with a desktop environment. This setup requires a display, a cable to connect your Raspberry Pi to the display, a keyboard, and a mouse. For information about these accessories, see Equipment.

As a headless computer. A system that operates without traditional peripherals (display, keyboard, and mouse). You access it through Raspberry Pi Connect or from another computer on the same network using SSH over Wi-Fi or Ethernet. You can preconfigure the hostname, user account, network connection, and SSH access when you install an operating system.

### source/J-S01/007/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-2) · cosine distance 0.2886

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

### source/J-S03/001/01 · page_text

[Raspberry Pi computer hardware / Introduction](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#introduction) · cosine distance 0.2898

Raspberry Pi makes computers in several different series:

Single-board computers (SBCs). The flagship Raspberry Pi series offers high-performance hardware, a full Linux operating system, and a variety of common ports in a form factor roughly the size of a credit card.

Keyboard computers (X00). Raspberry Pi keyboard computers combine SBC hardware, a full Linux operating system, and common ports inside a compact keyboard case.

Zero. Small and affordable models in a minimal form factor that provide a full Linux operating system and essential ports with low power consumption.

Compute Module (CM). Boards designed for embedded and industrial applications that provide the same hardware as flagship SBCs but in a smaller form factor with no on-board connectors. Instead, they connect to a separate baseboard that supplies the necessary ports and pins.

Pico (microcontroller boards). Small and versatile microcontroller boards that don’t run Linux. Instead of removable storage, programs are flashed directly onto on-board memory. Pico microcontrollers are ideal for real-time control and lightweight embedded projects.

## JT03-A

I found a Pico W tutorial. Can you help me buy the right board for it?

Pasted requirements (paraphrased for this example): use a Raspberry Pi Pico W or Pico 2 W, install WipperSnapper for that board, and connect it to Adafruit IO over Wi-Fi.
Keep WipperSnapper and the Wi-Fi approach.

### source/J-S08/001/01 · factual_notes

[Pico W / 2W with WipperSnapper / Focused factual notes](https://learn.adafruit.com/quick-start-the-pico-w-with-wippersnapper?view=all) · cosine distance 0.1298

Adafruit's WipperSnapper quick-start guide explicitly covers Pico W and Pico 2W. It describes a no-code route using Adafruit IO and says the Pico 2W usage is the same as Pico W in this guide. Setup includes selecting the appropriate Pico W or Pico 2W board in the device wizard, installing the corresponding firmware, and connecting it to Adafruit IO. The guide requires an Adafruit IO account. The no-code path therefore depends on the cloud service and wireless connectivity; a non-wireless Pico 2 is not an unchanged substitute. Header variants still need to be matched to the exact listing. This is a factual paraphrase for retrieval, not a capture of all tutorial steps.

### source/J-S01/016/01 · page_text

[Pico microcontroller boards / Wireless models](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless_models) · cosine distance 0.1955

Wireless Raspberry Pi Pico models (Raspberry Pi Pico W, Pico WH, Pico 2 W, and Pico 2 W with headers) integrate Wi-Fi and Bluetooth connectivity directly into the board, making them suitable for connected and IoT applications, without requiring external radio modules.

### source/J-S01/008/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Resources for wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources-for-wireless-raspberry-pi-pico-boards) · cosine distance 0.2145

Raspberry Pi offers additional technical documentation relevant to Raspberry Pi Pico W and Pico WH:

RP2040 Datasheet: A microcontroller by Raspberry Pi

Raspberry Pi Pico W Datasheet: An RP2040-based microcontroller board

Hardware design with RP2040: Using RP2040 microcontrollers to build boards and products

Wi-Fi and Bluetooth connectivity on Pico W-series devices

Additionally, Raspberry Pi provides the following supporting hardware design resources:

Design files (Cadence Allegro): PCB design files for studying or reproducing the board layout.

STEP file: a 3-dimensional CAD model of the board for enclosure and mechanical design.

Fritzing part: component for use in Fritzing, an electronics design tool for layouts and schematics: Fritzing part for Raspberry Pi Pico W.

Important Design files for Raspberry Pi Pico W and Pico WH are openly available with no limitations. Raspberry Pi grants permission to use, copy, modify, and distribute the following designs for any purpose, with or without fee. Designs are provided 'as-is' and the author disclaims all warranties with regard to the design, including all implied warranties of merchantability and fitness. In no event shall the author be liable for any special, direct, indirect, or consequential damages or any damages whatsoever resulting from loss of use, data, or profits, whether in an action of contract, negligence, or other tortious action, arising out of or in connection with the use or performance of the design.

### source/J-S01/001/01 · page_text

[Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) · cosine distance 0.2156

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

### source/J-S01/015/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico 2 / Wireless Raspberry Pi Pico 2 boards / Resources for wireless Raspberry Pi Pico 2 boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources-for-wireless-raspberry-pi-pico-2-boards) · cosine distance 0.2158

Raspberry Pi offers additional technical documentation relevant to Raspberry Pi Pico 2 W and Pico 2 W with headers:

RP2350 Datasheet: A microcontroller by Raspberry Pi

Raspberry Pi Pico 2 W Datasheet: An RP2350-based microcontroller board

Hardware design with RP2350: Using RP2350 microcontrollers to build boards and products

Wi-Fi and Bluetooth connectivity on Pico W-series devices

Additionally, Raspberry Pi provides a schematic diagram to support hardware design.

Important Design files for Raspberry Pi Pico 2 W and Pico 2 W with headers are openly available with no limitations. Raspberry Pi grants permission to use, copy, modify, and distribute the following designs for any purpose, with or without fee. Designs are provided 'as-is' and the author disclaims all warranties with regard to the design, including all implied warranties of merchantability and fitness. In no event shall the author be liable for any special, direct, indirect, or consequential damages or any damages whatsoever resulting from loss of use, data, or profits, whether in an action of contract, negligence, or other tortious action, arising out of or in connection with the use or performance of the design.

### source/J-S01/007/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-2) · cosine distance 0.2218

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

## JT03-S

I found a Pico W tutorial. Can you help me buy the right board for it?

Pasted requirements (paraphrased for this example): use a Raspberry Pi Pico W or Pico 2 W, install WipperSnapper for that board, and connect it to Adafruit IO over Wi-Fi.
Skip for now—show me the options.

### source/J-S08/001/01 · factual_notes

[Pico W / 2W with WipperSnapper / Focused factual notes](https://learn.adafruit.com/quick-start-the-pico-w-with-wippersnapper?view=all) · cosine distance 0.1317

Adafruit's WipperSnapper quick-start guide explicitly covers Pico W and Pico 2W. It describes a no-code route using Adafruit IO and says the Pico 2W usage is the same as Pico W in this guide. Setup includes selecting the appropriate Pico W or Pico 2W board in the device wizard, installing the corresponding firmware, and connecting it to Adafruit IO. The guide requires an Adafruit IO account. The no-code path therefore depends on the cloud service and wireless connectivity; a non-wireless Pico 2 is not an unchanged substitute. Header variants still need to be matched to the exact listing. This is a factual paraphrase for retrieval, not a capture of all tutorial steps.

### source/J-S01/016/01 · page_text

[Pico microcontroller boards / Wireless models](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless_models) · cosine distance 0.2001

Wireless Raspberry Pi Pico models (Raspberry Pi Pico W, Pico WH, Pico 2 W, and Pico 2 W with headers) integrate Wi-Fi and Bluetooth connectivity directly into the board, making them suitable for connected and IoT applications, without requiring external radio modules.

### source/J-S01/001/01 · page_text

[Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) · cosine distance 0.2176

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

### source/J-S01/008/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Resources for wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources-for-wireless-raspberry-pi-pico-boards) · cosine distance 0.2199

Raspberry Pi offers additional technical documentation relevant to Raspberry Pi Pico W and Pico WH:

RP2040 Datasheet: A microcontroller by Raspberry Pi

Raspberry Pi Pico W Datasheet: An RP2040-based microcontroller board

Hardware design with RP2040: Using RP2040 microcontrollers to build boards and products

Wi-Fi and Bluetooth connectivity on Pico W-series devices

Additionally, Raspberry Pi provides the following supporting hardware design resources:

Design files (Cadence Allegro): PCB design files for studying or reproducing the board layout.

STEP file: a 3-dimensional CAD model of the board for enclosure and mechanical design.

Fritzing part: component for use in Fritzing, an electronics design tool for layouts and schematics: Fritzing part for Raspberry Pi Pico W.

Important Design files for Raspberry Pi Pico W and Pico WH are openly available with no limitations. Raspberry Pi grants permission to use, copy, modify, and distribute the following designs for any purpose, with or without fee. Designs are provided 'as-is' and the author disclaims all warranties with regard to the design, including all implied warranties of merchantability and fitness. In no event shall the author be liable for any special, direct, indirect, or consequential damages or any damages whatsoever resulting from loss of use, data, or profits, whether in an action of contract, negligence, or other tortious action, arising out of or in connection with the use or performance of the design.

### source/J-S01/015/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico 2 / Wireless Raspberry Pi Pico 2 boards / Resources for wireless Raspberry Pi Pico 2 boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources-for-wireless-raspberry-pi-pico-2-boards) · cosine distance 0.22

Raspberry Pi offers additional technical documentation relevant to Raspberry Pi Pico 2 W and Pico 2 W with headers:

RP2350 Datasheet: A microcontroller by Raspberry Pi

Raspberry Pi Pico 2 W Datasheet: An RP2350-based microcontroller board

Hardware design with RP2350: Using RP2350 microcontrollers to build boards and products

Wi-Fi and Bluetooth connectivity on Pico W-series devices

Additionally, Raspberry Pi provides a schematic diagram to support hardware design.

Important Design files for Raspberry Pi Pico 2 W and Pico 2 W with headers are openly available with no limitations. Raspberry Pi grants permission to use, copy, modify, and distribute the following designs for any purpose, with or without fee. Designs are provided 'as-is' and the author disclaims all warranties with regard to the design, including all implied warranties of merchantability and fitness. In no event shall the author be liable for any special, direct, indirect, or consequential damages or any damages whatsoever resulting from loss of use, data, or profits, whether in an action of contract, negligence, or other tortious action, arising out of or in connection with the use or performance of the design.

### source/J-S01/007/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-2) · cosine distance 0.2243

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

## JT04-A

I know a little Python and want to buy my first board to learn with.
I'd like to program circuits from my laptop first.

### source/J-S02/001/01 · page_text

[Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html) · cosine distance 0.2901

A Raspberry Pi device is a compact computer that is commonly used in two main ways: either as a desktop computer or as a headless (remote) computer. For more information about these options, see Set up your Raspberry Pi.

Raspberry Pi devices are available in several series:

Raspberry Pi single-board computers (SBC). Classic or 'flagship' Raspberry Pi devices that you can connect to a monitor, keyboard, and mouse like a desktop computer.

Raspberry Pi Zero. A smaller version of flagship Raspberry Pi devices with fewer USB ports and lower power consumption.

Raspberry Pi keyboard computers. Devices that have the computer built into a keyboard case, designed to be plugged into a monitor and mouse.

Raspberry Pi compute modules. Small system-on-module versions of Raspberry Pi computers designed for industrial and embedded applications.

Raspberry Pi Pico. A microcontroller board that uses Raspberry Pi microcontrollers (RP2040 or RP2350).

This page focuses on flagship SBCs, but much of the information also applies to Raspberry Pi Zero and keyboard computers. For detailed information about the full range of Raspberry Pi computer devices, see Raspberry Pi computer hardware.

### source/J-S03/025/01 · page_text

[Raspberry Pi computer hardware / GPIO and the 40-pin header / View a GPIO pinout for your Raspberry Pi](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#view-a-gpio-pinout-for-your-raspberry-pi) · cosine distance 0.2942

A GPIO reference can be accessed on your Raspberry Pi by opening a terminal window and running the command pinout. This tool is provided by the GPIO Zero Python library, which is installed by default in Raspberry Pi OS.

Warning While connecting simple components to GPIO pins is safe, be careful how you wire things up. LEDs should have resistors to limit the current passing through them. Do not use 5V for 3.3V components. Do not connect motors directly to the GPIO pins, instead use an H-bridge circuit or a motor controller board.

### source/J-S07/001/01 · factual_notes

[Getting started with Pico and CircuitPython / Focused factual notes](https://learn.adafruit.com/getting-started-with-raspberry-pi-pico-circuitpython?view=all) · cosine distance 0.2996

Adafruit's Pico introduction describes learning with CircuitPython and distinguishes it from MicroPython. The guide includes board setup, editor use and electronics examples. Its original Pico examples are not proof that every firmware file or library applies unchanged to newer boards. Use a board-specific download and preserve the programming environment required by the user's learning material. This is an agent-authored factual note based on the guide, not a full-text capture.

### source/J-S02/069/01 · page_text

[Getting started / Next steps / Resources](https://www.raspberrypi.com/documentation/computers/getting-started.html#resources) · cosine distance 0.3082

Explore our tutorials to discover various ways you can use your new Raspberry Pi computer.

You can learn to code, control external devices, and build new projects by following tutorials that interest you.

For support with official Raspberry Pi products, or to connect with other Raspberry Pi users, visit the Raspberry Pi forums.

For more inspiration, subscribe to Raspberry Pi Magazine, which features in-depth tutorials, step-by-step projects, coding guides, and community stories.

### source/J-S06/006/01 · page_text

[Keyboard computers / Getting started](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html#getting-started) · cosine distance 0.3098

This section guides you through setting up your Raspberry Pi keyboard computer with a Raspberry Pi operating system (OS), Wi-Fi, and peripherals (mouse and display) so that you can use it as a desktop computer. For more detailed guidance on setting up your Raspberry Pi, or if you want to get started with a different setup, see Getting started.

You can skip Step 1. Prepare your boot media and start from Step 2. Connect peripherals instead if:

You have a Raspberry Pi 500+, which comes with an M.2 SSD preprogrammed with Raspberry Pi OS.

You got your Raspberry Pi 400 or 500 as part of a kit that includes a microSD card preprogrammed with Raspberry Pi OS.

Note The first releases of Raspberry Pi 500+ keyboard computers came with the previous Raspberry Pi OS, Bookworm. Newer Raspberry Pi 500+ keyboard computers come with the most recent Raspberry Pi OS, Trixie.

### source/J-S03/001/01 · page_text

[Raspberry Pi computer hardware / Introduction](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#introduction) · cosine distance 0.3122

Raspberry Pi makes computers in several different series:

Single-board computers (SBCs). The flagship Raspberry Pi series offers high-performance hardware, a full Linux operating system, and a variety of common ports in a form factor roughly the size of a credit card.

Keyboard computers (X00). Raspberry Pi keyboard computers combine SBC hardware, a full Linux operating system, and common ports inside a compact keyboard case.

Zero. Small and affordable models in a minimal form factor that provide a full Linux operating system and essential ports with low power consumption.

Compute Module (CM). Boards designed for embedded and industrial applications that provide the same hardware as flagship SBCs but in a smaller form factor with no on-board connectors. Instead, they connect to a separate baseboard that supplies the necessary ports and pins.

Pico (microcontroller boards). Small and versatile microcontroller boards that don’t run Linux. Instead of removable storage, programs are flashed directly onto on-board memory. Pico microcontrollers are ideal for real-time control and lightweight embedded projects.

## JT04-S

I know a little Python and want to buy my first board to learn with.
Skip for now—show me the options.

### source/J-S02/001/01 · page_text

[Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html) · cosine distance 0.292

A Raspberry Pi device is a compact computer that is commonly used in two main ways: either as a desktop computer or as a headless (remote) computer. For more information about these options, see Set up your Raspberry Pi.

Raspberry Pi devices are available in several series:

Raspberry Pi single-board computers (SBC). Classic or 'flagship' Raspberry Pi devices that you can connect to a monitor, keyboard, and mouse like a desktop computer.

Raspberry Pi Zero. A smaller version of flagship Raspberry Pi devices with fewer USB ports and lower power consumption.

Raspberry Pi keyboard computers. Devices that have the computer built into a keyboard case, designed to be plugged into a monitor and mouse.

Raspberry Pi compute modules. Small system-on-module versions of Raspberry Pi computers designed for industrial and embedded applications.

Raspberry Pi Pico. A microcontroller board that uses Raspberry Pi microcontrollers (RP2040 or RP2350).

This page focuses on flagship SBCs, but much of the information also applies to Raspberry Pi Zero and keyboard computers. For detailed information about the full range of Raspberry Pi computer devices, see Raspberry Pi computer hardware.

### source/J-S02/069/01 · page_text

[Getting started / Next steps / Resources](https://www.raspberrypi.com/documentation/computers/getting-started.html#resources) · cosine distance 0.2929

Explore our tutorials to discover various ways you can use your new Raspberry Pi computer.

You can learn to code, control external devices, and build new projects by following tutorials that interest you.

For support with official Raspberry Pi products, or to connect with other Raspberry Pi users, visit the Raspberry Pi forums.

For more inspiration, subscribe to Raspberry Pi Magazine, which features in-depth tutorials, step-by-step projects, coding guides, and community stories.

### source/J-S02/068/01 · page_text

[Getting started / Next steps / Recommended applications](https://www.raspberrypi.com/documentation/computers/getting-started.html#recommended-applications) · cosine distance 0.3065

Raspberry Pi OS includes pre-installed applications that allow you to start using your Raspberry Pi as soon as possible.

You can download other recommended applications for free: select the Raspberry Pi icon in the top-left corner of the screen, and then select Preferences > Recommended Software. From here, you can install a variety of recommended applications.

For example, if you plan to use your Raspberry Pi as a home computer, you might find LibreOffice useful for writing and editing documents and spreadsheets. You can also make your Raspberry Pi more accessible with the Orca screen reader, found under Universal Access.

### source/J-S02/018/01 · page_text

[Getting started / Set up your Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html#setup) · cosine distance 0.3146

A Raspberry Pi is commonly used in two ways:

As a desktop computer. An interactive system with a desktop environment. This setup requires a display, a cable to connect your Raspberry Pi to the display, a keyboard, and a mouse. For information about these accessories, see Equipment.

As a headless computer. A system that operates without traditional peripherals (display, keyboard, and mouse). You access it through Raspberry Pi Connect or from another computer on the same network using SSH over Wi-Fi or Ethernet. You can preconfigure the hostname, user account, network connection, and SSH access when you install an operating system.

### source/J-S06/006/01 · page_text

[Keyboard computers / Getting started](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html#getting-started) · cosine distance 0.3181

This section guides you through setting up your Raspberry Pi keyboard computer with a Raspberry Pi operating system (OS), Wi-Fi, and peripherals (mouse and display) so that you can use it as a desktop computer. For more detailed guidance on setting up your Raspberry Pi, or if you want to get started with a different setup, see Getting started.

You can skip Step 1. Prepare your boot media and start from Step 2. Connect peripherals instead if:

You have a Raspberry Pi 500+, which comes with an M.2 SSD preprogrammed with Raspberry Pi OS.

You got your Raspberry Pi 400 or 500 as part of a kit that includes a microSD card preprogrammed with Raspberry Pi OS.

Note The first releases of Raspberry Pi 500+ keyboard computers came with the previous Raspberry Pi OS, Bookworm. Newer Raspberry Pi 500+ keyboard computers come with the most recent Raspberry Pi OS, Trixie.

### source/J-S05/002/01 · page_text

[Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) · cosine distance 0.3347

The Raspberry Pi Pico Development Board (image attribution: Raspberry Pi Foundation).

Below is a quick reference for Raspberry Pi RP2xxx boards. If it is your first time working with this board it may be useful to get an overview of the microcontroller:

General information about the RP2xxx port

Getting started with MicroPython on the RP2xxx

## JT05-A

I need to buy a board for some learning material and don't want the wrong version.
They say a Pico H with MicroPython and fitted headers. The instructor allows a Pico 2 with its matching MicroPython firmware; Wi-Fi isn't needed.

### source/J-S01/009/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico 2](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#pico2) · cosine distance 0.1849

Raspberry Pi Pico 2 is based on the RP2350 microcontroller chip. It comes in four variants, listed in Table 2. Unlike Raspberry Pi Pico H and Pico WH, 'headers' isn’t shortened to 'H'.

: Raspberry Pi Pico 2; Wireless: No; Headers: No

: Raspberry Pi Pico 2 with headers; Wireless: No; Headers: Yes (presoldered)

: Raspberry Pi Pico 2 W; Wireless: Yes (Wi-Fi and Bluetooth); Headers: No

: Raspberry Pi Pico 2 W with headers; Wireless: Yes (Wi-Fi and Bluetooth); Headers: Yes (presoldered)

Figure 2 provides a visual reference for the four Raspberry Pi Pico 2 variants as seen from the top. Visually, these variants differ most obviously based on:

The presence or absence of a wireless component.

The presence or absence of presoldered header pins.

The location and type of Serial Wire Debug (SWD) interface.

For more information about these differences, see Non-wireless Raspberry Pi Pico 2 boards and Wireless Raspberry Pi Pico 2 boards.

The four Raspberry Pi Pico 2 variants; from left to right: Raspberry Pi Pico 2, Raspberry Pi Pico 2 with headers, Raspberry Pi Pico 2 W, and Raspberry Pi Pico 2 W with headers

### source/J-S04/001/01 · factual_notes

[MicroPython on Pico / Focused factual notes](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) · cosine distance 0.1872

Raspberry Pi provides separate MicroPython firmware links for Pico, Pico W, Pico 2 and Pico 2 W. Setup uses the USB BOOTSEL mechanism to load firmware appropriate to the board. A USB data cable and a host computer are part of this programming route. Wireless variants need the matching firmware target. A firmware download does not establish that a course, binary extension or library works unchanged.

### source/J-S01/016/01 · page_text

[Pico microcontroller boards / Wireless models](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless_models) · cosine distance 0.1899

Wireless Raspberry Pi Pico models (Raspberry Pi Pico W, Pico WH, Pico 2 W, and Pico 2 W with headers) integrate Wi-Fi and Bluetooth connectivity directly into the board, making them suitable for connected and IoT applications, without requiring external radio modules.

### source/J-S01/001/01 · page_text

[Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) · cosine distance 0.1999

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

### source/J-S01/014/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico 2 / Wireless Raspberry Pi Pico 2 boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-4) · cosine distance 0.2014

Raspberry Pi Pico 2 W and Pico 2 W with headers offer the same key features as Raspberry Pi Pico 2 and Pico 2 with headers, but with added wireless functionality. Specifically, Raspberry Pi Pico 2 W and Pico 2 W with headers offer the following key features:

RP2350 microcontroller chip, including:

A choice of CPU architectures that can run tasks in parallel. For more information, see Architecture switching:

Dual-core Arm Cortex-M33.

Dual-core Hazard3 RISC-V processor.

Flexible clock running up to 150 MHz.

520 kB of SRAM.

USB 1.1 controller and PHY with device and host support.

Low-power sleep and dormant modes.

Accurate clock and timer.

Temperature sensor.

Twelve Programmable I/O (PIO) state machines for custom peripheral support.

Flexible, user-programmable high-speed I/O.

Can emulate interfaces such as SD card and VGA.

Board features:

Drag-and-drop programming using mass storage over USB.

4 MB of on-board flash memory.

26 multi-function GPIO pins. For more information, see Non-wireless board layout.

Hardware and software compatibility with Raspberry Pi Pico 1.

Two timers with 4 alarms, and an AON timer.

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

For more information about the wireless hardware and functionality of Raspberry Pi Pico 2 W and Pico 2 W with headers, see Wireless models.

### source/J-S03/006/01 · page_text

[Raspberry Pi computer hardware / Introduction / Pico microcontroller boards](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#pico-series) · cosine distance 0.2029

The first generation of Raspberry Pi Pico that include the H suffix have header pins pre-soldered to the GPIO header. Raspberry Pi Pico 2 specifies with headers instead of using the H suffix. Models that lack the H or with headers suffix don’t come with header pins attached to the GPIO header; the user must solder pins manually or attach a third-party pin kit.

Raspberry Pi Pico boards that include the W suffix come with wireless connectivity.

Model: Raspberry Pi Pico; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico H; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers; Wireless Connectivity: none

Model: Raspberry Pi Pico W; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico WH; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers; Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico 2; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico 2 W; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico 2 with headers; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico 2 W with headers; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

For more information about Raspberry Pi Pico models, see the Pico documentation.

## JT05-S

I need to buy a board for some learning material and don't want the wrong version.
Skip for now—show me the options.

### source/J-S02/069/01 · page_text

[Getting started / Next steps / Resources](https://www.raspberrypi.com/documentation/computers/getting-started.html#resources) · cosine distance 0.3483

Explore our tutorials to discover various ways you can use your new Raspberry Pi computer.

You can learn to code, control external devices, and build new projects by following tutorials that interest you.

For support with official Raspberry Pi products, or to connect with other Raspberry Pi users, visit the Raspberry Pi forums.

For more inspiration, subscribe to Raspberry Pi Magazine, which features in-depth tutorials, step-by-step projects, coding guides, and community stories.

### source/J-S02/001/01 · page_text

[Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html) · cosine distance 0.3576

A Raspberry Pi device is a compact computer that is commonly used in two main ways: either as a desktop computer or as a headless (remote) computer. For more information about these options, see Set up your Raspberry Pi.

Raspberry Pi devices are available in several series:

Raspberry Pi single-board computers (SBC). Classic or 'flagship' Raspberry Pi devices that you can connect to a monitor, keyboard, and mouse like a desktop computer.

Raspberry Pi Zero. A smaller version of flagship Raspberry Pi devices with fewer USB ports and lower power consumption.

Raspberry Pi keyboard computers. Devices that have the computer built into a keyboard case, designed to be plugged into a monitor and mouse.

Raspberry Pi compute modules. Small system-on-module versions of Raspberry Pi computers designed for industrial and embedded applications.

Raspberry Pi Pico. A microcontroller board that uses Raspberry Pi microcontrollers (RP2040 or RP2350).

This page focuses on flagship SBCs, but much of the information also applies to Raspberry Pi Zero and keyboard computers. For detailed information about the full range of Raspberry Pi computer devices, see Raspberry Pi computer hardware.

### source/J-S02/068/01 · page_text

[Getting started / Next steps / Recommended applications](https://www.raspberrypi.com/documentation/computers/getting-started.html#recommended-applications) · cosine distance 0.36

Raspberry Pi OS includes pre-installed applications that allow you to start using your Raspberry Pi as soon as possible.

You can download other recommended applications for free: select the Raspberry Pi icon in the top-left corner of the screen, and then select Preferences > Recommended Software. From here, you can install a variety of recommended applications.

For example, if you plan to use your Raspberry Pi as a home computer, you might find LibreOffice useful for writing and editing documents and spreadsheets. You can also make your Raspberry Pi more accessible with the Orca screen reader, found under Universal Access.

### source/J-S06/006/01 · page_text

[Keyboard computers / Getting started](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html#getting-started) · cosine distance 0.3618

This section guides you through setting up your Raspberry Pi keyboard computer with a Raspberry Pi operating system (OS), Wi-Fi, and peripherals (mouse and display) so that you can use it as a desktop computer. For more detailed guidance on setting up your Raspberry Pi, or if you want to get started with a different setup, see Getting started.

You can skip Step 1. Prepare your boot media and start from Step 2. Connect peripherals instead if:

You have a Raspberry Pi 500+, which comes with an M.2 SSD preprogrammed with Raspberry Pi OS.

You got your Raspberry Pi 400 or 500 as part of a kit that includes a microSD card preprogrammed with Raspberry Pi OS.

Note The first releases of Raspberry Pi 500+ keyboard computers came with the previous Raspberry Pi OS, Bookworm. Newer Raspberry Pi 500+ keyboard computers come with the most recent Raspberry Pi OS, Trixie.

### source/J-S07/001/01 · factual_notes

[Getting started with Pico and CircuitPython / Focused factual notes](https://learn.adafruit.com/getting-started-with-raspberry-pi-pico-circuitpython?view=all) · cosine distance 0.3652

Adafruit's Pico introduction describes learning with CircuitPython and distinguishes it from MicroPython. The guide includes board setup, editor use and electronics examples. Its original Pico examples are not proof that every firmware file or library applies unchanged to newer boards. Use a board-specific download and preserve the programming environment required by the user's learning material. This is an agent-authored factual note based on the guide, not a full-text capture.

### source/J-S01/025/01 · page_text

[Pico microcontroller boards / Debug connector (SWD) / Debug connector types](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#debug-connector-types) · cosine distance 0.3658

The connector type depends on whether the board has presoldered headers:

Boards without presoldered headers (Raspberry Pi Pico, Pico W, Pico 2 and Pico 2 W) use three castellated through-hole pads.

Boards with presoldered headers (Raspberry Pi Pico H, Pico WH, Pico 2 with headers, and Pico 2 W with headers) use a small, keyed three-pin connector (JST-style). For information about this connector, see Raspberry Pi 3-pin Debug Connector Specification.

The debug connectors on Raspberry Pi Pico boards with headers fit the Raspberry Pi Debug Probe with no modification. For more information, see Debug Probe.

## JT06-A

I have $15 to get started with a Pi or Pico. Which one should I buy?
A laptop, a USB data cable, a breadboard and jumper wires, but no soldering tools.

### source/J-S01/001/01 · page_text

[Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) · cosine distance 0.2922

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

### source/J-S01/004/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features) · cosine distance 0.2928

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

### source/J-S03/006/01 · page_text

[Raspberry Pi computer hardware / Introduction / Pico microcontroller boards](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#pico-series) · cosine distance 0.2987

The first generation of Raspberry Pi Pico that include the H suffix have header pins pre-soldered to the GPIO header. Raspberry Pi Pico 2 specifies with headers instead of using the H suffix. Models that lack the H or with headers suffix don’t come with header pins attached to the GPIO header; the user must solder pins manually or attach a third-party pin kit.

Raspberry Pi Pico boards that include the W suffix come with wireless connectivity.

Model: Raspberry Pi Pico; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico H; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers; Wireless Connectivity: none

Model: Raspberry Pi Pico W; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico WH; SoC: RP2040; Memory: 264 kB; Storage: 2 MB; GPIO: two 20-pin GPIO headers; Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico 2; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico 2 W; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

Model: Raspberry Pi Pico 2 with headers; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: none

Model: Raspberry Pi Pico 2 W with headers; SoC: RP2350; Memory: 520 kB; Storage: 4 MB; GPIO: two 20-pin GPIO headers (unpopulated); Wireless Connectivity: 2.4 GHz single-band 802.11n Wi-Fi (10 Mb/s) Bluetooth 5.2, Bluetooth Low Energy (BLE)

For more information about Raspberry Pi Pico models, see the Pico documentation.

### source/J-S01/002/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#pico1) · cosine distance 0.2988

The first generation of Raspberry Pi Pico is based on the RP2040 microcontroller chip. It comes in four variants, listed in Table 1. For more detail about the variants, see Non-wireless Raspberry Pi Pico boards (Raspberry Pi Pico and Pico H) and Wireless Raspberry Pi Pico boards (Raspberry Pi Pico W and Pico WH).

: Raspberry Pi Pico; Wireless: No; Headers: No

: Raspberry Pi Pico H; Wireless: No; Headers: Yes (presoldered)

: Raspberry Pi Pico W; Wireless: Yes (Wi-Fi and Bluetooth); Headers: No

: Raspberry Pi Pico WH; Wireless: Yes (Wi-Fi and Bluetooth); Headers: Yes (presoldered)

Figure 1 provides a visual reference for the four Raspberry Pi Pico variants as seen from the top. Visually, these variants differ most obviously based on:

The presence or absence of a wireless component.

The presence or absence of presoldered header pins.

The location and type of Serial Wire Debug (SWD) interface.

For more information about these differences, see Non-wireless Raspberry Pi Pico boards and Wireless Raspberry Pi Pico boards.

The four Raspberry Pi Pico variants; from left to right: Raspberry Pi Pico, Raspberry Pi Pico H, Raspberry Pi Pico W, and Raspberry Pi Pico WH

### source/J-S01/007/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-2) · cosine distance 0.3061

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

### source/J-S01/003/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#non-wireless_pico) · cosine distance 0.3093

Raspberry Pi Pico and Pico H are first-generation, non-wireless microcontroller boards based on the RP2040 chip. Both boards offer identical hardware capabilities, with the only physical differences being the presence of presoldered header pins on Raspberry Pi Pico H, and the style of the debug connector at the bottom of the boards. For more information, see Debug connector (SWD).

The pinout and board layout for Raspberry Pi Pico and Pico H is the same as for Raspberry Pi Pico 2 and Pico 2 with headers. For more information, see Non-wireless board layout.

## JT06-S

I have $15 to get started with a Pi or Pico. Which one should I buy?
Skip for now—show me the options.

### source/J-S01/001/01 · page_text

[Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) · cosine distance 0.347

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

### source/J-S01/004/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features) · cosine distance 0.3483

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

### source/J-S01/002/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#pico1) · cosine distance 0.3524

The first generation of Raspberry Pi Pico is based on the RP2040 microcontroller chip. It comes in four variants, listed in Table 1. For more detail about the variants, see Non-wireless Raspberry Pi Pico boards (Raspberry Pi Pico and Pico H) and Wireless Raspberry Pi Pico boards (Raspberry Pi Pico W and Pico WH).

: Raspberry Pi Pico; Wireless: No; Headers: No

: Raspberry Pi Pico H; Wireless: No; Headers: Yes (presoldered)

: Raspberry Pi Pico W; Wireless: Yes (Wi-Fi and Bluetooth); Headers: No

: Raspberry Pi Pico WH; Wireless: Yes (Wi-Fi and Bluetooth); Headers: Yes (presoldered)

Figure 1 provides a visual reference for the four Raspberry Pi Pico variants as seen from the top. Visually, these variants differ most obviously based on:

The presence or absence of a wireless component.

The presence or absence of presoldered header pins.

The location and type of Serial Wire Debug (SWD) interface.

For more information about these differences, see Non-wireless Raspberry Pi Pico boards and Wireless Raspberry Pi Pico boards.

The four Raspberry Pi Pico variants; from left to right: Raspberry Pi Pico, Raspberry Pi Pico H, Raspberry Pi Pico W, and Raspberry Pi Pico WH

### source/J-S01/007/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-2) · cosine distance 0.3582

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

### source/J-S01/003/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#non-wireless_pico) · cosine distance 0.3661

Raspberry Pi Pico and Pico H are first-generation, non-wireless microcontroller boards based on the RP2040 chip. Both boards offer identical hardware capabilities, with the only physical differences being the presence of presoldered header pins on Raspberry Pi Pico H, and the style of the debug connector at the bottom of the boards. For more information, see Debug connector (SWD).

The pinout and board layout for Raspberry Pi Pico and Pico H is the same as for Raspberry Pi Pico 2 and Pico 2 with headers. For more information, see Non-wireless board layout.

### source/J-S02/001/01 · page_text

[Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html) · cosine distance 0.3667

A Raspberry Pi device is a compact computer that is commonly used in two main ways: either as a desktop computer or as a headless (remote) computer. For more information about these options, see Set up your Raspberry Pi.

Raspberry Pi devices are available in several series:

Raspberry Pi single-board computers (SBC). Classic or 'flagship' Raspberry Pi devices that you can connect to a monitor, keyboard, and mouse like a desktop computer.

Raspberry Pi Zero. A smaller version of flagship Raspberry Pi devices with fewer USB ports and lower power consumption.

Raspberry Pi keyboard computers. Devices that have the computer built into a keyboard case, designed to be plugged into a monitor and mouse.

Raspberry Pi compute modules. Small system-on-module versions of Raspberry Pi computers designed for industrial and embedded applications.

Raspberry Pi Pico. A microcontroller board that uses Raspberry Pi microcontrollers (RP2040 or RP2350).

This page focuses on flagship SBCs, but much of the information also applies to Raspberry Pi Zero and keyboard computers. For detailed information about the full range of Raspberry Pi computer devices, see Raspberry Pi computer hardware.

## JT07-A

I'm buying another board for a small Linux service. Which Pi should I compare?
Yes. I need wired Ethernet, and USB ports for existing devices.

### source/J-S02/017/01 · page_text

[Getting started / Networking](https://www.raspberrypi.com/documentation/computers/getting-started.html#networking) · cosine distance 0.24

The following table lists the connectivity specifications for Raspberry Pi devices.

If your Raspberry Pi device doesn’t have an Ethernet port, you can still connect to a wired internet connection using a USB-to-Ethernet adapter.

Similarly, if your Raspberry Pi device doesn’t have built-in Wi-Fi, you can still connect to a wireless internet connection using a USB-to-Wi-Fi adapter.

Model Name: Raspberry Pi 3B+ and newer; Wireless: Yes. Dual-band Wi-Fi (2.4/5 GHz); Ethernet: Yes. 300 Mb/s for Rasberry Pi 3B+, and Gigabit Ethernet for Raspberry Pi 4B and newer

Model Name: Raspberry Pi 3B; Wireless: Yes, 2.4 GHz only; Ethernet: Yes

Model Name: Raspberry Pi 3A+; Wireless: Yes. Dual-band Wi-Fi (2.4/5 GHz); Ethernet: No

Model Name: Raspberry Pi 1B, 1B+, and 2B; Wireless: No; Ethernet: Yes

Model Name: All keyboard computers (Raspberry Pi 400, 500, and 500+); Wireless: Yes. Dual-band Wi-Fi (2.4/5 GHz); Ethernet: Yes. Gigabit Ethernet

Model Name: Raspberry Pi Zero W and Zero 2 W; Wireless: Yes, 2.4 GHz only; Ethernet: No

Model Name: Compute Module 5 (CM5) and Compute Module 4 (CM4); Wireless: Optional dual-band Wi-Fi (2.4/5 GHz); Ethernet: Yes. Gigabit Ethernet.

Model Name: Compute Modules 3+ (CM3+) and older; Wireless: No; Ethernet: Optional

### source/J-S03/040/01 · page_text

[Raspberry Pi computer hardware / Power supply / Power over Ethernet (PoE) connector](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#power-over-ethernet-poe-connector) · cosine distance 0.2543

Raspberry Pi 5 PoE header

The Ethernet jack on Raspberry Pi 5 is PoE+ capable, supporting the IEEE 802.3at-2009 PoE standard.

The Ethernet jack on Raspberry Pi 4B and 3B+ is PoE capable, supporting the IEEE 802.3af-2003 PoE standard.

All Raspberry Pi models with a PoE-capable Ethernet jack require a HAT to draw power through the Ethernet port. For models that support PoE, we recommend the PoE HAT. For models that support PoE+, we recommend the PoE+ HAT.

### source/J-S03/001/01 · page_text

[Raspberry Pi computer hardware / Introduction](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#introduction) · cosine distance 0.2788

Raspberry Pi makes computers in several different series:

Single-board computers (SBCs). The flagship Raspberry Pi series offers high-performance hardware, a full Linux operating system, and a variety of common ports in a form factor roughly the size of a credit card.

Keyboard computers (X00). Raspberry Pi keyboard computers combine SBC hardware, a full Linux operating system, and common ports inside a compact keyboard case.

Zero. Small and affordable models in a minimal form factor that provide a full Linux operating system and essential ports with low power consumption.

Compute Module (CM). Boards designed for embedded and industrial applications that provide the same hardware as flagship SBCs but in a smaller form factor with no on-board connectors. Instead, they connect to a separate baseboard that supplies the necessary ports and pins.

Pico (microcontroller boards). Small and versatile microcontroller boards that don’t run Linux. Instead of removable storage, programs are flashed directly onto on-board memory. Pico microcontrollers are ideal for real-time control and lightweight embedded projects.

### source/J-S03/041/02 · page_text

[Raspberry Pi computer hardware / Power supply / Typical power requirements](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#typical-power-requirements) · cosine distance 0.2799

Product: Pi 500+; Recommended PSU current capacity: 5.0A; Maximum total USB peripheral current draw: 1.6A; Typical bare-board active current consumption: 800mA (with LEDs off and SSD inactive)

Product: Zero; Recommended PSU current capacity: 1.2A; Maximum total USB peripheral current draw: Limited by PSU, board, and connector ratings only; Typical bare-board active current consumption: 100mA

Product: Zero W; Recommended PSU current capacity: 1.2A; Maximum total USB peripheral current draw: Limited by PSU, board, and connector ratings only.; Typical bare-board active current consumption: 150mA

Product: Zero 2 W; Recommended PSU current capacity: 2A; Maximum total USB peripheral current draw: Limited by PSU, board, and connector ratings only.; Typical bare-board active current consumption: 350mA

Note The Raspberry Pi 5 provides 1.6A of power to downstream USB peripherals when connected to a power supply capable of 5A at +5V (25W). When connected to any other compatible power supply, the Raspberry Pi 5 restricts downstream USB devices to 600mA of power.

Most Raspberry Pi devices provide enough current to USB peripherals to power most USB devices, including keyboards, mice, and adapters. However, some devices require additional current, including modems, external disks, and high-powered antenna. To connect a USB device with power requirements that exceed the values specified in the table above, connect it using an externally-powered USB hub.

The power requirements of the Raspberry Pi increase as you make use of the various interfaces on the Raspberry Pi. Combined, the GPIO pins can draw 50mA safely; each pin can individually draw up to 16mA. The HDMI port uses 50mA. The Camera Module requires 250mA. USB keyboards and mice can take as little as 100mA or as much as 1000mA. Check the power rating of the devices you plan to connect to the Raspberry Pi and purchase a power supply accordingly. If you’re not sure, use an externally-powered USB hub.

Run the following command to check the status of power output to the USB ports:

### source/J-S02/008/01 · page_text

[Getting started / Hardware prerequisites / Equipment / Input peripherals (keyboard and mouse)](https://www.raspberrypi.com/documentation/computers/getting-started.html#input-peripherals) · cosine distance 0.281

You can use any of the USB ports on your Raspberry Pi to connect a wired keyboard and a wired mouse. If you want to save the high-speed USB 3.0 (blue) ports for other, high-speed accessories, use the USB 2.0 (black) ports on your Raspberry Pi for your peripherals.

Plugging a keyboard into a Raspberry Pi Plugging a mouse into a Raspberry Pi

If you’re using an official Raspberry Pi keyboard or a Raspberry Pi keyboard computer, you can connect a wired mouse to one of the USB ports at the back. This keeps more USB ports available on your Raspberry Pi device.

### source/J-S03/002/01 · page_text

[Raspberry Pi computer hardware / Introduction / Flagship single-board computer (SBC) series](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#flagship-series) · cosine distance 0.2818

Model B indicates the presence of an Ethernet port. Model A indicates a lower-cost model in a smaller form factor with no Ethernet port, reduced RAM, and fewer USB ports to limit board height.

Important Raspberry Pi 2 Model B revisions 1.1 and 1.2 have reached End-of-Life (EoL) due to the discontinuation of the core SoC used in these products. The official EoL date was 16 October 2025. Raspberry Pi 2 Model B revision 1.3 offers the same mechanical footprint and a BCM2837B0 processor, and so is recommended for existing designs. For more information, see the official Obsolescence Notice.

Model: Raspberry Pi Model B; SoC: BCM2835; Memory: 256 MB 512 MB; GPIO: 26-pin GPIO header; Connectivity: HDMI 2 × USB 2.0 standard 15-pin, 1.0 mm pitch, 16 mm width, CSI (camera) port standard 15-pin, 1.0 mm pitch, 16 mm width, DSI (display) port 3.5 mm audio jack RCA composite video 100 Mb/s Ethernet RJ45 SD card slot micro-USB power

Model: Raspberry Pi Model A; SoC: BCM2835; Memory: 256 MB; GPIO: 26-pin GPIO header; Connectivity: HDMI USB 2.0 standard 15-pin, 1.0 mm pitch, 16 mm width, CSI (camera) port standard 15-pin, 1.0 mm pitch, 16 mm width, DSI (display) port 3.5 mm audio jack RCA composite video SD card slot micro-USB power

Model: Raspberry Pi Model B+; SoC: BCM2835; Memory: 512 MB; GPIO: 40-pin GPIO header; Connectivity: HDMI 4 × USB 2.0 standard 15-pin, 1.0 mm pitch, 16 mm width, CSI (camera) port standard 15-pin, 1.0 mm pitch, 16 mm width, DSI (display) port 3.5 mm AV jack 100 Mb/s Ethernet RJ45 microSD card slot micro-USB power

Model: Raspberry Pi Model A+; SoC: BCM2835; Memory: 256 MB 512 MB; GPIO: 40-pin GPIO header; Connectivity: HDMI USB 2.0 standard 15-pin, 1.0 mm pitch, 16 mm width, CSI (camera) port standard 15-pin, 1.0 mm pitch, 16 mm width, DSI (display) port 3.5 mm AV jack microSD card slot micro-USB power

## JT07-S

I'm buying another board for a small Linux service. Which Pi should I compare?
Skip for now—show me the options.

### source/J-S03/001/01 · page_text

[Raspberry Pi computer hardware / Introduction](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#introduction) · cosine distance 0.285

Raspberry Pi makes computers in several different series:

Single-board computers (SBCs). The flagship Raspberry Pi series offers high-performance hardware, a full Linux operating system, and a variety of common ports in a form factor roughly the size of a credit card.

Keyboard computers (X00). Raspberry Pi keyboard computers combine SBC hardware, a full Linux operating system, and common ports inside a compact keyboard case.

Zero. Small and affordable models in a minimal form factor that provide a full Linux operating system and essential ports with low power consumption.

Compute Module (CM). Boards designed for embedded and industrial applications that provide the same hardware as flagship SBCs but in a smaller form factor with no on-board connectors. Instead, they connect to a separate baseboard that supplies the necessary ports and pins.

Pico (microcontroller boards). Small and versatile microcontroller boards that don’t run Linux. Instead of removable storage, programs are flashed directly onto on-board memory. Pico microcontrollers are ideal for real-time control and lightweight embedded projects.

### source/J-S02/001/01 · page_text

[Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html) · cosine distance 0.2887

A Raspberry Pi device is a compact computer that is commonly used in two main ways: either as a desktop computer or as a headless (remote) computer. For more information about these options, see Set up your Raspberry Pi.

Raspberry Pi devices are available in several series:

Raspberry Pi single-board computers (SBC). Classic or 'flagship' Raspberry Pi devices that you can connect to a monitor, keyboard, and mouse like a desktop computer.

Raspberry Pi Zero. A smaller version of flagship Raspberry Pi devices with fewer USB ports and lower power consumption.

Raspberry Pi keyboard computers. Devices that have the computer built into a keyboard case, designed to be plugged into a monitor and mouse.

Raspberry Pi compute modules. Small system-on-module versions of Raspberry Pi computers designed for industrial and embedded applications.

Raspberry Pi Pico. A microcontroller board that uses Raspberry Pi microcontrollers (RP2040 or RP2350).

This page focuses on flagship SBCs, but much of the information also applies to Raspberry Pi Zero and keyboard computers. For detailed information about the full range of Raspberry Pi computer devices, see Raspberry Pi computer hardware.

### source/J-S03/039/01 · page_text

[Raspberry Pi computer hardware / Power supply / Recommended power supplies](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#recommended-power-supplies) · cosine distance 0.3153

For Raspberry Pi 1, Raspberry Pi 2, and Raspberry Pi 3, we recommend the 2.5A micro USB supply. For Raspberry Pi 4 and Raspberry Pi 400, we recommend the 3A USB-C Supply for Raspberry Pi 4. For Raspberry Pi 5, we recommend the 27 W USB-C Power Supply.

Note No Raspberry Pi models support USB-PPS.

Note If you use a third-party USB-PD multi-port power supply, plugging an additional device into the supply when your Raspberry Pi is connected causes a renegotiation between the supply and the Raspberry Pi. If the Raspberry Pi is powered, this happens seamlessly. If the Raspberry Pi is powered down, this renegotiation can cause the Raspberry Pi to boot.

### source/J-S06/001/01 · page_text

[Keyboard computers / Features](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html#features) · cosine distance 0.3255

The features of your Raspberry Pi keyboard computer depend on the model.

Raspberry Pi 500 and Raspberry Pi 500+ are faster than Raspberry Pi 400 due to the Cortex-A76 CPU, increased RAM, and upgraded GPU. The main differences between the Raspberry Pi 400 keyboard computer and the Raspberry Pi 500 and 500+ keyboard computers are:

Processor. Raspberry Pi 400 uses Cortex-A72 at 1.8 GHz; both Raspberry Pi 500 and 500+ use Cortex-A76 at 2.4 GHz, providing higher performance and efficiency.

Memory (RAM). Raspberry Pi 400 includes 4 GB of RAM; Raspberry Pi 500 includes 8 GB of RAM; Raspberry Pi 500+ includes 16 GB of RAM, providing smoother multitasking and support for more demanding applications.

GPU. Raspberry Pi 400 includes VideoCore VI at 500 MHz; both Raspberry Pi 500 and 500+ include VideoCore VII at 910 MHz, providing faster graphics and improved video decoding.

HDR video. All Raspberry Pi keyboard computers include two micro-HDMI ports, providing 4K displays, but Raspberry Pi 500 and 500+ also support HDR on HDMI outputs.

Power button. Raspberry Pi 400 doesn’t have a power button and is instead turned on and off with a combination of key presses (Fn + F10); both Raspberry Pi 500 and 500+ have a dedicated power key.

SoC. Raspberry Pi 400 includes the Broadcom chip, BCM2711; both Raspberry Pi 500 and 500+ use the Broadcom chip, BCM2712, in combination with the RP1 I/O controller.

Raspberry Pi 500+ offers additional features, including:

Mechanical keys with customisable RGB LEDs and replaceable keycaps. For more information, see Raspberry Pi 500+ mechanical keys. For instructions, see Customise your backlighting and Change your keycaps.

Internal 256 GB M.2 SSD, which comes installed with Raspberry Pi OS and is replaceable. For instructions, see Replace your M.2 SSD.

More RAM (16 GB). For a comparison, see the following table.

### source/J-S02/003/01 · page_text

[Getting started / Hardware prerequisites / Boot media](https://www.raspberrypi.com/documentation/computers/getting-started.html#boot-media) · cosine distance 0.3259

To function as a computer, your Raspberry Pi requires non-volatile storage containing an operating system (OS) image. This storage is called boot media, and the most common type is a microSD card. Some newer Raspberry Pi models can boot from other media, such as USB Mass Storage, network boot (PXE), and NVMe storage through PCIe.

You must configure your boot media before you assemble your Raspberry Pi, unless you are using a network install on Raspberry Pi 4B, 5, 500, or 500+, in which case you use the Raspberry Pi itself to configure the boot media.

Whichever storage device you choose for your boot media, it must have enough storage and speed to act as a hard-drive that holds your OS image. An OS image is pre-packaged software that, when installed onto your boot image, transforms your Raspberry Pi from a blank board into a working computer.

For step-by-step guidance on configuring the boot media for your Raspberry Pi, see Install an OS onto boot media.

Faster storage devices with higher read and write speeds improve the overall performance of your Raspberry Pi, making it run more smoothly. If you’re unsure which SD card to buy, consider an official Raspberry Pi microSD card. You might also need an SD card reader so that you can connect your microSD card to your computer to install an OS.

An official 128 GB Raspberry Pi microSD card

All models since Raspberry Pi Model B+ have a microSD card slot; these Raspberry Pi devices automatically boot from an inserted microSD card with a valid OS image.

If you have a Raspberry Pi keyboard computer (Raspberry Pi 400, 500, or 500+), or if you have a Raspberry Pi computer as part of a kit, your OS is already configured. You can change your configuration from the Control Centre or using raspi-config from the Terminal. For instructions, see Configuration.

### source/J-S03/002/01 · page_text

[Raspberry Pi computer hardware / Introduction / Flagship single-board computer (SBC) series](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#flagship-series) · cosine distance 0.3295

Model B indicates the presence of an Ethernet port. Model A indicates a lower-cost model in a smaller form factor with no Ethernet port, reduced RAM, and fewer USB ports to limit board height.

Important Raspberry Pi 2 Model B revisions 1.1 and 1.2 have reached End-of-Life (EoL) due to the discontinuation of the core SoC used in these products. The official EoL date was 16 October 2025. Raspberry Pi 2 Model B revision 1.3 offers the same mechanical footprint and a BCM2837B0 processor, and so is recommended for existing designs. For more information, see the official Obsolescence Notice.

Model: Raspberry Pi Model B; SoC: BCM2835; Memory: 256 MB 512 MB; GPIO: 26-pin GPIO header; Connectivity: HDMI 2 × USB 2.0 standard 15-pin, 1.0 mm pitch, 16 mm width, CSI (camera) port standard 15-pin, 1.0 mm pitch, 16 mm width, DSI (display) port 3.5 mm audio jack RCA composite video 100 Mb/s Ethernet RJ45 SD card slot micro-USB power

Model: Raspberry Pi Model A; SoC: BCM2835; Memory: 256 MB; GPIO: 26-pin GPIO header; Connectivity: HDMI USB 2.0 standard 15-pin, 1.0 mm pitch, 16 mm width, CSI (camera) port standard 15-pin, 1.0 mm pitch, 16 mm width, DSI (display) port 3.5 mm audio jack RCA composite video SD card slot micro-USB power

Model: Raspberry Pi Model B+; SoC: BCM2835; Memory: 512 MB; GPIO: 40-pin GPIO header; Connectivity: HDMI 4 × USB 2.0 standard 15-pin, 1.0 mm pitch, 16 mm width, CSI (camera) port standard 15-pin, 1.0 mm pitch, 16 mm width, DSI (display) port 3.5 mm AV jack 100 Mb/s Ethernet RJ45 microSD card slot micro-USB power

Model: Raspberry Pi Model A+; SoC: BCM2835; Memory: 256 MB 512 MB; GPIO: 40-pin GPIO header; Connectivity: HDMI USB 2.0 standard 15-pin, 1.0 mm pitch, 16 mm width, CSI (camera) port standard 15-pin, 1.0 mm pitch, 16 mm width, DSI (display) port 3.5 mm AV jack microSD card slot micro-USB power

## JT08-A

I need another board for an existing Pico setup. What can I buy without starting over?
Pico W with MicroPython. I want to retain Wi-Fi and the existing external GPIO connections.

### source/J-S01/016/01 · page_text

[Pico microcontroller boards / Wireless models](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless_models) · cosine distance 0.2324

Wireless Raspberry Pi Pico models (Raspberry Pi Pico W, Pico WH, Pico 2 W, and Pico 2 W with headers) integrate Wi-Fi and Bluetooth connectivity directly into the board, making them suitable for connected and IoT applications, without requiring external radio modules.

### source/J-S01/007/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-2) · cosine distance 0.2334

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

### source/J-S01/001/01 · page_text

[Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) · cosine distance 0.2413

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

### source/J-S01/008/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Resources for wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources-for-wireless-raspberry-pi-pico-boards) · cosine distance 0.2465

Raspberry Pi offers additional technical documentation relevant to Raspberry Pi Pico W and Pico WH:

RP2040 Datasheet: A microcontroller by Raspberry Pi

Raspberry Pi Pico W Datasheet: An RP2040-based microcontroller board

Hardware design with RP2040: Using RP2040 microcontrollers to build boards and products

Wi-Fi and Bluetooth connectivity on Pico W-series devices

Additionally, Raspberry Pi provides the following supporting hardware design resources:

Design files (Cadence Allegro): PCB design files for studying or reproducing the board layout.

STEP file: a 3-dimensional CAD model of the board for enclosure and mechanical design.

Fritzing part: component for use in Fritzing, an electronics design tool for layouts and schematics: Fritzing part for Raspberry Pi Pico W.

Important Design files for Raspberry Pi Pico W and Pico WH are openly available with no limitations. Raspberry Pi grants permission to use, copy, modify, and distribute the following designs for any purpose, with or without fee. Designs are provided 'as-is' and the author disclaims all warranties with regard to the design, including all implied warranties of merchantability and fitness. In no event shall the author be liable for any special, direct, indirect, or consequential damages or any damages whatsoever resulting from loss of use, data, or profits, whether in an action of contract, negligence, or other tortious action, arising out of or in connection with the use or performance of the design.

### source/J-S01/004/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features) · cosine distance 0.2525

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

### source/J-S01/014/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico 2 / Wireless Raspberry Pi Pico 2 boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-4) · cosine distance 0.2594

Raspberry Pi Pico 2 W and Pico 2 W with headers offer the same key features as Raspberry Pi Pico 2 and Pico 2 with headers, but with added wireless functionality. Specifically, Raspberry Pi Pico 2 W and Pico 2 W with headers offer the following key features:

RP2350 microcontroller chip, including:

A choice of CPU architectures that can run tasks in parallel. For more information, see Architecture switching:

Dual-core Arm Cortex-M33.

Dual-core Hazard3 RISC-V processor.

Flexible clock running up to 150 MHz.

520 kB of SRAM.

USB 1.1 controller and PHY with device and host support.

Low-power sleep and dormant modes.

Accurate clock and timer.

Temperature sensor.

Twelve Programmable I/O (PIO) state machines for custom peripheral support.

Flexible, user-programmable high-speed I/O.

Can emulate interfaces such as SD card and VGA.

Board features:

Drag-and-drop programming using mass storage over USB.

4 MB of on-board flash memory.

26 multi-function GPIO pins. For more information, see Non-wireless board layout.

Hardware and software compatibility with Raspberry Pi Pico 1.

Two timers with 4 alarms, and an AON timer.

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

For more information about the wireless hardware and functionality of Raspberry Pi Pico 2 W and Pico 2 W with headers, see Wireless models.

## JT08-S

I need another board for an existing Pico setup. What can I buy without starting over?
Skip for now—show me the options.

### source/J-S01/001/01 · page_text

[Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) · cosine distance 0.2808

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

### source/J-S01/020/01 · page_text

[Pico microcontroller boards / Board layouts / Non-wireless board layout](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#layout_non-wireless) · cosine distance 0.2847

Figure 3 and Figure 4 provide a top-down view of non-wireless Raspberry Pi Pico and Pico 2 boards, including their pinouts. Aside from minor visual differences, the main layout is the same for all non-wireless boards: Raspberry Pico, Pico H, Pico 2, and Pico 2 with headers. The only major visual difference between these non-wireless boards is the presence or absence of presoldered headers, and the exact nature of the SWD interface; for more information, see Debug connector (SWD).

The pinout and board layout diagram of a non-wireless Raspberry Pi Pico board The pinout and board layout diagram of a non-wireless Raspberry Pi Pico 2 board

Broadly, a non-wireless Raspberry Pi Pico board is laid out as follows:

The Micro USB port for power and data is located at the top edge of the board.

The LED (connected to GP25) is located to the left of the Micro USB port.

The BOOTSEL button is located under the USB port and to the left side of the board.

The microcontroller chip is located near the middle of the board.

The DEBUG pads (SWD interface) are located at the bottom edge of the board. For more information, see Debug connector (SWD).

40 pins are located on the left and right edges of the board, 20 on each side. For more information, see Pin functions.

### source/J-S01/019/01 · page_text

[Pico microcontroller boards / Board layouts](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#layouts) · cosine distance 0.2873

Raspberry Pi Pico boards provide minimal external circuitry to support the microcontroller chip. This section describes the physical layout and pin assignments (pinouts) of Raspberry Pi Pico boards. Non-wireless Raspberry Pi Pico boards share a common layout and pinout, as do wireless Raspberry Pi Pico boards.

### source/J-S01/004/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features) · cosine distance 0.2879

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

### source/J-S01/005/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Resources for non-wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources-for-non-wireless-raspberry-pi-pico-boards) · cosine distance 0.2905

Raspberry Pi offers additional technical documentation relevant to Raspberry Pi Pico and Pico H:

RP2040 Datasheet: A microcontroller by Raspberry Pi

Raspberry Pi Pico Datasheet: An RP2040-based microcontroller board

Hardware design with RP2040: Using RP2040 microcontrollers to build boards and products

Getting started with Raspberry Pi Pico-series microcontrollers: C/C++ development with Raspberry Pi Pico-series and other Raspberry Pi microcontroller-based boards

Additionally, Raspberry Pi provides the following supporting hardware design resources:

Design files (Cadence Allegro): PCB design files for studying or reproducing the board layout.

STEP file: a 3-dimensional CAD model of the board for enclosure and mechanical design.

Fritzing parts: components for use in Fritzing, an electronics design tool for layouts and schematics:

Fritzing part for Raspberry Pi Pico

Fritzing part for Raspberry Pi Pico H

Important Design files for Raspberry Pi Pico and Pico H are openly available with no limitations. Raspberry Pi grants permission to use, copy, modify, and distribute the following designs for any purpose, with or without fee. Designs are provided 'as-is' and the author disclaims all warranties with regard to the design, including all implied warranties of merchantability and fitness. In no event shall the author be liable for any special, direct, indirect, or consequential damages or any damages whatsoever resulting from loss of use, data, or profits, whether in an action of contract, negligence, or other tortious action, arising out of or in connection with the use or performance of the design.

### source/J-S01/003/01 · page_text

[Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#non-wireless_pico) · cosine distance 0.2911

Raspberry Pi Pico and Pico H are first-generation, non-wireless microcontroller boards based on the RP2040 chip. Both boards offer identical hardware capabilities, with the only physical differences being the presence of presoldered header pins on Raspberry Pi Pico H, and the style of the debug connector at the bottom of the boards. For more information, see Debug connector (SWD).

The pinout and board layout for Raspberry Pi Pico and Pico H is the same as for Raspberry Pi Pico 2 and Pico 2 with headers. For more information, see Non-wireless board layout.

## JT09-A

I'm buying another Pi. How do I tell whether paying for more memory is worth it?
The same Linux service on a Pi 4. I've measured roughly 3 GB peak total system memory, and expect some growth.

### source/J-S02/004/01 · page_text

[Getting started / Hardware prerequisites / Boot media / Recommended minimum storage requirements](https://www.raspberrypi.com/documentation/computers/getting-started.html#recommended-capacity) · cosine distance 0.3125

The boot media storage that you need depends on how much software is included in the OS version you install.

The following recommendations are enough to get started based on your chosen OS, but we recommend choosing more storage space to allow room to grow:

For Raspberry Pi OS (desktop with basic software), we recommend using an SD card with at least 32 GB of storage.

For Raspberry Pi OS Full (desktop with basic software and recommended applications), we recommend using an SD card with at least 32 GB of storage.

For Raspberry Pi OS Lite (a command-line-only version for headless setups), we recommend using an SD card with at least 8 GB of storage.

Other operating systems might have different storage requirements, so always check the documentation for the OS you plan to install.

### source/J-S02/003/01 · page_text

[Getting started / Hardware prerequisites / Boot media](https://www.raspberrypi.com/documentation/computers/getting-started.html#boot-media) · cosine distance 0.3178

To function as a computer, your Raspberry Pi requires non-volatile storage containing an operating system (OS) image. This storage is called boot media, and the most common type is a microSD card. Some newer Raspberry Pi models can boot from other media, such as USB Mass Storage, network boot (PXE), and NVMe storage through PCIe.

You must configure your boot media before you assemble your Raspberry Pi, unless you are using a network install on Raspberry Pi 4B, 5, 500, or 500+, in which case you use the Raspberry Pi itself to configure the boot media.

Whichever storage device you choose for your boot media, it must have enough storage and speed to act as a hard-drive that holds your OS image. An OS image is pre-packaged software that, when installed onto your boot image, transforms your Raspberry Pi from a blank board into a working computer.

For step-by-step guidance on configuring the boot media for your Raspberry Pi, see Install an OS onto boot media.

Faster storage devices with higher read and write speeds improve the overall performance of your Raspberry Pi, making it run more smoothly. If you’re unsure which SD card to buy, consider an official Raspberry Pi microSD card. You might also need an SD card reader so that you can connect your microSD card to your computer to install an OS.

An official 128 GB Raspberry Pi microSD card

All models since Raspberry Pi Model B+ have a microSD card slot; these Raspberry Pi devices automatically boot from an inserted microSD card with a valid OS image.

If you have a Raspberry Pi keyboard computer (Raspberry Pi 400, 500, or 500+), or if you have a Raspberry Pi computer as part of a kit, your OS is already configured. You can change your configuration from the Control Centre or using raspi-config from the Terminal. For instructions, see Configuration.

### source/J-S03/041/03 · page_text

[Raspberry Pi computer hardware / Power supply / Typical power requirements](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#typical-power-requirements) · cosine distance 0.3203

Copy to Clipboard

$ vcgencmd get_config usb_max_current_enable

The following table describes the amount of current (in amps) drawn by different Raspberry Pi models during various workloads:

Raspberry Pi 1B+

Raspberry Pi 2B

Raspberry Pi 3B

Raspberry Pi Zero

Raspberry Pi 4B

Boot

Max

0.26

0.40

0.75

0.20

0.85

Avg

0.22

0.22

0.35

0.15

0.7

Idle

Avg

0.20

0.22

0.30

0.10

0.6

Video playback (H.264)

Max

0.30

0.36

0.55

0.23

0.85

Avg

0.22

0.28

0.33

0.16

0.78

Stress

Max

0.35

0.82

1.34

0.35

1.25

Avg

0.32

0.75

0.85

0.23

1.2

Halt current

0.10

0.055

0.023

Note These measurements used a standard Raspberry Pi OS image (current as of 26 Feb 2016, or June 2019 for the Raspberry Pi 4), at room temperature, with the Raspberry Pi connected to a HDMI monitor, USB keyboard, and USB mouse. The Raspberry Pi 3 Model B was connected to a wireless LAN access point, the Raspberry Pi 4 was connected to Ethernet. All these power measurements are approximate and do not take into account power consumption from additional USB devices; power consumption can easily exceed these measurements if multiple additional USB devices or a HAT are connected to the Raspberry Pi.

### source/J-S02/005/01 · page_text

[Getting started / Hardware prerequisites / Boot media / Maximum supported capacity](https://www.raspberrypi.com/documentation/computers/getting-started.html#maximum-supported-capacity) · cosine distance 0.3412

You can use any SD card with a capacity of less than 2 TB. Cards with capacities above 2 TB aren’t supported because they exceed the limitations of the Master Boot Record (MBR). MBR is a partitioning system used on the SD card that tells your Raspberry Pi where to find the OS so that it can start up.

Some older Raspberry Pi devices can only boot from a boot partition of 256 GB or less. These include:

Raspberry Pi Zero.

The first flagship Raspberry Pi device.

Early Raspberry Pi 2 models with the BCM2836 SoC.

### source/J-S03/034/02 · page_text

[Raspberry Pi computer hardware / GPIO pads control / Current value](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#current-value) · cosine distance 0.3462

As an example, a drive strength of 16mA means that if you set the pad high, you can draw up to 16 mA, and the output voltage is guaranteed to be >=VOH. This also means that if you set a drive strength of 2mA and you draw 16mA, the voltage will not be VOH but lower. In fact, it might not be high enough to be seen as high by an external device.

There is more information on the physical characteristics of the GPIO pins.

Note On the Compute Module devices, it is possible to change the VDD IO from the standard 3.3 V. In this case, VOL and VOH will change according to the table in the GPIO section.

The Raspberry Pi 3.3 V supply was designed with a maximum current of ~3mA per GPIO pin. If you load each pin with 16mA, the total current is 272 mA. The 3.3 V supply will collapse under that level of load. Big current spikes will happen, especially if you have a capacitive load. Spikes will bounce around all the other pins near them. This is likely to cause interference with the SD card, or even the SDRAM behaviour.

### source/J-S02/059/01 · page_text

[Getting started / Configuration / Configuration on first boot / Software update](https://www.raspberrypi.com/documentation/computers/getting-started.html#software-update) · cosine distance 0.3485

If you configured internet access for your Raspberry Pi, or if your Raspberry Pi is connected to the internet using an Ethernet cable, you can update your OS and software to the latest versions.

During the software update process, the configuration wizard removes the non-default browser if you opted to uninstall it in the Browser step.

A software update can take up to half an hour, depending on how many updates are available and the speed of your internet connection.

Updating your software in the configuration wizard

## JT09-S

I'm buying another Pi. How do I tell whether paying for more memory is worth it?
Skip for now—show me the options.

### source/J-S02/003/01 · page_text

[Getting started / Hardware prerequisites / Boot media](https://www.raspberrypi.com/documentation/computers/getting-started.html#boot-media) · cosine distance 0.3129

To function as a computer, your Raspberry Pi requires non-volatile storage containing an operating system (OS) image. This storage is called boot media, and the most common type is a microSD card. Some newer Raspberry Pi models can boot from other media, such as USB Mass Storage, network boot (PXE), and NVMe storage through PCIe.

You must configure your boot media before you assemble your Raspberry Pi, unless you are using a network install on Raspberry Pi 4B, 5, 500, or 500+, in which case you use the Raspberry Pi itself to configure the boot media.

Whichever storage device you choose for your boot media, it must have enough storage and speed to act as a hard-drive that holds your OS image. An OS image is pre-packaged software that, when installed onto your boot image, transforms your Raspberry Pi from a blank board into a working computer.

For step-by-step guidance on configuring the boot media for your Raspberry Pi, see Install an OS onto boot media.

Faster storage devices with higher read and write speeds improve the overall performance of your Raspberry Pi, making it run more smoothly. If you’re unsure which SD card to buy, consider an official Raspberry Pi microSD card. You might also need an SD card reader so that you can connect your microSD card to your computer to install an OS.

An official 128 GB Raspberry Pi microSD card

All models since Raspberry Pi Model B+ have a microSD card slot; these Raspberry Pi devices automatically boot from an inserted microSD card with a valid OS image.

If you have a Raspberry Pi keyboard computer (Raspberry Pi 400, 500, or 500+), or if you have a Raspberry Pi computer as part of a kit, your OS is already configured. You can change your configuration from the Control Centre or using raspi-config from the Terminal. For instructions, see Configuration.

### source/J-S02/004/01 · page_text

[Getting started / Hardware prerequisites / Boot media / Recommended minimum storage requirements](https://www.raspberrypi.com/documentation/computers/getting-started.html#recommended-capacity) · cosine distance 0.3262

The boot media storage that you need depends on how much software is included in the OS version you install.

The following recommendations are enough to get started based on your chosen OS, but we recommend choosing more storage space to allow room to grow:

For Raspberry Pi OS (desktop with basic software), we recommend using an SD card with at least 32 GB of storage.

For Raspberry Pi OS Full (desktop with basic software and recommended applications), we recommend using an SD card with at least 32 GB of storage.

For Raspberry Pi OS Lite (a command-line-only version for headless setups), we recommend using an SD card with at least 8 GB of storage.

Other operating systems might have different storage requirements, so always check the documentation for the OS you plan to install.

### source/J-S02/068/01 · page_text

[Getting started / Next steps / Recommended applications](https://www.raspberrypi.com/documentation/computers/getting-started.html#recommended-applications) · cosine distance 0.3343

Raspberry Pi OS includes pre-installed applications that allow you to start using your Raspberry Pi as soon as possible.

You can download other recommended applications for free: select the Raspberry Pi icon in the top-left corner of the screen, and then select Preferences > Recommended Software. From here, you can install a variety of recommended applications.

For example, if you plan to use your Raspberry Pi as a home computer, you might find LibreOffice useful for writing and editing documents and spreadsheets. You can also make your Raspberry Pi more accessible with the Orca screen reader, found under Universal Access.

### source/J-S02/035/01 · page_text

[Getting started / Install an OS onto boot media / Exceptions](https://www.raspberrypi.com/documentation/computers/getting-started.html#exceptions) · cosine distance 0.3345

Raspberry Pi 500 and some Raspberry Pi desktop and personal computer kits come with a microSD card that’s pre-installed with Raspberry Pi OS. Raspberry Pi 500+ also includes an SSD with Raspberry Pi OS pre-installed. In these cases, you don’t have to follow the installation instructions on this page. However, we recommend that you update the pre-installed OS to the latest version. For instructions, see Update your current Raspberry Pi software.

If you want to reconfigure your Raspberry Pi, you can do so from the menu at the top of the display attached to your Raspberry Pi. For example, you can set or change your wireless network from the Wi-Fi icon in the top-right corner. For instructions, see Connect to a wireless network in the Configuration page.

### source/J-S02/005/01 · page_text

[Getting started / Hardware prerequisites / Boot media / Maximum supported capacity](https://www.raspberrypi.com/documentation/computers/getting-started.html#maximum-supported-capacity) · cosine distance 0.3371

You can use any SD card with a capacity of less than 2 TB. Cards with capacities above 2 TB aren’t supported because they exceed the limitations of the Master Boot Record (MBR). MBR is a partitioning system used on the SD card that tells your Raspberry Pi where to find the OS so that it can start up.

Some older Raspberry Pi devices can only boot from a boot partition of 256 GB or less. These include:

Raspberry Pi Zero.

The first flagship Raspberry Pi device.

Early Raspberry Pi 2 models with the BCM2836 SoC.

### source/J-S02/039/01 · page_text

[Getting started / Install an OS onto boot media / Install using Imager / Step 2. Configure the fundamentals](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-2-configure-the-fundamentals) · cosine distance 0.342

Tell Raspberry Pi Imager what combination of hardware and OS you want to use:

In the Device tab, select your Raspberry Pi model from the list and then select Next.

In the OS tab, choose an operating system and then select Next.

You can either choose an existing OS to install (the recommended OS for your Raspberry Pi model is at the top of the list) or select Use Custom to install an OS from an image on your computer.

Connect your storage device to your computer. For example, plug a microSD card into your computer using an external or built-in SD card reader.

In the Storage tab, select your storage device and then select Next.

If you have more than one storage device connected to your computer, take care to choose the correct storage device. You can often identify the correct storage device by size. If you’re unsure, disconnect the other devices until you’ve identified the device that you want to image.

If the OS you’re writing is customisable, the Customisation tab opens.

Warning We strongly recommend that you keep Exclude system drives selected. This prevents you from permanently erasing your data and rendering your host computer inoperable.

We recommend that you now follow the instructions in Step 3. Customise your operating system (recommended). If you don’t want to do this now, you’re asked for the same information again at first boot. For Raspberry Pi OS, this first-boot configuration happens in the configuration wizard.
