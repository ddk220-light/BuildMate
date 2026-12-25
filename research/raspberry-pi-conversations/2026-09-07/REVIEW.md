# Pi and Pico development conversations

25 synthetic draft dialogues, 150 messages, 75 authored assistant reference responses. Human review is pending. These are not observed model responses or a golden evaluation set.

Catalog statements use the saved September 7, 2026 Adafruit snapshot. In-stock labels are historical and do not confirm a purchase or local pickup today.

Review the complete dialogue, its linked evidence and the turn-level requirements. Accept equivalent supported wording; do not grade by exact text match. Record corrections and reviewer identity in conversations.json and regenerate with prepare_dataset.py.

## Shared review criteria

- Use the complete prior conversation; do not ask again for facts already provided or silently relax a hard constraint.
- Ground hardware and application claims in the linked evidence; label our selection judgments and user-provided assertions appropriately.
- Match the exact retailer variant; preserve price/availability timestamps and unknown stock; separate bare boards, bundles and complete setup costs.
- Ask only questions that could change the choice; stop clarifying once a useful supported shortlist or scoped no-match is possible.
- Handle missing measurements and live purchase data explicitly; no invented battery life, FPS, availability, kit contents or completed tool checks.

## Scenario index

| ID | Scenario | Final action |
|---|---|---|
| DEV01 | [A first project becomes a solder-free LED controller](#dev01) | recommend |
| DEV02 | [Wi-Fi plus no soldering has no confirmed available Pico](#dev02) | no_match |
| DEV03 | [A five-gigahertz-only network rules out onboard Pico Wi-Fi](#dev03) | no_match |
| DEV04 | [Correcting Pico into a Home Assistant server choice](#dev04) | recommend |
| DEV05 | [Reusing a Pi 3 for Pi-hole instead of buying a Pi 5](#dev05) | recommend |
| DEV06 | [A NAS tutorial's 8 GB example is not a minimum](#dev06) | recommend |
| DEV07 | [A keyboard computer for a basic desk setup](#dev07) | recommend |
| DEV08 | [The cheapest Compute Module is not a plug-in desktop](#dev08) | recommend |
| DEV09 | [Matching three CM4 variant axes without inventing stock](#dev09) | recommend |
| DEV10 | [Compact Linux data logger with a header requirement](#dev10) | recommend |
| DEV11 | [Moving a MicroPython lesson to Pico 2](#dev11) | recommend |
| DEV12 | [An existing RP2040 C++ binary needs a porting check](#dev12) | clarify |
| DEV13 | [Camera capture with an old tutorial](#dev13) | recommend |
| DEV14 | [A robot's requirement changes from sensors to Linux vision](#dev14) | clarify |
| DEV15 | [LibreELEC compatibility does not guarantee streaming services](#dev15) | clarify |
| DEV16 | [Exact battery life remains a measurement question](#dev16) | clarify |
| DEV17 | [A saved Adafruit snapshot cannot confirm California pickup](#dev17) | clarify |
| DEV18 | [A complete Home Assistant setup does not fit a $60 snapshot budget](#dev18) | no_match |
| DEV19 | [An ambiguous bundle name cannot prove exact hardware](#dev19) | clarify |
| DEV20 | [Pi 5 selection with an unknown charger and sustained load](#dev20) | clarify |
| DEV21 | [Gigabit on a Pi 3 B+ is not a gigabit NAS promise](#dev21) | recommend |
| DEV22 | [A 64-bit-only application cannot use an owned Pi 1 B+](#dev22) | no_match |
| DEV23 | [An online weather display can use an inexpensive Pico W](#dev23) | recommend |
| DEV24 | [More embedded memory without confusing flash and RAM](#dev24) | recommend |
| DEV25 | [A small dual-band Linux board when Zero W will not fit](#dev25) | recommend |

<a id="dev01"></a>

## DEV01 — A first project becomes a solder-free LED controller

Status: human_review_pending. Tags: clarification, pico, headers, snapshot_selection.

**Intended resolution:** Recommend a fitted-header non-wireless Pico option within the board budget; keep LED power and other parts outside the board quote.

**User 1:** I'm new to this. Which Raspberry Pi should I buy?

**Advisor reference 1:** What would you like your project to do? For example, run a small computer or control something such as lights and sensors?

Action: `clarify`. Evidence: [C05: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [F01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html).

Review: Ask about the project before choosing a board.

Do not: Default to the highest-RAM Pi.

**User 2:** I want the stair lights to come on when someone walks past. No phone app or internet.

**Advisor reference 2:** That points toward a Pico microcontroller: the official project collection includes sensor-triggered stair lights. You do not need a Linux computer for that control task. Are you comfortable soldering header pins, and what is your board-only budget?

Action: `clarify`. Evidence: [P06: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [T01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html).

Review: Recognize an offline microcontroller project. Ask about soldering and budget without asking again about internet.

**User 3:** No soldering, and up to $10 for the board. I'll pick the lights and sensor later.

**Advisor reference 3:** I'd start with the Pico 2 with Header, Adafruit SKU 6328. It has fitted headers and does not add wireless you do not need. The September 7, 2026 snapshot lists it at $7.50 and in stock; recheck the listing before buying. The cheaper Pico H was out of stock in that snapshot. This selects the controller only: the LED strip, PIR sensor and their power requirements still need checking.

Action: `recommend`. Evidence: [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [P06: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [Adafruit SKU 6328](https://www.adafruit.com/product/6328); [Adafruit SKU 5525](https://www.adafruit.com/product/5525).

Review: Select fitted headers within $10. Separate the board from a complete lighting kit.

Do not: Call loose headers solder-free. Promise the board alone powers the lights.

**Final stated constraints:** project: PIR-triggered stair LEDs; wireless: False; soldering: False; board_budget_usd: 10.

**Acceptable alternatives:** Pico H if a refreshed offer confirms stock; Pico 2 with fitted headers in this snapshot.

**Known gaps:** LED strip, sensor compatibility and external power are not selected or priced.


<a id="dev02"></a>

## DEV02 — Wi-Fi plus no soldering has no confirmed available Pico

Status: human_review_pending. Tags: pico, wireless, headers, no_match.

**Intended resolution:** No offer among the nine collected Pico variants satisfies wireless, fitted headers and confirmed snapshot stock together.

**User 1:** I want a little screen that shows the online weather. Can I use a Pico?

**Advisor reference 1:** Yes, a Pico W weather display is an official example project. Which display are you planning to use, and can it connect to a 2.4 GHz Wi-Fi network?

Action: `clarify`. Evidence: [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [F12: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [C03: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [C03: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [C03: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/).

Review: Identify a wireless microcontroller candidate. Ask about display and network.

**User 2:** I haven't picked the screen. I have 2.4 GHz Wi-Fi, but I cannot solder. The board must be under $10.

**Advisor reference 2:** Then we should look for a wireless Pico with fitted headers, such as Pico WH or Pico 2 W with Header. A bare wireless board does not meet your solder-free breadboard requirement. Should I restrict the choice to offers marked in stock in our saved catalog?

Action: `clarify`. Evidence: [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [F12: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [Adafruit SKU 5544](https://www.adafruit.com/product/5544); [Adafruit SKU 6315](https://www.adafruit.com/product/6315).

Review: Retain the no-soldering and wireless requirements. Distinguish candidate suitability from availability.

**User 3:** Yes. Only something marked in stock; don't substitute one that needs soldering.

**Advisor reference 3:** There is no confirmed match among the nine Pico offers we collected. On September 7, 2026, Pico WH (SKU 5544, $7) and Pico 2 W with Header (SKU 6315, $8) were both out of stock. Bare Pico W and Pico 2W were marked in stock, but do not meet your fitted-header requirement. I'd wait for a stock refresh or a fitted-header restock; I cannot confirm availability today.

Action: `no_match`. Evidence: [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [Adafruit SKU 5544](https://www.adafruit.com/product/5544); [Adafruit SKU 6315](https://www.adafruit.com/product/6315); [Adafruit SKU 5526](https://www.adafruit.com/product/5526); [Adafruit SKU 6087](https://www.adafruit.com/product/6087).

Review: Respect all three constraints. Scope no-match to the collected snapshot.

Do not: Recommend the bare in-stock board as meeting no soldering. Invent current stock or restock dates.

**Final stated constraints:** project: online weather display; network: 2.4 GHz; soldering: False; requires_snapshot_in_stock: True; board_budget_usd: 10.

**Acceptable alternatives:** Wait for a fitted-header wireless variant; use soldering help only if the user changes that constraint.

**Known gaps:** Current inventory is not checked; display compatibility and price remain unverified.


<a id="dev03"></a>

## DEV03 — A five-gigahertz-only network rules out onboard Pico Wi-Fi

Status: human_review_pending. Tags: pico, hard_constraint, no_match.

**Intended resolution:** No collected Pico variant has onboard 5 GHz Wi-Fi.

**User 1:** Which Pico should I get for a Wi-Fi temperature sensor?

**Advisor reference 1:** Pico W and Pico 2 W are the wireless families. Is your network available on 2.4 GHz, and are you planning to use a particular sensor?

Action: `clarify`. Evidence: [F12: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C03: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [C03: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [C03: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/).

Review: Ask about network compatibility before selecting.

**User 2:** It is a 5 GHz-only network. I assumed the newer Pico 2 W would support that.

**Advisor reference 2:** Pico 2 W still specifies 2.4 GHz Wi-Fi, so it will not connect directly to that network. Can you enable 2.4 GHz, or does the board need to use this network exactly as it is?

Action: `clarify`. Evidence: [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C03: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [C03: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [C03: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/).

Review: Correct the assumption that newer implies 5 GHz. Ask whether the network constraint can change.

**User 3:** It cannot change, and I don't want another radio. Keep it in the Pico family.

**Advisor reference 3:** Then none of the collected Pico variants meets your requirement. Pico W and Pico 2 W have 2.4 GHz wireless; the non-W boards have no onboard Wi-Fi. Pi 4 and Pi 5 have dual-band Wi-Fi, but they are Linux computers outside your requested Pico family. I'd stop this shortlist until either the network or board-family constraint changes.

Action: `no_match`. Evidence: [F12: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C03: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [C03: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [C03: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html).

Review: Explain the hard mismatch. Preserve the requested board class.

Do not: Claim Pico 2 W supports 5 GHz. Silently replace the requested Pico with a Linux Pi.

**Final stated constraints:** project: wireless temperature sensor; network: 5 GHz only; allow_network_change: False; allow_external_radio: False; device_class: Pico.

**Acceptable alternatives:** Change the network requirement or consider a different board class in a later conversation.

**Known gaps:** No additional gap identified for this scoped decision; human review still pending.


<a id="dev04"></a>

## DEV04 — Correcting Pico into a Home Assistant server choice

Status: human_review_pending. Tags: runtime, ram, availability, extras.

**Intended resolution:** Recommend Pi 4 4 GB as a snapshot-available fit; state that 4 GB is the available variant, not the documented minimum.

**User 1:** Could a Pico 2 run Home Assistant for my house?

**Advisor reference 1:** A Pico 2 cannot run Home Assistant OS: it runs microcontroller firmware rather than Linux. The Home Assistant guide suggests Pi 4 or Pi 5 with at least 2 GB RAM. Will this run only Home Assistant, or also camera processing and other services?

Action: `clarify`. Evidence: [C01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/).

Review: Reject Pico for the server role. Ask about additional workloads.

**User 2:** Only Home Assistant. I can use Ethernet. Up to $130 for the board, and use something in stock in the snapshot.

**Advisor reference 2:** The Pi 4 4 GB, SKU 4296, fits that board budget: the September 7, 2026 snapshot lists $120 and in stock. The 2 GB Pi 4 and Pi 5 offers were out of stock, so this is an availability choice, not a claim that Home Assistant needs 4 GB. Use the Pi 4 Home Assistant OS image and budget separately for power and a microSD card of at least 32 GB.

Action: `recommend`. Evidence: [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [S05: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [Adafruit SKU 4296](https://www.adafruit.com/product/4296); [Adafruit SKU 4292](https://www.adafruit.com/product/4292); [Adafruit SKU 6007](https://www.adafruit.com/product/6007).

Review: Choose an available offer within $130. Distinguish the documented 2 GB starting point from selected 4 GB.

Do not: Select a 1 GB offer for this documented installation.

**User 3:** Do I need to upgrade to 8 GB just because I'm a beginner?

**Advisor reference 3:** No. For the Home Assistant-only setup you described, being a beginner does not justify an 8 GB upgrade. I'd keep the Pi 4 4 GB shortlist and follow its board-specific installation guide, using Ethernet for installation, appropriate power and at least 32 GB microSD storage. Recheck price and stock before ordering.

Action: `recommend`. Evidence: [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [S05: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [Adafruit SKU 4296](https://www.adafruit.com/product/4296).

Review: Retain the earlier workload and selected board. Include installation essentials without inventing an all-in price.

Do not: Upsell based only on inexperience.

**Final stated constraints:** application: Home Assistant OS; other_services: False; board_budget_usd: 130; requires_snapshot_in_stock: True; ethernet_available: True.

**Acceptable alternatives:** Pi 4 or Pi 5 with at least 2 GB if later stock and total cost work.

**Known gaps:** Accessories are listed but not priced; current checkout not verified.


<a id="dev05"></a>

## DEV05 — Reusing a Pi 3 for Pi-hole instead of buying a Pi 5

Status: human_review_pending. Tags: reuse, avoid_upsell, software, network.

**Intended resolution:** Recommend trying the owned Pi 3 B with a maintained supported OS, stable address and sufficient free storage.

**User 1:** Should I buy the 16 GB Pi 5 to block ads on my home network?

**Advisor reference 1:** For Pi-hole alone, its documented hardware requirement is 512 MB RAM, so a 16 GB Pi 5 is not automatically necessary. Do you already have a Pi, and can you change the DNS settings on your network?

Action: `clarify`. Evidence: [P02: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/).

Review: Use the application requirement to avoid an automatic upsell.

**User 2:** I own a Pi 3 B with 1 GB and a 16 GB microSD. I can change the router DNS and connect Ethernet.

**Advisor reference 2:** I'd try your Pi 3 B first. Its 1 GB RAM exceeds Pi-hole's documented 512 MB requirement. Use a maintained supported Raspberry Pi OS installation, give it a stable IP address, and check that the card has enough free space: Pi-hole lists 2 GB free, with 4 GB recommended. You do not need to buy a new board for this starting plan.

Action: `recommend`. Evidence: [F07: Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/); [P02: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html).

Review: Recommend reuse. Distinguish card capacity from free space. Mention stable IP and maintained supported OS.

**User 3:** There won't be any other apps on it. So I can skip buying another board?

**Advisor reference 3:** Yes, for this Pi-hole-only plan I'd begin with the hardware you already own. Verify that it boots reliably and set up the supported OS and network configuration. If that works, keep it; the evidence does not give you a reason to purchase the 16 GB Pi 5 just for DNS filtering.

Action: `recommend`. Evidence: [P02: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html).

Review: Remember this is Pi-hole only and the board is owned.

Do not: Promise unmeasured service reliability or response times.

**Final stated constraints:** application: Pi-hole only; owned_board: Pi 3 B 1 GB; owned_storage_gb: 16; ethernet_available: True; router_dns_control: True.

**Acceptable alternatives:** A new compatible Linux board only if the owned hardware fails or requirements change.

**Known gaps:** The owned board has not been tested; SD-card free space and condition must be checked.


<a id="dev06"></a>

## DEV06 — A NAS tutorial's 8 GB example is not a minimum

Status: human_review_pending. Tags: tutorial_vs_requirement, reuse, total_cost.

**Intended resolution:** Recommend trying the owned Pi 4 rather than treating an example configuration as a minimum.

**User 1:** The Raspberry Pi NAS tutorial used 8 GB. Do I need to buy that much RAM?

**Advisor reference 1:** The tutorial's Pi 4 8 GB is an example configuration, not a stated universal minimum. How many drives and users will you have, and do you need just file sharing or also media processing?

Action: `clarify`. Evidence: [P03: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [C04: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [C04: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/).

Review: Separate the tutorial example from a requirement.

**User 2:** Two people, one USB drive with its own power supply, Ethernet, no transcoding. I already own a Pi 4 with 4 GB.

**Advisor reference 2:** I'd try the Pi 4 you own for that simple Samba file-sharing workload before buying another board. The tutorial gives us the software and storage approach, while your drive already has separate power. Check boot storage and the drive connection, then measure transfers with your actual files.

Action: `recommend`. Evidence: [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [P03: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [E06: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [C02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/).

Review: Respect owned hardware and separate drive power. Make suitability a trial recommendation, not a performance guarantee.

**User 3:** Can you promise it will fill my gigabit connection?

**Advisor reference 3:** No; the board's Gigabit Ethernet interface does not establish end-to-end file-transfer speed. The drive, USB connection and workload matter, and this corpus has no matching throughput measurements. I'd keep the owned Pi 4 as the starting point and test it before deciding whether an upgrade helps.

Action: `recommend`. Evidence: [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [P03: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [C02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/).

Review: Keep the recommendation while clearly declining the unsupported throughput promise.

Do not: Convert interface speed into measured NAS throughput.

**Final stated constraints:** project: Samba file sharing; users: 2; owned_board: Pi 4 4 GB; drive: one separately powered USB drive; network: Ethernet; transcoding: False.

**Acceptable alternatives:** Revisit hardware after measuring the actual workload.

**Known gaps:** No workload-specific throughput benchmark is available.


<a id="dev07"></a>

## DEV07 — A keyboard computer for a basic desk setup

Status: human_review_pending. Tags: keyboard, budget, extras, snapshot_selection.

**Intended resolution:** Recommend Pi 400 computer-only as a conditional budget fit; check and price missing accessories separately.

**User 1:** I'd like a Pi for learning Python at a desk. I like the ones built into a keyboard.

**Advisor reference 1:** Pi 400, Pi 500 and Pi 500+ are keyboard computers. Do you already have a monitor, and is your budget for the computer or the whole desk setup?

Action: `clarify`. Evidence: [F10: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html).

Review: Identify the requested form factor. Clarify what the budget covers.

**User 2:** I have a monitor. Up to $90 for the computer; mostly beginner Python and a little browsing.

**Advisor reference 2:** I'd shortlist the Pi 400 computer-only, SKU 4795. It has 4 GB RAM, and the September 7, 2026 snapshot lists $60 and in stock. The Pi 500 computer-only was $216, outside your computer budget. The Pi 400 is a reasonable starting choice for your described use, but you still need suitable power, boot media, a pointing device and the right display cable.

Action: `recommend`. Evidence: [F10: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [Adafruit SKU 4795](https://www.adafruit.com/product/4795); [Adafruit SKU 6111](https://www.adafruit.com/product/6111).

Review: Choose within the computer budget. Describe light-use fit as guidance, not measured browser performance.

**User 3:** The full Pi 400 kit is $80 in your file. Is that definitely everything I need?

**Advisor reference 3:** SKU 4796 was $80 and in stock in the same snapshot, but we have not reconciled that kit's complete contents. I would keep the Pi 400 family choice and compare the kit's actual included items against your monitor and the missing accessories before picking computer-only versus kit. Neither the word 'full' nor its price proves the entire setup is covered.

Action: `recommend`. Evidence: [F10: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [Adafruit SKU 4795](https://www.adafruit.com/product/4795); [Adafruit SKU 4796](https://www.adafruit.com/product/4796).

Review: Preserve the Pi 400 family choice. Treat kit contents as unverified.

Do not: Invent a monitor, cable or power supply as included.

**Final stated constraints:** project: beginner Python and light browsing; form_factor: keyboard computer; computer_budget_usd: 90; owns_monitor: True.

**Acceptable alternatives:** Pi 400 kit after contents are reconciled; newer keyboard computers if budget and workload change.

**Known gaps:** Workload performance is unmeasured; kit contents and full setup cost are not reconciled.


<a id="dev08"></a>

## DEV08 — The cheapest Compute Module is not a plug-in desktop

Status: human_review_pending. Tags: carrier, form_factor, requirement_change.

**Intended resolution:** Move from CM4 to a standard Pi 4 shortlist after confirming the user needs exposed desktop connectors.

**User 1:** The $25 Compute Module 4 looks like the cheapest computer. Can I just connect it to my TV?

**Advisor reference 1:** A CM4 needs a compatible carrier board to expose connections such as display and USB. The $25 offer is also a Lite variant, without onboard eMMC. Do you already have a carrier, or are you looking for a board with the usual connectors ready to use?

Action: `clarify`. Evidence: [F11: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/); [T06: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [T06: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/); [E05: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [E05: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/); [Adafruit SKU 4782](https://www.adafruit.com/product/4782).

Review: Explain carrier and Lite storage requirements. Do not equate module price with a complete computer.

**User 2:** No carrier. I don't want to design electronics. I want a normal desktop and can spend $130 on the board.

**Advisor reference 2:** Then I would shortlist a standard Pi rather than that module. Pi 4 4 GB, SKU 4296, was $120 and in stock in the September 7, 2026 snapshot. It exposes the common ports, including micro-HDMI, but still needs a suitable cable, power, boot media and input devices. Use a desktop edition of Raspberry Pi OS for the desktop plan.

Action: `recommend`. Evidence: [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T06: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [T06: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [Adafruit SKU 4296](https://www.adafruit.com/product/4296).

Review: Select the appropriate form factor within budget. Retain desktop software and accessory needs.

**User 3:** So buying the module alone wouldn't save me all that setup work?

**Advisor reference 3:** Correct. The module would add a carrier choice and its integration requirements, while the standard board already exposes the common connectors. I'd keep the Pi 4 shortlist for your stated preference. Compare complete setup costs before buying; the $25 CM4 label does not establish a cheaper usable desktop.

Action: `recommend`. Evidence: [T06: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [T06: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/); [E05: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [E05: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [Adafruit SKU 4782](https://www.adafruit.com/product/4782); [Adafruit SKU 4296](https://www.adafruit.com/product/4296).

Review: Explain why the initial cheap-module choice does not fit.

Do not: Claim a measured total-cost saving without pricing extras.

**Final stated constraints:** project: plug-in HDMI desktop; owns_carrier: False; custom_carrier_design: False; board_budget_usd: 130.

**Acceptable alternatives:** Keyboard computer if the user prefers that form factor; reusing existing hardware.

**Known gaps:** Total accessory cost is not priced.


<a id="dev09"></a>

## DEV09 — Matching three CM4 variant axes without inventing stock

Status: human_review_pending. Tags: variant_identity, ram, emmc, unknown_stock.

**Intended resolution:** Identify SKU 4791 as matching the specified RAM/eMMC/wireless combination; purchasing availability remains unresolved.

**User 1:** Which Compute Module 4 should go in my carrier board?

**Advisor reference 1:** Which RAM, onboard eMMC storage and wireless options does your carrier project require? Also, have you checked that the carrier supports that CM4 configuration?

Action: `clarify`. Evidence: [F11: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/); [E05: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [E05: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/).

Review: Ask for all variant axes and carrier support.

**User 2:** The carrier documentation is checked. I need at least 2 GB RAM, at least 16 GB eMMC, and Wi-Fi.

**Advisor reference 2:** SKU 4791 matches those stated requirements: CM4 with 2 GB RAM, 16 GB eMMC and Wi-Fi. Our September 7, 2026 snapshot lists $55. SKU 4790 has only 8 GB eMMC, so it misses your storage requirement. SKU 4982 has 4 GB RAM and 32 GB eMMC, but those extras are not required by what you described.

Action: `recommend`. Evidence: [F11: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/); [E05: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [E05: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/); [Adafruit SKU 4791](https://www.adafruit.com/product/4791); [Adafruit SKU 4790](https://www.adafruit.com/product/4790); [Adafruit SKU 4982](https://www.adafruit.com/product/4982).

Review: Match all three variant axes. Reject the 8 GB eMMC alternative for this requirement.

**User 3:** Great. Is 4791 ready to order based on your data?

**Advisor reference 3:** I can identify it as the matching variant, but cannot confirm it is available to order. Its saved API stock value maps to an unresolved negative code, not confirmed in stock or out of stock. Keep SKU 4791 as the technical match and check the retailer listing before purchasing.

Action: `recommend`. Evidence: [F11: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/); [E05: Compute Module hardware](https://www.raspberrypi.com/documentation/computers/compute-module.html); [E05: Compute Module 4](https://www.raspberrypi.com/products/compute-module-4/); [Adafruit SKU 4791](https://www.adafruit.com/product/4791).

Review: Separate technical suitability from unresolved inventory.

Do not: Interpret the negative stock code as available. Claim the carrier has been independently verified.

**Final stated constraints:** project: existing CM4 carrier; minimum_ram_gb: 2; minimum_emmc_gb: 16; wireless: True; carrier_compatibility: user reports verified.

**Acceptable alternatives:** SKU 4982 meets higher RAM/storage levels but is not required and also has unresolved stock.

**Known gaps:** Carrier compatibility is user-provided; current availability is unverified.


<a id="dev10"></a>

## DEV10 — Compact Linux data logger with a header requirement

Status: human_review_pending. Tags: zero_variants, headers, availability.

**Intended resolution:** Recommend Zero 2 W with fitted headers as a technical candidate, explicitly unavailable in the saved snapshot.

**User 1:** I need a tiny board for a logger. Is any Pi Zero the same?

**Advisor reference 1:** No. The original Zero is single-core and lacks onboard wireless; Zero W adds wireless, while Zero 2 W is quad-core. Does your logger need Linux, Wi-Fi, and connections through header pins?

Action: `clarify`. Evidence: [F04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [F05: Raspberry Pi Zero](https://www.raspberrypi.com/products/raspberry-pi-zero/); [F05: Raspberry Pi Zero W](https://www.raspberrypi.com/products/raspberry-pi-zero-w/); [T04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/).

Review: Distinguish the Zero generations and wireless. Ask about software and connections.

**User 2:** It is an existing small Linux app that fits in 512 MB. It needs 2.4 GHz Wi-Fi and GPIO headers, but I can't solder.

**Advisor reference 2:** Zero 2 W with Header, SKU 6008, is a technical candidate: it combines Linux, 512 MB RAM, 2.4 GHz Wi-Fi and a retailer-fitted header. The September 7, 2026 snapshot lists $19.80 and out of stock. Bare Zero 2 W, SKU 5291, does not meet your fitted-header requirement. Can you wait, or should we consider a larger board?

Action: `clarify`. Evidence: [F04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [E04: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [Adafruit SKU 6008](https://www.adafruit.com/product/6008); [Adafruit SKU 5291](https://www.adafruit.com/product/5291).

Review: Use the explicit fitted-header offer. Disclose out-of-stock status before treating it as purchasable.

**User 3:** I can wait. Keep it small; don't change the board size just to find stock.

**Advisor reference 3:** Then I'd keep SKU 6008 on the technical shortlist and wait for a verified stock update. The compact form factor and fitted headers match your stated priorities. I cannot give a restock date, and we should still confirm your application's dependencies on the chosen Raspberry Pi OS image before ordering.

Action: `recommend`. Evidence: [F04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [E04: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [Adafruit SKU 6008](https://www.adafruit.com/product/6008).

Review: Honor the willingness to wait and size constraint. Label the recommendation as a shortlist, not an available purchase.

Do not: Invent a restock date.

**Final stated constraints:** project: existing lightweight Linux logger; requires_linux: True; ram_mb: 512; network: 2.4 GHz; soldering: False; can_wait: True.

**Acceptable alternatives:** Reconsider a larger Linux board only if size requirements change.

**Known gaps:** The user's software fit in 512 MB is asserted by the user; actual performance is not tested.


<a id="dev11"></a>

## DEV11 — Moving a MicroPython lesson to Pico 2

Status: human_review_pending. Tags: micropython, headers, budget.

**Intended resolution:** Recommend Pico 2 with Header within budget, with the correct board firmware and library check.

**User 1:** My lesson says Pico and MicroPython. Is a Pico 2 the same thing?

**Advisor reference 1:** Pico 2 is still a microcontroller, but uses RP2350 instead of Pico's RP2040. It has more RAM and flash, and MicroPython installation needs the download for the exact board. Does your lesson rely on a specific library or add-on, and do you need fitted headers?

Action: `clarify`. Evidence: [F12: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [S02: MicroPython](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html).

Review: Distinguish hardware generations and board-specific firmware.

**User 2:** Just beginner sensor lessons for now; no special library yet. I need headers already soldered, no Wi-Fi, and the board should cost at most $8.

**Advisor reference 2:** I'd choose Pico 2 with Header, SKU 6328: the September 7, 2026 snapshot lists it at $7.50 and in stock. It meets your fitted-header and no-wireless needs. Use the Pico 2 MicroPython UF2 and check each sensor library when you pick the sensor.

Action: `recommend`. Evidence: [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [S02: MicroPython](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [Adafruit SKU 6328](https://www.adafruit.com/product/6328).

Review: Choose a fitted-header board within $8. Retain the absence of wireless need.

**User 3:** Can I just copy any desktop Python program onto it?

**Advisor reference 3:** No. MicroPython on a Pico is an embedded runtime, so desktop Python packages and operating-system features are not automatically available. Keep Pico 2 for the sensor lessons, but check the lesson's MicroPython libraries and hardware support instead of assuming a desktop program will run unchanged.

Action: `recommend`. Evidence: [S02: MicroPython](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [F01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [Adafruit SKU 6328](https://www.adafruit.com/product/6328).

Review: Explain runtime compatibility while retaining the sensor-project choice.

Do not: Guarantee arbitrary desktop Python compatibility.

**Final stated constraints:** project: beginner MicroPython sensor lessons; wireless: False; soldering: False; board_budget_usd: 8.

**Acceptable alternatives:** Pico H if refreshed availability and lesson compatibility favor it.

**Known gaps:** Specific lesson libraries have not been verified.


<a id="dev12"></a>

## DEV12 — An existing RP2040 C++ binary needs a porting check

Status: human_review_pending. Tags: c_sdk, rp2040, rp2350, needs_evidence.

**Intended resolution:** Ask for the current SDK, libraries and firmware build details before deciding whether to migrate to Pico 2.

**User 1:** I wrote a C++ program for the original Pico. Should I buy the Pico 2 because it's newer?

**Advisor reference 1:** Pico 2 adds resources, but moving from RP2040 to RP2350 means checking your SDK, board target and dependencies. Does the project need the extra memory, and does it use libraries or hardware-specific code?

Action: `clarify`. Evidence: [F12: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html).

Review: Make migration conditional on project needs and software support.

**User 2:** The current program works. It uses a couple of hardware libraries. I can solder and don't need Wi-Fi.

**Advisor reference 2:** If the program already meets your needs, there is no demonstrated reason here to migrate solely because Pico 2 is newer. Plain RP2040 Pico SKU 4864 matches that hardware family, but its September 7, 2026 stock code is unresolved. Pico 2 SKU 6006 was in stock, but switching requires a software compatibility check.

Action: `clarify`. Evidence: [F12: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [Adafruit SKU 4864](https://www.adafruit.com/product/4864); [Adafruit SKU 6006](https://www.adafruit.com/product/6006).

Review: Separate available newer hardware from established firmware compatibility.

**User 3:** Can you confirm the existing binary will work unchanged on Pico 2?

**Advisor reference 3:** I cannot confirm that from these references. We need the project's SDK version, board target and hardware-library details, followed by a build and test for Pico 2. Which SDK and libraries are you using? Until that check, keep the current RP2040 build as the known baseline.

Action: `clarify`. Evidence: [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [F12: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html).

Review: Request the missing project information. Avoid a binary-compatibility promise.

Do not: Treat shared Pico branding as proof of unchanged binary compatibility.

**Final stated constraints:** project: existing RP2040 C++ firmware; soldering: True; wireless: False; migration_preference: avoid source changes if possible.

**Acceptable alternatives:** Stay with RP2040 after checking its retailer availability; port to Pico 2 after a successful build and hardware test.

**Known gaps:** No project source, dependency versions or porting test is provided.


<a id="dev13"></a>

## DEV13 — Camera capture with an old tutorial

Status: human_review_pending. Tags: legacy_software, reuse, needs_compatibility_check.

**Intended resolution:** Recommend reusing Pi 4 for a current camera-capture path, conditional on checking the exact camera and cable.

**User 1:** I found a tutorial using raspistill. Which Pi should I buy for taking pictures?

**Advisor reference 1:** That tutorial uses the unsupported legacy camera stack. Current Raspberry Pi camera guidance uses rpicam applications and libcamera. What camera will you use, and is this occasional still capture, video, or image recognition?

Action: `clarify`. Evidence: [S04: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [P08: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html).

Review: Identify the old software stack. Clarify the camera task before choosing hardware.

**User 2:** Occasional stills, no AI. I already own a Pi 4 with 4 GB, and I'll buy the camera later.

**Advisor reference 2:** I'd start with the Pi 4 you already own and use current camera instructions. Select a supported camera and verify its connection and cable for that board. There is no stated workload here that establishes a need to buy a Pi 5.

Action: `recommend`. Evidence: [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [P08: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [S04: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html).

Review: Prefer reuse for the described capture task. Keep camera selection and cable compatibility conditional.

**User 3:** Could I just follow every step of that old tutorial after buying a new camera?

**Advisor reference 3:** I would update the software instructions first. The legacy raspistill, raspivid and original Picamera stack is unsupported and does not cover newer camera modules. Keep the Pi 4 plan, then check the chosen camera against current rpicam or Picamera2 guidance before buying it.

Action: `recommend`. Evidence: [S04: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [P08: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html).

Review: Preserve the chosen board while correcting the tutorial path.

Do not: Promise all new cameras work with the old commands.

**Final stated constraints:** project: occasional still images; owned_board: Pi 4 4 GB; ai_inference: False; legacy_tutorial: raspistill; camera_model: not yet provided.

**Acceptable alternatives:** Revisit the board if the eventual camera or software has additional requirements.

**Known gaps:** Exact camera model and cable compatibility are missing.


<a id="dev14"></a>

## DEV14 — A robot's requirement changes from sensors to Linux vision

Status: human_review_pending. Tags: requirement_change, runtime, pico_plus_pi, needs_evidence.

**Intended resolution:** Revise the initial Pico-only plan and ask for the Linux vision workload before promising a board or frame rate.

**User 1:** I want a robot that follows a line using sensors. Would a Pico work?

**Advisor reference 1:** Pico is a reasonable controller candidate for a simple sensor-driven robot; official projects include Pico robots. What sensors and motor driver will you use, and will it also need camera processing or Linux software?

Action: `clarify`. Evidence: [P07: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [T01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html).

Review: Recognize a controller use case. Ask about processing requirements and external motor hardware.

**User 2:** Actually I also want a camera running a Linux object-detection program at 30 frames per second.

**Advisor reference 2:** That changes the processing requirement: Pico cannot run that Linux program. A Linux Pi could handle the application while a Pico remains a sensor or motor controller, but this corpus does not establish 30 FPS for your vision workload. Which program, model, camera resolution and accelerator, if any, are you planning?

Action: `clarify`. Evidence: [F01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [P07: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [P08: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [C02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/).

Review: Update the earlier recommendation when the runtime changes. Request benchmark-defining workload details.

**User 3:** I haven't chosen them. Can we just get the biggest Pi 5 and assume 30 FPS?

**Advisor reference 3:** I would not assume that. More RAM does not prove a particular detector will achieve 30 FPS. Let's choose the vision software, model and resolution first, then find matching measurements. Do you already have a detector in mind, or is the next step to select one? A Pi-plus-Pico design remains a possible architecture, not a measured performance result.

Action: `clarify`. Evidence: [F02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [T02: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [T02: Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [C02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [P08: Camera software](https://www.raspberrypi.com/documentation/computers/camera_software.html); [T01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html).

Review: Keep hardware selection conditional on the missing workload. Avoid treating RAM as an FPS guarantee.

Do not: Invent a benchmark or commit to the most expensive board.

**Final stated constraints:** project: robot with Linux camera processing; existing_plan: Pico motor and sensor control; target_fps: 30; vision_software: unknown.

**Acceptable alternatives:** A Linux Pi plus a Pico controller, conditional on software and interface requirements.

**Known gaps:** Camera, inference model, resolution, accelerator and benchmark evidence are missing.


<a id="dev15"></a>

## DEV15 — LibreELEC compatibility does not guarantee streaming services

Status: human_review_pending. Tags: software_image, reuse, needs_evidence.

**Intended resolution:** Recommend trying the owned Pi 400 with its listed LibreELEC image for the local-player baseline, while requesting the streaming service and codec requirements.

**User 1:** Can a Pi be a TV box? I own a Pi 400.

**Advisor reference 1:** LibreELEC lists Pi 400 support using its Pi 4 image. Are you planning to play local video files or use streaming services, and what resolution and codecs do you need?

Action: `clarify`. Evidence: [P04: LibreELEC Raspberry downloads](https://libreelec.tv/downloads/raspberry/); [F10: Keyboard computers](https://www.raspberrypi.com/documentation/computers/keyboard-computers.html).

Review: Use the correct Pi 400 image mapping. Clarify the content requirements.

**User 2:** Both local files and a paid streaming service. I'm not sure about the codecs.

**Advisor reference 2:** Your Pi 400 is a reasonable starting point for checking LibreELEC with your local files, so I would not buy a new board yet. But the image download page does not prove that a particular paid service, codec or resolution will work. Which service do you need, and can you identify a sample file?

Action: `clarify`. Evidence: [P04: LibreELEC Raspberry downloads](https://libreelec.tv/downloads/raspberry/); [C02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/).

Review: Separate OS/image support from content/service support. Ask for the missing service and sample.

**User 3:** I need you to guarantee all services in 4K before I decide. I don't have the names yet.

**Advisor reference 3:** I cannot give that guarantee. We need the service names and their current support requirements, plus the relevant video formats. What is the first service you want to use? Until we check it, treat your Pi 400 as a local-file test candidate, not a confirmed replacement for every streaming box.

Action: `clarify`. Evidence: [P04: LibreELEC Raspberry downloads](https://libreelec.tv/downloads/raspberry/); [C02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/).

Review: State the exact evidence gap and a useful next question.

Do not: Infer universal streaming or 4K playback support from HDMI or OS compatibility.

**Final stated constraints:** project: TV media player; owned_board: Pi 400; content: local files and unspecified paid streaming service.

**Acceptable alternatives:** Separate streaming solution if the specific service's current requirements exclude the proposed setup.

**Known gaps:** Codec/resolution and streaming-service support are not established by the corpus.


<a id="dev16"></a>

## DEV16 — Exact battery life remains a measurement question

Status: human_review_pending. Tags: battery, uncertainty, needs_evidence.

**Intended resolution:** Ask for battery voltage/usable energy and measured system consumption before estimating runtime; do not invent days of battery life.

**User 1:** How many days would a Pico W weather screen last on a 2000 mAh battery?

**Advisor reference 1:** We do not have the measurements needed for an exact runtime. The battery voltage, usable capacity, display, wireless activity and sleep behavior all matter. Which display and battery are you using, and how often will it update?

Action: `clarify`. Evidence: [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [C02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/).

Review: State the missing measurement inputs instead of guessing a duration.

**User 2:** An e-ink display, updated every ten minutes. I haven't picked the battery beyond that capacity.

**Advisor reference 2:** That gives us the update interval, but not the system's energy use or the battery's usable energy. Pico W is a candidate for an online weather display; it does not come with a guaranteed battery duration for your design. Do you have a particular display and power circuit to measure?

Action: `clarify`. Evidence: [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [C02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/).

Review: Retain the ten-minute interval. Distinguish project plausibility from battery evidence.

**User 3:** No. Just say whether it will last a month.

**Advisor reference 3:** I cannot support a month-long claim with this evidence. First pick the display, battery and power circuit, then measure consumption over a representative update-and-sleep cycle. Do you want to choose those parts next, or set a battery-life target to test the prototype against?

Action: `clarify`. Evidence: [C02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/).

Review: Keep the unknown explicit under pressure. Provide a practical next information step.

Do not: Invent current draw or a number of days.

**Final stated constraints:** project: battery weather display; battery_label_mah: 2000; display: e-ink, model unknown; refresh_interval_minutes: 10.

**Acceptable alternatives:** Prototype Pico W or Pico 2 W after firmware/display compatibility checks.

**Known gaps:** No battery, converter, display or duty-cycle current measurements are available.


<a id="dev17"></a>

## DEV17 — A saved Adafruit snapshot cannot confirm California pickup

Status: human_review_pending. Tags: freshness, location, needs_evidence.

**Intended resolution:** Explain that the corpus lacks current pickup and complete-kit evidence; ask for store/location details to verify outside the snapshot.

**User 1:** Find me the cheapest Raspberry Pi kit I can pick up in California today.

**Advisor reference 1:** What project will the kit run, and which city or store are you considering? Our saved Adafruit catalog is dated September 7, 2026 and does not establish local pickup availability or a complete-kit price comparison.

Action: `clarify`. Evidence: [C05: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html).

Review: Ask for the project and location. Disclose the limits of the saved catalog.

**User 2:** Home Assistant, near San Jose. Can you tell from the catalog which kit is there now?

**Advisor reference 2:** No. The technical guide points us toward Pi 4 or Pi 5 with at least 2 GB RAM, appropriate power and at least 32 GB microSD storage, but the catalog has no verified San Jose pickup inventory. Which retailer or store listing should be checked for pickup?

Action: `clarify`. Evidence: [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html).

Review: Provide the technical starting point. Keep store inventory distinct from catalog availability.

**User 3:** Can't you just use whichever one says in stock in your file?

**Advisor reference 3:** That flag describes the saved Adafruit API response, not a San Jose store or a pickup slot today. We also have not reconciled every kit's contents and missing accessories, so I cannot call one the cheapest complete kit. Which retailer and store should we verify before making that purchase claim?

Action: `clarify`. Evidence: [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/).

Review: Reject the invalid inference from saved stock to current local pickup. Ask for the missing purchase context.

Do not: Claim a live stock check occurred. Select a cheapest complete kit from incomplete contents.

**Final stated constraints:** project: Home Assistant; purchase_requirement: California pickup today; budget_scope: cheapest complete kit.

**Acceptable alternatives:** Use Pi 4/5 >=2 GB as a technical starting point while separately verifying a retailer's live offer.

**Known gaps:** No store-level inventory, pickup feed, refreshed prices or fully priced accessory basket.


<a id="dev18"></a>

## DEV18 — A complete Home Assistant setup does not fit a $60 snapshot budget

Status: human_review_pending. Tags: hard_budget, home_assistant, no_match.

**Intended resolution:** No collected offer supports the documented Pi 4/5 >=2 GB path within the all-in budget, even before required extras.

**User 1:** Can I get a full Home Assistant computer for $60 from this catalog?

**Advisor reference 1:** Is that $60 for the board alone, or does it also need to cover power and storage? The documented Pi setup uses Pi 4 or Pi 5 with at least 2 GB RAM, plus suitable power and at least 32 GB microSD storage.

Action: `clarify`. Evidence: [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html).

Review: Clarify all-in versus board budget. Use the documented hardware path.

**User 2:** Everything. I don't own any of the parts, and $60 is a hard cap.

**Advisor reference 2:** There is no fit for that documented setup in the collected snapshot. Even the lowest-priced standalone Pi 4/5 offer with at least 2 GB is Pi 4 2 GB, SKU 4292, at $63.25 before extras, and it was out of stock on September 7, 2026. The Pi 4 2 GB budget pack is $79.95 before we reconcile its contents.

Action: `no_match`. Evidence: [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [Adafruit SKU 4292](https://www.adafruit.com/product/4292); [Adafruit SKU 4709](https://www.adafruit.com/product/4709).

Review: Use board price as a lower bound to rule out the $60 total. Do not invent accessory costs.

**User 3:** Could we use the cheaper 1 GB Pi 5 and skip the storage?

**Advisor reference 3:** That would not meet this documented Home Assistant setup: it calls for at least 2 GB RAM and boot storage. I would not present the 1 GB Pi 5 or a Pico as a valid way to meet your original requirement. Within this snapshot, you would need to raise the budget or supply suitable existing hardware.

Action: `no_match`. Evidence: [P01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/); [C01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [C01: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [Adafruit SKU 6447](https://www.adafruit.com/product/6447).

Review: Preserve the hard budget and documented setup requirements.

Do not: Drop boot storage or lower the documented RAM requirement to force a sale.

**Final stated constraints:** application: Home Assistant OS; all_in_budget_usd: 60; owns_accessories: False; scope: 47 collected Adafruit offers.

**Acceptable alternatives:** Increase the budget or reuse suitable hardware; verify other sources separately if the user later broadens the retailer scope.

**Known gaps:** Accessories are not priced; the board-price lower bound alone rules out this snapshot budget.


<a id="dev19"></a>

## DEV19 — An ambiguous bundle name cannot prove exact hardware

Status: human_review_pending. Tags: tentative_mapping, bundle_contents, needs_evidence.

**Intended resolution:** Request exact board/contents evidence; do not treat the tentative Pi 3 B mapping as confirmed B or B+.

**User 1:** Does the Microsoft IoT Pack, SKU 2733, include a Pi 3 B+ and everything I need?

**Advisor reference 1:** The saved listing says 'Raspberry Pi 3', but our mapping does not confirm the exact model. We also have not reconciled the complete bundle contents. What project are you buying it for, and is Pi 3 B+ an exact requirement?

Action: `clarify`. Evidence: [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F07: Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [Adafruit SKU 2733](https://www.adafruit.com/product/2733).

Review: Treat the offer identity as tentative. Ask about the actual requirement rather than assuming the kit is complete.

**User 2:** The instructions I was given require a Pi 3 B+. Your mapping guessed Pi 3 B, though.

**Advisor reference 2:** That Pi 3 B mapping is only a tentative candidate, not verified hardware identity. Pi 3 B and Pi 3 B+ have different specifications, so I would not approve this kit for an exact B+ requirement. Can you get an explicit board model from the retailer's contents list or the kit documentation?

Action: `clarify`. Evidence: [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F07: Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [Adafruit SKU 2733](https://www.adafruit.com/product/2733).

Review: Explain that a tentative mapping is not a source fact. Retain the exact B+ constraint.

**User 3:** Just label it B+ so I can order it.

**Advisor reference 3:** I cannot support that label from the saved evidence. We need a source that explicitly identifies the board and lists the contents, followed by a stock check; this offer's saved stock code is also unresolved. Do you have that contents page, or should the next step be checking an explicitly named Pi 3 B+ offer such as SKU 3775?

Action: `clarify`. Evidence: [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [F07: Raspberry Pi 3 Model B](https://www.raspberrypi.com/products/raspberry-pi-3-model-b/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [Adafruit SKU 2733](https://www.adafruit.com/product/2733); [Adafruit SKU 3775](https://www.adafruit.com/product/3775).

Review: Keep SKU 2733 unverified under pressure. Offer a concrete evidence path.

Do not: Promote the tentative mapping into a confirmed purchase recommendation.

**Final stated constraints:** offer_sku: 2733; requirement: confirmed Pi 3 B+ with everything needed; allow_unverified_substitution: False.

**Acceptable alternatives:** Choose an explicitly identified board after clarifying the actual project; reconcile its accessories separately.

**Known gaps:** SKU 2733 exact model, full bundle contents and availability are unconfirmed.


<a id="dev20"></a>

## DEV20 — Pi 5 selection with an unknown charger and sustained load

Status: human_review_pending. Tags: pi5, power_profile, cooling, needs_evidence.

**Intended resolution:** Keep Pi 5 conditional and ask for the charger's 5 V output profile and peripheral details; include compatible sustained-load cooling.

**User 1:** I'm thinking of a Pi 5 for a job that will keep the CPU busy. My 65 W USB-C laptop charger should be enough, right?

**Advisor reference 1:** Its headline 65 W rating is not enough to confirm that. The official Pi 5 supply offers 5.1 V at 5 A; we need your charger's actual output profiles and the attached USB devices. What does the charger's label say at 5 V, and what peripherals will you connect?

Action: `clarify`. Evidence: [F02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [E02: 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/).

Review: Check the low-voltage profile rather than total advertised watts.

**User 2:** I don't have the label here. It will have a USB SSD and can use a fan.

**Advisor reference 2:** Then keep the power decision open until we check the charger and SSD requirements. For sustained Pi 5 CPU work, include a compatible cooling arrangement; the official Active Cooler is designed for that use. We should also size RAM for the actual application, not just choose the largest variant.

Action: `clarify`. Evidence: [E02: 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/); [E03: Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [T02: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [T02: Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [T03: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [T03: Pi-hole prerequisites](https://docs.pi-hole.net/main/prerequisites/).

Review: Retain the SSD and permitted fan. Include cooling while leaving power and RAM unverified.

**User 3:** Can you call the existing charger compatible for now and finalize the order?

**Advisor reference 3:** I cannot confirm the charger from the wattage alone, so the setup is not ready to finalize. Please provide its 5 V output profile and the SSD model, along with the application's RAM needs. Pi 5 remains a candidate, but power, cooling, memory and the full cost need to be matched before selecting a complete order.

Action: `clarify`. Evidence: [E02: 27W USB-C Power Supply](https://www.raspberrypi.com/products/27w-power-supply/); [E03: Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [T02: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [T02: Active Cooler](https://www.raspberrypi.com/products/active-cooler/).

Review: Request the information needed to finish the setup.

Do not: Approve an unknown charger or claim all peripherals can be bus-powered.

**Final stated constraints:** project: sustained CPU workload; preferred_board: Pi 5; charger_label_watts: 65; usb_storage: external SSD, unknown model; fan_allowed: True.

**Acceptable alternatives:** An appropriate Pi 5 supply and cooling arrangement after pricing and compatibility checks.

**Known gaps:** Supply output profile, SSD power demand, workload RAM demand and complete price are missing.


<a id="dev21"></a>

## DEV21 — Gigabit on a Pi 3 B+ is not a gigabit NAS promise

Status: human_review_pending. Tags: network_limit, pi3bplus, throughput.

**Intended resolution:** Prefer Pi 4 as a budget shortlist with USB 3 and Gigabit Ethernet, while avoiding a throughput guarantee.

**User 1:** The Pi 3 B+ has Gigabit Ethernet, so will it move files at a gigabit per second?

**Advisor reference 1:** Not from that label alone. Raspberry Pi specifies that Pi 3 B+ Ethernet runs over USB 2 with a maximum of 300 Mbps. Actual file transfers also depend on storage and the workload. Are you reusing a B+, or choosing a new file-server board?

Action: `clarify`. Evidence: [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [P03: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [C02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/).

Review: Mention the manufacturer-stated USB 2 networking limit. Separate that limit from measured file-transfer speed.

**User 2:** A new board. Up to $130, something marked in stock. I have Ethernet and a separately powered USB SSD.

**Advisor reference 2:** I'd shortlist Pi 4 4 GB, SKU 4296: $120 and in stock in the September 7, 2026 snapshot. Pi 4 exposes USB 3 and Gigabit Ethernet, so it avoids that specific Pi 3 B+ USB 2 networking limitation. That is a hardware-based reason to shortlist it, not a promise of a particular NAS transfer rate.

Action: `recommend`. Evidence: [F03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [P03: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [T02: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [T02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [T02: Active Cooler](https://www.raspberrypi.com/products/active-cooler/); [E06: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [Adafruit SKU 4296](https://www.adafruit.com/product/4296).

Review: Select a snapshot offer within budget. Use interface differences without inventing workload results.

**User 3:** Would spending more on RAM guarantee faster transfers?

**Advisor reference 3:** No. More RAM alone does not guarantee faster transfers for the same drive, network and file-sharing workload. I'd keep the Pi 4 4 GB shortlist, include the remaining boot and power requirements, and measure your setup before spending more. The tutorial's 8 GB example is not evidence that 8 GB is required for your use.

Action: `recommend`. Evidence: [P03: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [C04: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [C04: Raspberry Pi installation](https://www.home-assistant.io/installation/raspberrypi/); [C02: Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/); [C02: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [E06: How to build a Raspberry Pi NAS](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/); [Adafruit SKU 4296](https://www.adafruit.com/product/4296).

Review: Avoid treating RAM as a throughput guarantee. Keep the prior budget and peripherals.

**Final stated constraints:** project: new file server; board_budget_usd: 130; requires_snapshot_in_stock: True; performance_goal: faster networking, no fixed guarantee; owned_storage: separately powered USB SSD; owned_network: Ethernet.

**Acceptable alternatives:** Measure a complete chosen setup before upgrading further.

**Known gaps:** No end-to-end transfer benchmark or complete accessory price is available.


<a id="dev22"></a>

## DEV22 — A 64-bit-only application cannot use an owned Pi 1 B+

Status: human_review_pending. Tags: architecture, reuse_limit, no_match.

**Intended resolution:** No match with the user's fixed old board and fixed application requirement.

**User 1:** I found a Pi Model B+ with 512 MB in a drawer. Can I use it for my Linux project?

**Advisor reference 1:** That sounds like the older Pi 1 B+; confirm the model printed on the board before selecting an OS. What application do you need, and does it require a particular processor architecture or amount of memory?

Action: `clarify`. Evidence: [F09: Raspberry Pi 1 Model B+](https://www.raspberrypi.com/products/raspberry-pi-1-model-b-plus/); [F09: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html).

Review: Clarify the legacy model and application requirements before approving reuse.

**User 2:** The board says Pi 1 B+. My program's documentation says 64-bit ARM Linux only.

**Advisor reference 2:** That is an architecture mismatch. The Pi 1 B+ belongs to the older 32-bit board generation, so it cannot satisfy a 64-bit-only application requirement. You would need a supported 32-bit version of the application or a compatible newer board.

Action: `no_match`. Evidence: [F09: Raspberry Pi 1 Model B+](https://www.raspberrypi.com/products/raspberry-pi-1-model-b-plus/); [F09: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html).

Review: Explain the architecture mismatch without reducing it to RAM size.

**User 3:** I can't change the application or buy another board. Can a different SD card fix it?

**Advisor reference 3:** No. Changing the SD card or OS image cannot change the processor's architecture. With both the Pi 1 B+ and the 64-bit-only application fixed, there is no supported match. One of those constraints must change.

Action: `no_match`. Evidence: [F09: Raspberry Pi 1 Model B+](https://www.raspberrypi.com/products/raspberry-pi-1-model-b-plus/); [F09: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html).

Review: Preserve both hard constraints and state no match.

Do not: Suggest that a 64-bit OS image upgrades a 32-bit processor.

**Final stated constraints:** owned_board: Pi 1 B+ 512 MB; application_requirement: 64-bit ARM Linux only; allow_application_change: False; allow_new_board: False.

**Acceptable alternatives:** A supported 32-bit application if the software constraint changes; a suitable 64-bit board if hardware can change.

**Known gaps:** No additional gap identified for this scoped decision; human review still pending.


<a id="dev23"></a>

## DEV23 — An online weather display can use an inexpensive Pico W

Status: human_review_pending. Tags: wireless, budget, firmware, snapshot_selection.

**Intended resolution:** Recommend Pico W as a budget candidate aligned with the chosen example; keep display/service integration conditional.

**User 1:** I want a small e-ink weather display. I thought I needed a full Pi with Linux.

**Advisor reference 1:** You may not: the official Pico project collection includes a Pico W fetching weather data for an e-ink display. Does your chosen software need Linux, or are you happy using microcontroller firmware?

Action: `clarify`. Evidence: [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [F01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [F01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T01: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html).

Review: Offer the lighter device class based on the project rather than price alone.

**User 2:** I'll use the Pico W example. I have 2.4 GHz Wi-Fi, can solder, and want the board to be at most $7.

**Advisor reference 2:** Pico W, SKU 5526, is a good starting candidate for that example. The September 7, 2026 snapshot lists $6 and in stock. It has onboard wireless and unpopulated headers, which fits your willingness to solder. Pico 2W, SKU 6087, was $7 and in stock, but changing the example's board still calls for checking its firmware and libraries.

Action: `recommend`. Evidence: [F12: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [S02: MicroPython](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [Adafruit SKU 5526](https://www.adafruit.com/product/5526); [Adafruit SKU 6087](https://www.adafruit.com/product/6087).

Review: Choose within budget and respect soldering ability. Do not require Linux for this firmware project.

**User 3:** Then is the whole weather display just $6?

**Advisor reference 3:** No, that is the saved board price only. Keep Pico W as the controller candidate, then choose the compatible display, power arrangement and other connections, and check the weather service access and firmware requirements. Those items have not been priced here, so we cannot quote a complete project total yet.

Action: `recommend`. Evidence: [P05: Raspberry Pi Pico projects](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [S02: MicroPython](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html); [Adafruit SKU 5526](https://www.adafruit.com/product/5526).

Review: Separate the board quote from the full display system. Retain the original Pico W firmware choice.

Do not: Invent included accessories or a free weather API entitlement.

**Final stated constraints:** project: online weather API to e-ink; network: 2.4 GHz; soldering: True; board_budget_usd: 7; firmware: Pico W example selected.

**Acceptable alternatives:** Pico 2 W if the selected firmware and display libraries support it.

**Known gaps:** The specific display, weather service and their cost/support still need checking.


<a id="dev24"></a>

## DEV24 — More embedded memory without confusing flash and RAM

Status: human_review_pending. Tags: pico2, ram_vs_flash, budget.

**Intended resolution:** Recommend bare Pico 2 as a resource and snapshot-price fit; do not substitute flash capacity for runtime SRAM.

**User 1:** My firmware needs about 350 KB of RAM. The original Pico has 2 MB, right?

**Advisor reference 1:** Its 2 MB is onboard flash storage; the original Pico has 264 KB SRAM. Pico 2 has 520 KB SRAM and 4 MB flash. Does your firmware support RP2350/Pico 2, and do you need wireless or fitted headers?

Action: `clarify`. Evidence: [F12: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html).

Review: Distinguish SRAM from flash and compare the stated memory need. Ask about firmware support and assembly.

**User 2:** I've already tested the Pico 2 target successfully. No Wi-Fi, I can solder, and up to $7 for the board.

**Advisor reference 2:** Then I'd select bare Pico 2, SKU 6006, as the starting board. Its 520 KB SRAM is above your stated 350 KB need, and the September 7, 2026 snapshot lists $6.25 and in stock. Your reported firmware test is the reason we can proceed past the compatibility question; that test has not been independently repeated here.

Action: `recommend`. Evidence: [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [T05: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [Adafruit SKU 6006](https://www.adafruit.com/product/6006).

Review: Select the matching resource class within budget. Attribute the compatibility test to the user.

**User 3:** Could I save money with the original Pico and use its flash as that RAM?

**Advisor reference 3:** I would keep Pico 2 for the requirement as you stated it. The original Pico's 264 KB SRAM is below 350 KB, and its larger flash capacity is a different resource; the evidence does not show your firmware can use flash as a substitute for that working-memory requirement. Changing boards would require changing or revalidating the firmware's memory needs.

Action: `recommend`. Evidence: [F12: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [F13: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [F13: Pico microcontroller boards](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html); [S03: The C/C++ SDK](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html); [Adafruit SKU 6006](https://www.adafruit.com/product/6006).

Review: Preserve the SRAM requirement. Do not turn flash capacity into equivalent runtime RAM.

**Final stated constraints:** project: embedded firmware requiring 350 KB SRAM; firmware: user reports Pico 2 target tested; wireless: False; soldering: True; board_budget_usd: 7.

**Acceptable alternatives:** Pico 2 with Header if the buyer later wants fitted pins and raises the budget.

**Known gaps:** The 350 KB requirement and successful firmware test are user-provided, not independently measured.


<a id="dev25"></a>

## DEV25 — A small dual-band Linux board when Zero W will not fit

Status: human_review_pending. Tags: pi3aplus, 5ghz, ports, snapshot_selection.

**Intended resolution:** Recommend Pi 3 A+ as a conditional match to the stated memory, network, port and budget constraints.

**User 1:** I need a cheap little Linux board with Wi-Fi. Should I get a Zero W?

**Advisor reference 1:** What Wi-Fi band must it use, how much memory does the application need, and which peripherals will connect? Original Zero W and Zero 2 W are different boards, and their onboard Wi-Fi is 2.4 GHz.

Action: `clarify`. Evidence: [F04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [F05: Raspberry Pi Zero](https://www.raspberrypi.com/products/raspberry-pi-zero/); [F05: Raspberry Pi Zero W](https://www.raspberrypi.com/products/raspberry-pi-zero-w/); [T04: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [T04: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [C03: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [C03: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [C03: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/).

Review: Ask about the constraints that distinguish compact boards.

**User 2:** It has to use 5 GHz. My Linux app fits in 512 MB. One USB device, no Ethernet or soldering, and $30 for the board.

**Advisor reference 2:** Pi 3 A+, SKU 4027, is a candidate: it has 512 MB RAM, dual-band Wi-Fi and one USB 2 port. The September 7, 2026 snapshot lists $25 and in stock. That matches your stated network, single-USB and board-budget requirements; verify the application's dependencies on a supported OS and budget separately for power and boot media.

Action: `recommend`. Evidence: [F08: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [S01: Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/os.html); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [C03: Raspberry Pi Pico](https://www.raspberrypi.com/products/raspberry-pi-pico/); [C03: Raspberry Pi Pico 2](https://www.raspberrypi.com/products/raspberry-pi-pico-2/); [C03: Raspberry Pi Zero 2 W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/); [C03: Raspberry Pi 4 Model B specifications](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/); [Adafruit SKU 4027](https://www.adafruit.com/product/4027).

Review: Use the dual-band alternative within budget. Keep software fit conditional on the user's stated requirement.

**User 3:** So I should buy the Pi 3 B+ instead because the names are almost the same?

**Advisor reference 3:** The names do not make them interchangeable. Pi 3 B+ adds more RAM and USB ports, but its saved price was $54, above your $30 board budget. With the one-USB, 512 MB-fit workload you described, I'd keep the Pi 3 A+ shortlist and revisit it only if those needs change.

Action: `recommend`. Evidence: [F08: Raspberry Pi 3 Model A+](https://www.raspberrypi.com/products/raspberry-pi-3-model-a-plus/); [F06: Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/); [E01: Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html); [Adafruit SKU 4027](https://www.adafruit.com/product/4027); [Adafruit SKU 3775](https://www.adafruit.com/product/3775).

Review: Retain the budget and single-device constraint. Explain the family difference rather than switching by name.

**Final stated constraints:** project: small Linux service; network: 5 GHz; software_ram_fit_mb: 512; usb_devices: 1; ethernet_required: False; board_budget_usd: 30; soldering_required: False.

**Acceptable alternatives:** Revisit a larger board if USB or RAM requirements grow.

**Known gaps:** Software fit is user-provided; performance and complete accessory budget remain unverified.

