# Customer-job conversations

Nine openers, 14 reference dialogues. Five openers have answered/skipped paths; four go directly to choices. Human acceptance is pending. Offer data is the September 7 snapshot.

## JT01-A · Robin — Project maker

Job: Automate a recurring task at home

**User:** I want to automate watering my plants. Should I buy a Pi or a Pico?

**Reference assistant:** Do you want this board to run Home Assistant, or just control the watering schedule? You can skip this.

**User:** Just the schedule and a moisture sensor. I don't need a home-automation server.

**Reference assistant:** For a standalone watering controller, these three Picos offer different setup and expansion tradeoffs. A pump or valve needs an appropriate driver and power supply; do not connect it directly to a GPIO pin.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Start wiring with fitted headers. Runs the small embedded program and connects to a breadboard without soldering board headers. Tradeoff: No built-in Wi-Fi; controller code and the sensor/output interface still need to be built. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, C-K01, C-K02.

- **B · [Raspberry Pi Pico 2 - RP2350](https://www.adafruit.com/product/6006) · $6.25** — The same controller with a lower board price. Has the same Pico 2 processor and memory as A. Tradeoff: Bare pads mean you must arrange soldered headers or another suitable connection. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, C-K01, C-K02.

- **C · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — Leave room for remote readings. Adds Wi-Fi if you later want to report plant conditions. Tradeoff: Older processor and less memory than Pico 2; bare pads and wireless setup add work. Wi-Fi is optional for this task. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, C-K01, C-K02.

**User:** I choose A — Raspberry Pi Pico 2 with Header.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Check the current listing when you are ready to buy: https://www.adafruit.com/product/6328

## JT01-S · Robin — Project maker

Job: Automate a recurring task at home

**User:** I want to automate watering my plants. Should I buy a Pi or a Pico?

**Reference assistant:** Do you want this board to run Home Assistant, or just control the watering schedule? You can skip this.

**User:** Skip for now; show me the choices.

**Reference assistant:** These represent two different roles: a small watering controller, or a Linux host for Home Assistant. The host is not a complete irrigation controller; neither board should drive a pump directly from GPIO.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — A dedicated watering controller. Fits an embedded schedule-and-sensor program without running a desktop or server. Tradeoff: No wireless or Linux applications. Condition: Choose for a standalone controller; you need access to a programming computer and USB data cable. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, C-K01, C-K02.

- **B · [Raspberry Pi 4 Model B - 4 GB RAM](https://www.adafruit.com/product/4296) · $120.00** — Host Home Assistant and coordinate automation. Pi 4 with 4 GB exceeds the current Home Assistant guide’s 2 GB suggested minimum. Tradeoff: Adds OS, storage and power setup; a separate compatible interface must operate the watering hardware. Condition: Choose if this board should host Home Assistant, not just run a small controller program. Snapshot: in_stock. Evidence: J-K08, J-K10, C-K01, C-K02.

- **C · [Raspberry Pi 5 - 8 GB RAM](https://www.adafruit.com/product/5813) · $200.00** — A newer Home Assistant host with more capacity. Pi 5 with 8 GB is within the documented Home Assistant installation route and leaves more RAM for a measured larger workload. Tradeoff: Highest snapshot board price here; extra RAM is not needed for a simple schedule and Pi 5 changes power/cooling considerations. Condition: Choose for a broader home-automation host and check the current Home Assistant Pi 5 setup requirements. Snapshot: in_stock. Evidence: J-K10, J-K11, C-K01, C-K02.

**User:** I choose A — Raspberry Pi Pico 2 with Header. That condition works for me.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Keep this condition in mind: Choose for a standalone controller; you need access to a programming computer and USB data cable. Check the current listing when you are ready to buy: https://www.adafruit.com/product/6328

## JT02-D · Robin — Project maker

Job: Keep track of conditions without checking in person

**User:** I want to see my greenhouse temperature and humidity on an Adafruit IO dashboard over Wi-Fi. What board should I buy?

**Reference assistant:** A wireless Pico is sufficient for this sensor-to-dashboard role. The Adafruit guide supports Pico W and Pico 2 W with board-specific WipperSnapper firmware. Ambient temperature and humidity require an external sensor; the chip’s own temperature is not greenhouse temperature.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — An economical wireless sensor node. Pico W is explicitly supported in the Adafruit WipperSnapper guide and connects over 2.4 GHz Wi-Fi. Tradeoff: Bare pads require an appropriate sensor connection; less memory than Pico 2 W. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, C-K03, J-K06.

- **B · [Raspberry Pi Pico 2W](https://www.adafruit.com/product/6087) · $7.00** — More embedded memory for future work. Pico 2 W is also covered by the guide and provides more SRAM and flash than Pico W. Tradeoff: Bare pads still need connections. Use the Pico 2 W firmware, not the Pico W image. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, C-K03, J-K06.

- **C · [Raspberry Pi Pico 2W with Header](https://www.adafruit.com/product/6315) · $8.00** — Wireless sensing with fitted headers. Provides Pico 2 W capability with headers ready for breadboard wiring. Tradeoff: Out of stock in the saved catalog; it is a restock alternative, not an immediately available offer. Condition: Only if Adafruit restocks this SKU; recheck the listing before planning around it. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04, C-K03, J-K06.

**User:** I choose A — Raspberry Pi Pico W.

**Reference assistant:** Your pick is Raspberry Pi Pico W (Adafruit SKU 5526). Check the current listing when you are ready to buy: https://www.adafruit.com/product/5526

## JT03-A · Robin — Project maker

Job: Recreate a useful device from trusted instructions

**User:** I found Adafruit's Pi-hole guide and want to block ads on my home network. What board should I get?

**Reference assistant:** Will it connect to your router by Ethernet, or use Wi-Fi? You can skip this.

**User:** Ethernet. It will sit beside the router.

**Reference assistant:** Adafruit’s old guide explicitly warns that its steps do not work with Pi-hole 6 and later. Use Pi-hole’s current instructions on a maintained supported OS. Pi-hole needs a Linux host, with a documented 512 MB RAM floor; the board must support a maintained Linux installation. All three below include Ethernet for your router-side setup.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi 3 - Model B - ARMv8 with 1G RAM](https://www.adafruit.com/product/3055) · $35.00** — A modest wired DNS-filter host. Provides Ethernet and 1 GB RAM, above Pi-hole’s documented 512 MB floor. Tradeoff: 100 Mbps Ethernet and USB 2.0; this is a lightweight-service option, not a throughput guarantee. Snapshot: in_stock. Evidence: J-K01, J-K07, J-K08, C-K04.

- **B · [Raspberry Pi 3 - Model B+ - 1.4GHz Cortex-A53 with 1GB RAM](https://www.adafruit.com/product/3775) · $54.00** — Another Pi 3 wired option. Also provides 1 GB RAM with onboard Ethernet and runs a supported Linux setup. Tradeoff: Costs more in this snapshot. Ethernet shares the USB 2.0 path; Pi-hole alone does not imply a need for this upgrade. Snapshot: in_stock. Evidence: J-K08, C-K04.

- **C · [Raspberry Pi 4 Model B - 4 GB RAM](https://www.adafruit.com/product/4296) · $120.00** — Room for additional measured Linux services. Has Ethernet, 4 GB RAM and USB 3.0 for a broader host role. Tradeoff: Much higher board price than A; Pi-hole by itself does not justify 4 GB. Snapshot: in_stock. Evidence: J-K08, J-K10, C-K04.

**User:** I choose A — Raspberry Pi 3 - Model B - ARMv8 with 1G RAM.

**Reference assistant:** Your pick is Raspberry Pi 3 - Model B - ARMv8 with 1G RAM (Adafruit SKU 3055). Check the current listing when you are ready to buy: https://www.adafruit.com/product/3055

## JT03-S · Robin — Project maker

Job: Recreate a useful device from trusted instructions

**User:** I found Adafruit's Pi-hole guide and want to block ads on my home network. What board should I get?

**Reference assistant:** Will it connect to your router by Ethernet, or use Wi-Fi? You can skip this.

**User:** Skip for now; show me the choices.

**Reference assistant:** Adafruit’s old guide explicitly warns that its steps do not work with Pi-hole 6 and later. Use Pi-hole’s current instructions on a maintained supported OS. Pi-hole needs a Linux host, with a documented 512 MB RAM floor; the board must support a maintained Linux installation. Since the connection is unspecified, compare a Wi-Fi-only board with two wired-capable hosts.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi Model 3 A+](https://www.adafruit.com/product/4027) · $25.00** — A minimal Wi-Fi-only host. The Pi 3 A+ has Wi-Fi and reaches the documented 512 MB RAM minimum. Tradeoff: No onboard Ethernet and no margin above the RAM floor; only one USB port. Condition: Choose only if Wi-Fi is acceptable, use a maintained supported OS, and keep the workload within its small memory budget. Snapshot: in_stock. Evidence: J-K07, J-K08, C-K04.

- **B · [Raspberry Pi 3 - Model B - ARMv8 with 1G RAM](https://www.adafruit.com/product/3055) · $35.00** — A modest wired DNS-filter host. Provides Ethernet and 1 GB RAM, above Pi-hole’s documented 512 MB floor. Tradeoff: 100 Mbps Ethernet and USB 2.0; this is a lightweight-service option, not a throughput guarantee. Snapshot: in_stock. Evidence: J-K01, J-K07, J-K08, C-K04.

- **C · [Raspberry Pi 4 Model B - 4 GB RAM](https://www.adafruit.com/product/4296) · $120.00** — Room for additional measured Linux services. Has Ethernet, 4 GB RAM and USB 3.0 for a broader host role. Tradeoff: Much higher board price than A; Pi-hole by itself does not justify 4 GB. Snapshot: in_stock. Evidence: J-K08, J-K10, C-K04.

**User:** I choose B — Raspberry Pi 3 - Model B - ARMv8 with 1G RAM.

**Reference assistant:** Your pick is Raspberry Pi 3 - Model B - ARMv8 with 1G RAM (Adafruit SKU 3055). Check the current listing when you are ready to buy: https://www.adafruit.com/product/3055

## JT04-A · Alex — Hands-on learner

Job: Learn programming by making something physical happen

**User:** I want to learn coding and electronics after class. Do I need a Pi or a Pico?

**Reference assistant:** Will you program it from a computer you already have, or does this need to be your computer too? You can skip this.

**User:** I have a laptop. I want to start with circuits and small programs.

**Reference assistant:** With a laptop available, a Pico is a practical base for learning code that controls electronics. These choices differ in wiring convenience and whether you want wireless experiments later.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Start with breadboard experiments. Fitted headers and Pico 2 capability support a hands-on embedded learning path. Tradeoff: No radio. Use a CircuitPython or MicroPython download matched to Pico 2. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K07.

- **B · [Raspberry Pi Pico 2 - RP2350](https://www.adafruit.com/product/6006) · $6.25** — Start with the onboard LED and add wiring later. Same processor and memory as A at a lower snapshot board price. Tradeoff: External circuits require arranging header soldering or other suitable connections. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K07.

- **C · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — Learn connected electronics later. Wi-Fi gives a path from local button/LED work to simple networked sensors. Tradeoff: Bare pads require connections, and wireless adds software concepts; Pico W has less memory than Pico 2. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K01, J-K07.

**User:** I choose A — Raspberry Pi Pico 2 with Header.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Check the current listing when you are ready to buy: https://www.adafruit.com/product/6328

## JT04-S · Alex — Hands-on learner

Job: Learn programming by making something physical happen

**User:** I want to learn coding and electronics after class. Do I need a Pi or a Pico?

**Reference assistant:** Will you program it from a computer you already have, or does this need to be your computer too? You can skip this.

**User:** Skip for now; show me the choices.

**Reference assistant:** If you already have a programming computer, A starts an embedded learning path. B and C are Linux computers for learning on the board itself; their listings do not include a complete desktop setup.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Learn embedded code and circuits. Fitted headers make external input/output easier to start. Tradeoff: Not a Linux desktop; no built-in wireless. Condition: Requires access to a programming computer and an appropriate USB data cable. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K07.

- **B · [Raspberry Pi 3 - Model B - ARMv8 with 1G RAM](https://www.adafruit.com/product/3055) · $35.00** — Learn Linux alongside electronics. A full computer can run a supported Raspberry Pi OS environment and GPIO exercises. Tradeoff: 1 GB RAM is limited for modern desktop tasks. Storage, power and an access/display setup are additional. Condition: Choose if Linux learning is part of the goal and the limited memory fits the intended applications. Snapshot: in_stock. Evidence: J-K01, J-K07, J-K08.

- **C · [Raspberry Pi 400 Desktop - Computer Only](https://www.adafruit.com/product/4795) · $60.00** — A keyboard-style Linux learning computer. Includes the computer in a keyboard with 4 GB RAM. Tradeoff: This is the computer-only offer; it still needs a suitable display/access setup, power and storage. Physical GPIO access differs from a bare board. Condition: Choose if you want a keyboard computer and can supply the remaining setup. Snapshot: in_stock. Evidence: J-K01, J-K07.

**User:** I choose A — Raspberry Pi Pico 2 with Header. That condition works for me.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Keep this condition in mind: Requires access to a programming computer and an appropriate USB data cable. Check the current listing when you are ready to buy: https://www.adafruit.com/product/6328

## JT05-D · Alex — Hands-on learner

Job: Complete practical lessons and understand the result

**User:** I'm following a CircuitPython lesson to wire a button and blink an LED. I have a laptop and can't solder. Which board should I buy?

**Reference assistant:** Use a Pico with fitted headers for this button-and-LED lesson. The original guide is Pico-based; install CircuitPython for the exact board you buy and check its pin labels.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — A currently stocked fitted-header learning board. Pico 2 with headers suits breadboard digital input/output without soldering board headers. Tradeoff: Use the Pico 2 firmware target; do not copy an original Pico firmware file blindly. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, C-K05.

- **B · [Raspberry Pi Pico H - Pico with Headers Soldered](https://www.adafruit.com/product/5525) · $5.00** — Stay with the original Pico generation. Pico H is the original RP2040 Pico with fitted headers, close to the guide’s original board. Tradeoff: Less memory than Pico 2 and out of stock in the saved catalog. Condition: Only if this SKU is restocked; do not count it as available now. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04, C-K05.

- **C · [Raspberry Pi Pico 2W with Header](https://www.adafruit.com/product/6315) · $8.00** — Keep wireless projects open for later. Pico 2 W with headers also has a board-specific CircuitPython download. Tradeoff: Wi-Fi is not needed for this lesson and this SKU is out of stock in the snapshot. Condition: Only if restocked; use its own firmware and check the lesson’s pin labels. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04, C-K05.

**User:** I choose A — Raspberry Pi Pico 2 with Header.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Check the current listing when you are ready to buy: https://www.adafruit.com/product/6328

## JT06-A · Alex — Hands-on learner

Job: Finish an experiment within a small budget

**User:** I need a board under $15 for a classroom temperature logger. I already have a laptop and a USB data cable.

**Reference assistant:** Do the readings need to reach a dashboard over Wi-Fi, or can they stay on the device? You can skip this.

**User:** We need to view them on a dashboard over Wi-Fi.

**Reference assistant:** Your Wi-Fi dashboard requirement narrows this to wireless Picos. All three board prices are below $15 in the saved snapshot; that is not a complete logger budget. Ambient temperature needs an external sensor. One documented dashboard route is WipperSnapper with Adafruit IO.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — An economical wireless sensor node. Pico W is explicitly supported in the Adafruit WipperSnapper guide and connects over 2.4 GHz Wi-Fi. Tradeoff: Bare pads require an appropriate sensor connection; less memory than Pico 2 W. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, C-K03, C-K05, J-K05.

- **B · [Raspberry Pi Pico 2W](https://www.adafruit.com/product/6087) · $7.00** — More embedded memory for future work. Pico 2 W is also covered by the guide and provides more SRAM and flash than Pico W. Tradeoff: Bare pads still need connections. Use the Pico 2 W firmware, not the Pico W image. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, C-K03, C-K05, J-K05.

- **C · [Raspberry Pi Pico 2W with Header](https://www.adafruit.com/product/6315) · $8.00** — Wireless sensing with fitted headers. Provides Pico 2 W capability with headers ready for breadboard wiring. Tradeoff: Out of stock in the saved catalog; it is a restock alternative, not an immediately available offer. Condition: Only if Adafruit restocks this SKU; recheck the listing before planning around it. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04, C-K03, C-K05, J-K05.

**User:** I choose A — Raspberry Pi Pico W.

**Reference assistant:** Your pick is Raspberry Pi Pico W (Adafruit SKU 5526). Check the current listing when you are ready to buy: https://www.adafruit.com/product/5526

## JT06-S · Alex — Hands-on learner

Job: Finish an experiment within a small budget

**User:** I need a board under $15 for a classroom temperature logger. I already have a laptop and a USB data cable.

**Reference assistant:** Do the readings need to reach a dashboard over Wi-Fi, or can they stay on the device? You can skip this.

**User:** Skip for now; show me the choices.

**Reference assistant:** These board prices fit the stated board-only budget. A supports local readings/logging; B and C leave a Wi-Fi dashboard path open. The board’s own chip temperature is not a substitute for a suitable ambient sensor.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — A simple wired/local logger. Fitted headers simplify connecting a sensor to an embedded logging program. Tradeoff: No Wi-Fi. Plan finite local storage and data export rather than assuming unlimited logging. Condition: Choose if local readings and later export are sufficient. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, C-K03, C-K05, J-K05.

- **B · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — An economical wireless sensor node. Pico W is explicitly supported in the Adafruit WipperSnapper guide and connects over 2.4 GHz Wi-Fi. Tradeoff: Bare pads require an appropriate sensor connection; less memory than Pico 2 W. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, C-K03, C-K05, J-K05.

- **C · [Raspberry Pi Pico 2W](https://www.adafruit.com/product/6087) · $7.00** — More embedded memory for future work. Pico 2 W is also covered by the guide and provides more SRAM and flash than Pico W. Tradeoff: Bare pads still need connections. Use the Pico 2 W firmware, not the Pico W image. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, C-K03, C-K05, J-K05.

**User:** I choose B — Raspberry Pi Pico W.

**Reference assistant:** Your pick is Raspberry Pi Pico W (Adafruit SKU 5526). Check the current listing when you are ready to buy: https://www.adafruit.com/product/5526

## JT07-A · Morgan — Returning technical builder

Job: Prove that a control-system idea will work

**User:** For a prototype that reads sensors and controls outputs, should I use a Pi or a Pico? I might add a web interface.

**Reference assistant:** Does the prototype need to run existing Linux software? You can skip this.

**User:** Yes. I already have a Linux Python service and packages I need to keep.

**Reference assistant:** Keep the Linux environment: a Pico will not run your existing Linux service unchanged. These computers provide different capacity and I/O tradeoffs; the service’s packages and attached hardware still need checking on the chosen board.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi 3 - Model B - ARMv8 with 1G RAM](https://www.adafruit.com/product/3055) · $35.00** — A small Linux proof of concept. Supports Linux with GPIO and Ethernet for a modest prototype. Tradeoff: Only 1 GB RAM, USB 2.0 and 100 Mbps Ethernet. Condition: Choose if the existing service and its dependencies fit this board’s limited capacity and supported OS. Snapshot: in_stock. Evidence: J-K01, J-K07, J-K08, C-K01.

- **B · [Raspberry Pi 4 Model B - 4 GB RAM](https://www.adafruit.com/product/4296) · $120.00** — A broader Linux prototype. 4 GB RAM, Gigabit Ethernet and USB 3.0 provide more room and interfaces than the Pi 3 option. Tradeoff: Higher board price; unspecified package or device compatibility is not guaranteed. Snapshot: in_stock. Evidence: J-K08, J-K10, J-K01, C-K01.

- **C · [Raspberry Pi 5 - 8 GB RAM](https://www.adafruit.com/product/5813) · $200.00** — Test on a newer Linux platform. 8 GB RAM and Pi 5’s newer platform can support a more demanding prototype after validation. Tradeoff: Highest price here, with Pi 5 power/cooling and peripheral compatibility work. Condition: Choose if the prototype benefits from the newer platform and you can validate its software and hardware interfaces. Snapshot: in_stock. Evidence: J-K10, J-K11, J-K01, C-K01.

**User:** I choose B — Raspberry Pi 4 Model B - 4 GB RAM.

**Reference assistant:** Your pick is Raspberry Pi 4 Model B - 4 GB RAM (Adafruit SKU 4296). Check the current listing when you are ready to buy: https://www.adafruit.com/product/4296

## JT07-S · Morgan — Returning technical builder

Job: Prove that a control-system idea will work

**User:** For a prototype that reads sensors and controls outputs, should I use a Pi or a Pico? I might add a web interface.

**Reference assistant:** Does the prototype need to run existing Linux software? You can skip this.

**User:** Skip for now; show me the choices.

**Reference assistant:** A simple web interface can run on a wireless microcontroller; it does not automatically require Linux. The choice is whether you want a small embedded application or a full Linux service environment.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi Pico 2W](https://www.adafruit.com/product/6087) · $7.00** — Prototype an embedded controller. Wireless Pico 2 can run embedded code for sensors/outputs and a suitably small network interface. Tradeoff: No Linux packages or desktop server stack; memory and networking are constrained. Condition: Choose if you can implement this as an embedded application rather than preserve a Linux service. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K01, C-K01.

- **B · [Raspberry Pi 3 - Model B - ARMv8 with 1G RAM](https://www.adafruit.com/product/3055) · $35.00** — A modest Linux proof of concept. Provides a full OS environment for a small Linux application and hardware interfaces. Tradeoff: Limited 1 GB RAM and older I/O; more system setup than a small firmware program. Condition: Choose for Linux software whose requirements fit this board. Snapshot: in_stock. Evidence: J-K01, J-K07, J-K08, C-K01.

- **C · [Raspberry Pi 4 Model B - 4 GB RAM](https://www.adafruit.com/product/4296) · $120.00** — More room for a Linux prototype. 4 GB RAM and USB 3.0 widen the set of practical Linux prototypes. Tradeoff: Costs more and still requires software/device validation; additional RAM is not always useful. Condition: Choose if a full Linux environment is needed and the interfaces fit the prototype. Snapshot: in_stock. Evidence: J-K08, J-K10, J-K01, C-K01.

**User:** I choose A — Raspberry Pi Pico 2W. That condition works for me.

**Reference assistant:** Your pick is Raspberry Pi Pico 2W (Adafruit SKU 6087). Keep this condition in mind: Choose if you can implement this as an embedded application rather than preserve a Linux service. Check the current listing when you are ready to buy: https://www.adafruit.com/product/6087

## JT08-D · Morgan — Returning technical builder

Job: Connect existing software to the hardware it needs

**User:** I'm moving my Linux data-logging service onto a dedicated board. It uses under 1 GB of RAM and needs Ethernet plus two USB 3 devices. What should I buy?

**Reference assistant:** Your stated workload points to a Linux computer with Ethernet and at least two USB 3 ports. All three below provide those ports. The under-1 GB measurement makes memory capacity a secondary difference; USB device drivers, shared I/O demand and power still need checking.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi 4 Model B - 4 GB RAM](https://www.adafruit.com/product/4296) · $120.00** — Meet the stated needs with the lowest price here. Pi 4 with 4 GB has substantial RAM margin over your reported use and supplies the requested ports. Tradeoff: Actual peripheral throughput and power demand have not been measured; 4 GB is not a performance guarantee. Snapshot: in_stock. Evidence: J-K08, J-K10, J-K11.

- **B · [Raspberry Pi 4 Model B - 8 GB RAM](https://www.adafruit.com/product/4564) · $190.00** — Reserve more memory on the same Pi 4 platform. Keeps Pi 4 interfaces while doubling RAM to 8 GB. Tradeoff: Costs more and adds no benefit for your current RAM use unless the workload grows. Snapshot: in_stock. Evidence: J-K08, J-K10, J-K11.

- **C · [Raspberry Pi 5 - 8 GB RAM](https://www.adafruit.com/product/5813) · $200.00** — Move to Pi 5 while keeping the requested port types. Offers 8 GB and a newer processor/platform with Ethernet and two USB 3 ports. Tradeoff: Requires checking Pi 5 software support, power and cooling; the task as stated does not require this upgrade. Snapshot: in_stock. Evidence: J-K10, J-K11, J-K08.

**User:** I choose A — Raspberry Pi 4 Model B - 4 GB RAM.

**Reference assistant:** Your pick is Raspberry Pi 4 Model B - 4 GB RAM (Adafruit SKU 4296). Check the current listing when you are ready to buy: https://www.adafruit.com/product/4296

## JT09-D · Morgan — Returning technical builder

Job: Expand a working build without unnecessary rework

**User:** My Pi 4 service peaks at about 3 GB of total RAM use and I expect it to grow. Which board should I buy for another instance?

**Reference assistant:** Your measured 3 GB total peak makes memory margin the useful comparison. A leaves a small margin, B increases capacity on Pi 4, and C also changes the platform. Extra RAM does not make a workload faster unless memory was limiting it.

Prices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.

- **A · [Raspberry Pi 4 Model B - 4 GB RAM](https://www.adafruit.com/product/4296) · $120.00** — Keep the next instance close to today’s size. 4 GB can contain the stated 3 GB total peak with a modest remaining margin. Tradeoff: Growth can consume that margin quickly; the lowest price here is not the strongest growth choice. Condition: Choose only if expected near-term growth stays within the margin and you continue measuring total memory use. Snapshot: in_stock. Evidence: J-K08, J-K10, J-K09, J-K11.

- **B · [Raspberry Pi 4 Model B - 8 GB RAM](https://www.adafruit.com/product/4564) · $190.00** — Add capacity with less platform change. 8 GB gives more memory margin while staying in the Pi 4 family. Tradeoff: Higher price; neither identical software behavior nor unlimited future capacity is guaranteed. Snapshot: in_stock. Evidence: J-K08, J-K10, J-K09, J-K11.

- **C · [Raspberry Pi 5 - 8 GB RAM](https://www.adafruit.com/product/5813) · $200.00** — Combine more memory with a platform upgrade. 8 GB and Pi 5 allow a newer platform if there are reasons beyond RAM to migrate. Tradeoff: Retest the OS, packages and peripherals, and account for Pi 5 power/cooling. More RAM alone is not a speed claim. Snapshot: in_stock. Evidence: J-K10, J-K11, J-K09.

**User:** I choose B — Raspberry Pi 4 Model B - 8 GB RAM.

**Reference assistant:** Your pick is Raspberry Pi 4 Model B - 8 GB RAM (Adafruit SKU 4564). Check the current listing when you are ready to buy: https://www.adafruit.com/product/4564

