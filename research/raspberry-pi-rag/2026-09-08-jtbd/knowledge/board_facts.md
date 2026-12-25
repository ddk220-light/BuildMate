# Board facts and variants

Source-backed research notes. Selection guidance is an authored inference, not a publisher quote.

## Pi computer versus Pico embedded board

Raspberry Pi computer models run an operating system; Pico boards run flashed microcontroller firmware and do not run Linux. A Pico can run embedded applications and communicate with attached electronics. Its radio or memory does not turn it into a Linux computer.

Guidance: Resolve the buyer's intended computing environment before comparing price. An existing laptop can program a Pico; a separate Pi computer brings its own operating-system and storage setup.

Limits: These are execution-model distinctions, not workload benchmarks or guarantees about an unspecified application.

## Pico generations and wireless choices

The RP2040 Pico family has 264 kB SRAM and 2 MB onboard flash. Pico 2 variants use RP2350 with 520 kB SRAM and 4 MB flash. Wireless W models add single-band 2.4 GHz Wi-Fi; non-W Pico/Pico 2 boards do not have built-in Wi-Fi.

Guidance: Compare memory headroom, wireless need and the intended firmware. A cheaper non-wireless board can suit wired learning; wireless adds a route to networked embedded applications.

Limits: More RAM or a newer chip does not guarantee that an existing library or timing-sensitive program migrates unchanged. The offered board's silicon revision is not independently tested here.

## Linux host ports and network choices

Pi 3 Model B has 1 GB RAM, USB 2.0 ports and 100 Mb/s Ethernet. Pi 3 B+ has 1 GB RAM and Ethernet linked through USB 2.0 rather than an unrestricted end-to-end gigabit data path. Pi 4 provides USB 3.0 alongside USB 2.0 and Gigabit Ethernet. Pi 3 A+ has 512 MB RAM, fewer USB ports and no built-in Ethernet.

Guidance: Carry a wired-Ethernet requirement into the shortlist. Compare resource capacity, ports and setup alongside the saved price; exclude Pico as a conventional Linux-service host.

