# Software compatibility

Source-backed research notes. Selection guidance is an authored inference, not a publisher quote.

## Match MicroPython and CircuitPython to the exact board

Raspberry Pi links distinct MicroPython UF2 targets for Pico, Pico W, Pico 2 and Pico 2 W. CircuitPython also provides a Pico 2 target. Firmware and library assumptions should follow the specified board and programming environment.

Guidance: Preserve a course's required language and board features. Use the current firmware for the actual target, and describe a change of generation as something to verify against dependencies.

Limits: A valid firmware download alone does not confirm all teaching material, binary extensions or libraries. Requirements supplied by a fictional instructor in a conversation are scenario context, not publisher findings.

## Replacement identity and migration effort

Different Pico generations and wireless variants have their own documented hardware and firmware targets. Wireless and non-wireless onboard LED handling is not identical in all examples. The MicroPython RP2 documentation describes board and interface differences.

Guidance: Start from the exact old board and software when minimizing change. Compare buying the same model with a newer target and a fitted-header alternative, preserving the user's required connections and wireless capability.

Limits: Same footprint or same family is insufficient evidence for drop-in compatibility. With no identification after a skipped question, qualify the choices instead of inventing the old board.

## Source passages

- [Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — source/J-S01/001; page_text
- [Pico microcontroller boards / Raspberry Pi Pico](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#pico1) — source/J-S01/002; page_text
- [Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#non-wireless_pico) — source/J-S01/003; page_text
- [Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features) — source/J-S01/004; page_text
- [Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Resources for non-wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources-for-non-wireless-raspberry-pi-pico-boards) — source/J-S01/005; page_text
- [Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless_pico) — source/J-S01/006; page_text
- [Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-2) — source/J-S01/007; page_text
- [Pico microcontroller boards / Raspberry Pi Pico / Wireless Raspberry Pi Pico boards / Resources for wireless Raspberry Pi Pico boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources-for-wireless-raspberry-pi-pico-boards) — source/J-S01/008; page_text
- [Pico microcontroller boards / Raspberry Pi Pico 2](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#pico2) — source/J-S01/009; page_text
- [Pico microcontroller boards / Raspberry Pi Pico 2 / Non-wireless Raspberry Pi Pico 2 boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#non-wireless_pico2) — source/J-S01/010; page_text
- [Pico microcontroller boards / Raspberry Pi Pico 2 / Non-wireless Raspberry Pi Pico 2 boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-3) — source/J-S01/011; page_text
- [Pico microcontroller boards / Raspberry Pi Pico 2 / Non-wireless Raspberry Pi Pico 2 boards / Resources](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources) — source/J-S01/012; page_text
- [Pico microcontroller boards / Raspberry Pi Pico 2 / Wireless Raspberry Pi Pico 2 boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless_pico2) — source/J-S01/013; page_text
- [Pico microcontroller boards / Raspberry Pi Pico 2 / Wireless Raspberry Pi Pico 2 boards / Key features](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features-4) — source/J-S01/014; page_text
- [Pico microcontroller boards / Raspberry Pi Pico 2 / Wireless Raspberry Pi Pico 2 boards / Resources for wireless Raspberry Pi Pico 2 boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources-for-wireless-raspberry-pi-pico-2-boards) — source/J-S01/015; page_text
- [Pico microcontroller boards / Wireless models](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless_models) — source/J-S01/016; page_text
- [Pico microcontroller boards / Wireless models / Wireless hardware and antenna](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless-hardware-and-antenna) — source/J-S01/017; page_text
- [Pico microcontroller boards / Wireless models / Wireless software licensing](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#wireless-software-licensing) — source/J-S01/018; page_text
- [Pico microcontroller boards / Board layouts](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#layouts) — source/J-S01/019; page_text
- [Pico microcontroller boards / Board layouts / Non-wireless board layout](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#layout_non-wireless) — source/J-S01/020; page_text
- [Pico microcontroller boards / Board layouts / Wireless board layout](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#layout_wireless) — source/J-S01/021; page_text
- [Pico microcontroller boards / Board layouts / Pin functions](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#pin_functions) — source/J-S01/022; page_text
- [Pico microcontroller boards / Debug connector (SWD)](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#swd) — source/J-S01/023; page_text
- [Pico microcontroller boards / Debug connector (SWD) / Debug connector locations](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#debug-connector-locations) — source/J-S01/024; page_text
- [Pico microcontroller boards / Debug connector (SWD) / Debug connector types](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#debug-connector-types) — source/J-S01/025; page_text
- [Pico microcontroller boards / Software utilities](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#software-utilities) — source/J-S01/026; page_text
- [Pico microcontroller boards / Software utilities / Identify what has been programmed](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#identify-what-has-been-programmed) — source/J-S01/027; page_text
- [Pico microcontroller boards / Software utilities / Debug using a Pico-series device](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#debug-using-a-pico-series-device) — source/J-S01/028; page_text
- [Pico microcontroller boards / Software utilities / Reset flash memory](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#reset-flash-memory) — source/J-S01/029; page_text
- [Pico microcontroller boards / Software utilities / Resources for software development](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#resources-for-software-development) — source/J-S01/030; page_text
- [MicroPython on Pico / Focused factual notes](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — source/J-S04/001; factual_notes
- [Page body](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/001; page_text
- [Quick reference for the RP2](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/002; page_text
- [Quick reference for the RP2 / Installing MicroPython](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/003; page_text
- [Quick reference for the RP2 / General board control](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/004; page_text
- [Quick reference for the RP2 / Networking / WLAN](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/005; page_text
- [Quick reference for the RP2 / Delay and timing](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/006; page_text
- [Quick reference for the RP2 / Timers](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/007; page_text
- [Quick reference for the RP2 / Pins and GPIO](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/008; page_text
- [Quick reference for the RP2 / Programmable IO (PIO)](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/009; page_text
- [Quick reference for the RP2 / UART (serial bus)](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/010; page_text
- [Quick reference for the RP2 / PWM (pulse width modulation)](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/011; page_text
- [Quick reference for the RP2 / ADC (analog to digital conversion)](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/012; page_text
- [Quick reference for the RP2 / Software SPI bus](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/013; page_text
- [Quick reference for the RP2 / Hardware SPI bus](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/014; page_text
- [Quick reference for the RP2 / Software I2C bus](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/015; page_text
- [Quick reference for the RP2 / Hardware I2C bus](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/016; page_text
- [Quick reference for the RP2 / I2S bus](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/017; page_text
- [Quick reference for the RP2 / Real time clock (RTC)](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/018; page_text
- [Quick reference for the RP2 / WDT (Watchdog timer)](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/019; page_text
- [Quick reference for the RP2 / OneWire driver](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/020; page_text
- [Quick reference for the RP2 / NeoPixel and APA106 driver](https://docs.micropython.org/en/latest/rp2/quickref.html) — source/J-S05/021; page_text
- [CircuitPython download for Pico 2 / Focused factual notes](https://circuitpython.org/board/raspberry_pi_pico2/) — source/J-S09/001; factual_notes
- [MicroPython download for Pico 2 W / Focused factual notes](https://micropython.org/download/RPI_PICO2_W/) — source/J-S10/001; factual_notes
