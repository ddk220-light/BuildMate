# Expanded corpus retrieval demonstration

Real local Nomic/Chroma retrieval. Six source passages and six card passages per question, followed by up to two passages from each source linked to the two strongest distinct cards. No answer model or training was run. These are development probes, not a measured answer-quality score.

## home-assistant

Home Assistant for 20 lights and sensors, Zigbee devices, a month of history and later add-ons. Which Raspberry Pi and memory, storage and radio hardware do I need?

### Retrieved card passages

**card/P01/01 — A local Home Assistant hub for lights, motion and door sensors** (cosine distance 0.1621)

Section: reference_projects

Source facts: The Home Assistant OS installation path for Raspberry Pi specifies Pi 4 or Pi 5 with at least 2 GB RAM, a microSD card of at least 32 GB (A2 preferred), a card reader and suitable power. Ethernet is required during installation and recommended afterward. Home Assistant OS is the recommended installation type for most people and manages the host environment and apps; Container requires maintaining a separate host and container environment. ZHA connects compatible Zigbee devices through a supported coordinator, normally a USB radio. The Pi's Wi-Fi or Bluetooth does not replace that coordinator. Recorder stores entity state changes and events; its history retention and filters affect the amount of data written. Recorder's default history retention is ten days.

Advisor interpretation: For a beginner automating hallway lights and logging door openings, establish the actual device models, whether an existing bridge will stay in use, and whether cameras, local voice or other servers share the computer. A dedicated Pi 4 4 GB is a reasonable starting selection if already owned or the suitable available offer; the extra RAM is our headroom/availability judgment, not Home Assistant's minimum or a promise of a device count. Use Imager's Home Assistant OS image matching Pi 4 or Pi 5, write the boot card, attach Ethernet and power, then open homeassistant.local:8123 from the same LAN and finish onboarding. Add the relevant integration; for direct Zigbee, attach the coordinator and complete ZHA setup before pairing a sensor and testing one automation. Use a USB extension and USB 2 port for the radio, separated from USB 3 equipment as ZHA recommends. Choose history retention intentionally instead of assuming RAM makes long histories free. Keep an existing usable Pi before buying larger memory solely because the user is new.

Questions to clarify: Which lights/sensors and bridge or radio do you own, how much history matters, and will camera or voice processing run on this same machine?

**card/E01/01 — Build a project basket from what is actually missing** (cosine distance 0.2842)

Section: extras_total_cost

Source facts: A usable Pi computer requires suitable power and boot media. Raspberry Pi's getting-started guide distinguishes headless setup from a desktop with display and input devices. Home Assistant's Pi route additionally names at least 32 GB microSD storage, a reader and Ethernet. A file server needs data storage beyond whatever boot card was selected. Direct Zigbee devices require a compatible coordinator for ZHA.

Advisor interpretation: Ask which items are already owned, including their board fit and capacities, then make a short missing-parts list. A Pi 4 household hub might need the board, Pi 4 supply, A2 card, case and radio extension, while the laptop, Ethernet lead and coordinator are already owned. A Pi 5 processing server also needs a compatible cooling plan; an old Pi 4 case is not a verified substitute. A headless project need not buy a dedicated display just to follow an imaging guide. Quote a bare-board price as a board price, and compare kits only after reading the actual bill of materials: a kit with a 16 GB card does not by itself meet Home Assistant's 32 GB card path. Date retailer evidence and leave unpriced extras as a list rather than inventing a total.

Questions to clarify: Does the budget cover just the board or the complete setup, and which exact parts can be reused?

Limitations: A dated online stock flag does not show a local store's inventory, pickup slot, current checkout total, or that every required accessory is in a kit.

**card/T03/01 — Separate a documented RAM floor from a suggested working margin** (cosine distance 0.296)

Section: tradeoffs

Source facts: Home Assistant's recommended Home Assistant OS route on Pi calls for a Pi 4/5 with at least 2 GB RAM. Pi-hole documents 512 MB RAM. These statements describe different applications and installation paths, not a general rule for every Linux server. Home Assistant Recorder retains state history in a database, and its retention/filter settings affect storage activity.

Advisor interpretation: First list what runs concurrently: Home Assistant core, installed apps, a database, camera processing, voice services, file serving or a desktop. Then separate the publisher's requirement from our proposed margin. A 4 GB Home Assistant shortlist may be justified by owned hardware or the available catalog variant; label that reason explicitly instead of changing the documented 2 GB floor. A Pi 3 B's 1 GB exceeds Pi-hole's stated requirement and supports trying an owned board for Pi-hole alone. A user's measured memory usage is useful when attributed to the user and to that run. Do not multiply a nominal per-device allowance by a count of sensors or cameras to fabricate capacity. Likewise, long file/history storage belongs in the disk plan; it cannot be satisfied by buying RAM.

Questions to clarify: Is this one service, or which additional programs and database/history settings will be active simultaneously?

Limitations: Published minima do not establish latency under load. No workload-specific memory profile, safe camera count or universal headroom percentage is supplied.

**card/P01/02 — A local Home Assistant hub for lights, motion and door sensors** (cosine distance 0.3041)

Section: reference_projects

Limitations: No source here establishes a universal sensors-per-GB limit, a camera capacity, or guaranteed automation latency. Specific device compatibility and all accessory prices remain separate checks.

**card/F02/01 — Raspberry Pi 5 compute, memory and connections** (cosine distance 0.3071)

Section: board_facts

Source facts: Raspberry Pi 5 uses a 2.4 GHz quad-core 64-bit Cortex-A76 and VideoCore VII GPU. The checked product page lists 1, 2, 4, 8 and 16 GB LPDDR4X RAM. It exposes Gigabit Ethernet, dual-band 802.11ac Wi-Fi, Bluetooth 5.0, two USB 3 ports and two USB 2 ports. Two micro-HDMI outputs support 4K60 with HDR; the specified HEVC decoder also supports 4K60. Two four-lane MIPI connectors can each serve a camera or display. PCIe 2.0 x1 requires a separate adapter, such as an appropriate M.2 HAT. It also has a microSD slot, 40-pin GPIO header, power button and RTC with an external battery connection.

Advisor interpretation: Choose RAM from the actual application footprint, concurrency and future workload: a desktop and browser need a different allowance from one headless daemon. More RAM cannot add a missing codec accelerator or make every ARM package supported. Budget for a suitable 5 V/5 A USB-C supply, boot storage and active cooling for sustained work. Add the exact PCIe adapter and compatible drive only if needed. Pi 4 cases do not fit Pi 5; camera cables also differ. These are component requirements, not a benchmark or complete kit quote.

Questions to clarify: Which applications run together, what storage and peripherals are connected, and does the budget include power, cooling and adapters?

Limitations: Do not translate the product's generation-level speed claims into task-specific FPS or latency. Manufacturer family options and the September 7 retailer snapshot are separate records.

**card/S05/01 — Install Home Assistant OS for the selected Pi, or knowingly choose Container** (cosine distance 0.3115)

Section: software_compatibility

Source facts: Home Assistant offers Home Assistant OS and Home Assistant Container as distinct installation types. OS is recommended for most users and includes management of the environment and apps. Container uses a host and container runtime managed by the user, who also handles updates; it has no Home Assistant apps. The Home Assistant Raspberry Pi installation guide offers separate OS images for Pi 4 and Pi 5.

Advisor interpretation: For a beginner who wants a dedicated home hub, choose the matching Home Assistant OS image in Raspberry Pi Imager, write it to the intended boot card, boot with Ethernet and reach the web interface from a computer on the same LAN. The image supplies its own operating system; installing Raspberry Pi OS first is not an additional required step for this path. Retain the board distinction when replacing hardware: do not blindly copy the Pi 4 image choice to a Pi 5 order. If an experienced user wants general Linux software alongside Home Assistant, explain the Container maintenance and app differences before recommending it. Integrations and apps are different concepts, so missing the app system does not mean that all device integrations disappear.

Questions to clarify: Do you want a dedicated managed hub or to administer your own Linux and container host?

Limitations: These Pi 4/5 instructions do not make Pico firmware boards compatible. Older supported board images and Container routes must not be silently substituted for the user's chosen beginner OS path.

### Retrieved source passages

**source/v2-a-ha-pi/001/01 — Raspberry Pi installation** (cosine distance 0.2147)

Section: Suggested hardware

We will need a few things to get started with installing Home Assistant.

Raspberry Pi 5 or Raspberry Pi 4 with power supply (make sure to choose a model with at least 2 GB of RAM).

Micro SD Card.

Ideally get one that is Application Class 2. Check for the label A2 on the card. Application Class 2 cards perform better especially on small read and write operations and are better suited to host applications.

Make sure to use a card that provides at least 32 GB.

SD Card reader. This is already part of most laptops, but you can purchase a standalone USB adapter if you don’t have one. The brand doesn’t matter, just pick the cheapest.

Ethernet cable. Required for installation. After installation, Home Assistant can work with Wi-Fi, but an Ethernet connection is more reliable and highly recommended.

Note

Remember to ensure you’re using an appropriate power supply with your Raspberry Pi. Mobile chargers may not be suitable, since some are designed to only provide the full power with that manufacturer’s handsets. USB ports on your computer also will not supply enough power and must not be used.

