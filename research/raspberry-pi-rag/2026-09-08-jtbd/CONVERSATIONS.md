# Buying-job conversations

Agent-authored references; human review pending. Prices and stock are a September 7 snapshot. Each pair is one opener with answered/skipped variations.

## JT01-A · Robin · Get past confusing choices and buy with confidence · Answered

Persona: hobbyist · Job: robin-resolve-choice

**User:** I'm shopping for a Pi or Pico and the names are confusing. What should I buy?

**Reference assistant:** Do you want to run computer apps on the board itself, or mainly connect buttons and sensors? You can skip this and compare the options with assumptions.

**User:** Mostly buttons and sensors; I already have a laptop.

**Reference assistant:** You already have a computer and want electronics control. These three are microcontrollers: they run your embedded program, rather than a Linux desktop.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Starting with plug-in circuits. RP2350 · 520 KB SRAM · 4 MB flash · fitted headers · no wireless. Fitted headers remove a soldering step when connecting a breadboard. Pico 2 offers room for larger embedded programs. Tradeoff: No built-in Wi-Fi. A data cable and compatible circuit parts are still needed. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04.

- **B · [Raspberry Pi Pico 2 - RP2350](https://www.adafruit.com/product/6006) · $6.25** — Keeping the board price down. RP2350 · 520 KB SRAM · 4 MB flash · bare pads · no wireless. The same Pico 2 processor and memory cost less without fitted headers. Tradeoff: Connecting external circuits normally needs soldered connections or headers; the saving is small once those are added. Condition: Choose if you can solder, get help, or initially work through USB and the onboard LED. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04.

- **C · [Raspberry Pi Pico 2W](https://www.adafruit.com/product/6087) · $7.00** — Adding wireless control later. RP2350 · 520 KB SRAM · 4 MB flash · 2.4 GHz Wi-Fi · bare pads. Pico 2 W adds 2.4 GHz Wi-Fi for sending sensor readings or receiving commands. Tradeoff: Headers are not fitted. Wireless firmware and network setup add work. Condition: Choose if wireless growth matters and you can arrange suitable soldered connections. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K01.

**User:** I choose A — Raspberry Pi Pico 2 with Header.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/6328. This conversation ends with your selected board; no order has been placed.

## JT01-S · Robin · Get past confusing choices and buy with confidence · Skipped

Persona: hobbyist · Job: robin-resolve-choice

**User:** I'm shopping for a Pi or Pico and the names are confusing. What should I buy?

**Reference assistant:** Do you want to run computer apps on the board itself, or mainly connect buttons and sensors? You can skip this and compare the options with assumptions.

**User:** Skip for now—show me the options.

**Reference assistant:** I'll show three different directions. I haven't assumed that you need Wi-Fi, Linux, or a complete kit; choose the learning route that sounds useful.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Controlling physical inputs and outputs. RP2350 · 520 KB SRAM · 4 MB flash · fitted headers · no wireless. A Pico 2 with fitted headers is an approachable base for embedded Python and breadboard connections. Tradeoff: It is a microcontroller, not a Linux computer. No built-in wireless. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04.

- **B · [Raspberry Pi 3 - Model B - ARMv8 with 1G RAM](https://www.adafruit.com/product/3055) · $35.00** — Running Linux services as well as circuits. Linux computer · 1 GB RAM · 100 Mbps Ethernet · four USB 2.0 ports. Pi 3 Model B runs Raspberry Pi OS and has wired networking, USB and a fitted GPIO header. Tradeoff: Its 1 GB memory is limited; add compatible storage and power. A laptop USB connection alone is not the setup. Snapshot: in_stock. Evidence: J-K01, J-K07, J-K08.

- **C · [Raspberry Pi 400 Desktop - Computer Only](https://www.adafruit.com/product/4795) · $60.00** — Learning with a keyboard computer. Pi 400 keyboard computer · 4 GB RAM · computer-only listing. Pi 400 puts a Linux computer inside a keyboard, useful if you want desktop-style interaction. Tradeoff: This is the computer-only listing. Display, storage, power and mouse requirements still count; it is larger than a bare board. Snapshot: in_stock. Evidence: J-K01, J-K07.

**User:** I choose B — Raspberry Pi 3 - Model B - ARMv8 with 1G RAM.

**Reference assistant:** Your pick is Raspberry Pi 3 - Model B - ARMv8 with 1G RAM (Adafruit SKU 3055). Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/3055. This conversation ends with your selected board; no order has been placed.

## JT02-A · Robin · Buy something I can use without unexpected setup work · Answered

Persona: hobbyist · Job: robin-avoid-setup-surprises

**User:** I want a Pi or Pico I can use with my laptop without a lot of setup surprises.

**Reference assistant:** Are you comfortable soldering headers, or would you prefer a board with them already fitted? You can skip this and compare the options with assumptions.

**User:** I don't want to solder anything.

**Reference assistant:** For solder-free GPIO access, these listings already have headers. Only the Pico connects to your laptop as the normal programming path; the Linux boards need their own OS, storage and suitable power.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Programming circuits from your laptop. RP2350 · 520 KB SRAM · 4 MB flash · fitted headers · no wireless. Pre-fitted Pico 2 headers support breadboard wiring without soldering the board. Tradeoff: No Wi-Fi. Breadboard, wires and a Micro-USB data cable are separate unless already owned. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K05.

- **B · [Raspberry Pi Model 3 A+](https://www.adafruit.com/product/4027) · $25.00** — A compact Linux route. Linux computer · 512 MB RAM · Wi-Fi · one USB 2.0 port · no Ethernet. Pi 3 A+ includes its GPIO header and Wi-Fi, so board assembly need not involve soldering. Tradeoff: Only 512 MB memory and one USB port; no wired Ethernet. OS preparation is more involved than Pico firmware. Condition: Choose if you want Linux and accept the storage, power and network setup. Snapshot: in_stock. Evidence: J-K07, J-K08, J-K03, J-K05.

- **C · [Raspberry Pi 3 - Model B - ARMv8 with 1G RAM](https://www.adafruit.com/product/3055) · $35.00** — Linux with more connection options. Linux computer · 1 GB RAM · 100 Mbps Ethernet · four USB 2.0 ports. Pi 3 Model B provides a fitted GPIO header, multiple USB ports and wired Ethernet. Tradeoff: Costs more than either microcontroller or A+; storage and power remain separate. Condition: Choose if a Linux computer is useful, rather than expecting USB programming like a Pico. Snapshot: in_stock. Evidence: J-K01, J-K07, J-K08, J-K03, J-K05.

**User:** I choose A — Raspberry Pi Pico 2 with Header.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/6328. This conversation ends with your selected board; no order has been placed.

## JT02-S · Robin · Buy something I can use without unexpected setup work · Skipped

Persona: hobbyist · Job: robin-avoid-setup-surprises

**User:** I want a Pi or Pico I can use with my laptop without a lot of setup surprises.

**Reference assistant:** Are you comfortable soldering headers, or would you prefer a board with them already fitted? You can skip this and compare the options with assumptions.

**User:** Skip for now—show me the options.

**Reference assistant:** I won't assume you're happy to solder. Option A avoids that step for breadboard wiring; B and C trade assembly work for a lower board price or wireless capability.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Avoiding header assembly. RP2350 · 520 KB SRAM · 4 MB flash · fitted headers · no wireless. Fitted headers make external wiring easier when you have a compatible breadboard and jumpers. Tradeoff: No wireless, and this is a board rather than a starter kit. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K05.

- **B · [Raspberry Pi Pico 2 - RP2350](https://www.adafruit.com/product/6006) · $6.25** — Using USB first, adding wiring later. RP2350 · 520 KB SRAM · 4 MB flash · bare pads · no wireless. You can load firmware over USB and begin with the onboard LED before adding external circuits. Tradeoff: The pads are bare, so later breadboard use needs headers and soldering. Condition: Choose if a soldering step or help with assembly is acceptable. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K05.

- **C · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — Starting a wireless embedded path. RP2040 · 264 KB SRAM · 2 MB flash · 2.4 GHz Wi-Fi · bare pads. Pico W provides Wi-Fi without moving up to a Linux computer. Tradeoff: Bare pads and the older RP2040 memory budget; a data cable is needed. Condition: Choose if Wi-Fi matters and you can arrange the external connections. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K05.

**User:** I choose C — Raspberry Pi Pico W. I will check the stated condition before buying.

**Reference assistant:** Your pick is Raspberry Pi Pico W (Adafruit SKU 5526). Check this before buying: Choose if Wi-Fi matters and you can arrange the external connections. Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/5526. This conversation ends with your selected board; no order has been placed.

## JT03-A · Robin · Turn trusted instructions into the right item to buy · Answered

Persona: hobbyist · Job: robin-follow-trusted-instructions

**User:** I found a Pico W tutorial. Can you help me buy the right board for it?

Pasted requirements (paraphrased for this example): use a Raspberry Pi Pico W or Pico 2 W, install WipperSnapper for that board, and connect it to Adafruit IO over Wi-Fi.

**Reference assistant:** Do you want to keep the tutorial's WipperSnapper software, or are you open to another programming approach? You can skip this and compare the options with assumptions.

**User:** Keep WipperSnapper and the Wi-Fi approach.

**Reference assistant:** Keeping WipperSnapper narrows this to wireless Pico variants. Adafruit's guide covers Pico W and Pico 2 W. The workflow needs compatible Wi-Fi, board-specific firmware and an Adafruit IO account; it is a cloud-connected route.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — Following the Pico W example closely. RP2040 · 264 KB SRAM · 2 MB flash · 2.4 GHz Wi-Fi · bare pads. This matches the named Pico W board in the guide and has the required wireless interface. Tradeoff: Fitted headers are absent, so external circuit connections need assembly. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K06.

- **B · [Raspberry Pi Pico 2W](https://www.adafruit.com/product/6087) · $7.00** — Using the guide with newer Pico hardware. RP2350 · 520 KB SRAM · 4 MB flash · 2.4 GHz Wi-Fi · bare pads. The guide also supports Pico 2 W; it offers more memory while preserving this wireless approach. Tradeoff: Install the Pico 2 W firmware target. Extra memory is not required merely to follow this guide; headers are bare. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K06.

- **C · [Raspberry Pi Pico WH - Pico Wireless with Headers Soldered](https://www.adafruit.com/product/5544) · $7.00** — Keeping Pico W with fitted headers. RP2040 · 264 KB SRAM · 2 MB flash · Wi-Fi · fitted headers. Pico WH adds fitted headers to the Pico W hardware, useful for plug-in external wiring. Tradeoff: The saved retailer snapshot marks it out of stock; headers do not change the need for the cloud setup. Condition: Only purchase if Adafruit has restocked it and the header arrangement suits your circuit. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04, J-K06.

**User:** I choose B — Raspberry Pi Pico 2W.

**Reference assistant:** Your pick is Raspberry Pi Pico 2W (Adafruit SKU 6087). Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/6087. This conversation ends with your selected board; no order has been placed.

## JT03-S · Robin · Turn trusted instructions into the right item to buy · Skipped

Persona: hobbyist · Job: robin-follow-trusted-instructions

**User:** I found a Pico W tutorial. Can you help me buy the right board for it?

Pasted requirements (paraphrased for this example): use a Raspberry Pi Pico W or Pico 2 W, install WipperSnapper for that board, and connect it to Adafruit IO over Wi-Fi.

**Reference assistant:** Do you want to keep the tutorial's WipperSnapper software, or are you open to another programming approach? You can skip this and compare the options with assumptions.

**User:** Skip for now—show me the options.

**Reference assistant:** I'll preserve the pasted tutorial's Wi-Fi and WipperSnapper path as an explicit assumption. These alternatives do not silently substitute a non-wireless Pico. If the cloud requirement is the part you dislike, add that context to change the comparison.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — Closest match to the named tutorial board. RP2040 · 264 KB SRAM · 2 MB flash · 2.4 GHz Wi-Fi · bare pads. Pico W follows the guide's baseline hardware choice. Tradeoff: Bare headers need assembly for external wiring. The Adafruit IO and Wi-Fi requirements still apply. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K06.

- **B · [Raspberry Pi Pico 2W](https://www.adafruit.com/product/6087) · $7.00** — More embedded memory on the same guide path. RP2350 · 520 KB SRAM · 4 MB flash · 2.4 GHz Wi-Fi · bare pads. Pico 2 W is explicitly covered by the guide; select its own firmware in the setup tool. Tradeoff: Costs more than Pico W in the saved catalog and still has no fitted headers. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K06.

- **C · [Raspberry Pi Pico 2W with Header](https://www.adafruit.com/product/6315) · $8.00** — Wireless Pico 2 with fitted connections. RP2350 · 520 KB SRAM · 4 MB flash · Wi-Fi · fitted headers. The header version reduces the soldering needed to connect a breadboard while retaining Pico 2 W hardware. Tradeoff: It is out of stock in the snapshot, so it is a restock alternative. Condition: Proceed only after stock returns and the tutorial's wireless/cloud assumptions match your plans. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04, J-K06.

**User:** I choose A — Raspberry Pi Pico W.

**Reference assistant:** Your pick is Raspberry Pi Pico W (Adafruit SKU 5526). Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/5526. This conversation ends with your selected board; no order has been placed.

## JT04-A · Alex · Make a first purchase I can learn with · Answered

Persona: student · Job: alex-approachable-first-purchase

**User:** I know a little Python and want to buy my first board to learn with.

**Reference assistant:** Would you rather program circuits from your existing computer, or learn to use Linux on the Pi itself? You can skip this and compare the options with assumptions.

**User:** I'd like to program circuits from my laptop first.

**Reference assistant:** Starting from your laptop points to Pico programming. MicroPython and CircuitPython have board-specific downloads; choose one that matches your learning material. Here are three ways to trade setup effort against price and wireless growth.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — An easy start with physical circuits. RP2350 · 520 KB SRAM · 4 MB flash · fitted headers · no wireless. Fitted headers let you connect a breadboard without first soldering the board. Tradeoff: No wireless. Python on a microcontroller has different libraries and limits from desktop Python. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K07.

- **B · [Raspberry Pi Pico 2 - RP2350](https://www.adafruit.com/product/6006) · $6.25** — A lower board cost with the same processor. RP2350 · 520 KB SRAM · 4 MB flash · bare pads · no wireless. Pico 2 provides the same memory and programming platform as the header version. Tradeoff: You save $1.25 on the board but may need headers, tools or help for external circuits. Condition: Choose if soldering is manageable or your first exercises use only USB and the onboard LED. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K07.

- **C · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — Learning wireless embedded programming. RP2040 · 264 KB SRAM · 2 MB flash · 2.4 GHz Wi-Fi · bare pads. Pico W supports a networked learning route with a lower board price than Pico 2 with headers. Tradeoff: Less memory than Pico 2 and no fitted headers; wireless code adds another learning task. Condition: Choose if Wi-Fi is an actual interest and the assembly step is acceptable. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K07.

**User:** I choose A — Raspberry Pi Pico 2 with Header.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/6328. This conversation ends with your selected board; no order has been placed.

## JT04-S · Alex · Make a first purchase I can learn with · Skipped

Persona: student · Job: alex-approachable-first-purchase

**User:** I know a little Python and want to buy my first board to learn with.

**Reference assistant:** Would you rather program circuits from your existing computer, or learn to use Linux on the Pi itself? You can skip this and compare the options with assumptions.

**User:** Skip for now—show me the options.

**Reference assistant:** Without choosing a learning route yet, compare embedded Python, Linux on a board, and a keyboard computer. Basic Python experience transfers, but none guarantees that desktop packages work unchanged.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Learning electronics with your existing computer. RP2350 · 520 KB SRAM · 4 MB flash · fitted headers · no wireless. Pico 2 is a small embedded target with fitted headers for circuits. Tradeoff: No Linux desktop or built-in wireless; you'll use another computer to program it. Condition: Choose if you have access to a programming computer and compatible USB data cable. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K07.

- **B · [Raspberry Pi 3 - Model B - ARMv8 with 1G RAM](https://www.adafruit.com/product/3055) · $35.00** — Learning Linux and lightweight services. Linux computer · 1 GB RAM · 100 Mbps Ethernet · four USB 2.0 ports. Pi 3 Model B supports Raspberry Pi OS, networking and a GPIO header. Tradeoff: Storage, power and initial OS setup cost time and money; 1 GB is limited for a busy desktop. Snapshot: in_stock. Evidence: J-K01, J-K07, J-K08.

- **C · [Raspberry Pi 400 Desktop - Computer Only](https://www.adafruit.com/product/4795) · $60.00** — A more desktop-like learning setup. Pi 400 keyboard computer · 4 GB RAM · computer-only listing. Pi 400 includes the keyboard and 4 GB memory in one Linux computer. Tradeoff: This listing excludes the rest of the kit. It needs a compatible display and other setup essentials. Snapshot: in_stock. Evidence: J-K01, J-K07.

**User:** I choose C — Raspberry Pi 400 Desktop - Computer Only.

**Reference assistant:** Your pick is Raspberry Pi 400 Desktop - Computer Only (Adafruit SKU 4795). Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/4795. This conversation ends with your selected board; no order has been placed.

## JT05-A · Alex · Buy the right variant for the material I am following · Answered

Persona: student · Job: alex-meet-learning-requirements

**User:** I need to buy a board for some learning material and don't want the wrong version.

**Reference assistant:** What exact board or required features do the materials name? You can skip this and compare the options with assumptions.

**User:** They say a Pico H with MicroPython and fitted headers. The instructor allows a Pico 2 with its matching MicroPython firmware; Wi-Fi isn't needed.

**Reference assistant:** Your course names Pico H and explicitly allows Pico 2. I'll respect that permission; I won't infer that any Pico-branded board is accepted. Only A is both aligned with what you supplied and marked in stock in our saved catalog.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — The instructor-approved newer substitute. RP2350 · 520 KB SRAM · 4 MB flash · fitted headers · no wireless. Pico 2 with fitted headers meets your stated assembly preference and uses the Pico 2 MicroPython build. Tradeoff: Examples that depend on RP2040-specific behavior still need the course's adaptation notes; it has no Wi-Fi. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04.

- **B · [Raspberry Pi Pico H - Pico with Headers Soldered](https://www.adafruit.com/product/5525) · $5.00** — The exact named course board. RP2040 · 264 KB SRAM · 2 MB flash · fitted headers · no wireless. Pico H is the original Pico hardware with fitted headers, aligning with the course's named variant. Tradeoff: The snapshot marks it out of stock. Condition: Use this route only if Adafruit restocks it in time for the course. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04.

- **C · [Raspberry Pi Pico 2W with Header](https://www.adafruit.com/product/6315) · $8.00** — A wireless extension, if the course permits it. RP2350 · 520 KB SRAM · 4 MB flash · Wi-Fi · fitted headers. Pico 2 W with headers could support later networking as well as wired exercises. Tradeoff: Your instructor's permission did not explicitly mention Pico 2 W, and it is out of stock. Condition: Requires both course approval for the W variant and retailer restock; use matching wireless firmware. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04.

**User:** I choose A — Raspberry Pi Pico 2 with Header.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/6328. This conversation ends with your selected board; no order has been placed.

## JT05-S · Alex · Buy the right variant for the material I am following · Skipped

Persona: student · Job: alex-meet-learning-requirements

**User:** I need to buy a board for some learning material and don't want the wrong version.

**Reference assistant:** What exact board or required features do the materials name? You can skip this and compare the options with assumptions.

**User:** Skip for now—show me the options.

**Reference assistant:** I can't verify a course match without its board or software requirement. These are three conditional starting points, not interchangeable course-approved choices. Check the relevant line in the material before buying, or paste it to refine the list.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico H - Pico with Headers Soldered](https://www.adafruit.com/product/5525) · $5.00** — Material that names original Pico H. RP2040 · 264 KB SRAM · 2 MB flash · fitted headers · no wireless. The original RP2040 Pico with fitted headers preserves that named hardware target. Tradeoff: It is out of stock in the snapshot. Condition: Choose only if the material specifies or allows Pico H and it returns to stock. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04.

- **B · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Material that permits Pico 2. RP2350 · 520 KB SRAM · 4 MB flash · fitted headers · no wireless. Pico 2 with fitted headers is a convenient current-catalog candidate for its own MicroPython target. Tradeoff: Pico 2 hardware and firmware are not identical to original Pico. Condition: Choose only if the course allows Pico 2 or provides an adaptation. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04.

- **C · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — Material that explicitly needs Pico W networking. RP2040 · 264 KB SRAM · 2 MB flash · 2.4 GHz Wi-Fi · bare pads. Pico W retains the original wireless Pico target for Wi-Fi exercises. Tradeoff: Bare pads mean additional assembly; wireless firmware differs from non-W Pico. Condition: Choose only if Pico W is named or approved and you can arrange the needed connections. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04.

**User:** I choose B — Raspberry Pi Pico 2 with Header. I will check the stated condition before buying.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Check this before buying: Choose only if the course allows Pico 2 or provides an adaptation. Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/6328. This conversation ends with your selected board; no order has been placed.

## JT06-A · Alex · Stay within my real starting budget · Answered

Persona: student · Job: alex-affordable-complete-start

**User:** I have $15 to get started with a Pi or Pico. Which one should I buy?

**Reference assistant:** What equipment do you already have that you can use with the board? You can skip this and compare the options with assumptions.

**User:** A laptop, a USB data cable, a breadboard and jumper wires, but no soldering tools.

**Reference assistant:** Your laptop and wiring gear remove several starting costs. A avoids buying soldering tools; B and C are fitted-header restock alternatives. These are board prices from the saved catalog, not a promise that shipping and tax keep checkout below $15.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Starting with the equipment you own. RP2350 · 520 KB SRAM · 4 MB flash · fitted headers · no wireless. At $7.50, Pico 2 with headers leaves $7.50 of the stated budget before checkout charges. Tradeoff: No Wi-Fi, and the cable must carry data and fit Micro-USB. Condition: Confirm the cable connector and a checkout total within $15. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K05.

- **B · [Raspberry Pi Pico H - Pico with Headers Soldered](https://www.adafruit.com/product/5525) · $5.00** — The lowest-priced fitted-header alternative. RP2040 · 264 KB SRAM · 2 MB flash · fitted headers · no wireless. Pico H costs $5 in the snapshot and can use your breadboard without header soldering. Tradeoff: Older processor and less memory; the retailer snapshot says out of stock. Condition: Requires restock, a suitable data cable and an acceptable total including delivery and tax. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04, J-K05.

- **C · [Raspberry Pi Pico 2W with Header](https://www.adafruit.com/product/6315) · $8.00** — Wireless learning without header soldering. RP2350 · 520 KB SRAM · 4 MB flash · Wi-Fi · fitted headers. Pico 2 W with Header is $8, adding wireless while keeping fitted connections. Tradeoff: It is out of stock; wireless setup is extra work rather than a requirement to start. Condition: Requires restock and the complete checkout cost to stay within the budget. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04, J-K05.

**User:** I choose A — Raspberry Pi Pico 2 with Header. I will check the stated condition before buying.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Check this before buying: Confirm the cable connector and a checkout total within $15. Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/6328. This conversation ends with your selected board; no order has been placed.

## JT06-S · Alex · Stay within my real starting budget · Skipped

Persona: student · Job: alex-affordable-complete-start

**User:** I have $15 to get started with a Pi or Pico. Which one should I buy?

**Reference assistant:** What equipment do you already have that you can use with the board? You can skip this and compare the options with assumptions.

**User:** Skip for now—show me the options.

**Reference assistant:** I'll keep the board price below $15 but won't assume you own a computer or a data cable. These are candidate boards; without those essentials and checkout charges, a complete $15 start has not been established.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Reducing assembly costs. RP2350 · 520 KB SRAM · 4 MB flash · fitted headers · no wireless. Pico 2 with headers avoids adding a soldering step for breadboard wiring. Tradeoff: $7.50 excludes a programming computer, cable, circuit parts and checkout charges. Condition: Choose if you have access to a computer and compatible data cable and the total fits $15. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K05.

- **B · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — Low-priced wireless learning. RP2040 · 264 KB SRAM · 2 MB flash · 2.4 GHz Wi-Fi · bare pads. Pico W is $6 in the saved catalog and provides 2.4 GHz Wi-Fi. Tradeoff: Headers are not fitted; external wiring may consume the remaining budget. Condition: Choose if your equipment and connection method are already covered within the total budget. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K05.

- **C · [Raspberry Pi Pico 2W](https://www.adafruit.com/product/6087) · $7.00** — Wireless with more embedded memory. RP2350 · 520 KB SRAM · 4 MB flash · 2.4 GHz Wi-Fi · bare pads. Pico 2 W is $7 and offers more memory than Pico W. Tradeoff: Bare pads and programming essentials still need to be accounted for. Condition: Choose if you can supply the required equipment and connection work without exceeding $15. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K05.

**User:** I choose A — Raspberry Pi Pico 2 with Header. I will check the stated condition before buying.

**Reference assistant:** Your pick is Raspberry Pi Pico 2 with Header (Adafruit SKU 6328). Check this before buying: Choose if you have access to a computer and compatible data cable and the total fits $15. Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/6328. This conversation ends with your selected board; no order has been placed.

## JT07-A · Morgan · Verify technical fit before committing to a purchase · Answered

Persona: experienced-builder · Job: morgan-verify-technical-fit

**User:** I'm buying another board for a small Linux service. Which Pi should I compare?

**Reference assistant:** Do you require built-in wired Ethernet? You can skip this and compare the options with assumptions.

**User:** Yes. I need wired Ethernet, and USB ports for existing devices.

**Reference assistant:** Linux and built-in Ethernet rule out Pico and the A+ board. These three Pi computers offer wired networking and several USB ports; port specifications alone don't guarantee your devices' driver support or service performance.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi 3 - Model B - ARMv8 with 1G RAM](https://www.adafruit.com/product/3055) · $35.00** — An inexpensive light-service host. Linux computer · 1 GB RAM · 100 Mbps Ethernet · four USB 2.0 ports. Pi 3 Model B has 100 Mbps Ethernet, four USB 2.0 ports and 1 GB RAM. Tradeoff: Lowest capability here; 1 GB and its network interface constrain growth. Condition: Your service, OS and USB devices must work within this platform's limits. Snapshot: in_stock. Evidence: J-K01, J-K07, J-K08.

- **B · [Raspberry Pi 3 - Model B+ - 1.4GHz Cortex-A53 with 1GB RAM](https://www.adafruit.com/product/3775) · $54.00** — A modest step within the Pi 3 family. Linux computer · 1 GB RAM · Gigabit Ethernet over USB 2.0 · four USB 2.0 ports. Pi 3 B+ retains 1 GB RAM and USB 2.0 while offering a faster Ethernet interface than Model B. Tradeoff: Its Gigabit Ethernet shares a USB 2.0 path, so it does not provide line-rate Gigabit throughput. Condition: Choose if the workload and expected network rate fit those limits. Snapshot: in_stock. Evidence: J-K08.

- **C · [Raspberry Pi 4 Model B - 4 GB RAM](https://www.adafruit.com/product/4296) · $120.00** — More memory and faster peripheral paths. Pi 4 · 4 GB RAM · Gigabit Ethernet · two USB 3.0 and two USB 2.0 ports. Pi 4 with 4 GB adds USB 3.0 ports and Gigabit Ethernet for more demanding attached storage or services. Tradeoff: The saved $120 board price is a substantial jump; use model-appropriate power, storage and cables. Condition: Confirm your peripheral drivers and service requirements; hardware capacity is not a measured performance result. Snapshot: in_stock. Evidence: J-K08, J-K10.

**User:** I choose C — Raspberry Pi 4 Model B - 4 GB RAM. I will check the stated condition before buying.

**Reference assistant:** Your pick is Raspberry Pi 4 Model B - 4 GB RAM (Adafruit SKU 4296). Check this before buying: Confirm your peripheral drivers and service requirements; hardware capacity is not a measured performance result. Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/4296. This conversation ends with your selected board; no order has been placed.

## JT07-S · Morgan · Verify technical fit before committing to a purchase · Skipped

Persona: experienced-builder · Job: morgan-verify-technical-fit

**User:** I'm buying another board for a small Linux service. Which Pi should I compare?

**Reference assistant:** Do you require built-in wired Ethernet? You can skip this and compare the options with assumptions.

**User:** Skip for now—show me the options.

**Reference assistant:** I'll show both wired and Wi-Fi-only hosts. All three run Linux, but I haven't assumed that the smallest board has enough memory or ports for your service.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Model 3 A+](https://www.adafruit.com/product/4027) · $25.00** — A compact Wi-Fi-only host. Linux computer · 512 MB RAM · Wi-Fi · one USB 2.0 port · no Ethernet. Pi 3 A+ is a lower-price Linux board with Wi-Fi. Tradeoff: 512 MB RAM, one USB 2.0 port and no built-in Ethernet. Condition: Choose only for a small supported workload with no wired-network requirement and few peripherals. Snapshot: in_stock. Evidence: J-K07, J-K08.

- **B · [Raspberry Pi 3 - Model B - ARMv8 with 1G RAM](https://www.adafruit.com/product/3055) · $35.00** — Basic wired connectivity. Linux computer · 1 GB RAM · 100 Mbps Ethernet · four USB 2.0 ports. Pi 3 Model B adds built-in Ethernet and more USB ports while keeping a lower board price. Tradeoff: 1 GB memory, 100 Mbps Ethernet and USB 2.0 limit expansion. Condition: Choose if your service and devices fit this older platform. Snapshot: in_stock. Evidence: J-K01, J-K07, J-K08.

- **C · [Raspberry Pi 4 Model B - 4 GB RAM](https://www.adafruit.com/product/4296) · $120.00** — More room for USB devices and memory. Pi 4 · 4 GB RAM · Gigabit Ethernet · two USB 3.0 and two USB 2.0 ports. Pi 4 with 4 GB offers USB 3.0, Gigabit Ethernet and a larger memory budget. Tradeoff: Costs much more than the Pi 3 options in this snapshot and needs appropriate power. Condition: Choose if those capacities matter to the service; otherwise the extra spend is not justified by evidence yet. Snapshot: in_stock. Evidence: J-K08, J-K10.

**User:** I choose B — Raspberry Pi 3 - Model B - ARMv8 with 1G RAM. I will check the stated condition before buying.

**Reference assistant:** Your pick is Raspberry Pi 3 - Model B - ARMv8 with 1G RAM (Adafruit SKU 3055). Check this before buying: Choose if your service and devices fit this older platform. Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/3055. This conversation ends with your selected board; no order has been placed.

## JT08-A · Morgan · Find a replacement without starting over · Answered

Persona: experienced-builder · Job: morgan-compatible-replacement

**User:** I need another board for an existing Pico setup. What can I buy without starting over?

**Reference assistant:** Which exact Pico variant and firmware are you using now? You can skip this and compare the options with assumptions.

**User:** Pico W with MicroPython. I want to retain Wi-Fi and the existing external GPIO connections.

**Reference assistant:** Keeping Pico W and MicroPython makes an exact model match the lowest-change route. The other two trade more capacity or fitted headers against migration or availability. Preserve your code and use the firmware target for the board you buy.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — Repeating the same hardware target. RP2040 · 264 KB SRAM · 2 MB flash · 2.4 GHz Wi-Fi · bare pads. Another Pico W retains the RP2040 wireless board family and external pin layout. Tradeoff: You still need to install firmware and copy your program; bare pads must suit your existing connections. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K09.

- **B · [Raspberry Pi Pico 2W](https://www.adafruit.com/product/6087) · $7.00** — Accepting a migration for more capacity. RP2350 · 520 KB SRAM · 4 MB flash · 2.4 GHz Wi-Fi · bare pads. Pico 2 W keeps the Pico form factor and wireless role, with more embedded memory. Tradeoff: Use the Pico 2 W MicroPython build and check pin-specific code and libraries; an existing UF2 is not assumed portable. Condition: Choose only if you can validate the software and connection behavior on RP2350. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K09.

- **C · [Raspberry Pi Pico WH - Pico Wireless with Headers Soldered](https://www.adafruit.com/product/5544) · $7.00** — The same wireless family with headers fitted. RP2040 · 264 KB SRAM · 2 MB flash · Wi-Fi · fitted headers. Pico WH adds fitted headers to Pico W, avoiding that assembly step. Tradeoff: It is out of stock, and fitted pins may not match a direct-soldered or tight enclosure setup. Condition: Requires restock and confirmation that the mechanical connection arrangement fits. Snapshot: out_of_stock. Evidence: J-K02, J-K03, J-K04, J-K09.

**User:** I choose A — Raspberry Pi Pico W.

**Reference assistant:** Your pick is Raspberry Pi Pico W (Adafruit SKU 5526). Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/5526. This conversation ends with your selected board; no order has been placed.

## JT08-S · Morgan · Find a replacement without starting over · Skipped

Persona: experienced-builder · Job: morgan-compatible-replacement

**User:** I need another board for an existing Pico setup. What can I buy without starting over?

**Reference assistant:** Which exact Pico variant and firmware are you using now? You can skip this and compare the options with assumptions.

**User:** Skip for now—show me the options.

**Reference assistant:** Without the old model or firmware, I can't promise a replacement that works unchanged. Compare these conditional routes and match the label or firmware target before buying; extra context can replace this list.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi Pico W](https://www.adafruit.com/product/5526) · $6.00** — Replacing an original wireless Pico. RP2040 · 264 KB SRAM · 2 MB flash · 2.4 GHz Wi-Fi · bare pads. Pico W is the closest route if your current board is the RP2040 W model. Tradeoff: Bare pads may differ from your current header arrangement. Condition: Choose only after confirming Pico W identity, software support and physical connections. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K09.

- **B · [Raspberry Pi Pico 2 with Header](https://www.adafruit.com/product/6328) · $7.50** — Replacing a non-wireless header-equipped Pico 2. RP2350 · 520 KB SRAM · 4 MB flash · fitted headers · no wireless. Pico 2 with Header may suit an RP2350 setup using plug-in connections. Tradeoff: It cannot preserve a Wi-Fi requirement and is not the original RP2040 Pico. Condition: Choose only when the existing setup allows this hardware and fitted-header layout. Snapshot: in_stock. Evidence: J-K01, J-K02, J-K03, J-K04, J-K09.

- **C · [Raspberry Pi Pico 2W](https://www.adafruit.com/product/6087) · $7.00** — A wireless Pico 2 migration. RP2350 · 520 KB SRAM · 4 MB flash · 2.4 GHz Wi-Fi · bare pads. Pico 2 W offers wireless capability and additional embedded memory. Tradeoff: A board-specific firmware build and software checks are required; headers are bare. Condition: Choose only if you accept migration work after identifying the old board. Snapshot: in_stock. Evidence: J-K02, J-K03, J-K04, J-K09.

**User:** I choose C — Raspberry Pi Pico 2W. I will check the stated condition before buying.

**Reference assistant:** Your pick is Raspberry Pi Pico 2W (Adafruit SKU 6087). Check this before buying: Choose only if you accept migration work after identifying the old board. Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/6087. This conversation ends with your selected board; no order has been placed.

## JT09-A · Morgan · Judge whether extra capability is worth the price · Answered

Persona: experienced-builder · Job: morgan-justify-capability

**User:** I'm buying another Pi. How do I tell whether paying for more memory is worth it?

**Reference assistant:** What workload or observed memory use are you sizing it for? You can skip this and compare the options with assumptions.

**User:** The same Linux service on a Pi 4. I've measured roughly 3 GB peak total system memory, and expect some growth.

**Reference assistant:** Your measured 3 GB peak is useful evidence for this particular service. A 4 GB board leaves roughly 1 GB on that measurement; growth can consume it. The two 8 GB options increase capacity, while Pi 5 also changes the platform.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi 4 Model B - 4 GB RAM](https://www.adafruit.com/product/4296) · $120.00** — Keeping purchase cost lower within Pi 4. Pi 4 · 4 GB RAM · Gigabit Ethernet · two USB 3.0 and two USB 2.0 ports. A 4 GB Pi 4 is above your observed 3 GB peak and preserves the Pi 4 family. Tradeoff: Headroom is modest and the same peak may not represent future demand. Condition: Choose if representative measurements and expected growth remain within available memory. Snapshot: in_stock. Evidence: J-K08, J-K10, J-K11.

- **B · [Raspberry Pi 4 Model B - 8 GB RAM](https://www.adafruit.com/product/4564) · $190.00** — More memory without changing board family. Pi 4 · 8 GB RAM · Gigabit Ethernet · USB 3.0 and USB 2.0. An 8 GB Pi 4 provides more capacity for the growth you expect. Tradeoff: The saved price is $70 above the 4 GB Pi 4. More RAM does not automatically make a CPU-bound service faster. Keep measuring growth; 8 GB is capacity, not a guarantee that every future workload fits. Snapshot: in_stock. Evidence: J-K08, J-K10, J-K11.

- **C · [Raspberry Pi 5 - 8 GB RAM](https://www.adafruit.com/product/5813) · $200.00** — More memory plus a newer platform. Pi 5 · 8 GB RAM · Gigabit Ethernet · newer CPU and I/O platform. An 8 GB Pi 5 offers that memory capacity alongside newer processing and I/O hardware. Tradeoff: It is $10 above the 8 GB Pi 4 in this snapshot, but power, cooling and accessory changes may add cost. Condition: Choose if you also want the platform change and have checked OS, software and accessories. Snapshot: in_stock. Evidence: J-K10, J-K11.

**User:** I choose B — Raspberry Pi 4 Model B - 8 GB RAM.

**Reference assistant:** Your pick is Raspberry Pi 4 Model B - 8 GB RAM (Adafruit SKU 4564). Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/4564. This conversation ends with your selected board; no order has been placed.

## JT09-S · Morgan · Judge whether extra capability is worth the price · Skipped

Persona: experienced-builder · Job: morgan-justify-capability

**User:** I'm buying another Pi. How do I tell whether paying for more memory is worth it?

**Reference assistant:** What workload or observed memory use are you sizing it for? You can skip this and compare the options with assumptions.

**User:** Skip for now—show me the options.

**Reference assistant:** No workload measurement yet, so I won't assign a universal RAM requirement. Here are three purchase tiers with the condition that would justify each. These prices describe the saved Adafruit offers, not manufacturer list prices.

Prices and availability are from the September 7, 2026 Adafruit snapshot. Check the listing and checkout total before buying. Pick A, B or C, or add what these options are missing and I can revise the three choices.

- **A · [Raspberry Pi 3 - Model B - ARMv8 with 1G RAM](https://www.adafruit.com/product/3055) · $35.00** — A modest, known-lightweight workload. Linux computer · 1 GB RAM · 100 Mbps Ethernet · four USB 2.0 ports. The 1 GB Pi 3 Model B is a lower-cost Linux option if requirements are small. Tradeoff: Older CPU, USB and networking as well as less memory; it is not just a RAM downgrade. Condition: Choose only if your software requirements or measurements establish that 1 GB is enough. Snapshot: in_stock. Evidence: J-K01, J-K07, J-K08, J-K10, J-K11.

- **B · [Raspberry Pi 4 Model B - 4 GB RAM](https://www.adafruit.com/product/4296) · $120.00** — A middle memory tier. Pi 4 · 4 GB RAM · Gigabit Ethernet · two USB 3.0 and two USB 2.0 ports. Pi 4 with 4 GB provides substantially more capacity while keeping the Pi 4 platform. Tradeoff: It can still be undersized or excessive; the workload has not been measured. Condition: Choose if the software requirements and growth estimate support this capacity. Snapshot: in_stock. Evidence: J-K08, J-K10, J-K11.

- **C · [Raspberry Pi 5 - 8 GB RAM](https://www.adafruit.com/product/5813) · $200.00** — A larger budget and newer hardware. Pi 5 · 8 GB RAM · Gigabit Ethernet · newer CPU and I/O platform. Pi 5 with 8 GB offers a higher capacity tier and a newer CPU/I/O platform. Tradeoff: More memory does not prove a better experience; it also needs appropriate power and software support. Condition: Choose if workload evidence and the value of the platform upgrade justify the total cost. Snapshot: in_stock. Evidence: J-K10, J-K11.

**User:** I choose B — Raspberry Pi 4 Model B - 4 GB RAM. I will check the stated condition before buying.

**Reference assistant:** Your pick is Raspberry Pi 4 Model B - 4 GB RAM (Adafruit SKU 4296). Check this before buying: Choose if the software requirements and growth estimate support this capacity. Open the Adafruit listing to verify the current offer and buy when ready: https://www.adafruit.com/product/4296. This conversation ends with your selected board; no order has been placed.