Limits: Nominal link rates do not establish application throughput. Software compatibility, total device power and the actual workload remain separate checks.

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
- [Getting started](https://www.raspberrypi.com/documentation/computers/getting-started.html) — source/J-S02/001; page_text
- [Getting started / Hardware prerequisites](https://www.raspberrypi.com/documentation/computers/getting-started.html#hardware-prerequisites) — source/J-S02/002; page_text
- [Getting started / Hardware prerequisites / Boot media](https://www.raspberrypi.com/documentation/computers/getting-started.html#boot-media) — source/J-S02/003; page_text
- [Getting started / Hardware prerequisites / Boot media / Recommended minimum storage requirements](https://www.raspberrypi.com/documentation/computers/getting-started.html#recommended-capacity) — source/J-S02/004; page_text
- [Getting started / Hardware prerequisites / Boot media / Maximum supported capacity](https://www.raspberrypi.com/documentation/computers/getting-started.html#maximum-supported-capacity) — source/J-S02/005; page_text
- [Getting started / Hardware prerequisites / Boot media / Inserting a microSD card](https://www.raspberrypi.com/documentation/computers/getting-started.html#inserting-a-microsd-card) — source/J-S02/006; page_text
- [Getting started / Hardware prerequisites / Equipment](https://www.raspberrypi.com/documentation/computers/getting-started.html#equipment) — source/J-S02/007; page_text
- [Getting started / Hardware prerequisites / Equipment / Input peripherals (keyboard and mouse)](https://www.raspberrypi.com/documentation/computers/getting-started.html#input-peripherals) — source/J-S02/008; page_text
- [Getting started / Hardware prerequisites / Equipment / Input peripherals (keyboard and mouse) / Raspberry Pi Zero USB devices](https://www.raspberrypi.com/documentation/computers/getting-started.html#raspberry-pi-zero-usb-devices) — source/J-S02/009; page_text
- [Getting started / Hardware prerequisites / Equipment / Input peripherals (keyboard and mouse) / Wireless input devices](https://www.raspberrypi.com/documentation/computers/getting-started.html#wireless-input-devices) — source/J-S02/010; page_text
- [Getting started / Hardware prerequisites / Equipment / Output peripherals (display and audio)](https://www.raspberrypi.com/documentation/computers/getting-started.html#output-peripherals) — source/J-S02/011; page_text
- [Getting started / Hardware prerequisites / Equipment / Output peripherals (display and audio) / Displays](https://www.raspberrypi.com/documentation/computers/getting-started.html#displays) — source/J-S02/012; page_text
- [Getting started / Hardware prerequisites / Equipment / Output peripherals (display and audio) / Audio](https://www.raspberrypi.com/documentation/computers/getting-started.html#audio) — source/J-S02/013; page_text
- [Getting started / Hardware prerequisites / Power supply](https://www.raspberrypi.com/documentation/computers/getting-started.html#power) — source/J-S02/014; page_text
- [Getting started / Hardware prerequisites / Power supply / Recommended power supply](https://www.raspberrypi.com/documentation/computers/getting-started.html#recommended-power-supply) — source/J-S02/015; page_text
- [Getting started / Hardware prerequisites / Power supply / Connecting to power](https://www.raspberrypi.com/documentation/computers/getting-started.html#connecting-to-power) — source/J-S02/016; page_text
- [Getting started / Networking](https://www.raspberrypi.com/documentation/computers/getting-started.html#networking) — source/J-S02/017; page_text
- [Getting started / Set up your Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html#setup) — source/J-S02/018; page_text
- [Getting started / Set up your Raspberry Pi / Standard (desktop) setup](https://www.raspberrypi.com/documentation/computers/getting-started.html#desktop-setup) — source/J-S02/019; page_text
- [Getting started / Set up your Raspberry Pi / Standard (desktop) setup / Step 1. Prepare your boot media](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-1-prepare-your-boot-media) — source/J-S02/020; page_text
- [Getting started / Set up your Raspberry Pi / Standard (desktop) setup / Step 2. Connect peripherals](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-2-connect-peripherals) — source/J-S02/021; page_text
- [Getting started / Set up your Raspberry Pi / Standard (desktop) setup / Step 3. Connect to power](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-3-connect-to-power) — source/J-S02/022; page_text
- [Getting started / Set up your Raspberry Pi / Standard (desktop) setup / Step 4. Connect to a network (optional)](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-4-connect-to-a-network-optional) — source/J-S02/023; page_text
- [Getting started / Set up your Raspberry Pi / Standard (desktop) setup / Step 4. Connect to a network (optional) / Connect to a wireless network](https://www.raspberrypi.com/documentation/computers/getting-started.html#connect-to-a-wireless-network) — source/J-S02/024; page_text
- [Getting started / Set up your Raspberry Pi / Standard (desktop) setup / Step 4. Connect to a network (optional) / Connect to a wired network](https://www.raspberrypi.com/documentation/computers/getting-started.html#connect-to-a-wired-network) — source/J-S02/025; page_text
- [Getting started / Set up your Raspberry Pi / Headless (remote) setup](https://www.raspberrypi.com/documentation/computers/getting-started.html#headless-setup) — source/J-S02/026; page_text
- [Getting started / Set up your Raspberry Pi / Headless (remote) setup / Step 1. Prepare your boot media](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-1-prepare-your-boot-media-2) — source/J-S02/027; page_text
- [Getting started / Set up your Raspberry Pi / Headless (remote) setup / Step 2. Connect to power](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-2-connect-to-power) — source/J-S02/028; page_text
- [Getting started / Set up your Raspberry Pi / Headless (remote) setup / Step 3. Connect to a network](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-3-connect-to-a-network) — source/J-S02/029; page_text
- [Getting started / Set up your Raspberry Pi / Headless (remote) setup / Step 3. Connect to a network / Connect to a wireless network](https://www.raspberrypi.com/documentation/computers/getting-started.html#connect-to-a-wireless-network-2) — source/J-S02/030; page_text
- [Getting started / Set up your Raspberry Pi / Headless (remote) setup / Step 3. Connect to a network / Connect to a wired network](https://www.raspberrypi.com/documentation/computers/getting-started.html#headless-ethernet) — source/J-S02/031; page_text
- [Getting started / Set up your Raspberry Pi / Headless (remote) setup / Step 4. Access your Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-4-access-your-raspberry-pi) — source/J-S02/032; page_text
- [Getting started / Set up your Raspberry Pi / Headless (remote) setup / Manual setup for SSH](https://www.raspberrypi.com/documentation/computers/getting-started.html#manual-ssh-setup) — source/J-S02/033; page_text
- [Getting started / Install an OS onto boot media](https://www.raspberrypi.com/documentation/computers/getting-started.html#install) — source/J-S02/034; page_text
- [Getting started / Install an OS onto boot media / Exceptions](https://www.raspberrypi.com/documentation/computers/getting-started.html#exceptions) — source/J-S02/035; page_text
- [Getting started / Install an OS onto boot media / Prerequisites](https://www.raspberrypi.com/documentation/computers/getting-started.html#prerequisites) — source/J-S02/036; page_text
- [Getting started / Install an OS onto boot media / Install using Imager](https://www.raspberrypi.com/documentation/computers/getting-started.html#imager-install) — source/J-S02/037; page_text
- [Getting started / Install an OS onto boot media / Install using Imager / Step 1. Install and launch Imager](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-1-install-and-launch-imager) — source/J-S02/038; page_text
- [Getting started / Install an OS onto boot media / Install using Imager / Step 2. Configure the fundamentals](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-2-configure-the-fundamentals) — source/J-S02/039; page_text
- [Getting started / Install an OS onto boot media / Install using Imager / Step 3. Customise your operating system (recommended)](https://www.raspberrypi.com/documentation/computers/getting-started.html#customisation) — source/J-S02/040; page_text
- [Getting started / Install an OS onto boot media / Install using Imager / Step 3. Customise your operating system (recommended) / Hostname](https://www.raspberrypi.com/documentation/computers/getting-started.html#hostname) — source/J-S02/041; page_text
- [Getting started / Install an OS onto boot media / Install using Imager / Step 3. Customise your operating system (recommended) / Localisation](https://www.raspberrypi.com/documentation/computers/getting-started.html#localisation) — source/J-S02/042; page_text
- [Getting started / Install an OS onto boot media / Install using Imager / Step 3. Customise your operating system (recommended) / User](https://www.raspberrypi.com/documentation/computers/getting-started.html#user) — source/J-S02/043; page_text
- [Getting started / Install an OS onto boot media / Install using Imager / Step 3. Customise your operating system (recommended) / Wi-Fi](https://www.raspberrypi.com/documentation/computers/getting-started.html#wi-fi) — source/J-S02/044; page_text
- [Getting started / Install an OS onto boot media / Install using Imager / Step 3. Customise your operating system (recommended) / Remote Access](https://www.raspberrypi.com/documentation/computers/getting-started.html#remote-access) — source/J-S02/045; page_text
- [Getting started / Install an OS onto boot media / Install using Imager / Step 3. Customise your operating system (recommended) / Raspberry Pi Connect](https://www.raspberrypi.com/documentation/computers/getting-started.html#raspberry-pi-connect) — source/J-S02/046; page_text
- [Getting started / Install an OS onto boot media / Install using Imager / Step 4. Set Imager options](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-4-set-imager-options) — source/J-S02/047; page_text
- [Getting started / Install an OS onto boot media / Install using Imager / Step 5. Write the image to the storage device](https://www.raspberrypi.com/documentation/computers/getting-started.html#step-5-write-the-image-to-the-storage-device) — source/J-S02/048; page_text
- [Getting started / Install an OS onto boot media / Install over the network](https://www.raspberrypi.com/documentation/computers/getting-started.html#network-install) — source/J-S02/049; page_text
- [Getting started / Install an OS onto boot media / Install over the network / Prerequisites](https://www.raspberrypi.com/documentation/computers/getting-started.html#prerequisites-2) — source/J-S02/050; page_text
- [Getting started / Install an OS onto boot media / Install over the network / Launch Network Install](https://www.raspberrypi.com/documentation/computers/getting-started.html#launch-network-install) — source/J-S02/051; page_text
- [Getting started / Configuration](https://www.raspberrypi.com/documentation/computers/getting-started.html#configuration) — source/J-S02/052; page_text
- [Getting started / Configuration / Configuration on first boot](https://www.raspberrypi.com/documentation/computers/getting-started.html#first-configuration) — source/J-S02/053; page_text
- [Getting started / Configuration / Configuration on first boot / Welcome and Bluetooth](https://www.raspberrypi.com/documentation/computers/getting-started.html#welcome-and-bluetooth) — source/J-S02/054; page_text
- [Getting started / Configuration / Configuration on first boot / Country](https://www.raspberrypi.com/documentation/computers/getting-started.html#country) — source/J-S02/055; page_text
- [Getting started / Configuration / Configuration on first boot / User](https://www.raspberrypi.com/documentation/computers/getting-started.html#user-2) — source/J-S02/056; page_text
- [Getting started / Configuration / Configuration on first boot / Wireless network](https://www.raspberrypi.com/documentation/computers/getting-started.html#wireless-network) — source/J-S02/057; page_text
- [Getting started / Configuration / Configuration on first boot / Default browser](https://www.raspberrypi.com/documentation/computers/getting-started.html#default-browser) — source/J-S02/058; page_text
- [Getting started / Configuration / Configuration on first boot / Software update](https://www.raspberrypi.com/documentation/computers/getting-started.html#software-update) — source/J-S02/059; page_text
- [Getting started / Configuration / Configuration on first boot / Finish](https://www.raspberrypi.com/documentation/computers/getting-started.html#finish) — source/J-S02/060; page_text
- [Getting started / Configuration / Configuration changes](https://www.raspberrypi.com/documentation/computers/getting-started.html#configuration-changes) — source/J-S02/061; page_text
- [Getting started / Shutdown options](https://www.raspberrypi.com/documentation/computers/getting-started.html#shutdown) — source/J-S02/062; page_text
- [Getting started / Shutdown options / Desktop shutdown options](https://www.raspberrypi.com/documentation/computers/getting-started.html#desktop-shutdown) — source/J-S02/063; page_text
- [Getting started / Shutdown options / Open shutdown options from the desktop](https://www.raspberrypi.com/documentation/computers/getting-started.html#open-shutdown-options-from-the-desktop) — source/J-S02/064; page_text
- [Getting started / Shutdown options / Shutdown options from the command line](https://www.raspberrypi.com/documentation/computers/getting-started.html#cmd-shutdown) — source/J-S02/065; page_text
- [Getting started / Troubleshooting](https://www.raspberrypi.com/documentation/computers/getting-started.html#troubleshooting) — source/J-S02/066; page_text
- [Getting started / Next steps](https://www.raspberrypi.com/documentation/computers/getting-started.html#next) — source/J-S02/067; page_text
- [Getting started / Next steps / Recommended applications](https://www.raspberrypi.com/documentation/computers/getting-started.html#recommended-applications) — source/J-S02/068; page_text
- [Getting started / Next steps / Resources](https://www.raspberrypi.com/documentation/computers/getting-started.html#resources) — source/J-S02/069; page_text
- [Raspberry Pi computer hardware / Introduction](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#introduction) — source/J-S03/001; page_text
- [Raspberry Pi computer hardware / Introduction / Flagship single-board computer (SBC) series](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#flagship-series) — source/J-S03/002; page_text
- [Raspberry Pi computer hardware / Introduction / Keyboard computer (X00) series](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#keyboard-computers) — source/J-S03/003; page_text
- [Raspberry Pi computer hardware / Introduction / Zero series](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#zero-series) — source/J-S03/004; page_text
- [Raspberry Pi computer hardware / Introduction / Compute Module series](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#compute-module-series) — source/J-S03/005; page_text
- [Raspberry Pi computer hardware / Introduction / Pico microcontroller boards](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#pico-series) — source/J-S03/006; page_text
- [Raspberry Pi computer hardware / Frequency management and thermal control](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#frequency-management-and-thermal-control) — source/J-S03/007; page_text
- [Raspberry Pi computer hardware / Frequency management and thermal control / Use DVFS](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#use-dvfs) — source/J-S03/008; page_text
- [Raspberry Pi computer hardware / Frequency management and thermal control / Measure temperatures](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#measure-temperatures) — source/J-S03/009; page_text
- [Raspberry Pi computer hardware / Frequency management and thermal control / Add heat sinks](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#add-heat-sinks) — source/J-S03/010; page_text
- [Raspberry Pi computer hardware / Frequency management and thermal control / Fan cases](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#fan-cases) — source/J-S03/011; page_text
- [Raspberry Pi computer hardware / Frequency management and thermal control / Fan cases / Raspberry Pi 4 fan](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#raspberry-pi-4-fan) — source/J-S03/012; page_text
- [Raspberry Pi computer hardware / Frequency management and thermal control / Fan cases / Raspberry Pi 5 fans](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#raspberry-pi-5-fans) — source/J-S03/013; page_text
- [Raspberry Pi computer hardware / Frequency management and thermal control / Fan cases / Raspberry Pi 5 fan connector pinout](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#raspberry-pi-5-fan-connector-pinout) — source/J-S03/014; page_text
- [Raspberry Pi computer hardware / GPIO boot mode](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#gpio-boot-mode) — source/J-S03/015; page_text
- [Raspberry Pi computer hardware / GPIO boot mode / Pin assignments / Raspberry Pi 3B and Compute Module 3](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#raspberry-pi-3b-and-compute-module-3) — source/J-S03/016; page_text
- [Raspberry Pi computer hardware / GPIO boot mode / Pin assignments / Later Raspberry Pi 3B (BCM2837B0 with the metal lid), Raspberry Pi 3A+, 3B+ and Compute Module 3+](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#later-raspberry-pi-3b-bcm2837b0-with-the-metal-lid-raspberry-pi-3a-3b-and-compute-module-3) — source/J-S03/017; page_text
- [Raspberry Pi computer hardware / GPIO boot mode / Boot flow](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#boot-flow) — source/J-S03/018; page_text
- [Raspberry Pi computer hardware / Raspberry Pi bootloader configuration / Configuration properties / WAKE_ON_GPIO](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#WAKE_ON_GPIO) — source/J-S03/019; page_text
- [Raspberry Pi computer hardware / Display Parallel Interface (DPI) / GPIO pins](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#gpio-pins) — source/J-S03/020; page_text
- [Raspberry Pi computer hardware / Display Parallel Interface (DPI) / Disable other GPIO peripherals](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#disable-other-gpio-peripherals) — source/J-S03/021; page_text
- [Raspberry Pi computer hardware / GPIO and the 40-pin header](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#gpio) — source/J-S03/022; page_text
- [Raspberry Pi computer hardware / GPIO and the 40-pin header / Outputs](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#outputs) — source/J-S03/023; page_text
- [Raspberry Pi computer hardware / GPIO and the 40-pin header / Inputs](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#inputs) — source/J-S03/024; page_text
- [Raspberry Pi computer hardware / GPIO and the 40-pin header / View a GPIO pinout for your Raspberry Pi](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#view-a-gpio-pinout-for-your-raspberry-pi) — source/J-S03/025; page_text
- [Raspberry Pi computer hardware / GPIO and the 40-pin header / Permissions](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#permissions) — source/J-S03/026; page_text
- [Raspberry Pi computer hardware / GPIO and the 40-pin header / GPIO pads](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#gpio-pads) — source/J-S03/027; page_text
- [Raspberry Pi computer hardware / GPIO and the 40-pin header / GPIO pads / Power-on states](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#power-on-states) — source/J-S03/028; page_text
- [Raspberry Pi computer hardware / GPIO and the 40-pin header / Interrupts](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#interrupts) — source/J-S03/029; page_text
- [Raspberry Pi computer hardware / GPIO and the 40-pin header / Alternative functions](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#alternative-functions) — source/J-S03/030; page_text
- [Raspberry Pi computer hardware / GPIO and the 40-pin header / Voltage specifications](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#voltage-specifications) — source/J-S03/031; page_text
- [Raspberry Pi computer hardware / GPIO pads control](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#gpio-pads-control) — source/J-S03/032; page_text
- [Raspberry Pi computer hardware / GPIO pads control / Control drive strength](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#control-drive-strength) — source/J-S03/033; page_text
- [Raspberry Pi computer hardware / GPIO pads control / Current value](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#current-value) — source/J-S03/034; page_text
- [Raspberry Pi computer hardware / GPIO pads control / Safe current](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#safe-current) — source/J-S03/035; page_text
- [Raspberry Pi computer hardware / GPIO pads control / GPIO addresses](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#gpio-addresses) — source/J-S03/036; page_text
- [Raspberry Pi computer hardware / GPIO pads control / Drive strength list](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#drive-strength-list) — source/J-S03/037; page_text
- [Raspberry Pi computer hardware / Power supply](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#power-supply) — source/J-S03/038; page_text
- [Raspberry Pi computer hardware / Power supply / Recommended power supplies](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#recommended-power-supplies) — source/J-S03/039; page_text
- [Raspberry Pi computer hardware / Power supply / Power over Ethernet (PoE) connector](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#power-over-ethernet-poe-connector) — source/J-S03/040; page_text
- [Raspberry Pi computer hardware / Power supply / Typical power requirements](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#typical-power-requirements) — source/J-S03/041; page_text
- [Raspberry Pi computer hardware / Power supply / Typical power requirements / Extra PMIC features on Raspberry Pi 4, Raspberry Pi 5 and Compute Module 4](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — source/J-S03/042; page_text
- [Raspberry Pi computer hardware / Power supply / Typical power requirements / Decrease Raspberry Pi 5 wattage when turned off](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#decrease-raspberry-pi-5-wattage-when-turned-off) — source/J-S03/043; page_text
- [Raspberry Pi computer hardware / Power supply / Power supply warnings](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#power-supply-warnings) — source/J-S03/044; page_text
- [Raspberry Pi computer hardware / Power supply / Power supply warnings / Making a more resilient file system](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html) — source/J-S03/045; page_text
- [Raspberry Pi computer hardware / Power supply / Power supplies and Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#power-supplies-and-raspberry-pi-os) — source/J-S03/046; page_text
- [Raspberry Pi computer hardware / Power supply / Back-powering](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#back-powering) — source/J-S03/047; page_text
- [Raspberry Pi computer hardware / Serial peripheral interface (SPI) / SPI hardware / Pin/GPIO mappings / SPI0](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#spi0) — source/J-S03/048; page_text
- [Raspberry Pi computer hardware / Serial peripheral interface (SPI) / SPI hardware / Pin/GPIO mappings / SPI0 alternate mapping (Compute Modules only, except CM4)](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#spi0-alternate-mapping-compute-modules-only-except-cm4) — source/J-S03/049; page_text
- [Raspberry Pi computer hardware / Serial peripheral interface (SPI) / SPI hardware / Pin/GPIO mappings / SPI1](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#spi1) — source/J-S03/050; page_text
- [Raspberry Pi computer hardware / Serial peripheral interface (SPI) / SPI hardware / Pin/GPIO mappings / SPI2 (Compute Modules only, except CM4)](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#spi2-compute-modules-only-except-cm4) — source/J-S03/051; page_text
- [Raspberry Pi computer hardware / Serial peripheral interface (SPI) / SPI hardware / Pin/GPIO mappings / SPI3 (BCM2711 only)](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#spi3-bcm2711-only) — source/J-S03/052; page_text
- [Raspberry Pi computer hardware / Serial peripheral interface (SPI) / SPI hardware / Pin/GPIO mappings / SPI4 (BCM2711 only)](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#spi4-bcm2711-only) — source/J-S03/053; page_text
- [Raspberry Pi computer hardware / Serial peripheral interface (SPI) / SPI hardware / Pin/GPIO mappings / SPI5 (BCM2711 only)](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#spi5-bcm2711-only) — source/J-S03/054; page_text
- [Raspberry Pi computer hardware / Serial peripheral interface (SPI) / SPI hardware / Pin/GPIO mappings / SPI6 (BCM2711 only)](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#spi6-bcm2711-only) — source/J-S03/055; page_text
- [MicroPython on Pico / Focused factual notes](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html) — source/J-S04/001; factual_notes