[Open source section](https://www.home-assistant.io/installation/raspberrypi/)

**source/v2-a-ha-zha/003/01 — Zigbee Home Automation** (cosine distance 0.243)

Section: Introduction / Compatible hardware / Recommended: official Home Assistant hardware

Official Home Assistant hardware is the recommended choice for ZHA. It is designed and built by Nabu Casa, a commercial partner of the Open Home Foundation, together with the team at Home Assistant responsible for Zigbee. The Zigbee firmware is maintained by that same team, with optimizations for ZHA and support for large Zigbee networks. You can keep it up to date from within Home Assistant.

Home Assistant Connect ZBT-2: USB adapter. If you are setting up a new Zigbee network, this is the one to get.

Home Assistant Connect ZBT-1: USB adapter. Discontinued and replaced by the Connect ZBT-2, but fully supported if you already have one.

Home Assistant Yellow: hub with a built-in Zigbee radio. Currently out of stock, but fully supported if you already have one.

Tip

Home Assistant Green does not have a built-in Zigbee radio. To use ZHA with Green, or with any other computer running Home Assistant, add a Zigbee adapter such as the Home Assistant Connect ZBT-2.

[Open source section](https://www.home-assistant.io/integrations/zha/)

**source/v2-a-ha-install/005/01 — Installation types** (cosine distance 0.2462)

Section: Start right away with Home Assistant Green / Bring your own hardware / Install Home Assistant on Raspberry Pi

A great option if you already have a Raspberry Pi or want to put one to use.

SKILLS REQUIRED

Assembling a Raspberry Pi setup

Flashing a Raspberry Pi

Setting up a system without a monitor or keyboard

TOOLS REQUIRED

Raspberry Pi 4 or 5 with power supply (minimum 2 GB RAM)

microSD memory card

Ethernet connection

Get Raspberry Pi View tutorial

[Open source section](https://www.home-assistant.io/installation/)

**source/v2-a-ha-zha/008/01 — Zigbee Home Automation** (cosine distance 0.2662)

Section: Introduction / Adding devices / Using router devices to add more devices

Most mains-powered devices, such as many always-powered wall plugs or light bulbs in your Zigbee network, will automatically act as a Zigbee router device (sometimes also referred to as a Zigbee “signal repeater” or “range extender”).

Because Zigbee should use a wireless mesh network to be effective, you will need to add Zigbee router devices to increase the number of Zigbee devices that can be used in your Zigbee network, both in the total number of devices that can be added as well as the total range and coverage of the network. Some Zigbee router devices do a much better job at routing and repeating Zigbee signals and messages than some other devices. You should not have a setup where Zigbee router devices (for example, light bulbs) are often powered off. Zigbee router devices are meant to be always available.

All Zigbee coordinator firmware will only allow you to directly connect a certain number of devices. That limit is set for two reasons; firstly, to not overload the Zigbee coordinator, and secondly, to encourage your Zigbee network to quickly begin to use a “mesh networking” topology instead of only a “star network” topology.

The total number of Zigbee devices that you can have on a Zigbee network depends on a few things. The Zigbee coordinator hardware and its firmware only play a larger role in Zigbee networks with a lot of devices. More important is the number of directly connected devices (“direct children”) versus the number of routers that are connected to your Zigbee coordinator. The Zigpy library, which the ZHA integrationIntegrations connect and integrate Home Assistant with your devices, services, and more. [Learn more] depends on, has an upper limit that is 32 direct children, but you can still have hundreds of Zigbee devices in total connected indirectly through routes via Zigbee router devices.

[Open source section](https://www.home-assistant.io/integrations/zha/)

**source/v2-a-ha-pi/004/01 — Raspberry Pi installation** (cosine distance 0.2748)

Section: Suggested hardware / Install Home Assistant Operating System / Start up your Raspberry Pi

Insert the SD card into your Raspberry Pi.

Plug in an Ethernet cable and make sure the Raspberry Pi is connected to the same network as your computer and is connected to the internet.

Connect the power supply to start up the device.

[Open source section](https://www.home-assistant.io/installation/raspberrypi/)

**source/v2-a-ha-pi/002/01 — Raspberry Pi installation** (cosine distance 0.2786)

Section: Suggested hardware / Install Home Assistant Operating System

This guide shows how to install the Home Assistant Operating SystemHome Assistant OS, the Home Assistant Operating System, is an embedded, minimalistic, operating system designed to run the Home Assistant ecosystem on single board computers (like the Raspberry Pi) or Virtual Machines. It includes Home Assistant Core, the Home Assistant Supervisor, and supports apps. Home Assistant Supervisor keeps it up to date, removing the need for you to manage an operating system. Home Assistant Operating System is the recommended installation type for most users. onto your Raspberry Pi using Raspberry Pi Imager.

[Open source section](https://www.home-assistant.io/installation/raspberrypi/)

### Retrieved linked_source passages

**source/v2-a-ha-pi/001/01 — Raspberry Pi installation** (cosine distance 0.2147)

Section: Suggested hardware

We will need a few things to get started with installing Home Assistant.

Raspberry Pi 5 or Raspberry Pi 4 with power supply (make sure to choose a model with at least 2 GB of RAM).

Micro SD Card.

Ideally get one that is Application Class 2. Check for the label A2 on the card. Application Class 2 cards perform better especially on small read and write operations and are better suited to host applications.

Make sure to use a card that provides at least 32 GB.

SD Card reader. This is already part of most laptops, but you can purchase a standalone USB adapter if you don’t have one. The brand doesn’t matter, just pick the cheapest.

Ethernet cable. Required for installation. After installation, Home Assistant can work with Wi-Fi, but an Ethernet connection is more reliable and highly recommended.

Note

Remember to ensure you’re using an appropriate power supply with your Raspberry Pi. Mobile chargers may not be suitable, since some are designed to only provide the full power with that manufacturer’s handsets. USB ports on your computer also will not supply enough power and must not be used.

[Open source section](https://www.home-assistant.io/installation/raspberrypi/)

**source/v2-a-ha-pi/004/01 — Raspberry Pi installation** (cosine distance 0.2748)

Section: Suggested hardware / Install Home Assistant Operating System / Start up your Raspberry Pi

Insert the SD card into your Raspberry Pi.

Plug in an Ethernet cable and make sure the Raspberry Pi is connected to the same network as your computer and is connected to the internet.

Connect the power supply to start up the device.

[Open source section](https://www.home-assistant.io/installation/raspberrypi/)

**source/v2-a-ha-install/005/01 — Installation types** (cosine distance 0.2462)

Section: Start right away with Home Assistant Green / Bring your own hardware / Install Home Assistant on Raspberry Pi

A great option if you already have a Raspberry Pi or want to put one to use.

SKILLS REQUIRED

Assembling a Raspberry Pi setup

Flashing a Raspberry Pi

Setting up a system without a monitor or keyboard

TOOLS REQUIRED

Raspberry Pi 4 or 5 with power supply (minimum 2 GB RAM)

microSD memory card

Ethernet connection

Get Raspberry Pi View tutorial

[Open source section](https://www.home-assistant.io/installation/)

**source/v2-a-ha-install/001/01 — Installation types** (cosine distance 0.2796)

Section: Page body

Home Assistant runs on your own hardware, so your smart home keeps working even when the internet is down and your data stays at home with you. The quickest way to start is with Home Assistant Green, which comes with Home Assistant already installed. Just add power and your network. You can also build your own hub with Home Assistant Yellow, install on a Raspberry Pi or a computer you already own, or run Home Assistant in a container or virtual machine. Pick the option below that fits you best.

Ready to use out of the box

[Open source section](https://www.home-assistant.io/installation/)

**source/v2-a-ha-zha/003/01 — Zigbee Home Automation** (cosine distance 0.243)

Section: Introduction / Compatible hardware / Recommended: official Home Assistant hardware

Official Home Assistant hardware is the recommended choice for ZHA. It is designed and built by Nabu Casa, a commercial partner of the Open Home Foundation, together with the team at Home Assistant responsible for Zigbee. The Zigbee firmware is maintained by that same team, with optimizations for ZHA and support for large Zigbee networks. You can keep it up to date from within Home Assistant.

Home Assistant Connect ZBT-2: USB adapter. If you are setting up a new Zigbee network, this is the one to get.

Home Assistant Connect ZBT-1: USB adapter. Discontinued and replaced by the Connect ZBT-2, but fully supported if you already have one.

Home Assistant Yellow: hub with a built-in Zigbee radio. Currently out of stock, but fully supported if you already have one.

Tip

Home Assistant Green does not have a built-in Zigbee radio. To use ZHA with Green, or with any other computer running Home Assistant, add a Zigbee adapter such as the Home Assistant Connect ZBT-2.

[Open source section](https://www.home-assistant.io/integrations/zha/)

**source/v2-a-ha-zha/008/01 — Zigbee Home Automation** (cosine distance 0.2662)

Section: Introduction / Adding devices / Using router devices to add more devices

Most mains-powered devices, such as many always-powered wall plugs or light bulbs in your Zigbee network, will automatically act as a Zigbee router device (sometimes also referred to as a Zigbee “signal repeater” or “range extender”).

Because Zigbee should use a wireless mesh network to be effective, you will need to add Zigbee router devices to increase the number of Zigbee devices that can be used in your Zigbee network, both in the total number of devices that can be added as well as the total range and coverage of the network. Some Zigbee router devices do a much better job at routing and repeating Zigbee signals and messages than some other devices. You should not have a setup where Zigbee router devices (for example, light bulbs) are often powered off. Zigbee router devices are meant to be always available.

All Zigbee coordinator firmware will only allow you to directly connect a certain number of devices. That limit is set for two reasons; firstly, to not overload the Zigbee coordinator, and secondly, to encourage your Zigbee network to quickly begin to use a “mesh networking” topology instead of only a “star network” topology.

The total number of Zigbee devices that you can have on a Zigbee network depends on a few things. The Zigbee coordinator hardware and its firmware only play a larger role in Zigbee networks with a lot of devices. More important is the number of directly connected devices (“direct children”) versus the number of routers that are connected to your Zigbee coordinator. The Zigpy library, which the ZHA integrationIntegrations connect and integrate Home Assistant with your devices, services, and more. [Learn more] depends on, has an upper limit that is 32 direct children, but you can still have hundreds of Zigbee devices in total connected indirectly through routes via Zigbee router devices.

[Open source section](https://www.home-assistant.io/integrations/zha/)

**source/v2-a-ha-recorder/002/01 — Recorder** (cosine distance 0.3131)

Section: Supported databases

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

[Open source section](https://www.home-assistant.io/integrations/recorder/)

**source/v2-a-ha-recorder/001/01 — Recorder** (cosine distance 0.3673)

Section: Page body

The Recorder integrationIntegrations connect and integrate Home Assistant with your devices, services, and more. [Learn more] stores the history of your Home Assistant entities in a database. Every time an entityAn entity represents a sensor, actor, or function in Home Assistant. Entities are used to monitor physical properties or to control other entities. An entity is usually part of a device or a service. [Learn more] changes state, such as a light turning on, a sensor reporting a new temperature, or a door being opened, the recorder writes that change to the database. It can also store events that happen on your system, which makes it possible to look back in time and see what happened in your home.

Many parts of Home Assistant rely on this stored data. The History and Activity panels, the graphs shown on dashboard cards, and long-term statistics all read from the database that the recorder maintains. Without the recorder, Home Assistant would still show the current state of your home, but it would not keep this history for those features.

The flow of data looks like this:

Something in your home changes, such as a device turning on or a sensor reporting a new value.

Home Assistant registers this as a state change or an event.

The recorder writes the change to the database.

Features like history, activity, dashboard graphs, and statistics read from that database to show you what happened over time.

The chart illustrates how data flows from a change in your home, through the recorder, into the database, and back out to the features that show you what happened over time.

How the Recorder integration writes state changes and events to a database that other features read from.

[Open source section](https://www.home-assistant.io/integrations/recorder/)

**source/v2-c-getting-started/002/01 — Getting started with Raspberry Pi** (cosine distance 0.3135)

Section: Getting started / Hardware prerequisites

To set up a Raspberry Pi device, you need the following hardware. These components are prepared and assembled in the order listed:

Boot media with an OS installed on it.

For a desktop setup, input and output peripherals, listed in Equipment.

For a headless setup, another computer and a network connection.

A power supply. For guidance, see Power supply.

Additionally, you can use:

A Raspberry Pi case. This helps to protect your Raspberry Pi device from damage or from short-circuiting if it’s placed on a metal surface.

An Ethernet (RJ45) cable to connect your Raspberry Pi to a wired network. You don’t need this to connect to a wireless network. You can connect to Wi-Fi with its SSID and password instead.

[Open source section](https://www.raspberrypi.com/documentation/computers/getting-started.html#hardware-prerequisites)

**source/v2-c-getting-started/003/01 — Getting started with Raspberry Pi** (cosine distance 0.3223)

Section: Getting started / Hardware prerequisites / Boot media

To function as a computer, your Raspberry Pi requires non-volatile storage containing an operating system (OS) image. This storage is called boot media, and the most common type is a microSD card. Some newer Raspberry Pi models can boot from other media, such as USB Mass Storage, network boot (PXE), and NVMe storage through PCIe.

You must configure your boot media before you assemble your Raspberry Pi, unless you are using a network install on Raspberry Pi 4B, 5, 500, or 500+, in which case you use the Raspberry Pi itself to configure the boot media.

Whichever storage device you choose for your boot media, it must have enough storage and speed to act as a hard-drive that holds your OS image. An OS image is pre-packaged software that, when installed onto your boot image, transforms your Raspberry Pi from a blank board into a working computer.

For step-by-step guidance on configuring the boot media for your Raspberry Pi, see Install an OS onto boot media.

Faster storage devices with higher read and write speeds improve the overall performance of your Raspberry Pi, making it run more smoothly. If you’re unsure which SD card to buy, consider an official Raspberry Pi microSD card. You might also need an SD card reader so that you can connect your microSD card to your computer to install an OS.

An official 128 GB Raspberry Pi microSD card

All models since Raspberry Pi Model B+ have a microSD card slot; these Raspberry Pi devices automatically boot from an inserted microSD card with a valid OS image.

If you have a Raspberry Pi keyboard computer (Raspberry Pi 400, 500, or 500+), or if you have a Raspberry Pi computer as part of a kit, your OS is already configured. You can change your configuration from the Control Centre or using raspi-config from the Terminal. For instructions, see Configuration.

[Open source section](https://www.raspberrypi.com/documentation/computers/getting-started.html#boot-media)

**source/v2-a-rpi-nas/004/01 — How to build a Raspberry Pi NAS** (cosine distance 0.339)

Section: Supplies / Choose the right Raspberry Pi / Choose the right storage

Unless you’re very frugal with file sizes, an SD card probably isn’t large enough for NAS.

So in this tutorial, we’ll use a portable USB solid state drive (SSD). You could also use a USB flash drive or a USB hard disk drive (HDD). We recommend clearing your drive of data, as you may need to format it.

To maintain a consistent power supply to your external hard drives, it is best to use a powered USB hub to connect your storage to your Raspberry Pi.

[Open source section](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/#choose-the-right-storage)

**source/v2-a-rpi-nas/001/01 — How to build a Raspberry Pi NAS** (cosine distance 0.3411)

Section: Page body

We use some essential cookies to make our website work.

We use optional cookies, as detailed in our cookie policy, to remember your settings and understand how you use our website.

Accept optional cookies Reject optional cookies

Facebook

LinkedIn

Network-attached storage (NAS) allows you to save files from your computer and mobile devices to external hard drives via your home or office wireless network. Using Raspberry Pi, you can connect your existing storage devices — such as external portable hard drives and USB flash drives — to create secure backups of all your important files, accessible from anywhere in the world.

[Open source section](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/)

## pi-hole

I only need Pi-hole for my household, not a desktop. Do I need 8GB RAM and will it block YouTube video ads? What must I configure on my router and clients?

### Retrieved card passages

**card/P02/01 — Reuse a Pi 3 as a household DNS filter** (cosine distance 0.2553)

Section: reference_projects

Source facts: Pi-hole's prerequisites list 512 MB RAM and 2 GB free disk space, with 4 GB free recommended. The space is what remains for Pi-hole on the installed OS, not the label printed on the card. Maintained Raspberry Pi OS releases are supported. Pi-hole requires a stable address; a DHCP reservation is acceptable. Its post-install instructions require configuring clients to use Pi-hole as DNS: advertise its address through the router's DHCP settings, configure individual clients, or use Pi-hole DHCP if the router's DHCP can be disabled. Installing Pi-hole by itself does not redirect the household's queries. The maintainer FAQ says it cannot reliably remove YouTube in-video ads; DNS cannot selectively distinguish an ad from wanted content on the same domain.

Advisor interpretation: For a household that already has a Pi 3 B, a working supply, Ethernet and a 16 GB microSD, start with reuse for Pi-hole alone. This is a practical recommendation based on the requirement and the owned 1 GB board, not a benchmark or guaranteed household size. Flash a maintained Raspberry Pi OS Lite image, enable SSH in Imager for headless administration, boot on Ethernet and confirm available storage. Reserve its LAN address, follow the official normal installer, select the upstream resolver and retain the displayed administration details. First point one test client at Pi-hole and confirm its requests appear in the query log; then set the router to advertise that DNS address and renew client leases. Treat the count of clients as context rather than an automatic RAM formula: query activity, lists, logging and simultaneous services matter. A new Pi 5 or 16 GB RAM does not solve an inability to change DNS or extend DNS filtering to ads on the same content domain.

Questions to clarify: Can your router advertise a custom DNS server to clients, and are Pi-hole, its lists and logging the only intended workloads?

**card/T03/01 — Separate a documented RAM floor from a suggested working margin** (cosine distance 0.3275)

Section: tradeoffs

Source facts: Home Assistant's recommended Home Assistant OS route on Pi calls for a Pi 4/5 with at least 2 GB RAM. Pi-hole documents 512 MB RAM. These statements describe different applications and installation paths, not a general rule for every Linux server. Home Assistant Recorder retains state history in a database, and its retention/filter settings affect storage activity.

Advisor interpretation: First list what runs concurrently: Home Assistant core, installed apps, a database, camera processing, voice services, file serving or a desktop. Then separate the publisher's requirement from our proposed margin. A 4 GB Home Assistant shortlist may be justified by owned hardware or the available catalog variant; label that reason explicitly instead of changing the documented 2 GB floor. A Pi 3 B's 1 GB exceeds Pi-hole's stated requirement and supports trying an owned board for Pi-hole alone. A user's measured memory usage is useful when attributed to the user and to that run. Do not multiply a nominal per-device allowance by a count of sensors or cameras to fabricate capacity. Likewise, long file/history storage belongs in the disk plan; it cannot be satisfied by buying RAM.

Questions to clarify: Is this one service, or which additional programs and database/history settings will be active simultaneously?

Limitations: Published minima do not establish latency under load. No workload-specific memory profile, safe camera count or universal headroom percentage is supplied.

**card/F02/01 — Raspberry Pi 5 compute, memory and connections** (cosine distance 0.3466)

Section: board_facts

Source facts: Raspberry Pi 5 uses a 2.4 GHz quad-core 64-bit Cortex-A76 and VideoCore VII GPU. The checked product page lists 1, 2, 4, 8 and 16 GB LPDDR4X RAM. It exposes Gigabit Ethernet, dual-band 802.11ac Wi-Fi, Bluetooth 5.0, two USB 3 ports and two USB 2 ports. Two micro-HDMI outputs support 4K60 with HDR; the specified HEVC decoder also supports 4K60. Two four-lane MIPI connectors can each serve a camera or display. PCIe 2.0 x1 requires a separate adapter, such as an appropriate M.2 HAT. It also has a microSD slot, 40-pin GPIO header, power button and RTC with an external battery connection.

Advisor interpretation: Choose RAM from the actual application footprint, concurrency and future workload: a desktop and browser need a different allowance from one headless daemon. More RAM cannot add a missing codec accelerator or make every ARM package supported. Budget for a suitable 5 V/5 A USB-C supply, boot storage and active cooling for sustained work. Add the exact PCIe adapter and compatible drive only if needed. Pi 4 cases do not fit Pi 5; camera cables also differ. These are component requirements, not a benchmark or complete kit quote.

Questions to clarify: Which applications run together, what storage and peripherals are connected, and does the budget include power, cooling and adapters?

Limitations: Do not translate the product's generation-level speed claims into task-specific FPS or latency. Manufacturer family options and the September 7 retailer snapshot are separate records.

**card/P01/01 — A local Home Assistant hub for lights, motion and door sensors** (cosine distance 0.3563)

Section: reference_projects

Source facts: The Home Assistant OS installation path for Raspberry Pi specifies Pi 4 or Pi 5 with at least 2 GB RAM, a microSD card of at least 32 GB (A2 preferred), a card reader and suitable power. Ethernet is required during installation and recommended afterward. Home Assistant OS is the recommended installation type for most people and manages the host environment and apps; Container requires maintaining a separate host and container environment. ZHA connects compatible Zigbee devices through a supported coordinator, normally a USB radio. The Pi's Wi-Fi or Bluetooth does not replace that coordinator. Recorder stores entity state changes and events; its history retention and filters affect the amount of data written. Recorder's default history retention is ten days.

Advisor interpretation: For a beginner automating hallway lights and logging door openings, establish the actual device models, whether an existing bridge will stay in use, and whether cameras, local voice or other servers share the computer. A dedicated Pi 4 4 GB is a reasonable starting selection if already owned or the suitable available offer; the extra RAM is our headroom/availability judgment, not Home Assistant's minimum or a promise of a device count. Use Imager's Home Assistant OS image matching Pi 4 or Pi 5, write the boot card, attach Ethernet and power, then open homeassistant.local:8123 from the same LAN and finish onboarding. Add the relevant integration; for direct Zigbee, attach the coordinator and complete ZHA setup before pairing a sensor and testing one automation. Use a USB extension and USB 2 port for the radio, separated from USB 3 equipment as ZHA recommends. Choose history retention intentionally instead of assuming RAM makes long histories free. Keep an existing usable Pi before buying larger memory solely because the user is new.

Questions to clarify: Which lights/sensors and bridge or radio do you own, how much history matters, and will camera or voice processing run on this same machine?

**card/C04/01 — Read an example configuration without turning it into a hardware rule** (cosine distance 0.362)

Section: constraints

Source facts: Raspberry Pi's NAS tutorial says it uses a Pi 4 8 GB for its demonstration. The supplies and walkthrough do not publish 8 GB as the minimum for every Samba installation. Home Assistant, separately, explicitly directs the Home Assistant OS installation reader to a Pi 4/5 with at least 2 GB. Pi-hole's prerequisites publish their own 512 MB RAM requirement. These are different kinds of evidence.

Advisor interpretation: When extracting a project, record the demonstrated board, a documented requirement if one is stated, and the reason for our recommendation as separate claims. For two people sharing documents from one USB disk, an owned Pi 4 4 GB is a reasonable trial; label that as our scope-and-reuse judgment. Do not cite the NAS shopping list to insist on 8 GB or claim an 8 GB board guarantees twice the transfer speed. Conversely, do not lower an application's explicit requirements just to fit an offer. Ask about concurrent work, drive, network and budget, then give an installable parts plan. A tutorial is valuable for the software sequence and connections even when its chosen memory variant is unnecessary for the user's narrower task.

Questions to clarify: Is the cited capacity explicitly a requirement, a tested configuration, or simply what the tutorial author used?

Limitations: No universal Samba RAM floor or benchmark for the user's exact file mix is established. A tutorial's age and concrete OS instructions should be distinguished from current installation documentation.

**card/E01/01 — Build a project basket from what is actually missing** (cosine distance 0.3667)

Section: extras_total_cost

Source facts: A usable Pi computer requires suitable power and boot media. Raspberry Pi's getting-started guide distinguishes headless setup from a desktop with display and input devices. Home Assistant's Pi route additionally names at least 32 GB microSD storage, a reader and Ethernet. A file server needs data storage beyond whatever boot card was selected. Direct Zigbee devices require a compatible coordinator for ZHA.

Advisor interpretation: Ask which items are already owned, including their board fit and capacities, then make a short missing-parts list. A Pi 4 household hub might need the board, Pi 4 supply, A2 card, case and radio extension, while the laptop, Ethernet lead and coordinator are already owned. A Pi 5 processing server also needs a compatible cooling plan; an old Pi 4 case is not a verified substitute. A headless project need not buy a dedicated display just to follow an imaging guide. Quote a bare-board price as a board price, and compare kits only after reading the actual bill of materials: a kit with a 16 GB card does not by itself meet Home Assistant's 32 GB card path. Date retailer evidence and leave unpriced extras as a list rather than inventing a total.

Questions to clarify: Does the budget cover just the board or the complete setup, and which exact parts can be reused?

Limitations: A dated online stock flag does not show a local store's inventory, pickup slot, current checkout total, or that every required accessory is in a kit.

### Retrieved source passages

**source/v2-a-pihole-video-limits/001/01 — How do I block ads on YouTube?** (cosine distance 0.2373)

Section: Update 2020-10-24

It's not likely that you'll be able to block in-video ads with Pi-hole. For that, you'll need something like uBlock origin for desktop, or vanced for android (Now defunct), or pay for premium

This thread has been closed as there is not much more discussion to be had around the topic.

[Open source section](https://discourse.pi-hole.net/t/how-do-i-block-ads-on-youtube/253)

**source/v2-a-pihole-video-limits/003/01 — How do I block ads on YouTube?** (cosine distance 0.2745)

Section: Update 2020-10-24 / Update 2018-11-14 / I'm updating this top-level post as of 2018-10-16 since a lot of people land here.

Blocking ads on YouTube is hit or miss with Pi-hole. The reason for this is because ads are typically served from the same domain as the video is.

Many users see unique domains in the logs such as r4---sn-vgqs7nez.googlevideo.com and have had some success in blocking these, but there are so many and it's different for different people, so it's not foolproof.

Also, within this thread, you'll find lots of scripts and regexs, which may or may not work for you. Feel free to explore and report your findings on this thread.

Bottom line: blocking YouTube ads is a moving target, and you'll probably have the best luck crafting a complex regex to add to your blocklist.

[Open source section](https://discourse.pi-hole.net/t/how-do-i-block-ads-on-youtube/253)

**source/v2-a-pihole-prerequisites/001/01 — Pi-hole prerequisites** (cosine distance 0.2977)

Section: Prerequisites / Hardware¶

Pi-hole is very lightweight and does not require much processing power

Min. 2GB free space, 4GB recommended

512MB RAM

Info

A Pi-hole branded kit, including everything you need to get started, can be purchased from The Pi Hut, here.

Despite the name, you are not limited to running Pi-hole on a Raspberry Pi. Any hardware that runs one of the supported operating systems will do!

[Open source section](https://docs.pi-hole.net/main/prerequisites/#hardware)

**source/v2-a-pihole-post/001/01 — Pi-hole post-install** (cosine distance 0.3079)

Section: Post-Install / Making your network take advantage of Pi-hole¶

Once the installer has been run, you will need to configure your router to have DHCP clients use Pi-hole as their DNS server which ensures all devices connected to your network will have content blocked without any further intervention.

If your router does not support setting the DNS server, you can use Pi-hole's built-in DHCP server; just be sure to disable DHCP on your router first (if it has that feature available).

As a last resort, you can manually set each device to use Pi-hole as its DNS server.

[Open source section](https://docs.pi-hole.net/main/post-install/#making-your-network-take-advantage-of-pi-hole)

**source/v2-a-ha-pi/001/01 — Raspberry Pi installation** (cosine distance 0.3291)

Section: Suggested hardware

We will need a few things to get started with installing Home Assistant.

Raspberry Pi 5 or Raspberry Pi 4 with power supply (make sure to choose a model with at least 2 GB of RAM).

Micro SD Card.

Ideally get one that is Application Class 2. Check for the label A2 on the card. Application Class 2 cards perform better especially on small read and write operations and are better suited to host applications.

Make sure to use a card that provides at least 32 GB.

SD Card reader. This is already part of most laptops, but you can purchase a standalone USB adapter if you don’t have one. The brand doesn’t matter, just pick the cheapest.

Ethernet cable. Required for installation. After installation, Home Assistant can work with Wi-Fi, but an Ethernet connection is more reliable and highly recommended.

Note

Remember to ensure you’re using an appropriate power supply with your Raspberry Pi. Mobile chargers may not be suitable, since some are designed to only provide the full power with that manufacturer’s handsets. USB ports on your computer also will not supply enough power and must not be used.

[Open source section](https://www.home-assistant.io/installation/raspberrypi/)

**source/v2-a-pihole-prerequisites/007/01 — Pi-hole prerequisites** (cosine distance 0.3344)

Section: Prerequisites / Firewalls¶

Below are some examples of firewall rules that will need to be set on your Pi-hole server in order to use the functions available. These are only shown as guides, the actual commands used will be found with your distribution's documentation. Because Pi-hole was designed to work inside a local network, the following rules will block the traffic from the Internet for security reasons. 192.168.0.0/16 is the most common local network IP range for home users but it can be different in your case, for example other common local network IPs are 10.0.0.0/8 and 172.16.0.0/12.

Check your local network settings before applying these rules.

[Open source section](https://docs.pi-hole.net/main/prerequisites/#firewalls)

### Retrieved linked_source passages

**source/v2-a-pihole-prerequisites/001/01 — Pi-hole prerequisites** (cosine distance 0.2977)

Section: Prerequisites / Hardware¶

Pi-hole is very lightweight and does not require much processing power

Min. 2GB free space, 4GB recommended

512MB RAM

Info

A Pi-hole branded kit, including everything you need to get started, can be purchased from The Pi Hut, here.

Despite the name, you are not limited to running Pi-hole on a Raspberry Pi. Any hardware that runs one of the supported operating systems will do!

[Open source section](https://docs.pi-hole.net/main/prerequisites/#hardware)

**source/v2-a-pihole-prerequisites/007/01 — Pi-hole prerequisites** (cosine distance 0.3344)

Section: Prerequisites / Firewalls¶

Below are some examples of firewall rules that will need to be set on your Pi-hole server in order to use the functions available. These are only shown as guides, the actual commands used will be found with your distribution's documentation. Because Pi-hole was designed to work inside a local network, the following rules will block the traffic from the Internet for security reasons. 192.168.0.0/16 is the most common local network IP range for home users but it can be different in your case, for example other common local network IPs are 10.0.0.0/8 and 172.16.0.0/12.

Check your local network settings before applying these rules.

[Open source section](https://docs.pi-hole.net/main/prerequisites/#firewalls)

**source/v2-a-pihole-install/001/01 — Pi-hole installation** (cosine distance 0.4155)

Section: Installation / One-Step Automated Install¶

Those who want to get started quickly and conveniently may install Pi-hole using the following command:

curl -sSL https://install.pi-hole.net | bash

Info

Piping to bash is a controversial topic, as it prevents you from reading code that is about to run on your system.

If you would prefer to review the code before installation, we provide these alternative installation methods.

[Open source section](https://docs.pi-hole.net/main/basic-install/#one-step-automated-install)

**source/v2-a-pihole-install/003/01 — Pi-hole installation** (cosine distance 0.419)

Section: Installation / One-Step Automated Install¶ / Alternative 2: Manually download the installer and run¶

wget -O basic-install.sh https://install.pi-hole.net sudo bash basic-install.sh

[Open source section](https://docs.pi-hole.net/main/basic-install/#alternative-2-manually-download-the-installer-and-run)

**source/v2-a-pihole-post/001/01 — Pi-hole post-install** (cosine distance 0.3079)

Section: Post-Install / Making your network take advantage of Pi-hole¶

Once the installer has been run, you will need to configure your router to have DHCP clients use Pi-hole as their DNS server which ensures all devices connected to your network will have content blocked without any further intervention.

If your router does not support setting the DNS server, you can use Pi-hole's built-in DHCP server; just be sure to disable DHCP on your router first (if it has that feature available).

As a last resort, you can manually set each device to use Pi-hole as its DNS server.

[Open source section](https://docs.pi-hole.net/main/post-install/#making-your-network-take-advantage-of-pi-hole)

**source/v2-a-pihole-post/002/01 — Pi-hole post-install** (cosine distance 0.3851)

Section: Post-Install / Making your Pi-hole host use Pi-hole¶

Pi-hole will not be used by the host automatically after installation. To have the host resolve through Pi-hole and your configured blocking lists, you can make the host use Pi-hole as upstream DNS server:

Warning

If your Pi-hole host is using Pi-hole as upstream DNS server and Pi-hole fails, your host loses DNS resolution. This can prevent successful repair attempts, e.g. by pihole -r as it needs a working internet connection.

If your OS uses dhcpcd for network configuration, you can add to your /etc/dhcpcd.conf

static domain_name_servers=127.0.0.1

[Open source section](https://docs.pi-hole.net/main/post-install/#making-your-pi-hole-host-use-pi-hole)

**source/v2-a-pihole-video-limits/001/01 — How do I block ads on YouTube?** (cosine distance 0.2373)

Section: Update 2020-10-24

It's not likely that you'll be able to block in-video ads with Pi-hole. For that, you'll need something like uBlock origin for desktop, or vanced for android (Now defunct), or pay for premium

This thread has been closed as there is not much more discussion to be had around the topic.

[Open source section](https://discourse.pi-hole.net/t/how-do-i-block-ads-on-youtube/253)

**source/v2-a-pihole-video-limits/003/01 — How do I block ads on YouTube?** (cosine distance 0.2745)

Section: Update 2020-10-24 / Update 2018-11-14 / I'm updating this top-level post as of 2018-10-16 since a lot of people land here.

Blocking ads on YouTube is hit or miss with Pi-hole. The reason for this is because ads are typically served from the same domain as the video is.

Many users see unique domains in the logs such as r4---sn-vgqs7nez.googlevideo.com and have had some success in blocking these, but there are so many and it's different for different people, so it's not foolproof.

Also, within this thread, you'll find lots of scripts and regexs, which may or may not work for you. Feel free to explore and report your findings on this thread.

Bottom line: blocking YouTube ads is a moving target, and you'll probably have the best luck crafting a complex regex to add to your blocklist.

[Open source section](https://discourse.pi-hole.net/t/how-do-i-block-ads-on-youtube/253)

**source/v2-c-getting-started/002/01 — Getting started with Raspberry Pi** (cosine distance 0.3945)

Section: Getting started / Hardware prerequisites

To set up a Raspberry Pi device, you need the following hardware. These components are prepared and assembled in the order listed:

Boot media with an OS installed on it.

For a desktop setup, input and output peripherals, listed in Equipment.

For a headless setup, another computer and a network connection.

A power supply. For guidance, see Power supply.

Additionally, you can use:

A Raspberry Pi case. This helps to protect your Raspberry Pi device from damage or from short-circuiting if it’s placed on a metal surface.

An Ethernet (RJ45) cable to connect your Raspberry Pi to a wired network. You don’t need this to connect to a wireless network. You can connect to Wi-Fi with its SSID and password instead.

[Open source section](https://www.raspberrypi.com/documentation/computers/getting-started.html#hardware-prerequisites)

**source/v2-c-getting-started/007/01 — Getting started with Raspberry Pi** (cosine distance 0.3947)

Section: Getting started / Hardware prerequisites / Equipment

A headless setup only requires another computer with a network connection. For more information, see Headless (remote) setup.

Depending on your device and use case, most desktop setups require input and output peripherals (like a keyboard, mouse, and monitor). You must also have the appropriate cables for connecting these peripherals to your Raspberry Pi.

To connect to a monitor, Raspberry Pi 4B, 400, 5, 500, and 500+ need a micro-HDMI-to-HDMI cable; Raspberry Pi Zero and Zero 2 need a mini-HDMI-to-HDMI cable. You can also use an adapter.

[Open source section](https://www.raspberrypi.com/documentation/computers/getting-started.html#equipment)

**source/v2-a-ha-pi/001/01 — Raspberry Pi installation** (cosine distance 0.3291)

Section: Suggested hardware

We will need a few things to get started with installing Home Assistant.

Raspberry Pi 5 or Raspberry Pi 4 with power supply (make sure to choose a model with at least 2 GB of RAM).

Micro SD Card.

Ideally get one that is Application Class 2. Check for the label A2 on the card. Application Class 2 cards perform better especially on small read and write operations and are better suited to host applications.

Make sure to use a card that provides at least 32 GB.

SD Card reader. This is already part of most laptops, but you can purchase a standalone USB adapter if you don’t have one. The brand doesn’t matter, just pick the cheapest.

Ethernet cable. Required for installation. After installation, Home Assistant can work with Wi-Fi, but an Ethernet connection is more reliable and highly recommended.

Note

Remember to ensure you’re using an appropriate power supply with your Raspberry Pi. Mobile chargers may not be suitable, since some are designed to only provide the full power with that manufacturer’s handsets. USB ports on your computer also will not supply enough power and must not be used.

[Open source section](https://www.home-assistant.io/installation/raspberrypi/)

**source/v2-a-ha-pi/005/01 — Raspberry Pi installation** (cosine distance 0.3751)

Section: Suggested hardware / Install Home Assistant Operating System / Access Home Assistant

Within a few minutes after connecting the Raspberry Pi, you will be able to reach your new Home Assistant.

In the browser of your desktop system, enter homeassistant.local.

Note

If you are running an older Windows version or have a stricter network configuration, you might need to access Home Assistant at homeassistant or http://X.X.X.X (replace X.X.X.X with your Raspberry Pi’s IP address).

If Home Assistant does not open without a port number, try homeassistant.local:8123, homeassistant:8123, or http://X.X.X.X:8123. If port 80 is already in use, for example, if you use a reverse proxy, Home Assistant uses port 8123.

The time it takes for this page to become available depends on your hardware. On a Raspberry Pi 4 or 5, this page should be available within a minute.

If it does not show up after 5 minutes on a Pi 4 or 5, maybe the image was not written properly.

Try to flash the SD card again, possibly even try a different SD card.

If this did not help, view the console output on the Raspberry Pi.

To do this, connect a monitor via HDMI.

Congratulations! You finished the Raspberry Pi setup!

[Open source section](https://www.home-assistant.io/installation/raspberrypi/)

**source/v2-a-ha-recorder/010/01 — Recorder** (cosine distance 0.4899)

Section: Supported databases / Custom database engines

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

[Open source section](https://www.home-assistant.io/integrations/recorder/)

**source/v2-a-ha-recorder/002/01 — Recorder** (cosine distance 0.4996)

Section: Supported databases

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

[Open source section](https://www.home-assistant.io/integrations/recorder/)

## nas

I want a Raspberry Pi NAS for two people backing up photos with a USB disk. Does the tutorial mean 8GB is a minimum? How do I power the drive, keep its mount stable, and share it?

### Retrieved card passages

**card/P03/01 — A two-person photo and document share over Samba** (cosine distance 0.1875)

Section: reference_projects

Source facts: Raspberry Pi's NAS tutorial demonstrates a Pi 4 8 GB with external USB storage, separate peripheral power through a powered USB hub, Ethernet and Samba. That is a worked configuration, not a universal 8 GB requirement. Pi 4 provides two USB 3 ports and Gigabit Ethernet. Samba shares folders with Windows, macOS and Linux. The current Raspberry Pi storage documentation explains mounting a partition at a chosen directory and using its UUID in /etc/fstab for mounting at startup. The NAS tutorial's partition/format steps erase the chosen drive; existing files must not be treated as expendable just because the example starts with an empty disk.

Advisor interpretation: A concrete starting project is two laptops copying photo folders and office documents to one separately powered USB drive, with no video transcoding or camera analysis. Reuse an owned Pi 4 4 GB and use Raspberry Pi OS Lite; choosing 4 GB for this modest service is inference from scope and reuse, not a measured minimum. Image the boot microSD with a hostname, user and SSH access, connect wired Ethernet, and connect the data drive through USB 3 using its existing power arrangement. Identify the actual disk and filesystem, create a mount point and configure its persistent mount. Only prepare/format an empty drive when that is intended. Install Samba, add a Samba login for the intended OS user, and point a share in smb.conf at a folder on the mounted data drive. Connect from each laptop using that account, write/read a test file and confirm the drive/share return after a reboot. Compare a representative large file and a folder of small files, including the expected two-client overlap. Those checks answer this household's needs better than assuming more RAM guarantees line-rate transfers. Keep originals elsewhere if this share is meant to be a backup destination.

**card/C04/01 — Read an example configuration without turning it into a hardware rule** (cosine distance 0.2529)

Section: constraints

Source facts: Raspberry Pi's NAS tutorial says it uses a Pi 4 8 GB for its demonstration. The supplies and walkthrough do not publish 8 GB as the minimum for every Samba installation. Home Assistant, separately, explicitly directs the Home Assistant OS installation reader to a Pi 4/5 with at least 2 GB. Pi-hole's prerequisites publish their own 512 MB RAM requirement. These are different kinds of evidence.

Advisor interpretation: When extracting a project, record the demonstrated board, a documented requirement if one is stated, and the reason for our recommendation as separate claims. For two people sharing documents from one USB disk, an owned Pi 4 4 GB is a reasonable trial; label that as our scope-and-reuse judgment. Do not cite the NAS shopping list to insist on 8 GB or claim an 8 GB board guarantees twice the transfer speed. Conversely, do not lower an application's explicit requirements just to fit an offer. Ask about concurrent work, drive, network and budget, then give an installable parts plan. A tutorial is valuable for the software sequence and connections even when its chosen memory variant is unnecessary for the user's narrower task.

Questions to clarify: Is the cited capacity explicitly a requirement, a tested configuration, or simply what the tutorial author used?

Limitations: No universal Samba RAM floor or benchmark for the user's exact file mix is established. A tutorial's age and concrete OS instructions should be distinguished from current installation documentation.

**card/E06/01 — Keep the NAS boot card, data disk and disk power distinct** (cosine distance 0.2555)

Section: extras_total_cost

Source facts: The Raspberry Pi NAS tutorial lists a microSD boot card, external USB storage, powered USB hub and Ethernet. A powered hub in that example is a way to supply the disk independently; it is not a statement that every separately powered enclosure needs an additional hub. Pi 4's total USB peripheral allowance is 1.2 A. Pi 5's allowance depends on the supply, so a USB connector alone does not establish adequate disk power.

Advisor interpretation: Inventory the data drive's capacity, USB bridge/cable and its actual power arrangement before spending on a board. For one already independently powered USB SSD, reuse that supply and connect its data path to USB 3 on the selected Pi; do not add a hub solely because it appears in the tutorial. Keep the OS on a boot microSD for the straightforward setup and mount the data partition at its own persistent path. Check whether the disk already holds files before selecting a preparation step. Include an Ethernet lead and a usable LAN port, while remembering that a laptop still connected through slow Wi-Fi can limit the transfer. Charge only missing items to the project budget and leave their prices unknown until a retailer basket exists.

Questions to clarify: Which drive, bridge and power supply are owned, and must the existing data remain on the disk?

Limitations: USB link rates and current allowances are not measured copy performance. A boot card is not automatically enough data capacity, and a single stored copy is not an independent backup.

**card/E02/01 — Pi 5 supply profiles, USB disks and the shared peripheral budget** (cosine distance 0.2964)

Section: extras_total_cost

Source facts: The official 27 W Pi supply specifies 5.1 V at 5 A. Raspberry Pi's hardware documentation says Pi 5 can boot from a good 5 V/3 A supply, but then restricts downstream USB current to 600 mA. A detected suitable 5 V/5 A supply permits 1.6 A for peripherals. The USB ports and fan header share the peripheral power budget; it is not a separate full allowance per USB port.

Advisor interpretation: A laptop charger's 65 W headline is insufficient to approve a Pi 5 plus bus-powered SSD. Ask for its output table at 5 V, the cable and the SSD/enclosure power requirements. Its largest wattage may be available at a higher voltage. A known official Pi supply is a concrete alternative when the user wants to finish a parts list without researching that charger, but it does not prove that every combination of disks fits the available USB budget. A powered drive/enclosure or appropriate powered USB hub can provide the drive's power separately. Keep memory selection independent of this issue: more RAM cannot make a weak supply power an SSD. For a sustained server, evaluate the fan and storage together rather than approving each against an imagined separate budget.

Questions to clarify: What does the supply label offer at 5 V, which cable is used, and is the SSD bus-powered or independently powered?

Limitations: An unknown charger may be usable, but wattage alone does not verify it. No SSD startup/current measurement or complete accessory price is supplied.

**card/P01/01 — A local Home Assistant hub for lights, motion and door sensors** (cosine distance 0.3061)

Section: reference_projects

Source facts: The Home Assistant OS installation path for Raspberry Pi specifies Pi 4 or Pi 5 with at least 2 GB RAM, a microSD card of at least 32 GB (A2 preferred), a card reader and suitable power. Ethernet is required during installation and recommended afterward. Home Assistant OS is the recommended installation type for most people and manages the host environment and apps; Container requires maintaining a separate host and container environment. ZHA connects compatible Zigbee devices through a supported coordinator, normally a USB radio. The Pi's Wi-Fi or Bluetooth does not replace that coordinator. Recorder stores entity state changes and events; its history retention and filters affect the amount of data written. Recorder's default history retention is ten days.

Advisor interpretation: For a beginner automating hallway lights and logging door openings, establish the actual device models, whether an existing bridge will stay in use, and whether cameras, local voice or other servers share the computer. A dedicated Pi 4 4 GB is a reasonable starting selection if already owned or the suitable available offer; the extra RAM is our headroom/availability judgment, not Home Assistant's minimum or a promise of a device count. Use Imager's Home Assistant OS image matching Pi 4 or Pi 5, write the boot card, attach Ethernet and power, then open homeassistant.local:8123 from the same LAN and finish onboarding. Add the relevant integration; for direct Zigbee, attach the coordinator and complete ZHA setup before pairing a sensor and testing one automation. Use a USB extension and USB 2 port for the radio, separated from USB 3 equipment as ZHA recommends. Choose history retention intentionally instead of assuming RAM makes long histories free. Keep an existing usable Pi before buying larger memory solely because the user is new.

Questions to clarify: Which lights/sensors and bridge or radio do you own, how much history matters, and will camera or voice processing run on this same machine?

**card/F02/01 — Raspberry Pi 5 compute, memory and connections** (cosine distance 0.3235)

Section: board_facts

Source facts: Raspberry Pi 5 uses a 2.4 GHz quad-core 64-bit Cortex-A76 and VideoCore VII GPU. The checked product page lists 1, 2, 4, 8 and 16 GB LPDDR4X RAM. It exposes Gigabit Ethernet, dual-band 802.11ac Wi-Fi, Bluetooth 5.0, two USB 3 ports and two USB 2 ports. Two micro-HDMI outputs support 4K60 with HDR; the specified HEVC decoder also supports 4K60. Two four-lane MIPI connectors can each serve a camera or display. PCIe 2.0 x1 requires a separate adapter, such as an appropriate M.2 HAT. It also has a microSD slot, 40-pin GPIO header, power button and RTC with an external battery connection.

Advisor interpretation: Choose RAM from the actual application footprint, concurrency and future workload: a desktop and browser need a different allowance from one headless daemon. More RAM cannot add a missing codec accelerator or make every ARM package supported. Budget for a suitable 5 V/5 A USB-C supply, boot storage and active cooling for sustained work. Add the exact PCIe adapter and compatible drive only if needed. Pi 4 cases do not fit Pi 5; camera cables also differ. These are component requirements, not a benchmark or complete kit quote.

Questions to clarify: Which applications run together, what storage and peripherals are connected, and does the budget include power, cooling and adapters?

Limitations: Do not translate the product's generation-level speed claims into task-specific FPS or latency. Manufacturer family options and the September 7 retailer snapshot are separate records.

### Retrieved source passages

**source/v2-a-rpi-nas/004/01 — How to build a Raspberry Pi NAS** (cosine distance 0.2479)

Section: Supplies / Choose the right Raspberry Pi / Choose the right storage

Unless you’re very frugal with file sizes, an SD card probably isn’t large enough for NAS.

So in this tutorial, we’ll use a portable USB solid state drive (SSD). You could also use a USB flash drive or a USB hard disk drive (HDD). We recommend clearing your drive of data, as you may need to format it.

To maintain a consistent power supply to your external hard drives, it is best to use a powered USB hub to connect your storage to your Raspberry Pi.

[Open source section](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/#choose-the-right-storage)

**source/v2-a-rpi-nas/003/01 — How to build a Raspberry Pi NAS** (cosine distance 0.2606)

Section: Supplies / Choose the right Raspberry Pi

The faster your Raspberry Pi, the faster your data will save to your external storage. For this tutorial, we’ll be using a Raspberry Pi 4 8GB.

[Open source section](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/#choose-the-right-raspberry-pi)

**source/v2-a-rpi-nas/022/01 — How to build a Raspberry Pi NAS** (cosine distance 0.2651)

Section: Supplies / Next Steps

Now that you’ve got shared storage on your network, put it to good use! Use it to collaborate with friends and family quickly and easily. Donate all of your USB flash drives to a worthy cause, since you don’t need them any more to share data. Cut down on cloud storage usage by migrating large files onto your NAS.

To make your network storage configuration even nicer, consider setting up RAID (Redundant Array of Inexpensive Disks) to protect your data from corruption and disk failures.

You might get annoyed at the rat’s nest of cables, hubs, and drives around your Raspberry Pi NAS. Don’t worry: Thingiverse has you covered with a variety of 3D printed case designs that will help you clean up the physical appearance of your drives and hubs.

[Open source section](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/#next-steps)

**source/v2-a-rpi-nas/006/01 — How to build a Raspberry Pi NAS** (cosine distance 0.2778)

Section: Supplies / Set up your Raspberry Pi

For the best performance, connect your Raspberry Pi to your network via an Ethernet cable. For most people, this means connecting the device directly to your router.

Power down your Raspberry Pi by disconnecting it from the power supply. Then, attach your storage to the powered USB hub, and the hub to your Raspberry Pi. Finally, power your Raspberry Pi by plugging it back into the power supply.

[Open source section](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/#set-up-your-raspberry-pi)

**source/v2-a-rpi-nas/002/01 — How to build a Raspberry Pi NAS** (cosine distance 0.2842)

Section: Supplies

Raspberry Pi

suitable Raspberry Pi power supply (see the power supply documentation for details)

microSD card (see the SD card documentation for details)

adapter to connect your microSD card with your usual computer

Powered USB hub

Ethernet cable

External USB storage

For the initial SD card setup, you will need:

Another computer connected to your network. We’ll refer to this as your usual computer to distinguish it from the Raspberry Pi computer you are setting up as NAS.

[Open source section](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/#supplies)

**source/v2-a-rpi-nas/015/01 — How to build a Raspberry Pi NAS** (cosine distance 0.285)

Section: Supplies / Configure storage / Mount drive

Next, mount the drive to make it available to the file system on your Raspberry Pi:

$ sudo mount /dev/sda1

And ensure that the drive is mounted after each boot:

$ sudo nano /etc/fstab

Add the following line at the end of the file:

/dev/sda1 /mnt/sda1/ ext4 defaults,noatime 0 1

Press Ctrl+X, then Y, and finally Enter to save the edited file with nano.

[Open source section](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/#mount-drive)

### Retrieved linked_source passages

**source/v2-a-rpi-nas/004/01 — How to build a Raspberry Pi NAS** (cosine distance 0.2479)

Section: Supplies / Choose the right Raspberry Pi / Choose the right storage

Unless you’re very frugal with file sizes, an SD card probably isn’t large enough for NAS.

So in this tutorial, we’ll use a portable USB solid state drive (SSD). You could also use a USB flash drive or a USB hard disk drive (HDD). We recommend clearing your drive of data, as you may need to format it.

To maintain a consistent power supply to your external hard drives, it is best to use a powered USB hub to connect your storage to your Raspberry Pi.

[Open source section](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/#choose-the-right-storage)

**source/v2-a-rpi-nas/003/01 — How to build a Raspberry Pi NAS** (cosine distance 0.2606)

Section: Supplies / Choose the right Raspberry Pi

The faster your Raspberry Pi, the faster your data will save to your external storage. For this tutorial, we’ll be using a Raspberry Pi 4 8GB.

[Open source section](https://www.raspberrypi.com/tutorials/nas-box-raspberry-pi-tutorial/#choose-the-right-raspberry-pi)

**source/v2-a-rpi-remote/029/01 — Remote access** (cosine distance 0.3521)

Section: Remote access / Samba (SMB/CIFS) / Mount a folder shared from Windows / Mount the folder on the Raspberry Pi

Mounting in Linux is the process of attaching a folder to a location, so firstly we need that location.

Copy to Clipboard

$ mkdir windowshare

Now, we need to mount the remote folder to that location. The remote folder is the host name or IP address of the Windows PC, and the share name used when sharing it. We also need to provide the Windows username that will be used to access the remote machine. Don’t forget to replace the <username> placeholder with your Raspberry Pi OS username.

Copy to Clipboard

$ sudo mount.cifs //<hostname or IP address>/<shared windows folder> /home/<username>/windowshare -o user=<name>

You should now be able to view the content of the Windows share on your Raspberry Pi.

Copy to Clipboard

$ ls windowshare/

[Open source section](https://www.raspberrypi.com/documentation/computers/remote-access.html#mount-the-folder-on-the-raspberry-pi)

**source/v2-a-rpi-remote/031/01 — Remote access** (cosine distance 0.3586)

Section: Remote access / Samba (SMB/CIFS) / Sharing a Folder from your Raspberry Pi

Firstly, create a folder to share. This example creates a folder called shared in the home folder of the current user:

Copy to Clipboard

$ cd ~ $ mkdir shared $ chmod 0740 shared

Now we need to tell Samba about your default user account when accessing that folder. When prompted, enter your password, replacing the <username> placeholder with the username of your primary user account:

Copy to Clipboard

$ sudo smbpasswd -a <username>

Now we need to tell Samba to share this folder, using the Samba configuration file.

Copy to Clipboard

sudo nano /etc/samba/smb.conf

At the end of the file, add the following to share the folder, giving the remote user read/write permissions. Replace the <username> placeholder with the username of the primary user account on your Raspberry Pi:

Copy to Clipboard

[share] path = /home/<username>/shared read only = no public = yes writable = yes

In the same file, find the workgroup line, and if necessary, change it to the name of the workgroup of your local Windows network.

Copy to Clipboard

workgroup = <your workgroup name here>

The shared folder should now appear to Windows or macOS devices on the network. Enter your Raspberry Pi username and password to mount the folder.

[Open source section](https://www.raspberrypi.com/documentation/computers/remote-access.html#sharing-a-folder-from-your-raspberry-pi)

**source/v2-a-rpi-storage/002/01 — Configuration: external storage** (cosine distance 0.3044)

Section: Configuration / External storage / Mount a storage device

You can mount your storage device at a specific folder location. It is conventional to do this within the /mnt folder, for example /mnt/mydisk. Note that the folder must be empty.

Plug the storage device into a USB port on the Raspberry Pi, and list all the disk partitions on the Raspberry Pi using the following command:

Copy to Clipboard

$ sudo lsblk -o UUID,NAME,FSTYPE,SIZE,MOUNTPOINT,LABEL,MODEL

The Raspberry Pi uses mount points / and /boot/firmware/. Your storage device will show up in this list, along with any other connected storage.

Use the SIZE, LABEL, and MODEL columns to identify the name of the disk partition that points to your storage device. For example, sda1. The FSTYPE column contains the filesystem type. If your storage device uses an exFAT file system, install the exFAT driver:

Copy to Clipboard

$ sudo apt update $ sudo apt install exfat-fuse

If your storage device uses an NTFS file system, you will have read-only access to it. If you want to write to the device, you can install the ntfs-3g driver:

Copy to Clipboard

$ sudo apt update $ sudo apt install ntfs-3g

Run the following command to get the location of the disk partition:

Copy to Clipboard

$ sudo blkid

For example, /dev/sda1.

Create a target folder to be the mount point of the storage device. The mount point name used in this case is mydisk. You can specify a name of your choice:

Copy to Clipboard

$ sudo mkdir /mnt/mydisk

Mount the storage device at the mount point you created:

Copy to Clipboard

$ sudo mount /dev/sda1 /mnt/mydisk

Verify that the storage device is mounted successfully by listing the contents:

Copy to Clipboard

$ ls /mnt/mydisk

[Open source section](https://www.raspberrypi.com/documentation/computers/configuration.html#mount-a-storage-device)

**source/v2-a-rpi-storage/001/01 — Configuration: external storage** (cosine distance 0.3067)

Section: Configuration / External storage

You can connect your external hard disk, SSD, or USB stick to any of the USB ports on the Raspberry Pi, and mount the file system to access the data stored on it.

By default, your Raspberry Pi automatically mounts some of the popular file systems such as FAT, NTFS, and HFS+ at the /media/pi/<HARD-DRIVE-LABEL> location.

Note Raspberry Pi OS Lite does not implement automounting.

To set up your storage device so that it always mounts to a specific location of your choice, you must mount it manually.

[Open source section](https://www.raspberrypi.com/documentation/computers/configuration.html#external-storage)

**source/v2-c-pi4/001/02 — Raspberry Pi 4 Model B specifications** (cosine distance 0.385)

Section: Document text

Pi. Find help with installing Raspberry Pi OS on your Raspberry Pi in our online Getting started guide. You can browse basic examples to help you get started with some of the software available in Raspberry Pi OS, find more detail about Raspberry Pi OS, or read information on fundamental Linux usage and commands for navigating the Raspberry Pi and managing its file system and users. Compliance The Raspberry Pi 4 has undergone extensive compliance testing and meets a number of regional and international standards. View and download relevant certificates and conformity documents. The Adopted Trademarks HDMI®, HDMI High-Definition Multimedia Interface, and the HDMI Logo are trademarks or registered trademarks of HDMI Licensing Administrator, Inc. in the United States and other countries. If you require any further information regarding compliance, please contact us at [email protected] Obsolescence Statement Raspberry Pi 4 Model B will remain in production until at least January 2034 Buy Raspberry Pi 4 Model B JavaScript is required to find your local resellers. Please enable JavaScript and refresh the page. Select a model:1GB RAM2GB RAM3GB RAM4GB RAM8GB RAMRegion:Rest of the world Add-ons for your Raspberry Pi 4 Raspberry Pi 4 Desktop Kit Full desktop computer kit - just connect to HDMI display(s) More infoRaspberry Pi 15W USB-C Power Supply Our recommended power supply for Raspberry Pi 4 and Raspberry Pi 400 More infoRaspberry Pi 4 Case Designed by Raspberry Pi for Raspberry Pi 4 More infoMicro HDMI® to HDMI® Cable The official Raspberry Pi micro HDMI to standard HDMI (A/M) cable More infoView all products → Follow us Sign up to newsletter X Threads TikTok YouTube Instagram LinkedIn Facebook About Raspberry Pi News Investor relations Contact us Trademark About us Our Approved Resellers Jobs Accessibility Sustainability Modern slavery statement Site use terms and conditions Acceptable use Cookies Licensing Terms and conditions of sale Privacy Security Verify our bank details For home Raspberry Pi for home Tutorials For

[Open source section](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

**source/v2-c-pi4/001/01 — Raspberry Pi 4 Model B specifications** (cosine distance 0.4058)

Section: Document text

Raspberry Pi 4 Model B specifications – Raspberry PiRaspberry Pi For industry For home Hardware Software Documentation News Forums Foundation Contact ← OverviewBuy now Raspberry Pi 4 Tech Specs ← OverviewBuy now Specifications Broadcom BCM2711, Quad core Cortex-A72 (ARM v8) 64-bit SoC @ 1.8GHz 1GB, 2GB, 3GB, 4GB or 8GB LPDDR4-3200 SDRAM (depending on model) 2.4 GHz and 5.0 GHz IEEE 802.11ac wireless, Bluetooth 5.0, BLE Gigabit Ethernet 2 USB 3.0 ports; 2 USB 2.0 ports. Raspberry Pi standard 40 pin GPIO header (fully backwards compatible with previous boards) 2 × micro-HDMI® ports (up to 4kp60 supported) 2-lane MIPI DSI display port 2-lane MIPI CSI camera port 4-pole stereo audio and composite video port H.265 (4kp60 decode), H264 (1080p60 decode, 1080p30 encode) OpenGL ES 3.1, Vulkan 1.0 Micro-SD card slot for loading operating system and data storage 5V DC via USB-C connector (minimum 3A*) 5V DC via GPIO header (minimum 3A*) Power over Ethernet (PoE) enabled (requires separate PoE HAT) Operating temperature: 0 – 50 degrees C ambient * A good quality 2.5A power supply can be used if downstream USB peripherals consume less than 500mA in total. Documents Raspberry Pi 4 Model B product brief Raspberry Pi 4 Model B schematic diagrams Raspberry Pi 4 Model B mechanical drawing Documentation including hardware and configuration Notices All product change notices (PCNs) for Raspberry Pi 4 Model B can be found here. Software & OS Raspberry Pi OS (previously called Raspbian) is the recommended operating system for normal use on a Raspberry Pi. Raspberry Pi Imager is the quick and easy way to install Raspberry Pi OS and other operating systems to a microSD card, ready to use with your Raspberry Pi. Find help with installing Raspberry Pi OS on your Raspberry Pi in our online Getting started guide. You can browse basic examples to help you get started with some of the software available in Raspberry Pi OS, find more

[Open source section](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

**source/v2-a-ha-pi/001/01 — Raspberry Pi installation** (cosine distance 0.3001)

Section: Suggested hardware

We will need a few things to get started with installing Home Assistant.

Raspberry Pi 5 or Raspberry Pi 4 with power supply (make sure to choose a model with at least 2 GB of RAM).

Micro SD Card.

Ideally get one that is Application Class 2. Check for the label A2 on the card. Application Class 2 cards perform better especially on small read and write operations and are better suited to host applications.

Make sure to use a card that provides at least 32 GB.

SD Card reader. This is already part of most laptops, but you can purchase a standalone USB adapter if you don’t have one. The brand doesn’t matter, just pick the cheapest.

Ethernet cable. Required for installation. After installation, Home Assistant can work with Wi-Fi, but an Ethernet connection is more reliable and highly recommended.

Note

Remember to ensure you’re using an appropriate power supply with your Raspberry Pi. Mobile chargers may not be suitable, since some are designed to only provide the full power with that manufacturer’s handsets. USB ports on your computer also will not supply enough power and must not be used.

[Open source section](https://www.home-assistant.io/installation/raspberrypi/)

**source/v2-a-ha-pi/003/01 — Raspberry Pi installation** (cosine distance 0.3255)

Section: Suggested hardware / Install Home Assistant Operating System / Write the image to your SD card

Download and install the Raspberry Pi Imager on your computer as described under https://www.raspberrypi.com/software/.

Troubleshooting: If Raspberry Pi Imager is not supported by your platform, you can download the Home Assistant image and use another imaging tool, such as Balena Etcher.

Open the Raspberry Pi Imager and select OS.

Choose the operating system type:

Select Other specific-purpose OS > Home automation > Home Assistant.

Choose the Home Assistant OS that matches your hardware (RPi 4 or RPi 5).

Choose the storage:

Insert the SD card into the computer. Note: the contents of the card will be overwritten.

Select your SD card.

Write the installer onto the SD card:

To start the process, select Next, then choose Write.

Wait for the Home Assistant OS to be written to the SD card.

Select Finish and eject the SD card.

[Open source section](https://www.home-assistant.io/installation/raspberrypi/)

**source/v2-a-pihole-prerequisites/001/01 — Pi-hole prerequisites** (cosine distance 0.3493)

Section: Prerequisites / Hardware¶

Pi-hole is very lightweight and does not require much processing power

Min. 2GB free space, 4GB recommended

512MB RAM

Info

A Pi-hole branded kit, including everything you need to get started, can be purchased from The Pi Hut, here.

Despite the name, you are not limited to running Pi-hole on a Raspberry Pi. Any hardware that runs one of the supported operating systems will do!

[Open source section](https://docs.pi-hole.net/main/prerequisites/#hardware)

**source/v2-a-pihole-prerequisites/003/01 — Pi-hole prerequisites** (cosine distance 0.4101)

Section: Prerequisites / Software¶ / Supported Operating Systems¶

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

[Open source section](https://docs.pi-hole.net/main/prerequisites/#supported-operating-systems)

## irrigation

I want one-zone balcony irrigation: moisture sensing and a 12V pump, local timed operation and manual shutoff. Which Pico parts and driver checks are needed?

### Retrieved card passages

**card/P09/02 — One-zone hobby irrigation with moisture sensing and manual watering** (cosine distance 0.1545)

Section: reference_projects

Advisor interpretation: First ask pump/valve voltage, operating and starting current, whether it is a pump or latching/non-latching valve, water source, exposure, power availability and consequences of a missed or excessive watering. A small reservoir-fed balcony prototype differs from household mains irrigation. A proposed single-zone design uses local sensor decisions and a timed manual-water button, with an independent off control. Select wireless only when remote status/control is actually needed. Choose a driver rated for the actual load and 3.3 V logic; do not guess an actuator SKU from the word 'pump'. Keep actuator supply voltage away from Pico GPIO and use the driver's documented grounding/power arrangement.

Prototype with USB powering the Pico and a separately appropriate low-voltage pump supply. Install the sensor library, log readings in that pot at useful dry and recently watered states, then choose relative thresholds. Replace the pump with a status LED while developing IDLE, WATERING and SOAK behaviour. On a dry reading, run a measured small dose, stop, allow absorption, and re-read; duration and soak time are to be established for the pot and flow, not universal gardening constants. Manual watering should use the same bounded dose and obey off. Keep electronics and cable joins dry; a capacitive probe label is not a weatherproof rating. This is a proposed hobby design awaiting parts verification and supervised wet testing.

Questions to clarify: What are the actuator voltage/current and water source, where will it be exposed, and must it work unattended or through Wi-Fi loss?

Limitations: No approved actuator pairing, waterproof assembly, calibrated moisture percentage, flow guarantee or unattended reliability claim. Pump startup current and enclosure details can block final parts selection without blocking a sensor/LED prototype.

**card/P09/01 — One-zone hobby irrigation with moisture sensing and manual watering** (cosine distance 0.2584)

Section: reference_projects

Source facts: The Adafruit STEMMA capacitive soil sensor provides relative capacitance over I2C, with manufacturer examples using seesaw address 0x36. Its readings depend on soil and packing; the FAQ explicitly does not promise conversion into calibrated volumetric water content. The CircuitPython example uses adafruit_seesaw and adafruit_bus_device. Pico 2 has a maintained CircuitPython board download, providing a concrete route to this sensor library. Adafruit's MOSFET guide documents why a motor or solenoid requires a driver and flyback protection, with logic and load-power ratings checked separately. ESPHome's sprinkler component documents timed valve runs, manual single-valve starts and shutdown actions; these are useful behaviour references, not evidence that an arbitrary Pico firmware build includes ESPHome.

**card/P05/01 — A small online weather display built around Pico W** (cosine distance 0.2907)

Section: reference_projects

Source facts: Raspberry Pi's project collection links Pete Cornish's Pico Weather Dashboard. Its README names Pico W, a Waveshare 2.13-inch e-Paper HAT, MicroPython and an OpenWeather API key. Setup starts by copying config.txt.example to config.txt. The configuration includes Wi-Fi credentials, latitude/longitude, API key, refresh interval, cache interval and small/large display choice. The implementation reviewed calls OpenWeather One Call 3.0; therefore an unspecified weather-service account is not evidence of access to the endpoint this code uses. The example configuration has separate refresh_mins and cache_mins values, so changing display refresh does not necessarily mean a fresh network request every time.

Advisor interpretation: Use this as a concrete baseline when the user wants a small, periodically updated forecast without a web browser. Identify the exact display revision and its driver before buying: a 2.13-inch label alone does not establish controller, pinout or library compatibility. Budget for the display, connections/header work, data-capable Micro USB cable, USB power and stand/enclosure as well as the board. A Raspberry Pi 40-pin HAT connector should not be assumed to plug straight into a Pico.

Suggested build sequence: load Pico W MicroPython, verify the USB REPL, run the selected display's own test, confirm network association, then fetch and print a weather result before integrating layout and periodic refresh. Copy the current project's required driver and asset directories, not merely an old list of Python filenames. Start with USB power so battery power adds no extra unknown during display/API integration. Show a last-update time as an advisor design choice so an old e-paper image is not mistaken for fresh data. A Pico 2 W is an alternative after verifying the selected runtime and display driver; extra SRAM is useful only if the measured application needs it.

Questions to clarify: Do you want local readings or an online forecast, which exact display revision do you own, and what Wi-Fi and service access are available?

**card/P07/01 — A sensor-driven robot and a later Linux vision upgrade** (cosine distance 0.3139)

Section: reference_projects

Source facts: Raspberry Pi describes PicoSMARS as a modular robot using Pico, a motor board and an ultrasonic distance sensor. The project owner's page links code and a printable Pico holder. This establishes a real microcontroller robotics pattern: read sensors, compute a decision, and command an external motor driver. Pico's PWM, GPIO, ADC and serial interfaces are relevant building blocks. A motor or solenoid cannot be powered directly from a GPIO; a suitable switching stage and load power are required.

Advisor interpretation: For a tabletop line follower, first identify sensor outputs, number of motors, motor voltage and startup/stall current, battery and driver. A practical staged plan is to read each reflectance sensor over light and dark surfaces, verify forward/reverse and stop with the wheels raised, then connect steering decisions at a slow trial speed. Use the sensor's measured contrast in the actual room; copying another robot's threshold is not proof of calibration. These steps are advisor guidance, not measured results from the showcase.

A camera requirement may change the architecture. If the chosen object detector needs Linux, that application belongs on a Linux computer; the Pico can remain the existing motor/sensor controller. A serial command link is one possible division, to be matched to the program and connectors. A simple stop command and local manual stop belong in the proposed control behaviour; do not imply a USB lead supplies the motors or that all serial connections are electrically interchangeable. For a claimed 30 FPS detector, collect the exact model, input resolution, camera pipeline, accelerator and measured end-to-end rate before selecting RAM. Camera capture rate, inference throughput and robot reaction time are distinct. More RAM can solve an allocation problem but does not independently prove any of those timings.

Questions to clarify: What motors, driver, sensor outputs and battery do you have, and does camera processing require Linux or a particular frame rate?

**card/P06/01 — Learn a first blinker, then build motion-triggered stair lighting** (cosine distance 0.3218)

Section: reference_projects

Source facts: The official C/C++ getting-started flow uses the onboard LED to prove that a program can be loaded. Pico and Pico 2 put that LED on GP25; wireless models reach it through the radio chip. MicroPython adds interactive GPIO, timing and PWM controls. Raspberry Pi's stair-light showcase describes a Pico, a 30-pixel addressable strip, a PIR motion detector and an LDR that prevents triggering in daylight. That showcase is inspiration for a finished controller, not a complete solder-free parts package.

Advisor interpretation: Recommended learning sequence: first change the onboard LED's on/off timing, then build one external LED circuit with a series resistor, then read a button or motion input, and finally combine input and output. A concrete practice circuit for a conventional red LED is GPIO -> 330-ohm resistor -> LED anode, cathode -> ground; at 3.3 V and an assumed roughly 2 V LED drop this draws about 4 mA. That value is a teaching example derived from Ohm's law; confirm the actual LED rating and pinout. Remove power before rewiring. Use fitted headers, a breadboard and jumper leads if the learner cannot solder.

For the later stair project, specify strip technology, voltage, total pixel count, cable length and desired brightness before sizing power. A GPIO sends control data; it does not supply strip current. The Adafruit NeoPixel power guidance calls for compatible power distribution and level shifting when 5 V pixels are controlled with 3.3 V logic. The PIR's supply voltage and its output-high voltage are different specifications; verify both for the exact module. Add motion-trigger duration and daylight threshold only after each component works alone. Keeping an LED on for a short interval and extending the deadline on later motion is a proposed control policy, not a claim that the linked project already does it.

**card/F12/01 — Pico and Pico W first-generation hardware** (cosine distance 0.3221)

Section: board_facts

Source facts: Original Pico and Pico H use RP2040: two Cortex-M0+ cores up to 133 MHz, 264 KB SRAM, and 2 MB onboard flash. The board exposes 26 multifunction GPIO, including three analogue inputs; functions overlap across pins and must be assigned using the pinout. SRAM is working memory and flash stores firmware/files. Pico W and WH add single-band 2.4 GHz Wi-Fi and Bluetooth hardware. H denotes presoldered headers; W alone does not. On non-wireless Pico the onboard LED connects to GP25; on W it is connected through the radio chip.

Advisor interpretation: For an established RP2040 lesson or known-good controller, this is still a relevant hardware family; choosing a newer board is not automatically better than retaining a supported build. A first LED program does not need Wi-Fi. An online weather fetch does. Select the exact MicroPython board image and the lesson's required driver, and use an appropriate onboard-LED abstraction instead of blindly copying a GP25 example onto a wireless board. Read the external device's signal and supply requirements independently: GPIO is a control interface, not motor power.

Questions to clarify: Does the example specifically target Pico, Pico W, or an RP2040 accessory library?

Limitations: Headline SRAM is not wholly available as a Python heap; radio hardware does not establish Bluetooth support in every runtime.

### Retrieved source passages

**source/v2-b-projects/003/01 — Raspberry Pi Pico projects** (cosine distance 0.2812)

Section: News / IoT sensor / Use Pico as an IoT device for sensor data

Texting pot plant

Sandeep Mistry’s project combines a Raspberry Pi Pico W with a Pimoroni Grow Kit to monitor the moisture level of soil. If it’s too dry, a text notification is sent — using the Twilio API with a free account — to the owner’s phone to remind them to water it. For some extra personality, Sandeep suggests adding random messages, along with a light sensor to detect sunrise/sunset and say ‘good morning/night’ accordingly.

Alternatively, you could set up a Pico-based self-watering system like the one created by Veeb. If its sensor detects dry soil, it triggers a relay switch to activate a fish-tank water pump to squirt some much-needed H2O into the pot.

IoT dashboard

With one or more sensors connected to a Raspberry Pi Pico W, you can monitor the local environment for aspects such as temperature, atmospheric pressure, and humidity. The data collected can then be used however you want — in this project by Mahmood M Shilleh, it’s sent to an IoT dashboard in the cloud that can be accessed from any device.

There are numerous services and methods that can be used for this; Mahmood opted for ThingSpeak, a popular open source IoT platform. In his guide, he shows how to set up a Pico W to send data from a BME280 sensor to ThingSpeak by generating an API key and creating channels for the data feeds to show them on a web dashboard.

[Open source section](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

**source/v2-b-sprinkler/001/01 — Sprinkler Controller** (cosine distance 0.3102)

Section: Sprinkler Controller

The sprinkler controller component aims to behave like a sprinkler/irrigation valve controller, much like those made by companies such as Rain Bird or Hunter. It does so by automating control of a number of switch components, each of which would typically be used to control an individual electric valve via a relay or other switching device. It provides a number of features you’d expect of a sprinkler controller, including:

Virtually any number of zones (sections of the sprinkler system) per controller instance, limited only by available memory and/or GPIO (including I/O expanders!) pin availability on the ESP

The ability to run:

One or more full cycles (iterations through all zones) of the system

Only a single zone

Automatic cycle repeating

A multiplier value to proportionally increase or decrease the run duration for all zones

Support for pumps/main valves located upstream of distribution valves

Pausing and resuming a zone/cycle

Iterating through zones in forward or reverse order

Support for both latching (“pulsed”) and non-latching valves (which can be arbitrarily mixed!)

It reaches even further, however, offering several more advanced features, as well:

Multiple sprinkler controller instances can operate simultaneously on a single (ESP) device

Multiple pumps, each of which may be shared across controller instances

Enable/disable switches for each individual zone, allowing zones to be omitted from full cycles of the system

A valve/zone queuing mechanism aimed at providing advanced support for automation

Several valve management strategies to accommodate varying types of hardware/installations:

Adjustable “valve open delay” to help ensure valves are fully closed before the next one is opened

Adjustable “valve overlap” to help minimize banging of pipes due to water hammer

Adjustable delay intervals to coordinate pump starting and stopping relative to distribution valve opening and closing

NOTE

[Open source section](https://esphome.io/components/sprinkler/#_top)

**source/v2-b-sprinkler/003/02 — Sprinkler Controller** (cosine distance 0.3189)

Section: Sprinkler Controller / An Important Note about GPIO Switches and Control

So why not just use the underlying switches to control the various sprinkler zones directly? As it relates to the sprinkler controller itself, the primary reason relates to state — that is, we need to be able to ensure that the switch state(s) are kept consistent with the configuration of the sprinkler controller. While it’s less important for systems that simply consist of one valve per zone, it becomes very important for systems with some additional complexity. Consider the example of a system with a pump and multiple distribution valves attached to said pump; the controller in this case is configured to switch the pump off three seconds before switching off any given distribution valve. If you suddenly manually switch off an underlying switch connected to one of these distribution valves, what happens to the pump? What should the sprinkler controller do? Should it switch the distribution valve back on?…or maybe just switch the pump off, too? In either case, based on its configuration, the pump was supposed be shut down before the valve, but you just went and turned off the valve. The pump could be damaged. There are many other similar situations such as this that may occur, the simplest of which is little more than ensuring that any given valve is switched off after some duration and does not remain on/open perpetually.

In summary, to ensure that your sprinkler controller consistently operates as expected:

Only use the switches provided by the sprinkler controller component to switch any given sprinkler zone on or off.

Do not use the underlying switches (GPIO, H-Bridge, etc.) you have in your configuration to control sprinkler zones/valves outside of initial testing of your device configuration.

To help prevent accidents, it’s probably best if the underlying switches for each sprinkler zone are not exposed to the front end. This can be accomplished in two ways:

[Open source section](https://esphome.io/components/sprinkler/#an-important-note-about-gpio-switches-and-control)

**source/v2-b-sprinkler/002/04 — Sprinkler Controller** (cosine distance 0.3243)

Section: Sprinkler Controller / Configuration variables

enable_switch (Optional, string): The name for the switch component to be used to enable this valve to be run as a part of a full cycle of the system. When this switch is turned off, the valve will be excluded from a full cycle of the system. When this switch is turned on or not provided, the controller will include the valve in a full cycle of the system.

valve_switch (Required, string): The name for the switch component to be used to control the valve for this part of the sprinkler system (often referred to as a “zone”). When this switch is turned on, the controller’s “auto-advance” feature is disabled and it will activate the associated valve for its run_duration multiplied by the controller’s multiplier value. When this switch is turned off, the sprinkler.shutdown action is called (see below).

pump_switch_id (Optional, Switch): This is the switch component to be used to control the valve’s pump or upstream electric valve. Typically this would be a GPIO switch wired to control a relay or other switching device which in turn would activate the respective pump/valve. For latching valves/pumps, use an H-Bridge switch. It is not recommended to expose this switch to the front end; please see An Important Note about GPIO Switches and Control below for more detail.

run_duration_number (Optional, string): The name of the number component that should be presented to the front end (Home Assistant) to enable control of the valve’s run_duration value. May not be used with run_duration. See Using the Sprinkler Controller’s Numbers below for more detail. Pro tip: Want times in minutes? Add unit_of_measurement: min to the number configuration. See Using the Sprinkler Controller’s Numbers for more detail.

[Open source section](https://esphome.io/components/sprinkler/#configuration-variables)

**source/v2-b-projects/001/01 — Raspberry Pi Pico projects** (cosine distance 0.326)

Section: News

All news Search the archive RSS feed

To inspire you this #MakerMonday, we’re showcasing just a few of the best Raspberry Pi Pico projects around — from information dashboards, IoT sensors, and LED lighting to robots, drones, musical instruments, and wearables.

If you need a tiny, low-cost microcontroller board with ultra-low power drain to embed in a project, Raspberry Pi Pico is ideal. It comes in several flavours, depending on how much processing power you need and whether you require wireless connectivity. All models feature a couple of bonus features: analogue inputs and PIO (programmable input/output) state machines that can handle some tasks in the background.

[Open source section](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

**source/v2-b-sprinkler/003/01 — Sprinkler Controller** (cosine distance 0.3318)

Section: Sprinkler Controller / An Important Note about GPIO Switches and Control

Section titled “An Important Note about GPIO Switches and Control”

The savvy and/or seasoned ESPHome user will quickly realize that pump_switch_id and valve_switch_id (as described above) are really just pointers to other switches elsewhere in the ESPHome yaml configuration.

It might seem reasonable to assume that these switches (typically GPIO switches or H-Bridge switches) may be used to switch the various sprinkler zones on and off, however, this is not the case. It’s important to note that the sprinkler controller provides a switch for each configured zone — ultimately, this switch is to be used to switch any given zone on or off, not the underlying switch the zone is configured with.

Keep in mind that a switch directly controls its associated hardware (GPIO pins, H-Bridge circuits, etc.). While it’s technically feasible to “override” this behavior, it might not always be desirable. For example, if you wanted to control the state of the switch manually during testing of your system/configuration, this would make doing so impossible (or at least more difficult than necessary), presenting other complications. Ultimately, flexibility is key, as we’ve learned from any number of conversations on the ESPHome Discord server.

As mentioned in the introduction, the sprinkler controller automates control of the switches you provide it with — it does not “override” control of these switches or alter how they behave beyond simply switching them on or off as required based on the configured scheduling.

[Open source section](https://esphome.io/components/sprinkler/#an-important-note-about-gpio-switches-and-control)

### Retrieved linked_source passages

**source/v2-b-soil/006/01 — Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor** (cosine distance 0.3376)

Section: Related Guides

## Related Guides

- [PyPortal IoT Plant Monitor with Google Cloud IoT Core and CircuitPython](https://learn.adafruit.com/pyportal-iot-plant-monitor-with-google-cloud-iot-core-and-circuitpython.md)
- [MLX90640 Thermal Camera with Image Recording](https://learn.adafruit.com/mlx90640-thermal-image-recording.md)
- [Severance Portable Macrodata Refinement Terminal](https://learn.adafruit.com/portable-macrodata-refinement-terminal.md)
- [PyPortal IoT Weather Station](https://learn.adafruit.com/pyportal-iot-weather-station.md)
- [Melting Picture Frame for PyPortal IoT images](https://learn.adafruit.com/pyportal-art-display.md)
- [No-Code IoT Soil Sensor](https://learn.adafruit.com/soil-node.md)
- [PyPortal IoT Plant Monitor with AWS IoT and CircuitPython](https://learn.adafruit.com/pyportal-iot-plant-monitor-with-aws-iot-and-circuitpython.md)
- [Adafruit STEMMA & STEMMA QT](https://learn.adafruit.com/introducing-adafruit-stemma-qt.md)
- [PyPortal Pet Planter with Adafruit IO](https://learn.adafruit.com/pyportal-pet-planter-with-adafruit-io.md)
- [Trellis M4 Audio Filter Visualizer](https://learn.adafruit.com/trellis-m4-audio-visualizer-and-filter.md)
- [NeoTrellis Feather Case Assembly](https://learn.adafruit.com/neotrellis-feather-case-assembly.md)
- [Classic MIDI Synth Control with Trellis M4](https://learn.adafruit.com/classic-midi-synth-control-with-trellis-m4.md)
- [Monster M4sk Is Watching You](https://learn.adafruit.com/monster-m4sk-is-watching-you.md)
- [Discord and Slack Connected Smart Plant with Adafruit IO Actions](https://learn.adafruit.com/discord-and-slack-connected-smart-plant-with-adafruit-io-triggers.md)
- [IoT Power Outlet with CircuitPython and Adafruit IO](https://learn.adafruit.com/adafruit-io-a-c-power-relay.md)

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all)

**source/v2-b-soil/002/01 — Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor** (cosine distance 0.3766)

Section: Overview

## Overview

Most low cost soil sensors are _resistive_ style, where there's two prongs and the sensor measures the conductivity between the two. These work OK at first, but eventually start to oxidize because of the exposed metal. Even if they're gold plated! The resistivity measurement goes up and up, so you constantly have to re-calibrate your code. Also, resistive measurements don't always work in loose soil.

This design is superior with a **capacitive** measurement. Capacitive measurements use only one probe, don't have any exposed metal, and don't introduce any DC currents into your plants. We use the built in capacitive touch measurement system built into the ATSAMD10 chip, which will give you a reading ranging from about 200 (very dry) to 2000 (very wet). As a bonus, we also give you the ambient temperature from the internal temperature sensor on the microcontroller, it's not high precision, maybe good to + or - 2 degrees Celsius.

To make it so you can use the sensor with _just about any_ microcontroller, we have an I2C interface. Connect a 4-pin JST-PH cable (we have a few stocked) to your microcontroller or single board computer to 3-5V power, Ground, I2C SDA and I2C SCL and then run our **Arduino** or **CircuitPython** code to read the temperature and capacitive measurement. No soldering required!

**Please note: This is just the sensor, you'll also need a JST 4-PH cable to go along for plugging it in!** We have a few options such as one with [male header pins](https://www.adafruit.com/product/3955), [female header pins](https://www.adafruit.com/product/3950), and a [JST-JST cable](https://www.adafruit.com/product/3568). You can use Seeed Grove cables and boards to connect - the Grove cable is a little different looking but will fit just fine.

- [Next Page](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/pinouts.md)

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all)

**source/v2-b-mosfet/007/01 — Adafruit MOSFET Driver** (cosine distance 0.4353)

Section: Related Guides

## Related Guides

- [Make it Move with Crickit](https://learn.adafruit.com/make-it-move-with-crickit.md)
- [Crickit Paddle Wheel Boat](https://learn.adafruit.com/crickit-boat.md)
- [Yoga Pose Chime](https://learn.adafruit.com/yoga-pose-chime.md)
- [Introducing Adafruit Crickit #MakeRobotFriend](https://learn.adafruit.com/adafruit-crickit-creative-robotic-interactive-construction-kit.md)
- [CRICKIT Exhibit Demo Board](https://learn.adafruit.com/crickit-exhibit-demo-board.md)
- [DC, Servo, Stepper Motors and Solenoids with the Pico](https://learn.adafruit.com/use-dc-stepper-servo-motor-solenoid-rp2040-pico.md)
- [MIDI Solenoid Drummer](https://learn.adafruit.com/midi-solenoid-drummer.md)
- [Improve the Low Speed of Brushed DC Motors](https://learn.adafruit.com/improve-low-speed-performance-of-brushed-dc-motors.md)
- [A CircuitPython BLE Remote Control On/Off Switch](https://learn.adafruit.com/circuitpython-ble-remote-control-on-off.md)
- [Make It Bubble](https://learn.adafruit.com/make-it-bubble.md)
- [Robotic Xylophone with Adafruit Grand Central](https://learn.adafruit.com/robotic-xylophone-with-circuit-python.md)
- [Professor Bubbleton’s Breathing Head in a Jar](https://learn.adafruit.com/professor-bubbleton-s-breathing-head-in-a-jar.md)
- [Automatic Dice Roller](https://learn.adafruit.com/automatic-dice-roller.md)
- [Not A Typewriter](https://learn.adafruit.com/not-a-typewriter.md)
- [Using micro:bit and CRICKIT with MicroPython](https://learn.adafruit.com/using-micro-bit-and-crickit-with-micropython.md)

[Open source section](https://learn.adafruit.com/adafruit-mosfet-driver?view=all)

**source/v2-b-mosfet/006/01 — Adafruit MOSFET Driver** (cosine distance 0.4525)

Section: DC Toy / Hobby Motor - 130 Size

### DC Toy / Hobby Motor - 130 Size

[DC Toy / Hobby Motor - 130 Size](https://www.adafruit.com/product/711)
These are standard '130 size' DC hobby motors. They come with a wider operating range than most toy motors: from 4.5 to 9VDC instead of 1.5-4.5V. This range makes them perfect for controlling with an Adafruit Motor Shield, or with an Arduino where you are more likely to have 5 or 9V...

[Mini Push-Pull Solenoid - 5V](https://www.adafruit.com/product/2776)
Solenoids are basically electromagnets: they are made of a coil of copper wire with an armature (a slug of metal) in the middle. When the coil is energized, the slug is pulled into the center of the coil. This makes the solenoid able to pull (from one end) or push (from the other).

This...

[Open source section](https://learn.adafruit.com/adafruit-mosfet-driver?view=all)

**source/v2-b-sprinkler/001/01 — Sprinkler Controller** (cosine distance 0.3102)

Section: Sprinkler Controller

The sprinkler controller component aims to behave like a sprinkler/irrigation valve controller, much like those made by companies such as Rain Bird or Hunter. It does so by automating control of a number of switch components, each of which would typically be used to control an individual electric valve via a relay or other switching device. It provides a number of features you’d expect of a sprinkler controller, including:

Virtually any number of zones (sections of the sprinkler system) per controller instance, limited only by available memory and/or GPIO (including I/O expanders!) pin availability on the ESP

The ability to run:

One or more full cycles (iterations through all zones) of the system

Only a single zone

Automatic cycle repeating

A multiplier value to proportionally increase or decrease the run duration for all zones

Support for pumps/main valves located upstream of distribution valves

Pausing and resuming a zone/cycle

Iterating through zones in forward or reverse order

Support for both latching (“pulsed”) and non-latching valves (which can be arbitrarily mixed!)

It reaches even further, however, offering several more advanced features, as well:

Multiple sprinkler controller instances can operate simultaneously on a single (ESP) device

Multiple pumps, each of which may be shared across controller instances

Enable/disable switches for each individual zone, allowing zones to be omitted from full cycles of the system

A valve/zone queuing mechanism aimed at providing advanced support for automation

Several valve management strategies to accommodate varying types of hardware/installations:

Adjustable “valve open delay” to help ensure valves are fully closed before the next one is opened

Adjustable “valve overlap” to help minimize banging of pipes due to water hammer

Adjustable delay intervals to coordinate pump starting and stopping relative to distribution valve opening and closing

NOTE

[Open source section](https://esphome.io/components/sprinkler/#_top)

**source/v2-b-sprinkler/003/02 — Sprinkler Controller** (cosine distance 0.3189)

Section: Sprinkler Controller / An Important Note about GPIO Switches and Control

So why not just use the underlying switches to control the various sprinkler zones directly? As it relates to the sprinkler controller itself, the primary reason relates to state — that is, we need to be able to ensure that the switch state(s) are kept consistent with the configuration of the sprinkler controller. While it’s less important for systems that simply consist of one valve per zone, it becomes very important for systems with some additional complexity. Consider the example of a system with a pump and multiple distribution valves attached to said pump; the controller in this case is configured to switch the pump off three seconds before switching off any given distribution valve. If you suddenly manually switch off an underlying switch connected to one of these distribution valves, what happens to the pump? What should the sprinkler controller do? Should it switch the distribution valve back on?…or maybe just switch the pump off, too? In either case, based on its configuration, the pump was supposed be shut down before the valve, but you just went and turned off the valve. The pump could be damaged. There are many other similar situations such as this that may occur, the simplest of which is little more than ensuring that any given valve is switched off after some duration and does not remain on/open perpetually.

In summary, to ensure that your sprinkler controller consistently operates as expected:

Only use the switches provided by the sprinkler controller component to switch any given sprinkler zone on or off.

Do not use the underlying switches (GPIO, H-Bridge, etc.) you have in your configuration to control sprinkler zones/valves outside of initial testing of your device configuration.

To help prevent accidents, it’s probably best if the underlying switches for each sprinkler zone are not exposed to the front end. This can be accomplished in two ways:

[Open source section](https://esphome.io/components/sprinkler/#an-important-note-about-gpio-switches-and-control)

**source/v2-b-circuitpython-pico2/001/02 — CircuitPython for Pico 2** (cosine distance 0.3431)

Section: Pico 2 by Raspberry Pi

For customers who wanted a more secure microcontroller for product design, the RP2350 provides a comprehensive security architecture, built around Arm TrustZone for Cortex-M, and incorporating signed boot, 8KB of antifuse OTP for key storage, SHA-256 acceleration, a hardware TRNG, and fast glitch detectors. These features, including the secure boot ROM, are extensively documented and available to all users without restriction: this transparent approach, which contrasts with the “security through obscurity” offered by legacy vendors, allows professional users to integrate RP2350, and Raspberry Pi Pico 2, into products with confidence.

Programmable in C / C++ and CircuitPython/MicroPython, and with detailed documentation, Raspberry Pi Pico 2 is the ideal microcontroller board for enthusiasts and professional developers alike. It makes an excellent upgrade to the RP2040, with lots of back-compatibility and some excellent upgrades.

[Open source section](https://circuitpython.org/board/raspberry_pi_pico2/)

**source/v2-b-circuitpython-pico2/003/01 — CircuitPython for Pico 2** (cosine distance 0.3746)

Section: Pico 2 by Raspberry Pi / Contribute / CircuitPython 10.3.0

This is the latest stable release of CircuitPython that will work with the Pico 2. Use this release if you are new to CircuitPython.

Release Notes for 10.3.0

CHINESE (PINYIN) DUTCH ENGLISH (UK) ENGLISH (US) FILIPINO FRENCH GERMAN INDONESIAN ITALIAN JAPANESE PIRATE (ENGLISH) POLISH PORTUGUESE (BRAZILIAN) RUSSIAN SPANISH SWEDISH TURKISH DOWNLOAD .UF2 NOW Modules included in this download _asyncio _bleio _bleio (HCI co-processor) _eve _pixelmap adafruit_bus_device adafruit_pixelbuf aesio analogbufio analogio array atexit audiobusio audiocore audiodelays audiofilewriter audiofilters audiofreeverb audioi2sin audiomixer audiomp3 audiopwmio audiospeed binascii bitbangio bitmapfilter bitmaptools bitops board builtins builtins.pow3 busdisplay busio busio.SPI busio.UART codeop collections countio digitalio displayio epaperdisplay errno floppyio fontio fourwire framebufferio getpass gifio hashlib i2cdisplaybus i2ctarget imagecapture io jpegio json keypad keypad.KeyMatrix keypad.Keys keypad.ShiftRegisterKeys keypad_demux keypad_demux.DemuxKeyMatrix locale lvfontio math memorymap microcontroller msgpack neopixel_write nvm onewireio os os.getenv paralleldisplaybus picodvi pulseio pwmio qrio rainbowio random re rgbmatrix rotaryio rp2pio rtc sdcardio select sharpdisplay storage struct supervisor supervisor.get_setting synthio sys terminalio tilepalettemapper time touchio traceback ulab usb usb_audio usb_cdc usb_hid usb_host usb_midi usb_video vectorio warnings watchdog zlib

Features: Breadboard-Friendly, Castellated Pads, Raspberry Pi Pico Form Factor

[Open source section](https://circuitpython.org/board/raspberry_pi_pico2/)

**source/v2-b-circuitpython-install/005/01 — Installing CircuitPython** (cosine distance 0.4319)

Section: For most boards:

## For most boards:

Find the reset button on your board. It's a small, black button, and on most of the boards, it will be the only button available. It is typically labeled&nbsp; **RESET&nbsp;** or&nbsp; **RST** on the board. (On Circuit Playground Express and Bluefruit, it's the smaller button located in the center of the board.)

Tap this button twice to enter the bootloader. If it doesn't work on the first try, don't be discouraged. The rhythm of the taps needs to be correct and sometimes it takes a few tries. If you have a Circuit Playground Express, and it's fresh-out-of-the-bag try pressing the button once.

## For most boards:

The drive will be called **_boardname_BOOT** where **_boardname_** is a reference to your specific board. For example, a basic Feather will have **FEATHERBOOT** and a Trinket will have **TRINKETBOOT** etc.

[Open source section](https://learn.adafruit.com/welcome-to-circuitpython/installing-circuitpython)

**source/v2-b-circuitpython-install/011/01 — Installing CircuitPython** (cosine distance 0.4354)

Section: Related Guides

## Related Guides

- [Adafruit Feather M0 Express](https://learn.adafruit.com/adafruit-feather-m0-express-designed-for-circuit-python-circuitpython.md)
- [Adafruit Metro M0 Express](https://learn.adafruit.com/adafruit-metro-m0-express.md)
- [Adafruit Circuit Playground Express](https://learn.adafruit.com/adafruit-circuit-playground-express.md)
- [Adafruit PyPortal - IoT for CircuitPython](https://learn.adafruit.com/adafruit-pyportal.md)
- [Adafruit Circuit Playground Bluefruit](https://learn.adafruit.com/adafruit-circuit-playground-bluefruit.md)
- [Introducing Adafruit CLUE](https://learn.adafruit.com/adafruit-clue.md)
- [Creating Slideshows in CircuitPython](https://learn.adafruit.com/creating-slideshows-in-circuitpython.md)
- [USB Morse Code Key with CircuitPython](https://learn.adafruit.com/usb-morse-code-paddle-with-circuitpython.md)
- [Digital Egg Drop Experiment with CLUE](https://learn.adafruit.com/egg-drop-clue.md)
- [Infinite Text Adventure](https://learn.adafruit.com/infinite-text-adventure.md)
- [CompuCanvas 101 - Transitions](https://learn.adafruit.com/compucanvas-101.md)
- [Easy No-Soldering Bluetooth Controlled Room Lights](https://learn.adafruit.com/easy-no-solder-bluetooth-controlled-room-lights.md)
- [CRICKIT Snake Bot](https://learn.adafruit.com/crickit-snake-bot.md)
- [Getting Started with Braille Output for CircuitPython REPL](https://learn.adafruit.com/getting-started-braille-output-circuitpython-repl.md)
- [LEGO Compatible Crickit Rover](https://learn.adafruit.com/lego-compatible-crickit-rover.md)
- [Animatronic Hand](https://learn.adafruit.com/animatronic-hands.md)
- [MakeCode Maker](https://learn.adafruit.com/makecode-maker.md)
- [Magical Cardboard Craft Obsidian Sword](https://learn.adafruit.com/cardboard-obsidian-sword.md)
- [PyPortal IoT Plant Monitor with Google Cloud IoT Core and CircuitPython](https://learn.adafruit.com/pyportal-iot-plant-monitor-with-google-cloud-iot-core-and-circuitpython.md)
- [PyPortal Retro Cases](https://learn.adafruit.com/pyportal-retro-compys.md)
- [Dotstar Featherwing in CircuitPython](https://learn.adafruit.com/dotstar-featherwing-in-circuitpython.md)

[Open source section](https://learn.adafruit.com/welcome-to-circuitpython/installing-circuitpython)

**source/v2-b-soil-python/011/01 — STEMMA Soil Sensor Python and CircuitPython test** (cosine distance 0.3515)

Section: Related Guides

## Related Guides

- [PyPortal IoT Plant Monitor with Google Cloud IoT Core and CircuitPython](https://learn.adafruit.com/pyportal-iot-plant-monitor-with-google-cloud-iot-core-and-circuitpython.md)
- [MLX90640 Thermal Camera with Image Recording](https://learn.adafruit.com/mlx90640-thermal-image-recording.md)
- [Severance Portable Macrodata Refinement Terminal](https://learn.adafruit.com/portable-macrodata-refinement-terminal.md)
- [PyPortal IoT Weather Station](https://learn.adafruit.com/pyportal-iot-weather-station.md)
- [Melting Picture Frame for PyPortal IoT images](https://learn.adafruit.com/pyportal-art-display.md)
- [No-Code IoT Soil Sensor](https://learn.adafruit.com/soil-node.md)
- [PyPortal IoT Plant Monitor with AWS IoT and CircuitPython](https://learn.adafruit.com/pyportal-iot-plant-monitor-with-aws-iot-and-circuitpython.md)
- [Adafruit STEMMA & STEMMA QT](https://learn.adafruit.com/introducing-adafruit-stemma-qt.md)
- [PyPortal Pet Planter with Adafruit IO](https://learn.adafruit.com/pyportal-pet-planter-with-adafruit-io.md)
- [Trellis M4 Audio Filter Visualizer](https://learn.adafruit.com/trellis-m4-audio-visualizer-and-filter.md)
- [NeoTrellis Feather Case Assembly](https://learn.adafruit.com/neotrellis-feather-case-assembly.md)
- [Classic MIDI Synth Control with Trellis M4](https://learn.adafruit.com/classic-midi-synth-control-with-trellis-m4.md)
- [Monster M4sk Is Watching You](https://learn.adafruit.com/monster-m4sk-is-watching-you.md)
- [Discord and Slack Connected Smart Plant with Adafruit IO Actions](https://learn.adafruit.com/discord-and-slack-connected-smart-plant-with-adafruit-io-triggers.md)
- [IoT Power Outlet with CircuitPython and Adafruit IO](https://learn.adafruit.com/adafruit-io-a-c-power-relay.md)

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test)

**source/v2-b-soil-python/001/01 — STEMMA Soil Sensor Python and CircuitPython test** (cosine distance 0.3755)

Section: Adafruit STEMMA Soil Sensor - I2C Capacitive Moisture Sensor

# Adafruit STEMMA Soil Sensor - I2C Capacitive Moisture Sensor

### Adafruit STEMMA Soil Sensor - I2C Capacitive Moisture Sensor

[Adafruit STEMMA Soil Sensor - I2C Capacitive Moisture Sensor](https://www.adafruit.com/product/4026)
Most low cost soil sensors are _resistive_ style, where there's two prongs and the sensor measures the conductivity between the two. These work OK at first, but eventually start to oxidize because of the exposed metal. Even if they're gold plated! The resistivity measurement...

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test)

**source/v2-b-soil-pinouts/006/01 — STEMMA Soil Sensor pinouts** (cosine distance 0.3511)

Section: Related Guides

## Related Guides

- [PyPortal IoT Plant Monitor with Google Cloud IoT Core and CircuitPython](https://learn.adafruit.com/pyportal-iot-plant-monitor-with-google-cloud-iot-core-and-circuitpython.md)
- [MLX90640 Thermal Camera with Image Recording](https://learn.adafruit.com/mlx90640-thermal-image-recording.md)
- [Severance Portable Macrodata Refinement Terminal](https://learn.adafruit.com/portable-macrodata-refinement-terminal.md)
- [PyPortal IoT Weather Station](https://learn.adafruit.com/pyportal-iot-weather-station.md)
- [Melting Picture Frame for PyPortal IoT images](https://learn.adafruit.com/pyportal-art-display.md)
- [No-Code IoT Soil Sensor](https://learn.adafruit.com/soil-node.md)
- [PyPortal IoT Plant Monitor with AWS IoT and CircuitPython](https://learn.adafruit.com/pyportal-iot-plant-monitor-with-aws-iot-and-circuitpython.md)
- [Adafruit STEMMA & STEMMA QT](https://learn.adafruit.com/introducing-adafruit-stemma-qt.md)
- [PyPortal Pet Planter with Adafruit IO](https://learn.adafruit.com/pyportal-pet-planter-with-adafruit-io.md)
- [Trellis M4 Audio Filter Visualizer](https://learn.adafruit.com/trellis-m4-audio-visualizer-and-filter.md)
- [NeoTrellis Feather Case Assembly](https://learn.adafruit.com/neotrellis-feather-case-assembly.md)
- [Classic MIDI Synth Control with Trellis M4](https://learn.adafruit.com/classic-midi-synth-control-with-trellis-m4.md)
- [Monster M4sk Is Watching You](https://learn.adafruit.com/monster-m4sk-is-watching-you.md)
- [Discord and Slack Connected Smart Plant with Adafruit IO Actions](https://learn.adafruit.com/discord-and-slack-connected-smart-plant-with-adafruit-io-triggers.md)
- [IoT Power Outlet with CircuitPython and Adafruit IO](https://learn.adafruit.com/adafruit-io-a-c-power-relay.md)

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/pinouts)

**source/v2-b-soil-pinouts/002/02 — STEMMA Soil Sensor pinouts** (cosine distance 0.3725)

Section: Pinouts

There's also two I2C address jumpers. You can have four different I2C addresses to use one microcontroller with four soil sensors. You can use [4 channel](https://www.adafruit.com/product/5664) or even [8 channel multiplexers](https://www.adafruit.com/product/5664) to have even more sensors on one microcontroller.

The default address is 0x36, but you can select between 0x36 and 0x39 inclusive by shorting **AD0** (to add 1 to the address) and/or **AD1** (to add 2 to the address)

- [Previous Page](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/overview.md)
- [Next Page](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/arduino-test.md)

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/pinouts)

**source/v2-b-soil-faq/007/01 — STEMMA Soil Sensor FAQ** (cosine distance 0.3808)

Section: Related Guides

## Related Guides

- [PyPortal IoT Plant Monitor with Google Cloud IoT Core and CircuitPython](https://learn.adafruit.com/pyportal-iot-plant-monitor-with-google-cloud-iot-core-and-circuitpython.md)
- [MLX90640 Thermal Camera with Image Recording](https://learn.adafruit.com/mlx90640-thermal-image-recording.md)
- [Severance Portable Macrodata Refinement Terminal](https://learn.adafruit.com/portable-macrodata-refinement-terminal.md)
- [PyPortal IoT Weather Station](https://learn.adafruit.com/pyportal-iot-weather-station.md)
- [Melting Picture Frame for PyPortal IoT images](https://learn.adafruit.com/pyportal-art-display.md)
- [No-Code IoT Soil Sensor](https://learn.adafruit.com/soil-node.md)
- [PyPortal IoT Plant Monitor with AWS IoT and CircuitPython](https://learn.adafruit.com/pyportal-iot-plant-monitor-with-aws-iot-and-circuitpython.md)
- [Adafruit STEMMA & STEMMA QT](https://learn.adafruit.com/introducing-adafruit-stemma-qt.md)
- [PyPortal Pet Planter with Adafruit IO](https://learn.adafruit.com/pyportal-pet-planter-with-adafruit-io.md)
- [Trellis M4 Audio Filter Visualizer](https://learn.adafruit.com/trellis-m4-audio-visualizer-and-filter.md)
- [NeoTrellis Feather Case Assembly](https://learn.adafruit.com/neotrellis-feather-case-assembly.md)
- [Classic MIDI Synth Control with Trellis M4](https://learn.adafruit.com/classic-midi-synth-control-with-trellis-m4.md)
- [Monster M4sk Is Watching You](https://learn.adafruit.com/monster-m4sk-is-watching-you.md)
- [Discord and Slack Connected Smart Plant with Adafruit IO Actions](https://learn.adafruit.com/discord-and-slack-connected-smart-plant-with-adafruit-io-triggers.md)
- [IoT Power Outlet with CircuitPython and Adafruit IO](https://learn.adafruit.com/adafruit-io-a-c-power-relay.md)

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/faq)

**source/v2-b-soil-faq/001/01 — STEMMA Soil Sensor FAQ** (cosine distance 0.4038)

Section: Adafruit STEMMA Soil Sensor - I2C Capacitive Moisture Sensor

# Adafruit STEMMA Soil Sensor - I2C Capacitive Moisture Sensor

### Adafruit STEMMA Soil Sensor - I2C Capacitive Moisture Sensor

[Adafruit STEMMA Soil Sensor - I2C Capacitive Moisture Sensor](https://www.adafruit.com/product/4026)
Most low cost soil sensors are _resistive_ style, where there's two prongs and the sensor measures the conductivity between the two. These work OK at first, but eventually start to oxidize because of the exposed metal. Even if they're gold plated! The resistivity measurement...

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/faq)

**source/v2-b-mosfet-pinouts/014/01 — MOSFET Driver pinouts** (cosine distance 0.4076)

Section: Related Guides

## Related Guides

- [Make it Move with Crickit](https://learn.adafruit.com/make-it-move-with-crickit.md)
- [Crickit Paddle Wheel Boat](https://learn.adafruit.com/crickit-boat.md)
- [Yoga Pose Chime](https://learn.adafruit.com/yoga-pose-chime.md)
- [Introducing Adafruit Crickit #MakeRobotFriend](https://learn.adafruit.com/adafruit-crickit-creative-robotic-interactive-construction-kit.md)
- [CRICKIT Exhibit Demo Board](https://learn.adafruit.com/crickit-exhibit-demo-board.md)
- [DC, Servo, Stepper Motors and Solenoids with the Pico](https://learn.adafruit.com/use-dc-stepper-servo-motor-solenoid-rp2040-pico.md)
- [MIDI Solenoid Drummer](https://learn.adafruit.com/midi-solenoid-drummer.md)
- [Improve the Low Speed of Brushed DC Motors](https://learn.adafruit.com/improve-low-speed-performance-of-brushed-dc-motors.md)
- [A CircuitPython BLE Remote Control On/Off Switch](https://learn.adafruit.com/circuitpython-ble-remote-control-on-off.md)
- [Make It Bubble](https://learn.adafruit.com/make-it-bubble.md)
- [Robotic Xylophone with Adafruit Grand Central](https://learn.adafruit.com/robotic-xylophone-with-circuit-python.md)
- [Professor Bubbleton’s Breathing Head in a Jar](https://learn.adafruit.com/professor-bubbleton-s-breathing-head-in-a-jar.md)
- [Automatic Dice Roller](https://learn.adafruit.com/automatic-dice-roller.md)
- [Not A Typewriter](https://learn.adafruit.com/not-a-typewriter.md)
- [Using micro:bit and CRICKIT with MicroPython](https://learn.adafruit.com/using-micro-bit-and-crickit-with-micropython.md)

[Open source section](https://learn.adafruit.com/adafruit-mosfet-driver/pinouts)

**source/v2-b-mosfet-pinouts/006/01 — MOSFET Driver pinouts** (cosine distance 0.4319)

Section: STEMMA JST PH

## STEMMA JST PH

- [**STEMMA JST PH**](https://learn.adafruit.com/introducing-adafruit-stemma-qt) - 2mm pitch STEMMA JST port with connections for **V+** , **GND** and **In**. Plug in a [3-pin STEMMA JST PH cable](https://www.adafruit.com/category/619) with headers or alligator clips on the end and you can easily wire this board up without any soldering at all. Note that the JST PH connector is only rated for 2 Amps continuous.

[Open source section](https://learn.adafruit.com/adafruit-mosfet-driver/pinouts)

**source/v2-b-mosfet-python/013/01 — MOSFET Driver CircuitPython and Python** (cosine distance 0.4195)

Section: Related Guides

## Related Guides

- [Make it Move with Crickit](https://learn.adafruit.com/make-it-move-with-crickit.md)
- [Crickit Paddle Wheel Boat](https://learn.adafruit.com/crickit-boat.md)
- [Yoga Pose Chime](https://learn.adafruit.com/yoga-pose-chime.md)
- [Introducing Adafruit Crickit #MakeRobotFriend](https://learn.adafruit.com/adafruit-crickit-creative-robotic-interactive-construction-kit.md)
- [CRICKIT Exhibit Demo Board](https://learn.adafruit.com/crickit-exhibit-demo-board.md)
- [DC, Servo, Stepper Motors and Solenoids with the Pico](https://learn.adafruit.com/use-dc-stepper-servo-motor-solenoid-rp2040-pico.md)
- [MIDI Solenoid Drummer](https://learn.adafruit.com/midi-solenoid-drummer.md)
- [Improve the Low Speed of Brushed DC Motors](https://learn.adafruit.com/improve-low-speed-performance-of-brushed-dc-motors.md)
- [A CircuitPython BLE Remote Control On/Off Switch](https://learn.adafruit.com/circuitpython-ble-remote-control-on-off.md)
- [Make It Bubble](https://learn.adafruit.com/make-it-bubble.md)
- [Robotic Xylophone with Adafruit Grand Central](https://learn.adafruit.com/robotic-xylophone-with-circuit-python.md)
- [Professor Bubbleton’s Breathing Head in a Jar](https://learn.adafruit.com/professor-bubbleton-s-breathing-head-in-a-jar.md)
- [Automatic Dice Roller](https://learn.adafruit.com/automatic-dice-roller.md)
- [Not A Typewriter](https://learn.adafruit.com/not-a-typewriter.md)
- [Using micro:bit and CRICKIT with MicroPython](https://learn.adafruit.com/using-micro-bit-and-crickit-with-micropython.md)

[Open source section](https://learn.adafruit.com/adafruit-mosfet-driver/circuitpython-python)

**source/v2-b-mosfet-python/003/01 — MOSFET Driver CircuitPython and Python** (cosine distance 0.4284)

Section: CircuitPython Microcontroller Wiring

## CircuitPython Microcontroller Wiring

First, wire up a MOSFET driver to your board and attaching a motor to the MOSFET driver terminal blocks, as described on the Plugging into the Terminal Block page, exactly as shown below. Here's an example of wiring a Feather M4 to the MOSFET driver using one of the handy [STEMMA JST PH cables](https://www.adafruit.com/?q=jst+ph+3&sort=BestMatch):

[DC Toy / Hobby Motor - 130 Size](https://www.adafruit.com/product/711)
These are standard '130 size' DC hobby motors. They come with a wider operating range than most toy motors: from 4.5 to 9VDC instead of 1.5-4.5V. This range makes them perfect for controlling with an Adafruit Motor Shield, or with an Arduino where you are more likely to have 5 or 9V...

Warning:

- **Board 3V** to **driver V+ (red wire)**
- **Board GND** to **driver** **GND (black wire)**
- **Board pin 5** to **driver** **In (white wire)**
- **Motor black wire** to **driver terminal block -**
- **Motor red wire** to **driver terminal block +**

You can also use standard&nbsp; **0.100" pitch** &nbsp;headers to wire it up on a breadboard:

- **Board 3V** to **driver V+ (red wire)**
- **Board GND** to **driver** **GND (black wire)**
- **Board pin 5** to **driver** **In (white wire)**
- **Motor black wire** to **driver terminal block -**
- **Motor red wire** to **driver terminal block +**

[Open source section](https://learn.adafruit.com/adafruit-mosfet-driver/circuitpython-python)

**source/v2-b-projects/003/01 — Raspberry Pi Pico projects** (cosine distance 0.2812)

Section: News / IoT sensor / Use Pico as an IoT device for sensor data

Texting pot plant

Sandeep Mistry’s project combines a Raspberry Pi Pico W with a Pimoroni Grow Kit to monitor the moisture level of soil. If it’s too dry, a text notification is sent — using the Twilio API with a free account — to the owner’s phone to remind them to water it. For some extra personality, Sandeep suggests adding random messages, along with a light sensor to detect sunrise/sunset and say ‘good morning/night’ accordingly.

Alternatively, you could set up a Pico-based self-watering system like the one created by Veeb. If its sensor detects dry soil, it triggers a relay switch to activate a fish-tank water pump to squirt some much-needed H2O into the pot.

IoT dashboard

With one or more sensors connected to a Raspberry Pi Pico W, you can monitor the local environment for aspects such as temperature, atmospheric pressure, and humidity. The data collected can then be used however you want — in this project by Mahmood M Shilleh, it’s sent to an IoT dashboard in the cloud that can be accessed from any device.

There are numerous services and methods that can be used for this; Mahmood opted for ThingSpeak, a popular open source IoT platform. In his guide, he shows how to set up a Pico W to send data from a BME280 sensor to ThingSpeak by generating an API key and creating channels for the data feeds to show them on a web dashboard.

[Open source section](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

**source/v2-b-projects/001/01 — Raspberry Pi Pico projects** (cosine distance 0.326)

Section: News

All news Search the archive RSS feed

To inspire you this #MakerMonday, we’re showcasing just a few of the best Raspberry Pi Pico projects around — from information dashboards, IoT sensors, and LED lighting to robots, drones, musical instruments, and wearables.

If you need a tiny, low-cost microcontroller board with ultra-low power drain to embed in a project, Raspberry Pi Pico is ideal. It comes in several flavours, depending on how much processing power you need and whether you require wireless connectivity. All models feature a couple of bonus features: analogue inputs and PIO (programmable input/output) state machines that can handle some tasks in the background.

[Open source section](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

**source/v2-b-weather/009/01 — Pico Weather Dashboard** (cosine distance 0.3443)

Section: Pico Weather Dashboard / Running a REPL session / Prerequisites

Activate the virtual environment:

source venv/bin/activate

Install mpremote - MicroPython Remote Control:

pip install mpremote

[Open source section](https://github.com/outofcoffee/pico-weather)

**source/v2-b-weather/005/01 — Pico Weather Dashboard** (cosine distance 0.3463)

Section: Pico Weather Dashboard / Hardware

Raspberry Pi Pico W

Waveshare 2.13inch e-Paper HAT

[Open source section](https://github.com/outofcoffee/pico-weather)

**source/v2-b-weather-config/007/01 — Pico Weather configuration example** (cosine distance 0.3389)

Section: Optional: Display padding in pixels (top,right,bottom,left)

# Optional: Display padding in pixels (top,right,bottom,left)
# If not specified, defaults to (0,2,0,0) i.e. small right margin
# padding=10,10,10,10

[Open source section](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example)

**source/v2-b-weather-config/001/01 — Pico Weather configuration example** (cosine distance 0.372)

Section: WiFi settings

# WiFi settings
ssid=yourssid
password=yourpassword

[Open source section](https://github.com/outofcoffee/pico-weather/blob/main/config.txt.example)

**source/v2-b-weather-code/001/01 — Pico Weather API implementation** (cosine distance 0.3901)

Section: Page body

outofcoffee / pico-weather Public

Notifications You must be signed in to change notification settings

Fork 2

Star 18

[Open source section](https://github.com/outofcoffee/pico-weather/blob/main/weather.py)

**source/v2-b-weather-code/003/01 — Pico Weather API implementation** (cosine distance 0.403)

Section: weather.py / History

HistoryHistory247 lines (197 loc) · 7.86 KBmain/

[Open source section](https://github.com/outofcoffee/pico-weather/blob/main/weather.py)

## first-led

I have a laptop and no soldering experience. I want to learn by blinking an LED and reading a button. Which Pico and basic parts should I buy?

### Retrieved card passages

**card/E04/01 — Budget the complete solder-free connection path** (cosine distance 0.2432)

Section: extras_total_cost

Source facts: Pico variants are available with bare castellated pads or presoldered headers. First-generation H/WH and explicitly named Pico 2 with-headers versions provide fitted pin connections. The official beginner workflow uses USB for programming; external lessons add a breadboard and connections. A presoldered controller is only one part of a solder-free system.

Advisor interpretation: Inspect each item in the path from board pin to accessory: controller headers, breadboard spacing, jumper ends, sensor connector and any display breakout. Loose header strips in a package do not become a solder-free solution. A bare e-paper panel, terminal block, STEMMA cable and Raspberry Pi HAT are different connection arrangements. Select accessories with documented connectors and an appropriate cable rather than assuming they fit because both say Raspberry Pi. For a beginner blinker, itemise the controller, data cable, breadboard, leads, LED and resistor; for later lighting include sensor, strip, driver/level shift and power. Keep taxes, shipping and non-catalog parts separate from the saved board quote. Where a no-solder user requires a wireless fitted-header offer and none is available in the dated catalog, state that constrained no-match instead of quietly dropping assembly requirements.

Questions to clarify: Do you need only the board assembled, or must the entire project avoid soldering?

Limitations: This card expands Pico assembly guidance. Zero-family connector and offer details must still be checked in their own board references; no accessory pricing or current stock is asserted.

**card/P06/01 — Learn a first blinker, then build motion-triggered stair lighting** (cosine distance 0.2582)

Section: reference_projects

Source facts: The official C/C++ getting-started flow uses the onboard LED to prove that a program can be loaded. Pico and Pico 2 put that LED on GP25; wireless models reach it through the radio chip. MicroPython adds interactive GPIO, timing and PWM controls. Raspberry Pi's stair-light showcase describes a Pico, a 30-pixel addressable strip, a PIR motion detector and an LDR that prevents triggering in daylight. That showcase is inspiration for a finished controller, not a complete solder-free parts package.

Advisor interpretation: Recommended learning sequence: first change the onboard LED's on/off timing, then build one external LED circuit with a series resistor, then read a button or motion input, and finally combine input and output. A concrete practice circuit for a conventional red LED is GPIO -> 330-ohm resistor -> LED anode, cathode -> ground; at 3.3 V and an assumed roughly 2 V LED drop this draws about 4 mA. That value is a teaching example derived from Ohm's law; confirm the actual LED rating and pinout. Remove power before rewiring. Use fitted headers, a breadboard and jumper leads if the learner cannot solder.

For the later stair project, specify strip technology, voltage, total pixel count, cable length and desired brightness before sizing power. A GPIO sends control data; it does not supply strip current. The Adafruit NeoPixel power guidance calls for compatible power distribution and level shifting when 5 V pixels are controlled with 3.3 V logic. The PIR's supply voltage and its output-high voltage are different specifications; verify both for the exact module. Add motion-trigger duration and daylight threshold only after each component works alone. Keeping an LED on for a short interval and extending the deadline on later motion is a proposed control policy, not a claim that the linked project already does it.

**card/F12/01 — Pico and Pico W first-generation hardware** (cosine distance 0.2735)

Section: board_facts

Source facts: Original Pico and Pico H use RP2040: two Cortex-M0+ cores up to 133 MHz, 264 KB SRAM, and 2 MB onboard flash. The board exposes 26 multifunction GPIO, including three analogue inputs; functions overlap across pins and must be assigned using the pinout. SRAM is working memory and flash stores firmware/files. Pico W and WH add single-band 2.4 GHz Wi-Fi and Bluetooth hardware. H denotes presoldered headers; W alone does not. On non-wireless Pico the onboard LED connects to GP25; on W it is connected through the radio chip.

Advisor interpretation: For an established RP2040 lesson or known-good controller, this is still a relevant hardware family; choosing a newer board is not automatically better than retaining a supported build. A first LED program does not need Wi-Fi. An online weather fetch does. Select the exact MicroPython board image and the lesson's required driver, and use an appropriate onboard-LED abstraction instead of blindly copying a GP25 example onto a wireless board. Read the external device's signal and supply requirements independently: GPIO is a control interface, not motor power.

Questions to clarify: Does the example specifically target Pico, Pico W, or an RP2040 accessory library?

Limitations: Headline SRAM is not wholly available as a Python heap; radio hardware does not establish Bluetooth support in every runtime.

**card/T05/01 — Wireless and fitted headers solve different requirements** (cosine distance 0.2927)

Section: tradeoffs

Source facts: The documented Pico variant matrix separates wireless connectivity from presoldered headers. Pico H and Pico WH have fitted pins; Pico 2 offers explicitly named with-headers versions. W indicates Wi-Fi/Bluetooth, not a solder-free assembly. A retailer bundle containing loose pin strips still needs soldering to make a reliable board-to-breadboard connection. Wireless Pico boards provide 2.4 GHz connectivity rather than 5 GHz-only network access.

Advisor interpretation: Apply these filters independently: required runtime, network, assembly, then saved price/stock. Bare Pico W can be sensible for someone who already solders; it does not satisfy a non-soldering buyer just because it is cheaper or available. Nor does a non-wireless header board satisfy an online data project merely because it fits a breadboard. Identify how the display or sensor connects at both ends: fitted Pico pins do not guarantee that an accessory has headers or a matching cable. Someone learning the onboard LED can start over USB without external headers; the need arises when moving to external components.

Questions to clarify: Do you need online access, and must every external connection work without soldering?

Limitations: No-match conclusions must be limited to the collected offers and their dated stock information; these variant facts do not establish today's inventory.

**card/F01/01 — Linux computer or Pico microcontroller** (cosine distance 0.296)

Section: board_facts

Source facts: Raspberry Pi computer families run operating systems; a Pico is a microcontroller board programmed with firmware stored in onboard flash. The Pico series does not run Linux. MicroPython and C/C++ are documented programming routes. A laptop can edit and upload a Pico program, then the board can perform its dedicated task from an appropriate power supply without that laptop remaining connected. GPIO, ADC, PWM, I2C and SPI support common lessons involving buttons, lights and sensors.

Advisor interpretation: Begin with the job and existing software. A blinking LED, moisture reading, or timed pump command does not itself call for a Linux desktop. Conversely, a browser dashboard rendered by Chromium, a normal Linux Python package stack, or a Linux camera detector needs a computer platform. A Pico can be a peripheral controller alongside that computer. This division is an advisor design inference from the documented runtimes, not a claim that every project needs two boards. Account separately for the controller, load interface, sensors and power. A board-level USB connector supplies a development connection, not every interface required by the finished project.

Questions to clarify: Will the board execute a named Linux application, or read inputs and run a small control program?

Limitations: Device-class suitability does not establish accessory compatibility, software performance, timing guarantees or complete cost.

**card/P06/02 — Learn a first blinker, then build motion-triggered stair lighting** (cosine distance 0.3142)

Section: reference_projects

Questions to clarify: Are you learning your first LED circuit or installing the final lights, and what strip voltage/count, PIR, assembly skills and controller budget apply?

Limitations: Do not infer a strip's current from length alone, assume all PIR outputs are safe, or describe a bare controller as a complete lighting system. No installation certification or hardware test is supplied.

### Retrieved source passages

**source/v2-b-c-sdk/003/01 — The C/C++ SDK** (cosine distance 0.2583)

Section: The C/C++ SDK / Your First Binaries / Blink an LED

The first program anyone writes when using a new microcontroller is to blink an LED on and off. The Raspberry Pi Pico boards come with a single LED on-board. The LED is connected to GP25 on the board’s microcontroller for Pico and Pico 2, and WL_GPIO0 on the Infineon 43439 wireless chip for Pico W and Pico 2 W.

Your browser does not support the video tag.

You can blink this on and off by,

Download the Blink UF2 file. This file supports all Pico variants.

Push and hold the BOOTSEL button and plug your Pico into the USB port of your Raspberry Pi or other computer.

It mounts as a Mass Storage Device called RPI-RP2 (Pico) or RP2350 (Pico 2).

Drag and drop the Blink UF2 binary onto the RPI-RP2 volume. Pico reboots.

If it works, the on-board LED blinks.

You can see the code for writing your own blink program on Github.

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html#blink-an-led)

**source/v2-b-pico-series/022/01 — Pico microcontroller boards** (cosine distance 0.2875)

Section: Pico microcontroller boards / Board layouts / Pin functions

The majority of the microcontroller pins are brought to the user I/O pins on the left and right edges of the board. Four microcontroller I/O pins are used for internal functions: driving an LED, on-board Switched Mode Power Supply (SMPS) power control, and sensing system voltages. Aside from the ground (GND) pins, the 40 pins on the left and right side of a non-wireless Pico board include:

26 GPIO pins with overlapping functions (SPI, I2C, UART, and so on) that can be configured for different project needs.

Power pins located in the top-right of the board, including:

3V3(OUT) at pin 36 (3.3 V regulated output).

VSYS at pin 39 (2 V to 5 V system input).

VBUS at pin 40 (5 V input from USB).

Special-purpose pins:

3V3_EN at pin 37. Pulling this pin to ground turns off the Raspberry Pi Pico.

ADC_VREF at pin 35. Provides the reference voltage for ADC converters.

AGND at pin 33 (also a GND pin). An analogue ground used to provide noise-free ground for sensors.

RUN at pin 30. The microcontroller reset pin.

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#pin_functions)

**source/v2-b-projects/008/01 — Raspberry Pi Pico projects** (cosine distance 0.289)

Section: News / Input device / Build a Pico-based controller

Gamepad 2.0

Microcontrollers like Pico are ideal for powering a gamepad or other control device. You could try building your own from scratch, but this kit from Kevin McAleer makes it a lot easier and is ideal for controlling robots via Bluetooth or Wi-Fi.

The custom PCB enables you to simply solder a Raspberry Pi Pico W or 2 W onto it, along with eleven tactile switches for two D-pads and three UI buttons. There are also connections for a LiPo battery and an optional mini OLED display. A MicroPython library makes programming easy.

An alternative kit is the Alpakka 1, which is based around an RP2040-powered module.

Macro pad

A macro pad can be a very useful addition to a computer setup, enabling you to easily trigger custom keyboard shortcuts and sequences with the press of a single key.

There are some RP2040/Pico-based macro pad kits available from the likes of Pimoroni and Adafruit. Or you can build your own, like this nine-key example made using a Raspberry Pi Pico, an Arduino Nano R3, some Gateron switches, and a few keycaps. Programmed in CircuitPython, it enables you to record macros to trigger with each key.

Alternatively, you can even build a full keyboard powered by Pico, such as with the pi40 kit.

[Open source section](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

**source/v2-b-pico-series/020/01 — Pico microcontroller boards** (cosine distance 0.2919)

Section: Pico microcontroller boards / Board layouts / Non-wireless board layout

Figure 3 and Figure 4 provide a top-down view of non-wireless Raspberry Pi Pico and Pico 2 boards, including their pinouts. Aside from minor visual differences, the main layout is the same for all non-wireless boards: Raspberry Pico, Pico H, Pico 2, and Pico 2 with headers. The only major visual difference between these non-wireless boards is the presence or absence of presoldered headers, and the exact nature of the SWD interface; for more information, see Debug connector (SWD).

The pinout and board layout diagram of a non-wireless Raspberry Pi Pico board The pinout and board layout diagram of a non-wireless Raspberry Pi Pico 2 board

Broadly, a non-wireless Raspberry Pi Pico board is laid out as follows:

The Micro USB port for power and data is located at the top edge of the board.

The LED (connected to GP25) is located to the left of the Micro USB port.

The BOOTSEL button is located under the USB port and to the left side of the board.

The microcontroller chip is located near the middle of the board.

The DEBUG pads (SWD interface) are located at the bottom edge of the board. For more information, see Debug connector (SWD).

40 pins are located on the left and right edges of the board, 20 on each side. For more information, see Pin functions.

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#layout_non-wireless)

**source/v2-b-examples/003/01 — pico-examples README** (cosine distance 0.2977)

Section: Raspberry Pi Pico SDK Examples / Getting started / First Examples

App Description Link to prebuilt UF2

hello_serial The obligatory Hello World program for Pico (output over serial version).

hello_usb The obligatory Hello World program for Pico (output over USB version). https://rptl.io/pico-hello-usb

blink Blink a LED on and off. Works on both boards with regular LEDs and boards like Pico W where the LED is connected via the Wi-Fi chip. https://rptl.io/pico-blink

blink_simple Blink a LED on and off. Does not work on boards like Pico W where the LED is connected via the Wi-Fi chip.

picow_blink Blinks the on-board LED on boards like Pico W where the LED is connected via the Wi-Fi chip. http://rptl.io/pico-w-blink

[Open source section](https://github.com/raspberrypi/pico-examples/blob/master/README.md)

**source/v2-b-examples/023/01 — pico-examples README** (cosine distance 0.3004)

Section: Raspberry Pi Pico SDK Examples / Getting started / Pico Board

App Description

blinky Blink "hello, world" in Morse code on Pico's LED.

button Use Pico's BOOTSEL button as a regular button input, by temporarily suspending flash access.

[Open source section](https://github.com/raspberrypi/pico-examples/blob/master/README.md)

### Retrieved linked_source passages

**source/v2-b-pico-series/022/01 — Pico microcontroller boards** (cosine distance 0.2875)

Section: Pico microcontroller boards / Board layouts / Pin functions

The majority of the microcontroller pins are brought to the user I/O pins on the left and right edges of the board. Four microcontroller I/O pins are used for internal functions: driving an LED, on-board Switched Mode Power Supply (SMPS) power control, and sensing system voltages. Aside from the ground (GND) pins, the 40 pins on the left and right side of a non-wireless Pico board include:

26 GPIO pins with overlapping functions (SPI, I2C, UART, and so on) that can be configured for different project needs.

Power pins located in the top-right of the board, including:

3V3(OUT) at pin 36 (3.3 V regulated output).

VSYS at pin 39 (2 V to 5 V system input).

VBUS at pin 40 (5 V input from USB).

Special-purpose pins:

3V3_EN at pin 37. Pulling this pin to ground turns off the Raspberry Pi Pico.

ADC_VREF at pin 35. Provides the reference voltage for ADC converters.

AGND at pin 33 (also a GND pin). An analogue ground used to provide noise-free ground for sensors.

RUN at pin 30. The microcontroller reset pin.

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#pin_functions)

**source/v2-b-pico-series/020/01 — Pico microcontroller boards** (cosine distance 0.2919)

Section: Pico microcontroller boards / Board layouts / Non-wireless board layout

Figure 3 and Figure 4 provide a top-down view of non-wireless Raspberry Pi Pico and Pico 2 boards, including their pinouts. Aside from minor visual differences, the main layout is the same for all non-wireless boards: Raspberry Pico, Pico H, Pico 2, and Pico 2 with headers. The only major visual difference between these non-wireless boards is the presence or absence of presoldered headers, and the exact nature of the SWD interface; for more information, see Debug connector (SWD).

The pinout and board layout diagram of a non-wireless Raspberry Pi Pico board The pinout and board layout diagram of a non-wireless Raspberry Pi Pico 2 board

Broadly, a non-wireless Raspberry Pi Pico board is laid out as follows:

The Micro USB port for power and data is located at the top edge of the board.

The LED (connected to GP25) is located to the left of the Micro USB port.

The BOOTSEL button is located under the USB port and to the left side of the board.

The microcontroller chip is located near the middle of the board.

The DEBUG pads (SWD interface) are located at the bottom edge of the board. For more information, see Debug connector (SWD).

40 pins are located on the left and right edges of the board, 20 on each side. For more information, see Pin functions.

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#layout_non-wireless)

**source/v2-b-c-sdk/003/01 — The C/C++ SDK** (cosine distance 0.2583)

Section: The C/C++ SDK / Your First Binaries / Blink an LED

The first program anyone writes when using a new microcontroller is to blink an LED on and off. The Raspberry Pi Pico boards come with a single LED on-board. The LED is connected to GP25 on the board’s microcontroller for Pico and Pico 2, and WL_GPIO0 on the Infineon 43439 wireless chip for Pico W and Pico 2 W.

Your browser does not support the video tag.

You can blink this on and off by,

Download the Blink UF2 file. This file supports all Pico variants.

Push and hold the BOOTSEL button and plug your Pico into the USB port of your Raspberry Pi or other computer.

It mounts as a Mass Storage Device called RPI-RP2 (Pico) or RP2350 (Pico 2).

Drag and drop the Blink UF2 binary onto the RPI-RP2 volume. Pico reboots.

If it works, the on-board LED blinks.

You can see the code for writing your own blink program on Github.

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html#blink-an-led)

**source/v2-b-c-sdk/005/02 — The C/C++ SDK** (cosine distance 0.3579)

Section: The C/C++ SDK / Quick-start your own project

Doing so sets up various compiler defines (for example, default pin numbers for UART and other hardware) and in certain cases also enables the use of additional libraries (for example, wireless support when building for PICO_BOARD=pico_w) which cannot be built without a board which provides the requisite functionality.

For a list of boards defined in the SDK itself, look in this directory which has a header for each named board.

Make your target from the build directory you created.

Copy to Clipboard

$ make hello_world

You now have hello_world.elf to load by using a debugger, or hello_world.uf2 that can be installed and run on your Raspberry Pi Pico through drag and drop.

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html#quick-start-your-own-project)

**source/v2-b-soil/006/01 — Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor** (cosine distance 0.4498)

Section: Related Guides

## Related Guides

- [PyPortal IoT Plant Monitor with Google Cloud IoT Core and CircuitPython](https://learn.adafruit.com/pyportal-iot-plant-monitor-with-google-cloud-iot-core-and-circuitpython.md)
- [MLX90640 Thermal Camera with Image Recording](https://learn.adafruit.com/mlx90640-thermal-image-recording.md)
- [Severance Portable Macrodata Refinement Terminal](https://learn.adafruit.com/portable-macrodata-refinement-terminal.md)
- [PyPortal IoT Weather Station](https://learn.adafruit.com/pyportal-iot-weather-station.md)
- [Melting Picture Frame for PyPortal IoT images](https://learn.adafruit.com/pyportal-art-display.md)
- [No-Code IoT Soil Sensor](https://learn.adafruit.com/soil-node.md)
- [PyPortal IoT Plant Monitor with AWS IoT and CircuitPython](https://learn.adafruit.com/pyportal-iot-plant-monitor-with-aws-iot-and-circuitpython.md)
- [Adafruit STEMMA & STEMMA QT](https://learn.adafruit.com/introducing-adafruit-stemma-qt.md)
- [PyPortal Pet Planter with Adafruit IO](https://learn.adafruit.com/pyportal-pet-planter-with-adafruit-io.md)
- [Trellis M4 Audio Filter Visualizer](https://learn.adafruit.com/trellis-m4-audio-visualizer-and-filter.md)
- [NeoTrellis Feather Case Assembly](https://learn.adafruit.com/neotrellis-feather-case-assembly.md)
- [Classic MIDI Synth Control with Trellis M4](https://learn.adafruit.com/classic-midi-synth-control-with-trellis-m4.md)
- [Monster M4sk Is Watching You](https://learn.adafruit.com/monster-m4sk-is-watching-you.md)
- [Discord and Slack Connected Smart Plant with Adafruit IO Actions](https://learn.adafruit.com/discord-and-slack-connected-smart-plant-with-adafruit-io-triggers.md)
- [IoT Power Outlet with CircuitPython and Adafruit IO](https://learn.adafruit.com/adafruit-io-a-c-power-relay.md)

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all)

**source/v2-b-soil/005/01 — Adafruit STEMMA Soil Sensor — I2C Capacitive Moisture Sensor** (cosine distance 0.4651)

Section: JST PH 2mm 4-Pin to Female Socket Cable - I2C STEMMA Cable

### JST PH 2mm 4-Pin to Female Socket Cable - I2C STEMMA Cable

[JST PH 2mm 4-Pin to Female Socket Cable - I2C STEMMA Cable](https://www.adafruit.com/product/3950)
This cable will let you turn a JST PH 4-pin cable port into 4 individual wires with high-quality 0.1" female sockets on the end. We're carrying these to match up with any of our boards with 'STEMMA' connectors on them such as the <a...></a...>

[JST PH 2mm 4-Pin to Male Header Cable - I2C STEMMA Cable - 200mm](https://www.adafruit.com/product/3955)
This cable will let you turn a JST PH 4-pin cable port into 4 individual wires with high-quality 0.1" male header plugs on the end. We're carrying these to match up with any of our boards with 'STEMMA' connectors on them such as the&nbsp;<a...></a...>

[4-pin JST PH to JST SH Cable - STEMMA to QT / Qwiic](https://www.adafruit.com/product/4424)
Are you a maker in the midst of&nbsp;a [**STEMMA**](https://learn.adafruit.com/introducing-adafruit-stemma-qt/what-is-stemma) dilemma? This 200mm long 4-wire cable is a fantastic chimera-cable fitted with **STEMMA QT / Sparkfun Qwiic JST SH** on one end,...

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor?view=all)

**source/v2-b-weather/007/01 — Pico Weather Dashboard** (cosine distance 0.4081)

Section: Pico Weather Dashboard / Setup

Ensure you have MicroPython installed on the Pico W.

Clone the repository.

Copy config.txt.example to config.txt and fill in the required values.

[Open source section](https://github.com/outofcoffee/pico-weather)

**source/v2-b-weather/004/01 — Pico Weather Dashboard** (cosine distance 0.4127)

Section: Pico Weather Dashboard

A simple weather dashboard for the Pi Pico.

Fetches weather data from OpenWeather and displays it on an e-paper display.

[Open source section](https://github.com/outofcoffee/pico-weather)

**source/v2-b-soil-python/004/01 — STEMMA Soil Sensor Python and CircuitPython test** (cosine distance 0.4215)

Section: Python Computer Wiring

# Python Computer Wiring

Since there's _dozens_ of Linux computers/boards you can use we will show wiring for Raspberry Pi. For other platforms, [please visit the guide for CircuitPython on Linux to see whether your platform is supported](https://learn.adafruit.com/circuitpython-on-raspberrypi-linux).&nbsp;

Here's the Raspberry Pi wired with I2C:

- **Pi 3V3** to&nbsp; **sensor VIN**
- **Pi GND** to&nbsp; **sensor GND**
- **Pi SCL&nbsp;** to&nbsp; **sensor SCL**
- **Pi SDA** to&nbsp; **sensor SDA**

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test)

**source/v2-b-soil-python/003/01 — STEMMA Soil Sensor Python and CircuitPython test** (cosine distance 0.4216)

Section: CircuitPython Microcontroller Wiring

# CircuitPython Microcontroller Wiring

First wire up the soil sensor to your board exactly as shown on the previous pages for Arduino. Here's an example of wiring a Feather M0 to the sensor with I2C:

- **Board 3V** &nbsp;to&nbsp; **sensor VIN**
- **Board GND** &nbsp;to&nbsp; **sensor GND**
- **Board SCL** &nbsp;to&nbsp; **sensor SCL**
- **Board SDA** &nbsp;to&nbsp; **sensor SDA**

[Open source section](https://learn.adafruit.com/adafruit-stemma-soil-sensor-i2c-capacitive-moisture-sensor/python-circuitpython-test)

**source/v2-b-rp2-quickref/009/01 — Quick reference for the RP2** (cosine distance 0.328)

Section: Quick reference for the RP2 / Programmable IO (PIO)

PIO is useful to build low-level IO interfaces from scratch. See the rp2 module for detailed explanation of the assembly instructions.

Example using PIO to blink an LED at 1Hz:

from machine import Pin import rp2 @rp2.asm_pio(set_init=rp2.PIO.OUT_LOW) def blink_1hz(): # Cycles: 1 + 7 + 32 * (30 + 1) = 1000 set(pins, 1) set(x, 31) [6] label("delay_high") nop() [29] jmp(x_dec, "delay_high") # Cycles: 1 + 7 + 32 * (30 + 1) = 1000 set(pins, 0) set(x, 31) [6] label("delay_low") nop() [29] jmp(x_dec, "delay_low") # Create and start a StateMachine with blink_1hz, outputting on Pin(25) sm = rp2.StateMachine(0, blink_1hz, freq=2000, set_base=Pin(25)) sm.active(1)

[Open source section](https://docs.micropython.org/en/latest/rp2/quickref.html)

**source/v2-b-rp2-quickref/016/01 — Quick reference for the RP2** (cosine distance 0.3625)

Section: Quick reference for the RP2 / Hardware I2C bus

The driver is accessed via the machine.I2C class and has the same methods as software I2C above:

from machine import Pin, I2C i2c = I2C(0) # default assignment for Pico: scl=Pin(5), sda=Pin(4) i2c = I2C(1, scl=Pin(3), sda=Pin(2), freq=400_000)

[Open source section](https://docs.micropython.org/en/latest/rp2/quickref.html)

**source/v2-b-projects/008/01 — Raspberry Pi Pico projects** (cosine distance 0.289)

Section: News / Input device / Build a Pico-based controller

Gamepad 2.0

Microcontrollers like Pico are ideal for powering a gamepad or other control device. You could try building your own from scratch, but this kit from Kevin McAleer makes it a lot easier and is ideal for controlling robots via Bluetooth or Wi-Fi.

The custom PCB enables you to simply solder a Raspberry Pi Pico W or 2 W onto it, along with eleven tactile switches for two D-pads and three UI buttons. There are also connections for a LiPo battery and an optional mini OLED display. A MicroPython library makes programming easy.

An alternative kit is the Alpakka 1, which is based around an RP2040-powered module.

Macro pad

A macro pad can be a very useful addition to a computer setup, enabling you to easily trigger custom keyboard shortcuts and sequences with the press of a single key.

There are some RP2040/Pico-based macro pad kits available from the likes of Pimoroni and Adafruit. Or you can build your own, like this nine-key example made using a Raspberry Pi Pico, an Arduino Nano R3, some Gateron switches, and a few keycaps. Programmed in CircuitPython, it enables you to record macros to trigger with each key.

Alternatively, you can even build a full keyboard powered by Pico, such as with the pi40 kit.

[Open source section](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

**source/v2-b-projects/001/01 — Raspberry Pi Pico projects** (cosine distance 0.3021)

Section: News

All news Search the archive RSS feed

To inspire you this #MakerMonday, we’re showcasing just a few of the best Raspberry Pi Pico projects around — from information dashboards, IoT sensors, and LED lighting to robots, drones, musical instruments, and wearables.

If you need a tiny, low-cost microcontroller board with ultra-low power drain to embed in a project, Raspberry Pi Pico is ideal. It comes in several flavours, depending on how much processing power you need and whether you require wireless connectivity. All models feature a couple of bonus features: analogue inputs and PIO (programmable input/output) state machines that can handle some tasks in the background.

[Open source section](https://www.raspberrypi.com/news/raspberry-pi-pico-projects/)

**source/v2-b-neopixel-power/002/02 — Powering NeoPixels** (cosine distance 0.4222)

Section: Powering NeoPixels

**Make sure you** <u><b>only</b></u> **use NiMH cells in this configuration.** Four alkaline cells (the disposable type) will output 6V total — that’s too high for some NeoPixels, and definitely too much for the microcontroller!

USB power banks can sometimes be used a couple of ways…

- Powering a microcontroller board through its USB port, tapping power for the NeoPixels from the board’s 5V or VIN pin.
- Dissecting a USB cable to provide 5V directly to the pixels.

Many USB power banks **shut off automatically** when current draw is low (e.g. few or no pixels lit), so this requires experimentation and isn’t ideal for all situations.

A [_buck converter_](https://www.adafruit.com/product/1385) can efficiently step a higher DC voltage down to 5V for NeoPixels and microcontrollers … for example if you have a 12V power source, like a car battery.

Different converters have&nbsp;a specific input voltage range and output maximum current, so check specifications carefully.

**Battery-operated LED project planning is discussed in greater detail in** [**Battery Power for LED Pixels and Strips**](http://learn.adafruit.com/battery-power-for-led-pixels-and-strips/overview) **.** For most non-portable “desktop” projects, a [5V DC switching power supply](http://www.adafruit.com/products/276 "Link: http://www.adafruit.com/products/276") is ideal. This small 2 Amp supply is good for a a meter or so of NeoPixel strip. We’ll explain larger projects in a moment.

**Be extremely cautious with bench power supplies.** Some — even reputable, well-regarded brands — can produce a large voltage spike when initially switched on, instantly destroying your NeoPixels!

If you use a bench supply, do not connect NeoPixels directly. Turn on the power supply first, let the voltage stabilize, _then_ connect the pixels (GND first).![leds_benchsupply.jpg](https://cdn-learn.adafruit.com/assets/assets/000/010/717/medium640/leds_benchsupply.jpg?1377914862)

[Open source section](https://learn.adafruit.com/adafruit-neopixel-uberguide/powering-neopixels)

**source/v2-b-neopixel-power/009/01 — Powering NeoPixels** (cosine distance 0.4274)

Section: Related Guides

## Related Guides

- [LED Festival Coat with Mapping and WLED ](https://learn.adafruit.com/led-festival-coat-with-mapping-and-wled.md)
- [Jellyfish Umbrella with easy WLED WiFi Control](https://learn.adafruit.com/jellyfish-umbrella-with-easy-wled-wifi-control.md)
- [Polka Dot Electro-Swing Dress with NeoPixels](https://learn.adafruit.com/polka-dot-dress-with-neopixels.md)
- [Sparkle Motion Skirt with 2D Mapping](https://learn.adafruit.com/sparkle-motion-skirt-with-2d-mapping.md)
- [Dragon Kite Poi with Animated Lights and WLED](https://learn.adafruit.com/dragon-kite-poi-with-animated-lights-and-wled.md)
- [3D Printed Daft Punk Helmet with Bluetooth ](https://learn.adafruit.com/3d-printed-daft-punk-helmet-with-bluetooth.md)
- [Traffic Light Conference Badge](https://learn.adafruit.com/traffic-light-conference-badge.md)
- [3D Printed Battery Tester](https://learn.adafruit.com/3d-printed-battery-tester.md)
- [Tent Lantern](https://learn.adafruit.com/tent-lantern.md)
- [LED Noodle Holiday Tree](https://learn.adafruit.com/led-noodle-tree.md)
- [Zelda LED UltraHand](https://learn.adafruit.com/ultrahand.md)
- [Bo-Katan LED Headband](https://learn.adafruit.com/led-headband.md)
- [UV Brush Cleaner](https://learn.adafruit.com/uv-brush-cleaner.md)
- [Glowing Birthday Number Crown](https://learn.adafruit.com/glowing-birthday-number-crown.md)
- [Creating Custom LED Animations](https://learn.adafruit.com/creating-custom-led-animations.md)

[Open source section](https://learn.adafruit.com/adafruit-neopixel-uberguide/powering-neopixels)

**source/v2-b-pir/005/01 — PIR Motion Sensor** (cosine distance 0.4385)

Section: Related Guides

## Related Guides

- [PyPortal MQTT Sensor Node/Control Pad for Home Assistant](https://learn.adafruit.com/pyportal-mqtt-sensor-node-control-pad-home-assistant.md)
- [Magic Mirror with Glowing Secret Messages](https://learn.adafruit.com/magic-mirror-with-glowing-secret-messages.md)
- [IoT Bird Feeder with Camera](https://learn.adafruit.com/iot-window-bird-feeder-with-camera.md)
- [Motion Gift Box](https://learn.adafruit.com/motion-gift-box.md)
- [Feather-based Hue lighting controller](https://learn.adafruit.com/feather-hue-lighting-controller.md)
- [Getting Started with Raspberry Pi Pico and CircuitPython](https://learn.adafruit.com/getting-started-with-raspberry-pi-pico-circuitpython.md)
- [HalloWing Jump Scare Trap](https://learn.adafruit.com/hallowing-jump-scare-trap.md)
- [Mini Smart Home with Huzzah, HASSio and Crickit](https://learn.adafruit.com/mini-smart-home-with-esp8266-huzzah-feather-raspberry-pi-hassio-crickit.md)
- [No-Code Room Occupancy Status ](https://learn.adafruit.com/no-code-room-occupancy-status.md)
- [Adafruit IO Home: Security ](https://learn.adafruit.com/adafruit-io-home-security.md)
- [Using ItsaSNAP for HomeKit PIR Motion Detection](https://learn.adafruit.com/itsasnap-homekit-pir-motion-detection.md)
- [HalloWing Interactive Cat Toy](https://learn.adafruit.com/hallowing-cat-toy.md)
- [No-Code WipperSnapper Summoning Horn](https://learn.adafruit.com/adafruit-io-wippersnapper-summoning-horn.md)
- [Fog Machine with Motion Sensor and Adafruit IO](https://learn.adafruit.com/fog-machine-remote-trigger.md)
- [HalloWing All-Seeing Skull](https://learn.adafruit.com/hallowing-all-seeing-skull.md)

[Open source section](https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/overview)

**source/v2-b-pir/002/02 — PIR Motion Sensor** (cosine distance 0.4491)

Section: Overview

For many basic projects or products that need to detect when a person has left or entered the area, or has approached, PIR sensors are great. They are low power and low cost, pretty rugged, have a wide lens range, and are easy to interface with. Note that PIRs won't tell you how many people are around or how close they are to the sensor, the lens is often fixed to a certain sweep and distance (although it can be hacked somewhere) and they are also sometimes set off by housepets. Experimentation is key!## Some Basic Stats

These stats are for the PIR sensor in the Adafruit shop which is very much [like the Parallax one](http://www.parallax.com/Store/Sensors/ObjectDetection/tabid/176/ProductID/83/List/0/Default.aspx?SortField=ProductName,ProductName) . Nearly all PIRs will have slightly different specifications, although they all pretty much work the same. If there's a datasheet, you'll want to refer to it

- **Size:** Rectangular
- **Output:** Digital pulse high (3V) when triggered (motion detected) digital low when idle (no motion detected). Pulse lengths are determined by resistors and capacitors on the PCB and differ from sensor to sensor.
- **Sensitivity range:** up to 20 feet (6 meters) 110° x 70° detection range
- **Power supply:** 5V-12V input voltage for most modules (they have a 3.3V regulator), but 5V is ideal in case the regulator has different specs
- **[BIS0001 Datasheet](http://learn.adafruit.com/system/assets/assets/000/010/133/original/BISS0001.pdf)** (the decoder chip used)
- **[RE200B datasheet](http://learn.adafruit.com/system/assets/assets/000/010/134/original/RE200B.pdf)** (most likely the PIR sensing element used)
- **[NL11NH datasheet](http://learn.adafruit.com/system/assets/assets/000/010/135/original/NL11NH.pdf)** (equivalent lens used)
- **[Parallax Datasheet on their version of the sensor](http://learn.adafruit.com/system/assets/assets/000/010/136/original/PIRSensor-V1.2.pdf "Link: http://learn.adafruit.com/system/assets/assets/000/010/136/original/PIRSensor-V1.2.pdf")**

More links!

- [A great page on PIR sensors from GLOLAB \\](http://www.glolab.com/pirparts/infrared.html "Link: http://www.glolab.com/pirparts/infrared.html")

- [Next Page](https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/how-pirs-work.md)

[Open source section](https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/overview)

## framebuffer

For a Pico display project, how much RAM does a 320 by 240 RGB565 framebuffer need? Is flash the same as SRAM and what else uses memory?

### Retrieved card passages

**card/F13/01 — Pico 2 resources and their practical meaning** (cosine distance 0.1927)

Section: board_facts

Source facts: Pico 2 uses RP2350 with a choice of dual Arm Cortex-M33 or dual Hazard3 RISC-V execution, up to 150 MHz, 520 KB SRAM, and 4 MB flash. These are alternative CPU architectures, not four simultaneously usable application cores. Pico 2 W adds 2.4 GHz wireless. Presoldered-header versions are separate offers. The original Pico and Pico 2 non-wireless layouts share a pinout; physical pin compatibility does not mean any existing binary can be copied unchanged. Pico SDK board selection sets the intended platform.

Advisor interpretation: Use the extra SRAM when a measured embedded workload needs it: display framebuffers, sampling buffers and runtime objects compete for it. More flash helps store code and assets, but it is not the same resource. For example, a user-reported 350 KB total live SRAM requirement exceeds original Pico's 264 KB and can justify evaluating Pico 2. Still check stack, heap and driver overhead in the actual build. An LED and button lesson does not establish that extra RAM is necessary; headers, firmware support and the saved offer may be the deciding factors.

Questions to clarify: Is the memory figure total runtime use, a framebuffer alone, a file size, or a guessed requirement?

Limitations: No board-specific test was performed here; do not promise a particular free heap or throughput from the headline specification.

**card/S03/01 — C/C++ target selection and memory-aware porting** (cosine distance 0.216)

Section: software_compatibility

Source facts: The Pico SDK uses PICO_BOARD and PICO_PLATFORM to select a target. Official examples state that most apply to RP2040 and RP2350, while chip-specific and wireless examples have narrower applicability. PICO_BOARD=pico2 selects RP2350; the examples also document a distinct RP2350 RISC-V platform. A shared project name or pinout is therefore not proof that an arbitrary existing RP2040 binary will run on Pico 2.

Advisor interpretation: For a working C++ controller, collect the SDK version, CMake target, dependency versions, any direct register access, PIO programs and available source before recommending migration. Keep its working RP2040 build as the baseline. A sensible port sequence is to build an official blink for the target, rebuild the project against a supporting SDK in a separate build directory, then check the actual sensor/driver behaviour. This is proportionate port validation, not a claim of universal compatibility. Consult the build's memory usage and runtime allocation when extra SRAM motivates the change. A 320 by 240 RGB565 framebuffer uses 153,600 bytes before other state; double buffering uses 307,200 bytes. These arithmetic examples explain why a graphics task can need more RAM even though its saved image file is small.

Questions to clarify: Do you have source and a reproducible build, and which hardware-specific libraries or memory requirement motivates changing boards?

Limitations: No project binary, source build or physical test was supplied. More SRAM does not prove faster SPI refresh, higher FPS or a successful port.

**card/F12/01 — Pico and Pico W first-generation hardware** (cosine distance 0.2296)

Section: board_facts

Source facts: Original Pico and Pico H use RP2040: two Cortex-M0+ cores up to 133 MHz, 264 KB SRAM, and 2 MB onboard flash. The board exposes 26 multifunction GPIO, including three analogue inputs; functions overlap across pins and must be assigned using the pinout. SRAM is working memory and flash stores firmware/files. Pico W and WH add single-band 2.4 GHz Wi-Fi and Bluetooth hardware. H denotes presoldered headers; W alone does not. On non-wireless Pico the onboard LED connects to GP25; on W it is connected through the radio chip.

Advisor interpretation: For an established RP2040 lesson or known-good controller, this is still a relevant hardware family; choosing a newer board is not automatically better than retaining a supported build. A first LED program does not need Wi-Fi. An online weather fetch does. Select the exact MicroPython board image and the lesson's required driver, and use an appropriate onboard-LED abstraction instead of blindly copying a GP25 example onto a wireless board. Read the external device's signal and supply requirements independently: GPIO is a control interface, not motor power.

Questions to clarify: Does the example specifically target Pico, Pico W, or an RP2040 accessory library?

Limitations: Headline SRAM is not wholly available as a Python heap; radio hardware does not establish Bluetooth support in every runtime.

**card/C01/01 — A Pico peripheral cannot replace a required Linux host** (cosine distance 0.2752)

Section: constraints

Source facts: Official Pico documentation says these microcontrollers are flashed with firmware and do not run Linux. Having Wi-Fi, USB, more flash or 520 KB SRAM does not change that execution environment. Raspberry Pi computer setup instead includes an operating-system image and appropriate storage/power.

Advisor interpretation: When a requirement names a Linux desktop, Chromium, Home Assistant OS or a conventional Linux camera application, reject Pico for that hosting role. Explain the constraint in the user's project: a Pico can switch a motor driver or report soil readings, while a separate compatible host runs the browser or automation server. Do not buy a second device reflexively; a small offline watering controller or firmware weather display may already accomplish the job without any Linux dependency. Ask whether a named software requirement is fixed or whether an embedded implementation is acceptable. If it is fixed, carry it through later budget comparisons rather than suggesting a cheaper microcontroller that cannot execute it. If the user changes the requirement to local sensors and simple rules, reevaluate the runtime before selecting the board.

Questions to clarify: Is the Linux application essential, or is the intended behaviour what matters?

Limitations: This device-class exclusion is not a current installation guide for Home Assistant or a benchmark for a particular Linux Pi. Consult the selected host application's own requirements.

**card/F01/01 — Linux computer or Pico microcontroller** (cosine distance 0.3003)

Section: board_facts

Source facts: Raspberry Pi computer families run operating systems; a Pico is a microcontroller board programmed with firmware stored in onboard flash. The Pico series does not run Linux. MicroPython and C/C++ are documented programming routes. A laptop can edit and upload a Pico program, then the board can perform its dedicated task from an appropriate power supply without that laptop remaining connected. GPIO, ADC, PWM, I2C and SPI support common lessons involving buttons, lights and sensors.

Advisor interpretation: Begin with the job and existing software. A blinking LED, moisture reading, or timed pump command does not itself call for a Linux desktop. Conversely, a browser dashboard rendered by Chromium, a normal Linux Python package stack, or a Linux camera detector needs a computer platform. A Pico can be a peripheral controller alongside that computer. This division is an advisor design inference from the documented runtimes, not a claim that every project needs two boards. Account separately for the controller, load interface, sensors and power. A board-level USB connector supplies a development connection, not every interface required by the finished project.

Questions to clarify: Will the board execute a named Linux application, or read inputs and run a small control program?

Limitations: Device-class suitability does not establish accessory compatibility, software performance, timing guarantees or complete cost.

**card/T01/01 — Choose the runtime and development path before the board price** (cosine distance 0.3152)

Section: tradeoffs

Source facts: MicroPython on Pico supplies embedded hardware interfaces and a REPL; a Linux Pi runs an operating system and its supported applications. The C/C++ SDK compiles firmware for a selected board. These are distinct ways of building a project, even when all examples use Python-like syntax or Raspberry Pi branding.

Advisor interpretation: Ask what the hobbyist wants to learn as well as what the finished object does. For learning circuits, start with an onboard blink, then one resistor-limited external LED, then a button or sensor. MicroPython lets the learner change timing and inspect inputs interactively. For an existing C++ motor controller, staying with its proven runtime may matter more than changing to the latest board. A weather screen can run firmware if its display and API client fit; a browser-based kiosk needs Linux. A two-board robot is an option when a Linux camera application and separate motor-control firmware have different needs. This is an inferred project architecture, not a universal requirement. Clarify whether budget is for a board or the complete device before narrowing offers.

Questions to clarify: What will run on the board, what hardware does it connect to, and are you learning electronics or reproducing a specific existing project?

Limitations: An inexpensive controller can still need an expensive display, motor driver, enclosure or power system.

### Retrieved source passages

**source/v2-b-pico-series/001/01 — Pico microcontroller boards** (cosine distance 0.275)

Section: Pico microcontroller boards

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html)

**source/v2-b-examples/014/01 — pico-examples README** (cosine distance 0.2761)

Section: Raspberry Pi Pico SDK Examples / Getting started / Flash

App Description

cache_perfctr Read and clear the cache performance counters. Show how they are affected by different types of flash reads.

nuke Obliterate the contents of flash. An example of a NO_FLASH binary (UF2 loaded directly into SRAM and runs in-place there). A useful utility to drag and drop onto your Pico if the need arises.

program Erase a flash sector, program one flash page, and read back the data.

xip_stream Stream data using the XIP stream hardware, which allows data to be DMA'd in the background whilst executing code from flash.

ssi_dma DMA directly from the flash interface (continuous SCK clocking) for maximum bulk read performance.

runtime_flash_permissions Demonstrates adding partitions at runtime to change the flash permissions.

partition_info Extract and enumerate partition information (address ranges, permissions, IDs, and names) from the partition table.

[Open source section](https://github.com/raspberrypi/pico-examples/blob/master/README.md)

**source/v2-b-circuitpython-pico2/001/01 — CircuitPython for Pico 2** (cosine distance 0.2769)

Section: Pico 2 by Raspberry Pi

Raspberry Pi Pico 2 is Raspberry Pi Foundation’s update to their popular RP2040-based Pico board, now built on RP2350: their new high-performance, secure microcontroller. With a higher core clock speed, double the on-chip SRAM (512KB), double the on-board flash memory (4MB!), more powerful Arm M33 cores, new security and low-power features, and upgraded interfacing capabilities, the Raspberry Pi Pico 2 delivers a significant performance and feature boost while retaining hardware and software compatibility with earlier members of the Raspberry Pi Pico series.

The unique dual-core, dual-architecture capability of RP2350 allows users to choose between a pair of industry-standard Arm Cortex-M33 cores and a pair of open-hardware Hazard3 RISC-V cores. You can use either Arm or RISC-V cores, so this is a great way to dabble in RISC-V development with an affordable board that has lots of peripherals. The M33 has an FPU, and is ‘basically’ 2x as fast as the M0+ of the RP2040 when we speed-tested it.

Not only is the Pico 2 twice as fast, it has twice as much RAM, 520KB compared to 264KB. The Pico also has twice as much FLASH memory, 4MB instead of 2MB, which will make it a much better board for CircuitPython usage where the internal memory is used to store files. There’s also one more PIO blocks (3 blocks with 4 state machines apiece, rather than 2) so you can do even more pin twiddling at once. For folks who want to use the RP2350 to generate high frequency output signals like DVI display output, you can use the HSTX (high speed transmission) peripheral rather than PIO.

[Open source section](https://circuitpython.org/board/raspberry_pi_pico2/)

**source/v2-b-examples/031/01 — pico-examples README** (cosine distance 0.2913)

Section: Raspberry Pi Pico SDK Examples / Getting started / SHA-256 (RP235x Only)

App Description

hello_sha256 Demonstrates how to use the pico_sha256 library to calculate a checksum using the hardware in RP2350.

mbedtls_sha256 Demonstrates using the SHA-256 hardware acceleration in MbedTLS.

[Open source section](https://github.com/raspberrypi/pico-examples/blob/master/README.md)

**source/v2-b-examples/002/01 — pico-examples README** (cosine distance 0.2956)

Section: Raspberry Pi Pico SDK Examples / Getting started / Notes on different boards and platforms (RP2040 / RP2350)

The majority of examples are applicable to both RP2040 and RP2350 based boards, however certain examples that use chip-specific functionality will only build on that platform. Similarly, Wi-Fi and Bluetooth examples will only build on a board that includes Wi-Fi and Bluetooth support.

Platform and board information are passed to the CMake build via the PICO_PLATFORM and PICO_BOARD variables.

By default, the Pico SDK targets builds for RP2040 (PICO_PLATFORM=rp2040). To build for RP2350 instead, pass -DPICO_PLATFORM=rp2350 to CMake (or -DPICO_PLATFORM=rp2350-riscv for RISC-V). Alternatively, in many cases, you can rely on the board configuration to set the platform for you. For example, passing -DPICO_BOARD=pico2 will automatically select PICO_PLATFORM=rp2350.

For more information see the "Platform and Board Configuration" chapter of the Raspberry Pi Pico-series C/C++ SDK book.

Information on which examples are not being built is displayed during the CMake configuration step.

[Open source section](https://github.com/raspberrypi/pico-examples/blob/master/README.md)

**source/v2-b-pico-series/004/01 — Pico microcontroller boards** (cosine distance 0.2969)

Section: Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Key features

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

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features)

### Retrieved linked_source passages

**source/v2-b-pico-series/001/01 — Pico microcontroller boards** (cosine distance 0.275)

Section: Pico microcontroller boards

Raspberry Pi Pico is a development board that uses Raspberry Pi microcontrollers (RP2040 or RP2350). A Raspberry Pi Pico is programmed using MicroPython, C, or C++ and, unlike other Raspberry Pi devices, doesn’t run Linux or support removable storage. Instead, Raspberry Pi Pico is programmed by flashing binaries to the on-board flash memory.

There are two generations of the Raspberry Pi Pico series:

Raspberry Pi Pico (Pico 1)

Raspberry Pi Pico 2

Each generation is available in four variants, which differ based on:

Wireless connectivity. Variants that include the W suffix in the name include Wi-Fi and Bluetooth.

Presoldered headers. Variants are available either as castellated modules (for direct soldering) or with presoldered pin headers.

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html)

**source/v2-b-pico-series/004/01 — Pico microcontroller boards** (cosine distance 0.2969)

Section: Pico microcontroller boards / Raspberry Pi Pico / Non-wireless Raspberry Pi Pico boards / Key features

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

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html#key-features)

**source/v2-b-examples/014/01 — pico-examples README** (cosine distance 0.2761)

Section: Raspberry Pi Pico SDK Examples / Getting started / Flash

App Description

cache_perfctr Read and clear the cache performance counters. Show how they are affected by different types of flash reads.

nuke Obliterate the contents of flash. An example of a NO_FLASH binary (UF2 loaded directly into SRAM and runs in-place there). A useful utility to drag and drop onto your Pico if the need arises.

program Erase a flash sector, program one flash page, and read back the data.

xip_stream Stream data using the XIP stream hardware, which allows data to be DMA'd in the background whilst executing code from flash.

ssi_dma DMA directly from the flash interface (continuous SCK clocking) for maximum bulk read performance.

runtime_flash_permissions Demonstrates adding partitions at runtime to change the flash permissions.

partition_info Extract and enumerate partition information (address ranges, permissions, IDs, and names) from the partition table.

[Open source section](https://github.com/raspberrypi/pico-examples/blob/master/README.md)

**source/v2-b-examples/031/01 — pico-examples README** (cosine distance 0.2913)

Section: Raspberry Pi Pico SDK Examples / Getting started / SHA-256 (RP235x Only)

App Description

hello_sha256 Demonstrates how to use the pico_sha256 library to calculate a checksum using the hardware in RP2350.

mbedtls_sha256 Demonstrates using the SHA-256 hardware acceleration in MbedTLS.

[Open source section](https://github.com/raspberrypi/pico-examples/blob/master/README.md)

**source/v2-b-framebuf/003/01 — framebuf — frame buffer manipulation** (cosine distance 0.3744)

Section: framebuf — frame buffer manipulation / class FrameBuffer

The FrameBuffer class provides a pixel buffer which can be drawn upon with pixels, lines, rectangles, ellipses, polygons, text and even other FrameBuffers. It is useful when generating output for displays.

For example:

import framebuf # FrameBuffer needs 2 bytes for every RGB565 pixel fbuf = framebuf.FrameBuffer(bytearray(100 * 10 * 2), 100, 10, framebuf.RGB565) fbuf.fill(0) fbuf.text('MicroPython!', 0, 0, 0xffff) fbuf.hline(0, 9, 96, 0xffff)

[Open source section](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html)

**source/v2-b-framebuf/008/01 — framebuf — frame buffer manipulation** (cosine distance 0.3784)

Section: framebuf — frame buffer manipulation / Constants

framebuf.MONO_VLSB

Monochrome (1-bit) color format This defines a mapping where the bits in a byte are vertically mapped with bit 0 being nearest the top of the screen. Consequently each byte occupies 8 vertical pixels. Subsequent bytes appear at successive horizontal locations until the rightmost edge is reached. Further bytes are rendered at locations starting at the leftmost edge, 8 pixels lower.

framebuf.MONO_HLSB

Monochrome (1-bit) color format This defines a mapping where the bits in a byte are horizontally mapped. Each byte occupies 8 horizontal pixels with bit 7 being the leftmost. Subsequent bytes appear at successive horizontal locations until the rightmost edge is reached. Further bytes are rendered on the next row, one pixel lower.

framebuf.MONO_HMSB

Monochrome (1-bit) color format This defines a mapping where the bits in a byte are horizontally mapped. Each byte occupies 8 horizontal pixels with bit 0 being the leftmost. Subsequent bytes appear at successive horizontal locations until the rightmost edge is reached. Further bytes are rendered on the next row, one pixel lower.

framebuf.RGB565

Red Green Blue (16-bit, 5+6+5) color format

framebuf.GS2_HMSB

Grayscale (2-bit) color format

framebuf.GS4_HMSB

Grayscale (4-bit) color format

framebuf.GS8

Grayscale (8-bit) color format

Versions and Downloads latest Versions v1.4.4 v1.4.5 v1.4.6 v1.5 v1.5.1 v1.5.2 v1.6 v1.7 v1.8 v1.8.1 v1.8.2 v1.8.3 v1.8.4 v1.8.5 v1.8.6 v1.8.7 v1.9 v1.9.1 v1.9.2 v1.9.3 v1.9.4 v1.10 v1.11 v1.12 v1.13 v1.14 v1.15 v1.16 v1.17 v1.18 v1.19.1 v1.20.0 v1.21.0 v1.22.0 v1.23.0 v1.24.0 v1.25.0 v1.26.0 v1.27.0 v1.28.0 v1.29.0 latest Downloads PDF External links micropython.org GitHub

[Open source section](https://www.micropython.org/resources/docs/en/latest/library/framebuf.html)

**source/v2-b-c-sdk/003/01 — The C/C++ SDK** (cosine distance 0.3111)

Section: The C/C++ SDK / Your First Binaries / Blink an LED

The first program anyone writes when using a new microcontroller is to blink an LED on and off. The Raspberry Pi Pico boards come with a single LED on-board. The LED is connected to GP25 on the board’s microcontroller for Pico and Pico 2, and WL_GPIO0 on the Infineon 43439 wireless chip for Pico W and Pico 2 W.

Your browser does not support the video tag.

You can blink this on and off by,

Download the Blink UF2 file. This file supports all Pico variants.

Push and hold the BOOTSEL button and plug your Pico into the USB port of your Raspberry Pi or other computer.

It mounts as a Mass Storage Device called RPI-RP2 (Pico) or RP2350 (Pico 2).

Drag and drop the Blink UF2 binary onto the RPI-RP2 volume. Pico reboots.

If it works, the on-board LED blinks.

You can see the code for writing your own blink program on Github.

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html#blink-an-led)

**source/v2-b-c-sdk/002/01 — The C/C++ SDK** (cosine distance 0.3399)

Section: The C/C++ SDK / Raspberry Pi Pico C/C++ SDK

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

[Open source section](https://www.raspberrypi.com/documentation/microcontrollers/c_sdk.html#raspberry-pi-pico-cc-sdk)

## camera

I want garden time lapse on a Pi Zero 2 W or Pi 4. Which camera cable and current Python library should I use if an old guide uses raspistill?

### Retrieved card passages

**card/P08/01 — Linux Pi camera capture project** (cosine distance 0.2879)

Section: reference_projects

Source facts: Current Raspberry Pi camera software uses libcamera and rpicam-apps. The basic applications include preview, JPEG/still capture, video and raw-frame capture. Picamera2 supplies a Python API over the modern stack. Supported official sensors include Camera Modules 1, 2 and 3, HQ, Global Shutter and AI Camera; their intended capture behavior differs. Official camera modules have a standard 15-pin connector. Pi 4 and earlier flagship boards use a standard 15-pin camera connector, while Pi 5, Zero boards and Compute Module IO boards use a mini 22-pin connector. The latter need the corresponding standard-to-mini camera cable.

**card/P08/02 — Linux Pi camera capture project** (cosine distance 0.2923)

Section: reference_projects

Advisor interpretation: Project example: an owned Pi 4 4 GB taking one daylight photo every ten minutes for a plant-growth record. Reuse the Pi 4 as the first candidate because capture frequency and the absence of AI do not establish a need for a new CPU or more RAM. Required items are a supported camera with the appropriate lens, correct cable, camera mounting, Pi power, boot media with space for retained images and an access method for setup/download. An HQ camera additionally requires a suitable lens; a camera with an integrated lens does not automatically need that extra purchase. Choose field of view, focus distance and lighting before a camera SKU. A NoIR option is not itself night illumination.

Use a supported current Raspberry Pi OS image. Power off before connecting the ribbon, insert it in the board's camera connector with the documented orientation, and restart. Verify a preview or one JPEG with rpicam before adding scheduling. For example, the official basic still command is rpicam-jpeg --output test.jpg. Use the documented no-preview option for a headless run. Once a test photo has the required focus/exposure, implement interval capture through the selected application's scheduling approach or Picamera2, with filenames that preserve each image. Estimate storage from a sample JPEG and the planned number of captures; RAW files need a separate estimate.

The software plan changes for continuous recording or image inference: ask about resolution, frame rate, encoding, model and concurrent streams before deciding CPU/RAM or an accelerator. A connector match and successful still do not establish video or AI throughput.

Questions to clarify: Which exact camera/lens, focus distance, lighting, capture interval or frame rate, retention and processing steps are required?

Limitations: Exact camera accessory prices and mounting compatibility are not in the board catalog. No FPS, inference latency, battery endurance or image-size measurement is supplied.

**card/S04/01 — Old camera tutorials may use an unsupported stack** (cosine distance 0.308)

Section: software_compatibility

Source facts: The legacy Raspberry Pi camera stack consists of raspistill, raspivid and the original Picamera Python library. Current official documentation marks it unsupported and limits its camera coverage to Module 1, Module 2 and HQ, with no support for newer modules. Since Bookworm, the supported capture application names are rpicam-*. rpicam-still emulates many old still-capture features but is not an assurance that every old option works. Picamera2 is the modern Python replacement and its maintainers recommend distro APT packages to keep it matched to the underlying libcamera libraries.

Advisor interpretation: Preserve the useful project idea from an old tutorial, then replace its software path deliberately. First identify the camera model and current OS release. Establish one image with the supported rpicam command, then port interval timing, file naming and processing separately. An import picamera script needs an API migration; renaming the executable does not convert that Python code. Legacy annotations, rotation and other features can differ, so check each feature actually used rather than assume command-for-command equivalence. Use current documentation for package presence: the general camera guide and the Picamera2 README differ in how they describe inclusion on Lite images. Install the appropriate documented package if it is missing.

Questions to clarify: Does the tutorial use shell commands, original Picamera imports or special image effects, and which parts does your project need?

Limitations: The corpus does not include a tested migration of the user's script. Package inclusion can vary by image version; no automatic compatibility with a newly purchased camera is implied.

**card/F03/01 — Raspberry Pi 4 memory and connections** (cosine distance 0.3461)

Section: board_facts

Source facts: Pi 4 Model B has a quad-core 64-bit Cortex-A72, dual-band 802.11ac Wi-Fi, Bluetooth 5.0, true Gigabit Ethernet, two USB 3 ports, two USB 2 ports and a fitted 40-pin GPIO header. Its display outputs are micro-HDMI. It has separate two-lane CSI camera and DSI display ports, microSD storage and a four-pole audio/composite connector. The saved manufacturer specification states 1.8 GHz and lists 1, 2, 3, 4 and 8 GB RAM; only 1/2/4/8 GB offers occur in this retailer snapshot. It lists HEVC 4K60 decode, H.264 1080p60 decode and 1080p30 encode.

Advisor interpretation: For a modest Python desktop, 4 GB is a defensible starting selection when the user describes light browsing and a few applications; that is an advisor judgment rather than a measured tab limit. Reuse a working Pi 4 for still-image capture or a supported small service before paying for an upgrade without a workload reason. Required desktop items are a suitable 5 V/3 A USB-C supply, boot storage, a micro-HDMI cable, powered display and input devices. Choose a Pi 4 enclosure and any needed cooling around the actual installation. A larger SD card increases storage, not RAM.

Questions to clarify: Is this desktop work, a headless service or media capture, and which accessories are already owned?

Limitations: The captured manufacturer clock specification does not establish the configured clock or firmware of every older owned Pi 4. No 3 GB retailer offer or present stock is inferred.

**card/P01/01 — A local Home Assistant hub for lights, motion and door sensors** (cosine distance 0.351)

Section: reference_projects

Source facts: The Home Assistant OS installation path for Raspberry Pi specifies Pi 4 or Pi 5 with at least 2 GB RAM, a microSD card of at least 32 GB (A2 preferred), a card reader and suitable power. Ethernet is required during installation and recommended afterward. Home Assistant OS is the recommended installation type for most people and manages the host environment and apps; Container requires maintaining a separate host and container environment. ZHA connects compatible Zigbee devices through a supported coordinator, normally a USB radio. The Pi's Wi-Fi or Bluetooth does not replace that coordinator. Recorder stores entity state changes and events; its history retention and filters affect the amount of data written. Recorder's default history retention is ten days.

Advisor interpretation: For a beginner automating hallway lights and logging door openings, establish the actual device models, whether an existing bridge will stay in use, and whether cameras, local voice or other servers share the computer. A dedicated Pi 4 4 GB is a reasonable starting selection if already owned or the suitable available offer; the extra RAM is our headroom/availability judgment, not Home Assistant's minimum or a promise of a device count. Use Imager's Home Assistant OS image matching Pi 4 or Pi 5, write the boot card, attach Ethernet and power, then open homeassistant.local:8123 from the same LAN and finish onboarding. Add the relevant integration; for direct Zigbee, attach the coordinator and complete ZHA setup before pairing a sensor and testing one automation. Use a USB extension and USB 2 port for the radio, separated from USB 3 equipment as ZHA recommends. Choose history retention intentionally instead of assuming RAM makes long histories free. Keep an existing usable Pi before buying larger memory solely because the user is new.

Questions to clarify: Which lights/sensors and bridge or radio do you own, how much history matters, and will camera or voice processing run on this same machine?

**card/F05/01 — Original Zero and Zero W are different from Zero 2 W** (cosine distance 0.3716)

Section: board_facts

Source facts: The original Raspberry Pi Zero and Zero W use a 1 GHz single-core processor and 512 MB RAM. Zero W adds 2.4 GHz Wi-Fi and Bluetooth; the non-W Zero has no onboard wireless. Their BCM2835 generation uses 32-bit ARM instructions. Zero 2 W is a distinct quad-core 64-bit design with the same 512 MB capacity, so the names do not identify interchangeable software targets. Zero-family display output is mini-HDMI; USB data and power use separate micro-USB connectors. The saved non-wireless Zero offer is specifically revision 1.3.

Advisor interpretation: When reusing an original Zero, first inspect the exact board revision and app architecture. A Python source script can still depend on compiled libraries that lack ARMv6 builds. Use a supported 32-bit Raspberry Pi OS image for the original Zero or Zero W, usually Lite for a headless task. A USB Wi-Fi adapter on non-W Zero consumes its only USB data connection and may introduce hub and power costs. A WH/fitted-header offer addresses soldering; it does not add CPU cores, RAM or 5 GHz. For a new compact Linux application, compare Zero 2 W only after checking architecture, actual memory demand and availability.

Questions to clarify: Which exact Zero model and revision is it, and is your software source code or a prebuilt ARM binary?

Limitations: Do not infer fitted headers, camera support on an unspecified early revision, modern browser suitability or equal app performance from the shared form factor.

### Retrieved source passages

**source/v2-c-camera-hardware/006/01 — Camera hardware and cables** (cosine distance 0.2851)

Section: Camera / Install a Raspberry Pi camera / Step 4. Prepare the software

Reconnect your Raspberry Pi device to power and turn it on.

Ensure that your kernel and applications are all up to date by following the instructions on keeping your operating system up to date.

Follow the setup instructions for rpicam-apps.

(Optional) If you want to use the Picamera2 Python library, follow the setup instructions for Picamera2 Python library.

[Open source section](https://www.raspberrypi.com/documentation/accessories/camera.html#step-4-prepare-the-software)

**source/v2-c-zerow/003/01 — Raspberry Pi Zero W** (cosine distance 0.297)

Section: Raspberry Pi Zero W / Getting started

To get started

(not included) you'll need:

MicroSD card with Raspberry Pi OS installed.

Micro USB power supply.

A special Raspberry Pi Zero camera cable, if you want to use a Raspberry Pi camera (the standard cable supplied with Raspberry Pi cameras is not compatible with the smaller Raspberry Pi Zero camera connector). Suitable cables are available at low cost from many Raspberry Pi Approved Resellers, and are supplied with the Raspberry Pi Zero Case.

For a step-by-step guide to getting your Pi up and running, check out our online Getting started guide.

There are loads of projects to get started on with your Raspberry Pi Zero in our learning resources area. A couple of great projects are:

Getting started with soldering

Time lapse camera

[Open source section](https://www.raspberrypi.com/products/raspberry-pi-zero-w/)

**source/v2-c-camera-hardware/003/01 — Camera hardware and cables** (cosine distance 0.3056)

Section: Camera / Install a Raspberry Pi camera / Step 1. Prepare

Warning Cameras are sensitive to static. Earth yourself prior to handling the PCB. If you don’t have an earthing strap, you can touch a sink tap or similar to earth yourself.

To complete this procedure, you need the following items:

A Raspberry Pi board with a camera connector.

A Raspberry Pi camera.

Some cameras might come with a small piece of translucent blue plastic film covering the lens. This is only present to protect the lens during shipping. To remove it, gently peel it off.

The appropriate cable to connect the camera and board.

All Raspberry Pi cameras use the standard, 15-pin connector.

Raspberry Pi flagship models up to and including Raspberry Pi 4 use the standard, 15-pin connector. For these boards, use the Standard-Standard camera cable provided with your camera.

Raspberry Pi 5, all Raspberry Pi Zero models, and Compute Module IO boards use the mini, 22-pin connector. For these boards, use the Standard-Mini camera cable.

Some Compute Module Development Kits come with a Compute Module Camera and Display Adaptor (CMCDA) board, which converts the mini, 22-pin connector on the IO board into a standard, 15-pin connector.

[Open source section](https://www.raspberrypi.com/documentation/accessories/camera.html#step-1-prepare)

**source/v2-c-camera-software/012/01 — Camera software** (cosine distance 0.3143)

Section: Camera software / rpicam-apps / rpicam-still / Create a time lapse video / Stitch images together

When you have a series of time lapse photos, you probably want to combine them into a video. Use ffmpeg to do this on a Raspberry Pi.

First, install ffmpeg:

Copy to Clipboard

$ sudo apt install ffmpeg

Run the following command from the directory that contains the timelapse directory to convert your JPEG files into an mp4 video:

Copy to Clipboard

$ ffmpeg -r 10 -f image2 -pattern_type glob -i 'timelapse/*.jpg' -s 1280x720 -vcodec libx264 timelapse.mp4

The command above uses the following parameters:

-r 10: sets the frame rate (Hz value) to ten frames per second in the output video

-f image2: sets ffmpeg to read from a list of image files specified by a pattern

-pattern_type glob: use wildcard patterns (globbing) to interpret filename input with -i

-i 'timelapse/*.jpg': specifies input files to match JPG files in the timelapse directory

-s 1280x720: scales to 720p

-vcodec libx264 use the software x264 encoder.

timelapse.mp4 The name of the output video file.

For more information about ffmpeg options, run ffmpeg --help in a terminal.

[Open source section](https://www.raspberrypi.com/documentation/computers/camera_software.html#stitch-images-together)

**source/v2-c-os/056/01 — Raspberry Pi OS** (cosine distance 0.3176)

Section: Raspberry Pi OS / Use GPIO from Python

Using the GPIO Zero library makes it easy to control GPIO devices with Python. The library is comprehensively documented at gpiozero.readthedocs.io.

For information about GPIO hardware, see GPIO hardware.

[Open source section](https://www.raspberrypi.com/documentation/computers/os.html#use-gpio-from-python)

**source/v2-c-camera-software/001/01 — Camera software** (cosine distance 0.3177)

Section: Camera software

This documentation describes how to use supported camera modules with our software tools. All Raspberry Pi cameras can record high-resolution photographs and full HD 1080p video (or better) with our software tools.

Raspberry Pi produces several official camera modules, including:

the original 5-megapixel Camera Module 1 (discontinued)

the 8-megapixel Camera Module 2, with or without an infrared filter

the 12-megapixel Camera Module 3, with both standard and wide lenses, with or without an infrared filter

the 12-megapixel High Quality Camera with CS and M12 mount variants for use with external lenses

the 1.6-megapixel Global Shutter Camera for fast motion photography

the 12-megapixel AI Camera uses the Sony IMX500 imaging sensor to provide low-latency, high-performance AI capabilities to any camera application

For more information about camera hardware, see the camera hardware documentation.

First, install your camera module. Then, follow the guides in this section to put your camera module to use.

Warning

This guide no longer covers the legacy camera stack which was available in Bullseye and earlier Raspberry Pi OS releases. The legacy camera stack, using applications like raspivid, raspistill and the original Picamera (not Picamera2) Python library, has been deprecated for many years, and is now unsupported. If you are using the legacy camera stack, it will only have support for the Camera Module 1, Camera Module 2 and the High Quality Camera, and will never support any newer camera modules. Nothing in this document is applicable to the legacy camera stack.

[Open source section](https://www.raspberrypi.com/documentation/computers/camera_software.html)

### Retrieved linked_source passages

**source/v2-c-camera-hardware/006/01 — Camera hardware and cables** (cosine distance 0.2851)

Section: Camera / Install a Raspberry Pi camera / Step 4. Prepare the software

Reconnect your Raspberry Pi device to power and turn it on.

Ensure that your kernel and applications are all up to date by following the instructions on keeping your operating system up to date.

Follow the setup instructions for rpicam-apps.

(Optional) If you want to use the Picamera2 Python library, follow the setup instructions for Picamera2 Python library.

[Open source section](https://www.raspberrypi.com/documentation/accessories/camera.html#step-4-prepare-the-software)

**source/v2-c-camera-hardware/003/01 — Camera hardware and cables** (cosine distance 0.3056)

Section: Camera / Install a Raspberry Pi camera / Step 1. Prepare

Warning Cameras are sensitive to static. Earth yourself prior to handling the PCB. If you don’t have an earthing strap, you can touch a sink tap or similar to earth yourself.

To complete this procedure, you need the following items:

A Raspberry Pi board with a camera connector.

A Raspberry Pi camera.

Some cameras might come with a small piece of translucent blue plastic film covering the lens. This is only present to protect the lens during shipping. To remove it, gently peel it off.

The appropriate cable to connect the camera and board.

All Raspberry Pi cameras use the standard, 15-pin connector.

Raspberry Pi flagship models up to and including Raspberry Pi 4 use the standard, 15-pin connector. For these boards, use the Standard-Standard camera cable provided with your camera.

Raspberry Pi 5, all Raspberry Pi Zero models, and Compute Module IO boards use the mini, 22-pin connector. For these boards, use the Standard-Mini camera cable.

Some Compute Module Development Kits come with a Compute Module Camera and Display Adaptor (CMCDA) board, which converts the mini, 22-pin connector on the IO board into a standard, 15-pin connector.

[Open source section](https://www.raspberrypi.com/documentation/accessories/camera.html#step-1-prepare)

**source/v2-c-camera-software/012/01 — Camera software** (cosine distance 0.3143)

Section: Camera software / rpicam-apps / rpicam-still / Create a time lapse video / Stitch images together

When you have a series of time lapse photos, you probably want to combine them into a video. Use ffmpeg to do this on a Raspberry Pi.

First, install ffmpeg:

Copy to Clipboard

$ sudo apt install ffmpeg

Run the following command from the directory that contains the timelapse directory to convert your JPEG files into an mp4 video:

Copy to Clipboard

$ ffmpeg -r 10 -f image2 -pattern_type glob -i 'timelapse/*.jpg' -s 1280x720 -vcodec libx264 timelapse.mp4

The command above uses the following parameters:

-r 10: sets the frame rate (Hz value) to ten frames per second in the output video

-f image2: sets ffmpeg to read from a list of image files specified by a pattern

-pattern_type glob: use wildcard patterns (globbing) to interpret filename input with -i

-i 'timelapse/*.jpg': specifies input files to match JPG files in the timelapse directory

-s 1280x720: scales to 720p

-vcodec libx264 use the software x264 encoder.

timelapse.mp4 The name of the output video file.

For more information about ffmpeg options, run ffmpeg --help in a terminal.

[Open source section](https://www.raspberrypi.com/documentation/computers/camera_software.html#stitch-images-together)

**source/v2-c-camera-software/001/01 — Camera software** (cosine distance 0.3177)

Section: Camera software

This documentation describes how to use supported camera modules with our software tools. All Raspberry Pi cameras can record high-resolution photographs and full HD 1080p video (or better) with our software tools.

Raspberry Pi produces several official camera modules, including:

the original 5-megapixel Camera Module 1 (discontinued)

the 8-megapixel Camera Module 2, with or without an infrared filter

the 12-megapixel Camera Module 3, with both standard and wide lenses, with or without an infrared filter

the 12-megapixel High Quality Camera with CS and M12 mount variants for use with external lenses

the 1.6-megapixel Global Shutter Camera for fast motion photography

the 12-megapixel AI Camera uses the Sony IMX500 imaging sensor to provide low-latency, high-performance AI capabilities to any camera application

For more information about camera hardware, see the camera hardware documentation.

First, install your camera module. Then, follow the guides in this section to put your camera module to use.

Warning

This guide no longer covers the legacy camera stack which was available in Bullseye and earlier Raspberry Pi OS releases. The legacy camera stack, using applications like raspivid, raspistill and the original Picamera (not Picamera2) Python library, has been deprecated for many years, and is now unsupported. If you are using the legacy camera stack, it will only have support for the Camera Module 1, Camera Module 2 and the High Quality Camera, and will never support any newer camera modules. Nothing in this document is applicable to the legacy camera stack.

[Open source section](https://www.raspberrypi.com/documentation/computers/camera_software.html)

**source/v2-c-picamera2/002/01 — Picamera2 official repository README** (cosine distance 0.41)

Section: Picamera2 / Installation

Picamera2 is only supported on Raspberry Pi OS Bullseye (or later) images, both 32 and 64-bit. As of September 2022, Picamera2 is pre-installed on Raspberry Pi OS images, but not on Raspberry Pi OS Lite images. It works on all Raspberry Pi boards right down to the Pi Zero, although performance in some areas may be worse on less powerful devices.

Picamera2 is not supported on:

Images based on Buster or earlier releases.

Raspberry Pi OS Legacy images.

Bullseye (or later) images where the legacy camera stack has been re-enabled.

On systems where Picamera2 is supported but not pre-installed, you can install it with

sudo apt install python3-picamera2 --no-install-recommends

to get a slightly reduced installation with fewer of the window system related elements (this would be suitable for installing on a Raspberry Pi OS Lite system), or

sudo apt install python3-picamera2

for a full installation.

Picamera2 can be installed using pip, however, we recommend installing through apt as this guarantees you will get versions of Picamera2 and the underlying libcamera libraries that have been confirmed as working together.

[Open source section](https://github.com/raspberrypi/picamera2)

**source/v2-c-picamera2/001/01 — Picamera2 official repository README** (cosine distance 0.4207)

Section: Picamera2 / Picamera2 is currently available here as a beta release. This means there may still be some issues and bugs which we shall work on fixing, and where users identify particularly useful features we may still consider implementing them. Mostly we shall be working on bugs, stability, support, examples and documentation, as well as keeping up with ongoing libcamera development. There will also be quite a strong presumption against making signficant code changes unless it seems absolutely necessary, especially any that break existing behaviour or APIs.

Picamera2 is the libcamera-based replacement for Picamera which was a Python interface to the Raspberry Pi's legacy camera stack. Picamera2 also presents an easy to use Python API.

You can find documentation here which should help you to get started.

There are also many examples, some further Qt application examples and the automated test suite in the separate picamera2-examples repository.

[Open source section](https://github.com/raspberrypi/picamera2)

**source/v2-c-pi4/001/02 — Raspberry Pi 4 Model B specifications** (cosine distance 0.3713)

Section: Document text

Pi. Find help with installing Raspberry Pi OS on your Raspberry Pi in our online Getting started guide. You can browse basic examples to help you get started with some of the software available in Raspberry Pi OS, find more detail about Raspberry Pi OS, or read information on fundamental Linux usage and commands for navigating the Raspberry Pi and managing its file system and users. Compliance The Raspberry Pi 4 has undergone extensive compliance testing and meets a number of regional and international standards. View and download relevant certificates and conformity documents. The Adopted Trademarks HDMI®, HDMI High-Definition Multimedia Interface, and the HDMI Logo are trademarks or registered trademarks of HDMI Licensing Administrator, Inc. in the United States and other countries. If you require any further information regarding compliance, please contact us at [email protected] Obsolescence Statement Raspberry Pi 4 Model B will remain in production until at least January 2034 Buy Raspberry Pi 4 Model B JavaScript is required to find your local resellers. Please enable JavaScript and refresh the page. Select a model:1GB RAM2GB RAM3GB RAM4GB RAM8GB RAMRegion:Rest of the world Add-ons for your Raspberry Pi 4 Raspberry Pi 4 Desktop Kit Full desktop computer kit - just connect to HDMI display(s) More infoRaspberry Pi 15W USB-C Power Supply Our recommended power supply for Raspberry Pi 4 and Raspberry Pi 400 More infoRaspberry Pi 4 Case Designed by Raspberry Pi for Raspberry Pi 4 More infoMicro HDMI® to HDMI® Cable The official Raspberry Pi micro HDMI to standard HDMI (A/M) cable More infoView all products → Follow us Sign up to newsletter X Threads TikTok YouTube Instagram LinkedIn Facebook About Raspberry Pi News Investor relations Contact us Trademark About us Our Approved Resellers Jobs Accessibility Sustainability Modern slavery statement Site use terms and conditions Acceptable use Cookies Licensing Terms and conditions of sale Privacy Security Verify our bank details For home Raspberry Pi for home Tutorials For

[Open source section](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

**source/v2-c-pi4/001/01 — Raspberry Pi 4 Model B specifications** (cosine distance 0.3972)

Section: Document text

Raspberry Pi 4 Model B specifications – Raspberry PiRaspberry Pi For industry For home Hardware Software Documentation News Forums Foundation Contact ← OverviewBuy now Raspberry Pi 4 Tech Specs ← OverviewBuy now Specifications Broadcom BCM2711, Quad core Cortex-A72 (ARM v8) 64-bit SoC @ 1.8GHz 1GB, 2GB, 3GB, 4GB or 8GB LPDDR4-3200 SDRAM (depending on model) 2.4 GHz and 5.0 GHz IEEE 802.11ac wireless, Bluetooth 5.0, BLE Gigabit Ethernet 2 USB 3.0 ports; 2 USB 2.0 ports. Raspberry Pi standard 40 pin GPIO header (fully backwards compatible with previous boards) 2 × micro-HDMI® ports (up to 4kp60 supported) 2-lane MIPI DSI display port 2-lane MIPI CSI camera port 4-pole stereo audio and composite video port H.265 (4kp60 decode), H264 (1080p60 decode, 1080p30 encode) OpenGL ES 3.1, Vulkan 1.0 Micro-SD card slot for loading operating system and data storage 5V DC via USB-C connector (minimum 3A*) 5V DC via GPIO header (minimum 3A*) Power over Ethernet (PoE) enabled (requires separate PoE HAT) Operating temperature: 0 – 50 degrees C ambient * A good quality 2.5A power supply can be used if downstream USB peripherals consume less than 500mA in total. Documents Raspberry Pi 4 Model B product brief Raspberry Pi 4 Model B schematic diagrams Raspberry Pi 4 Model B mechanical drawing Documentation including hardware and configuration Notices All product change notices (PCNs) for Raspberry Pi 4 Model B can be found here. Software & OS Raspberry Pi OS (previously called Raspbian) is the recommended operating system for normal use on a Raspberry Pi. Raspberry Pi Imager is the quick and easy way to install Raspberry Pi OS and other operating systems to a microSD card, ready to use with your Raspberry Pi. Find help with installing Raspberry Pi OS on your Raspberry Pi in our online Getting started guide. You can browse basic examples to help you get started with some of the software available in Raspberry Pi OS, find more

[Open source section](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

## compute-module

A compact project needs Compute Module 4 with eMMC. Is the module a ready-to-use Pi board, and what carrier and flashing steps are required?

### Retrieved card passages

**card/T06/01 — Compute Module versus ready-to-use board** (cosine distance 0.1955)

Section: tradeoffs

Source facts: A Compute Module packages CPU, RAM and optional storage/radio for integration through a carrier. A standard Pi board already exposes common desktop connectors. CM4 needs a matching carrier with power, the desired interfaces and a boot path; a cheap Lite module has no onboard eMMC. The official CM4IO has HDMI, USB, Ethernet and a microSD slot for Lite, but a custom compact carrier can expose a different selection. CM4S uses a SODIMM connector, so its similar name does not make it a plug-in substitute for CM4.

Advisor interpretation: Choose the standard board when the user wants to connect a TV, mouse and keyboard without designing hardware. Choose a CM4 when a compatible carrier already exists or the project deliberately calls for an embedded connector layout. Ask for carrier model and revision before specifying cables or power: do not apply Pi 4 USB-C power instructions to every carrier. Compare complete configurations, including carrier, mounting, cooling, boot storage, programming connection and antenna requirements. Reusing an established carrier can justify a CM4 even when a bare SBC looks cheaper; starting from zero can add integration work. That is a practical tradeoff, not a priced savings claim.

Questions to clarify: Do you already have a compatible carrier and provisioning method, or do you want exposed HDMI and USB connectors with minimal assembly?

Limitations: CM4IO specifications establish one reference carrier's behavior only. No compatibility certification or cost estimate exists for an unnamed third-party carrier.

**card/E05/01 — Compute Module carrier and boot storage** (cosine distance 0.2213)

Section: extras_total_cost

Source facts: A usable CM4 system needs a compatible carrier to provide power and physical I/O. Lite variants lack onboard eMMC and need a carrier-supported boot medium. On the official CM4IO the microSD slot serves Lite only; eMMC models use the onboard device attached to that SD interface. Flashing eMMC requires an appropriate carrier/programming connection and another computer. The documented flow enters USB boot mode, exposes storage through rpiboot, writes an OS image, then restores normal boot. This is different from simply inserting a desktop Pi's prepared microSD card.

Advisor interpretation: Build the shopping list around the actual carrier: matching CM4 RAM/eMMC/radio variant; carrier-specified power supply; mounting hardware and thermal solution; programming-capable USB cable and host; storage for Lite or the selected eMMC capacity; required display, USB and sensor cables; enclosure; and antenna arrangement where the design needs it. Ask whether the carrier allows access to the USB boot control and whether wireless clearance is maintained. An external antenna is conditional, not compulsory for every wireless module. Use the carrier documentation for voltage and connector details, because the reference IO board's power socket does not define third-party boards. Count local application data and updates when sizing persistent storage, distinct from RAM.

Questions to clarify: What exact carrier, boot medium, host computer and power arrangement will the assembled system use?

Limitations: Third-party carrier compatibility, antenna performance, cooling adequacy and accessory costs remain unverified. A module-only price does not establish complete system cost.

**card/F11/01 — Compute Module 4 variant axes** (cosine distance 0.2557)

Section: board_facts

Source facts: CM4 has a quad-core 64-bit Cortex-A72 at 1.5 GHz and variants with 1/2/4/8 GB RAM. The product page lists Lite/no eMMC or 8/16/32 GB eMMC and optional wireless. Wireless variants add dual-band 802.11ac and Bluetooth 5.0 with onboard/external antenna selection. RAM, eMMC and radio are independent purchasing axes: 16 GB eMMC is persistent storage, not 16 GB RAM. Two high-density 100-pin connectors interface to a carrier; they are not the SODIMM form factor of CM4S. On CM4IO, the microSD slot is usable with Lite variants only.

Advisor interpretation: Read all three axes in the offer. In the saved catalog, SKU 4782 is 1 GB/Lite/no Wi-Fi; 4790 is 2 GB/8 GB/Wi-Fi; 4791 is 2 GB/16 GB/Wi-Fi; 4982 is 4 GB/32 GB/Wi-Fi. A project requiring at least 2 GB RAM, 16 GB eMMC and Wi-Fi matches 4791; 4790 fails storage despite equal RAM. Check the named carrier's power, connectors, boot provisioning and radio clearance. More RAM/eMMC can be useful for measured growth, but does not establish that an unspecified carrier works.

Questions to clarify: What are the minimum RAM, eMMC and wireless requirements, and what exact carrier model/revision is supported?

Limitations: Current CM hardware documentation lists 64 GB eMMC while the checked CM4 product page lists up to 32 GB. This discrepancy is preserved; no 64 GB offer is added or recommended. Saved CM4 stock codes remain unresolved.

**card/T02/01 — Choose Pi 4 or Pi 5 from the actual server job** (cosine distance 0.3144)

Section: tradeoffs

Source facts: Pi 4 has an Arm Cortex-A72 processor, USB 3 and Gigabit Ethernet. Pi 5 uses Cortex-A76 cores and adds a PCIe 2.0 x1 interface. Its PCIe connector needs a suitable adapter for devices such as M.2 storage; a bare Pi is not an NVMe drive enclosure. Pi 5's official cooling options and power requirements are separate parts of a usable sustained-load system. Pi 3 B+ Ethernet is routed over USB 2, with a manufacturer-stated 300 Mbps maximum.

Advisor interpretation: For a simple Samba share or dedicated automation hub, an owned Pi 4 can avoid replacing working power, case and storage arrangements. Prefer a Pi 5 candidate when the project has substantial concurrent CPU work, such as a file server that also runs a long compression task, or explicitly needs its PCIe expansion. That preference is inference from processor/interface capabilities; the manufacturer's general performance comparison cannot supply the duration of this particular job. Choose the OS and application architecture before selecting an exact memory SKU. Add a Pi 5-compatible cooling and power arrangement to the comparison. More RAM within a board family does not create additional Ethernet ports or improve the drive's interface. Compare complete practical baskets after subtracting only verified owned equipment.

Questions to clarify: Which programs run at the same time, what is the slow or missing capability, and which board-specific accessories are already owned?

Limitations: No matching application benchmark or complete-basket price is available. Do not promise faster end-to-end NAS transfers or compression completion times.

**card/F02/01 — Raspberry Pi 5 compute, memory and connections** (cosine distance 0.3274)

Section: board_facts

Source facts: Raspberry Pi 5 uses a 2.4 GHz quad-core 64-bit Cortex-A76 and VideoCore VII GPU. The checked product page lists 1, 2, 4, 8 and 16 GB LPDDR4X RAM. It exposes Gigabit Ethernet, dual-band 802.11ac Wi-Fi, Bluetooth 5.0, two USB 3 ports and two USB 2 ports. Two micro-HDMI outputs support 4K60 with HDR; the specified HEVC decoder also supports 4K60. Two four-lane MIPI connectors can each serve a camera or display. PCIe 2.0 x1 requires a separate adapter, such as an appropriate M.2 HAT. It also has a microSD slot, 40-pin GPIO header, power button and RTC with an external battery connection.

Advisor interpretation: Choose RAM from the actual application footprint, concurrency and future workload: a desktop and browser need a different allowance from one headless daemon. More RAM cannot add a missing codec accelerator or make every ARM package supported. Budget for a suitable 5 V/5 A USB-C supply, boot storage and active cooling for sustained work. Add the exact PCIe adapter and compatible drive only if needed. Pi 4 cases do not fit Pi 5; camera cables also differ. These are component requirements, not a benchmark or complete kit quote.

Questions to clarify: Which applications run together, what storage and peripherals are connected, and does the budget include power, cooling and adapters?

Limitations: Do not translate the product's generation-level speed claims into task-specific FPS or latency. Manufacturer family options and the September 7 retailer snapshot are separate records.

**card/F03/01 — Raspberry Pi 4 memory and connections** (cosine distance 0.3319)

Section: board_facts

Source facts: Pi 4 Model B has a quad-core 64-bit Cortex-A72, dual-band 802.11ac Wi-Fi, Bluetooth 5.0, true Gigabit Ethernet, two USB 3 ports, two USB 2 ports and a fitted 40-pin GPIO header. Its display outputs are micro-HDMI. It has separate two-lane CSI camera and DSI display ports, microSD storage and a four-pole audio/composite connector. The saved manufacturer specification states 1.8 GHz and lists 1, 2, 3, 4 and 8 GB RAM; only 1/2/4/8 GB offers occur in this retailer snapshot. It lists HEVC 4K60 decode, H.264 1080p60 decode and 1080p30 encode.

Advisor interpretation: For a modest Python desktop, 4 GB is a defensible starting selection when the user describes light browsing and a few applications; that is an advisor judgment rather than a measured tab limit. Reuse a working Pi 4 for still-image capture or a supported small service before paying for an upgrade without a workload reason. Required desktop items are a suitable 5 V/3 A USB-C supply, boot storage, a micro-HDMI cable, powered display and input devices. Choose a Pi 4 enclosure and any needed cooling around the actual installation. A larger SD card increases storage, not RAM.

Questions to clarify: Is this desktop work, a headless service or media capture, and which accessories are already owned?

Limitations: The captured manufacturer clock specification does not establish the configured clock or firmware of every older owned Pi 4. No 3 GB retailer offer or present stock is inferred.

### Retrieved source passages

**source/v2-c-cm-hardware/006/01 — Compute Module hardware** (cosine distance 0.2169)

Section: Compute Module hardware / Flash an image to a Compute Module

Tip To flash the same image to multiple Compute Modules, use the Raspberry Pi Secure Boot Provisioner. To customise an OS image to flash onto those devices, use pi-gen.

The Compute Module has an on-board eMMC device connected to the primary SD card interface. This guide explains how to flash (write) an operating system image to the eMMC storage of a single Compute Module.

Lite variants of Compute Modules do not have on-board eMMC. Instead, follow the procedure to flash a storage device for other Raspberry Pi devices at Install an operating system.

[Open source section](https://www.raspberrypi.com/documentation/computers/compute-module.html#flash-compute-module-emmc)

**source/v2-c-cm-hardware/003/01 — Compute Module hardware** (cosine distance 0.2234)

Section: Compute Module hardware / Compute Modules / Compute Module 4

Compute Module 4

Compute Module 4 (CM4) combines the core components of Raspberry Pi 4 with optional flash storage. Key features include:

Processor. Broadcom BCM2711.

Memory options. 1 GB, 2 GB, 4 GB, or 8 GB of RAM.

Storage options. 0 GB (CM4Lite), 8 GB, 16 GB, 32 GB, or 64 GB of eMMC flash memory.

Form factor. Two 100-pin high-density connectors for connecting to the companion carrier board.

Temperature range options. Operating temperature of -20°C to +85°C for standard variants or -40°C to +85°C for wider applications.

Unlike earlier modules (CM1, CM3, CM3+), CM4 moved away from the DDR2 SODIMM form factor to a dual 100-pin high-density connector layout, which results in a smaller physical footprint. This redesign supports the following additional features:

Dual HDMI connectors

PCIe support

Ethernet connector

[Open source section](https://www.raspberrypi.com/documentation/computers/compute-module.html#cm4)

**source/v2-c-cm-hardware/007/01 — Compute Module hardware** (cosine distance 0.2256)

Section: Compute Module hardware / Flash an image to a Compute Module / Prerequisites

To flash the Compute Module eMMC, you need the following:

Another computer, referred to in this guide as the host device. You can use Linux (we recommend Raspberry Pi OS or Ubuntu), Windows 11, or macOS.

The Compute Module IO Board that corresponds to your Compute Module model.

A micro USB cable, or a USB-C cable for Compute Module models since CM5IO.

Tip In some cases, USB hubs can prevent the host device from recognising the Compute Module. If your host device doesn’t recognise the Compute Module, try connecting the Compute Module directly to the host device. For more diagnostic tips, see the usbboot troubleshooting guide.

[Open source section](https://www.raspberrypi.com/documentation/computers/compute-module.html#prerequisites)

**source/v2-c-cm-hardware/001/01 — Compute Module hardware** (cosine distance 0.2374)

Section: Compute Module hardware / Compute Modules / Memory, storage, and wireless variants

Raspberry Pi Compute Modules are available in several variants, differing in memory, embedded Multi-Media Card (eMMC) flash storage capacity (soldered onto the board), and wireless connectivity (Wi-Fi and Bluetooth).

Memory. Compute Modules 1, 3, and 3+ offer a fixed amount of RAM. Compute Modules 4, 4S, and 5 offer different amounts of RAM; for details about the available options, see the dedicated sections for each Compute Module model on this page.

Storage. Compute Modules 3, 3+, 4, 4S, and 5 offer different storage options, with later models offering more options and larger sizes than earlier models. Compute Module 1 offers a fixed 4 GB of storage. Storage is provided by eMMC flash memory, which provides persistent storage with low power consumption and built-in features that improve reliability. Variants with no on-board storage are referred to with the suffix Lite or L, for example, "CM5Lite" or "CM3L".

Wireless. Compute Modules 4 and 5 offer optional Wi-Fi and Bluetooth.

[Open source section](https://www.raspberrypi.com/documentation/computers/compute-module.html#memory-storage-and-wireless-variants)

**source/v2-c-cm-hardware/012/01 — Compute Module hardware** (cosine distance 0.2422)

Section: Compute Module hardware / Flash an image to a Compute Module / Boot from eMMC / Boot

Disconnect the USB slave port. Power-cycle the IO board to boot the Compute Module from the new image you just wrote to eMMC.

[Open source section](https://www.raspberrypi.com/documentation/computers/compute-module.html#boot)

**source/v2-c-cm4/001/01 — Compute Module 4 specifications** (cosine distance 0.2532)

Section: Document text

Buy a Raspberry Pi Compute Module 4 – Raspberry PiRaspberry Pi For industry For home Hardware Software Documentation News Forums Foundation Contact Tech specsBuy now The power of Raspberry Pi 4 in a compact form factor for deeply embedded applications. Raspberry Pi Compute Module 4 incorporates a quad-core ARM Cortex-A72 processor, dual video output, and a wide selection of other interfaces. Extended temperature for wider applications A number of Compute Module 4 variants now come with an extended temperature range of -40°C to +85°C, ideal for handling applications in more extreme indoor and outdoor environments. Low-cost, reliable hardware Read success stories Specification Broadcom BCM2711 quad-core Cortex-A72 (ARM v8) 64-bit SoC @ 1.5GHz H.265 (HEVC) (up to 4Kp60 decode), H.264 (up to 1080p60 decode, 1080p30 encode) OpenGL ES 3.1, Vulkan 1.0 Options for 1GB, 2GB, 4GB or 8GB LPDDR4-3200 SDRAM (depending on variant) Options for 0GB ("Lite"), 8GB, 16GB or 32GB eMMC Flash memory (depending on variant) Option for fully certified radio module: 2.4 GHz, 5.0 GHz IEEE 802.11 b/g/n/ac wireless; Bluetooth 5.0, BLE; On-board electronic switch to select either external or PCB trace antenna Operating temperature of -20°C to +85°C for standard variants, -40°C to +85°C for Extended Temperature range Documents Raspberry Pi Compute Module 4 product brief Raspberry Pi Compute Module 4 datasheet Compute Module 4 STEP file Compute Module 4 Lite (without eMMC) STEP file Compliance Raspberry Pi Compute Module 4 has undergone extensive compliance testing and meets the standards required in many countries. You can find all compliance information and regional certificates at pip.raspberrypi.com. If you are integrating Compute Module 4 into a product and need assistance with compliance, the Raspberry Pi Integrator Programme can help: more information and contact details here. Obsolescence Compute Module 4 will remain in production until at least January 2034 Buy Compute Module 4 JavaScript is required to find your local resellers. Please enable JavaScript and refresh the page. Extended temperature:NoYesWireless:NoYesRAM:1GB2GB4GB8GBStorage:Lite8GB16GB32GBRegion:Rest of

[Open source section](https://www.raspberrypi.com/products/compute-module-4/)

### Retrieved linked_source passages

**source/v2-c-cm-hardware/006/01 — Compute Module hardware** (cosine distance 0.2169)

Section: Compute Module hardware / Flash an image to a Compute Module

Tip To flash the same image to multiple Compute Modules, use the Raspberry Pi Secure Boot Provisioner. To customise an OS image to flash onto those devices, use pi-gen.

The Compute Module has an on-board eMMC device connected to the primary SD card interface. This guide explains how to flash (write) an operating system image to the eMMC storage of a single Compute Module.

Lite variants of Compute Modules do not have on-board eMMC. Instead, follow the procedure to flash a storage device for other Raspberry Pi devices at Install an operating system.

[Open source section](https://www.raspberrypi.com/documentation/computers/compute-module.html#flash-compute-module-emmc)

**source/v2-c-cm-hardware/003/01 — Compute Module hardware** (cosine distance 0.2234)

Section: Compute Module hardware / Compute Modules / Compute Module 4

Compute Module 4

Compute Module 4 (CM4) combines the core components of Raspberry Pi 4 with optional flash storage. Key features include:

Processor. Broadcom BCM2711.

Memory options. 1 GB, 2 GB, 4 GB, or 8 GB of RAM.

Storage options. 0 GB (CM4Lite), 8 GB, 16 GB, 32 GB, or 64 GB of eMMC flash memory.

Form factor. Two 100-pin high-density connectors for connecting to the companion carrier board.

Temperature range options. Operating temperature of -20°C to +85°C for standard variants or -40°C to +85°C for wider applications.

Unlike earlier modules (CM1, CM3, CM3+), CM4 moved away from the DDR2 SODIMM form factor to a dual 100-pin high-density connector layout, which results in a smaller physical footprint. This redesign supports the following additional features:

Dual HDMI connectors

PCIe support

Ethernet connector

[Open source section](https://www.raspberrypi.com/documentation/computers/compute-module.html#cm4)

**source/v2-c-pi4/001/02 — Raspberry Pi 4 Model B specifications** (cosine distance 0.362)

Section: Document text

Pi. Find help with installing Raspberry Pi OS on your Raspberry Pi in our online Getting started guide. You can browse basic examples to help you get started with some of the software available in Raspberry Pi OS, find more detail about Raspberry Pi OS, or read information on fundamental Linux usage and commands for navigating the Raspberry Pi and managing its file system and users. Compliance The Raspberry Pi 4 has undergone extensive compliance testing and meets a number of regional and international standards. View and download relevant certificates and conformity documents. The Adopted Trademarks HDMI®, HDMI High-Definition Multimedia Interface, and the HDMI Logo are trademarks or registered trademarks of HDMI Licensing Administrator, Inc. in the United States and other countries. If you require any further information regarding compliance, please contact us at [email protected] Obsolescence Statement Raspberry Pi 4 Model B will remain in production until at least January 2034 Buy Raspberry Pi 4 Model B JavaScript is required to find your local resellers. Please enable JavaScript and refresh the page. Select a model:1GB RAM2GB RAM3GB RAM4GB RAM8GB RAMRegion:Rest of the world Add-ons for your Raspberry Pi 4 Raspberry Pi 4 Desktop Kit Full desktop computer kit - just connect to HDMI display(s) More infoRaspberry Pi 15W USB-C Power Supply Our recommended power supply for Raspberry Pi 4 and Raspberry Pi 400 More infoRaspberry Pi 4 Case Designed by Raspberry Pi for Raspberry Pi 4 More infoMicro HDMI® to HDMI® Cable The official Raspberry Pi micro HDMI to standard HDMI (A/M) cable More infoView all products → Follow us Sign up to newsletter X Threads TikTok YouTube Instagram LinkedIn Facebook About Raspberry Pi News Investor relations Contact us Trademark About us Our Approved Resellers Jobs Accessibility Sustainability Modern slavery statement Site use terms and conditions Acceptable use Cookies Licensing Terms and conditions of sale Privacy Security Verify our bank details For home Raspberry Pi for home Tutorials For

[Open source section](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

**source/v2-c-pi4/001/01 — Raspberry Pi 4 Model B specifications** (cosine distance 0.3754)

Section: Document text

Raspberry Pi 4 Model B specifications – Raspberry PiRaspberry Pi For industry For home Hardware Software Documentation News Forums Foundation Contact ← OverviewBuy now Raspberry Pi 4 Tech Specs ← OverviewBuy now Specifications Broadcom BCM2711, Quad core Cortex-A72 (ARM v8) 64-bit SoC @ 1.8GHz 1GB, 2GB, 3GB, 4GB or 8GB LPDDR4-3200 SDRAM (depending on model) 2.4 GHz and 5.0 GHz IEEE 802.11ac wireless, Bluetooth 5.0, BLE Gigabit Ethernet 2 USB 3.0 ports; 2 USB 2.0 ports. Raspberry Pi standard 40 pin GPIO header (fully backwards compatible with previous boards) 2 × micro-HDMI® ports (up to 4kp60 supported) 2-lane MIPI DSI display port 2-lane MIPI CSI camera port 4-pole stereo audio and composite video port H.265 (4kp60 decode), H264 (1080p60 decode, 1080p30 encode) OpenGL ES 3.1, Vulkan 1.0 Micro-SD card slot for loading operating system and data storage 5V DC via USB-C connector (minimum 3A*) 5V DC via GPIO header (minimum 3A*) Power over Ethernet (PoE) enabled (requires separate PoE HAT) Operating temperature: 0 – 50 degrees C ambient * A good quality 2.5A power supply can be used if downstream USB peripherals consume less than 500mA in total. Documents Raspberry Pi 4 Model B product brief Raspberry Pi 4 Model B schematic diagrams Raspberry Pi 4 Model B mechanical drawing Documentation including hardware and configuration Notices All product change notices (PCNs) for Raspberry Pi 4 Model B can be found here. Software & OS Raspberry Pi OS (previously called Raspbian) is the recommended operating system for normal use on a Raspberry Pi. Raspberry Pi Imager is the quick and easy way to install Raspberry Pi OS and other operating systems to a microSD card, ready to use with your Raspberry Pi. Find help with installing Raspberry Pi OS on your Raspberry Pi in our online Getting started guide. You can browse basic examples to help you get started with some of the software available in Raspberry Pi OS, find more

[Open source section](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

**source/v2-c-cm4/001/01 — Compute Module 4 specifications** (cosine distance 0.2532)

Section: Document text

Buy a Raspberry Pi Compute Module 4 – Raspberry PiRaspberry Pi For industry For home Hardware Software Documentation News Forums Foundation Contact Tech specsBuy now The power of Raspberry Pi 4 in a compact form factor for deeply embedded applications. Raspberry Pi Compute Module 4 incorporates a quad-core ARM Cortex-A72 processor, dual video output, and a wide selection of other interfaces. Extended temperature for wider applications A number of Compute Module 4 variants now come with an extended temperature range of -40°C to +85°C, ideal for handling applications in more extreme indoor and outdoor environments. Low-cost, reliable hardware Read success stories Specification Broadcom BCM2711 quad-core Cortex-A72 (ARM v8) 64-bit SoC @ 1.5GHz H.265 (HEVC) (up to 4Kp60 decode), H.264 (up to 1080p60 decode, 1080p30 encode) OpenGL ES 3.1, Vulkan 1.0 Options for 1GB, 2GB, 4GB or 8GB LPDDR4-3200 SDRAM (depending on variant) Options for 0GB ("Lite"), 8GB, 16GB or 32GB eMMC Flash memory (depending on variant) Option for fully certified radio module: 2.4 GHz, 5.0 GHz IEEE 802.11 b/g/n/ac wireless; Bluetooth 5.0, BLE; On-board electronic switch to select either external or PCB trace antenna Operating temperature of -20°C to +85°C for standard variants, -40°C to +85°C for Extended Temperature range Documents Raspberry Pi Compute Module 4 product brief Raspberry Pi Compute Module 4 datasheet Compute Module 4 STEP file Compute Module 4 Lite (without eMMC) STEP file Compliance Raspberry Pi Compute Module 4 has undergone extensive compliance testing and meets the standards required in many countries. You can find all compliance information and regional certificates at pip.raspberrypi.com. If you are integrating Compute Module 4 into a product and need assistance with compliance, the Raspberry Pi Integrator Programme can help: more information and contact details here. Obsolescence Compute Module 4 will remain in production until at least January 2034 Buy Compute Module 4 JavaScript is required to find your local resellers. Please enable JavaScript and refresh the page. Extended temperature:NoYesWireless:NoYesRAM:1GB2GB4GB8GBStorage:Lite8GB16GB32GBRegion:Rest of

[Open source section](https://www.raspberrypi.com/products/compute-module-4/)

**source/v2-c-cm4/001/02 — Compute Module 4 specifications** (cosine distance 0.2976)

Section: Document text

information and contact details here. Obsolescence Compute Module 4 will remain in production until at least January 2034 Buy Compute Module 4 JavaScript is required to find your local resellers. Please enable JavaScript and refresh the page. Extended temperature:NoYesWireless:NoYesRAM:1GB2GB4GB8GBStorage:Lite8GB16GB32GBRegion:Rest of the world Related products Compute Module 4 IO Board A development platform and reference base-board design for our most powerful Compute Module yet More infoRaspberry Pi Antenna Kit Certified for use with Raspberry Pi Compute Module 4 and 5 More infoView all products → Follow us Sign up to newsletter X Threads TikTok YouTube Instagram LinkedIn Facebook About Raspberry Pi News Investor relations Contact us Trademark About us Our Approved Resellers Jobs Accessibility Sustainability Modern slavery statement Site use terms and conditions Acceptable use Cookies Licensing Terms and conditions of sale Privacy Security Verify our bank details For home Raspberry Pi for home Tutorials For industry Raspberry Pi for industry Product compliance Industry updates Thin clients Raspberry Pi in space Powered by Raspberry Pi Design partners Success stories Hardware Computers and microcontrollers Cameras and displays Add-on boards Power supplies and cables Cases Peripherals Software Raspberry Pi Connect Raspberry Pi Desktop Raspberry Pi Imager Raspberry Pi OS Documentation All categories Product information portal Software sources Community Forums Events Raspberry Pi Store Store information Raspberry Pi Press About Raspberry Pi Press Raspberry Pi Official Magazine Books Write for us Contact Raspberry Pi Press

[Open source section](https://www.raspberrypi.com/products/compute-module-4/)
