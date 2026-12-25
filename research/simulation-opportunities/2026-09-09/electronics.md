# Electronics: purchase decisions that can be explained with small simulations

Research date: September 9, 2026. U.S.-first; maker electronics, laboratory sensing/control and computer peripherals. Exactly ten opportunities. Scores below are analyst judgments using the shared weights, not measured market results.

**Recommendation:** test low-voltage data-acquisition selection with small engineering consultancies. It has an identifiable operational buyer, a concrete purchasing trigger and consequences that an ideal waveform visualization can explain honestly. Sensor-bus/BOM feasibility is the easiest demonstration of the architecture; logic-analyzer selection is the next business candidate. No source reviewed establishes willingness to pay, a market size or retailer conversion improvement.

The useful boundary is purchase eligibility under declared requirements. A diagram can prove that an address allocation conflicts, or show that a sampling configuration misses a specified pulse. It cannot prove that a physical circuit is electrically sound, that a battery lasts a promised duration, or that an image is usable for machine vision.

| Candidate | Score / 100 | Gate | Most plausible initial route |
|---|---:|---|---|
| 10. Low-voltage DAQ selection | 87 | Pass | Small engineering/test consultancy |
| 01. Sensor-bus/BOM feasibility | 85 | Pass | Prototyping consultancy; STEM kits |
| 09. Logic-analyzer selection | 83 | Pass | Embedded development/test team |
| 02. Data-logger recording budget | 82 | Pass | Field-test or research lab |
| 05. Custom USB keypad planner | 79 | Pass | Maker/STEM; small studio |
| 07. LED exhibit budget | 79 | Conditional | Exhibit builder |
| 04. Stepper pulse/sequence selector | 73 | Conditional | Prototype lab |
| 06. Triggered Pi-camera planner | 73 | Conditional | Test lab |
| 03. Sensor duty-cycle planner | 70 | Conditional | Small embedded product team |
| 08. Dock/peripheral feasibility | 70 | Conditional | Small-business IT |

A pass means a defensible bounded research-to-prototype path, not commercial validation.

## What the evidence changes

Generic electronics simulation is already well served. Wokwi documents support for Pico, multiple microcontroller architectures, sensors and other peripherals. Building another chat-controlled electronics sandbox would enter that competition directly. The proposed distinction is to begin with an outcome and resolve the particular constraint that could change a parts order. That distinction still needs customer testing. [Wokwi supported hardware](https://docs.wokwi.com/getting-started/supported-hardware).

Instrument purchasing offers a stronger business connection than hobbyist exploration: a test engineer can bring a real sensor sheet or debug ticket, and the engineering manager can approve equipment. Conversely, a distributor paying for a consumer shopping widget is a different business model. Vendor product pages and volume-pricing paths demonstrate existing purchasing routes, not demand for this software. SparkFun, for example, exposes a concrete logger, supporting documentation and a volume-order route. [OpenLog Artemis](https://www.sparkfun.com/sparkfun-openlog-artemis.html).

## The ten opportunities

**01 — Sensor-bus and parts-list feasibility.** A user pastes a tutorial or asks to add several identical sensors to a Pico. The assistant extracts exact board revisions, addresses, connectors and polling goals. A constraint graph explores separate buses, alternate addresses and a multiplexer; clicking a sensor reveals its active route and polling slot. Adafruit documents these conflict-resolution approaches, giving the prototype a realistic starting point. [Adafruit I2C guide](https://learn.adafruit.com/working-with-multiple-i2c-devices?view=all).

The buyer can change the controller, sensor variant or adapter order before purchasing. Start with one Pico, two identical sensors and an optional multiplexer. Setup is a short part-identification check. A prototyping consultancy could pay from engineering overhead; a school is a separate educational buyer. Compare the result with a physical bus and expert BOM. Logical wiring does not validate capacitance, pull-ups or signal integrity.

**02 — Data-logger recording capacity and burst budget.** A field-test technician supplies an experiment protocol, representative record, rates and duration. Byte-exact serialization computes storage; a deterministic queue adds explicitly supplied write stalls and buffer capacity. Scrubbing a run exposes where a burst exceeds the recording path. SparkFun already sells a preprogrammed logger, so creating easier firmware is an insufficient differentiation. [OpenLog Artemis](https://www.sparkfun.com/sparkfun-openlog-artemis.html).

The decision is storage size, logger choice, record format or sampling detail. The first workflow compares two formats for one sensor and one measured burst trace. A laboratory principal investigator or test-consultancy owner owns the budget. Basic setup needs a sample row; burst claims require measured timing. Validate output byte counts and overflow locations against a short recording. Do not turn nominal card speed into guaranteed recording performance.

**03 — Battery sensor duty-cycle and service-interval planner.** An embedded engineer says, “Observe frequently, report occasionally, and service monthly.” The assistant separates acquisition, startup, writing, transmission and sleep into typed states. Integration of current or energy over those states produces a conditional charge budget. Dragging reporting intervals exposes which states dominate consumption.

Nordic's PPK2 and profiler application provide an existing measurement route and a competing analysis experience. [Nordic PPK2](https://www.nordicsemi.com/Products/Development-hardware/Power-Profiler-Kit-2/GetStarted). The business buyer is a small instrument company's engineering lead deciding between boards or power strategies. Start with one non-networked logger and measured three-state profiles; setup is consequently heavier. Validate integrated charge against a trace. Battery chemistry, temperature, radio conditions and usable capacity remain explicit assumptions; this should not promise lifetime.

**04 — Stepper controller pulse and sequencing selector.** A technician pastes a bench-fixture sequence of angles, reversals and dwells. The engine computes demanded pulses from step angle and microstep setting, then checks documented STEP/DIR timing. A commanded rotation diagram and pulse trace reveal how a finer microstep setting changes controller demand. Pololu documents both timing and carrier-specific configuration constraints, including meaningful differences from A4988 hardware. [Pololu DRV8825](https://www.pololu.com/product/2133/).

The purchase is a driver or pulse-generating controller. A prototype-lab manager could pay; robotics teachers are another route. Start with one unloaded indexing sequence and two documented profiles, requiring a motor step angle and sequence. Validate timing with a logic analyzer. Torque, stalls, thermal behavior and actual positioning accuracy stay outside the model, which limits its usefulness when those dominate the decision.

**05 — Custom USB keypad and control-surface planner.** A maker or small studio supplies shortcuts, desired keys and simultaneous combinations. The assistant proposes layers and a matrix; the engine checks pin demand and logical scan paths. Clicking chords shows the active layer and any modeled ghost path. QMK explains matrix planning and links established layout/firmware tools, so this is competitive territory. [QMK hand-wiring guide](https://docs.qmk.fm/hand_wire).

The user chooses a ready-made pad, larger controller, extra diodes or fewer physical keys. Start with twelve keys, two layers and one supported board. Setup is mainly shortcut entry and layout selection. A studio owner or makerspace can fund it, but the commercial urgency is weaker than instrument buying. Compare the state model with a reference pad. Ergonomic benefit, actual USB latency and application behavior need separate evidence.

**06 — Triggered Pi-camera experiment planner.** A lab engineer brings a moving-event test procedure. Extract speed, field of view, feature size and observation cadence into an abstract moving target and exposure timeline. The engine calculates event coverage, nominal motion during exposure and the documented trigger relationship for a selected camera. Raspberry Pi describes GS-camera external triggering and associated board preparation. [Raspberry Pi camera documentation](https://www.raspberrypi.com/documentation/accessories/camera.html).

The decision is camera type, trigger components or a different capture schedule. An R&D manager pays for the experiment, with a STEM-lab alternative. Begin with one GS camera and periodic event; setup requires geometry, timing and exact hardware. Compare with a controlled physical capture. No generated imagery is needed. Optical quality, lighting adequacy, recognition success and capture throughput are not established by this animation.

**07 — Addressable-LED exhibit budget and refresh planner.** An exhibit builder supplies dimensions and an effect description. The assistant converts them into segments and a deterministic pattern. Procedural colored cells animate alongside transfer-time and current-budget plots. Pixel count affects update time, and pattern-dependent consumption requires care; Adafruit's guide also links an existing Wokwi NeoPixel simulator. [NeoPixel guide](https://learn.adafruit.com/adafruit-neopixel-uberguide?view=all).

A project manager decides density, controller outputs and supply specification. Start with a tabletop exhibit, one exact strip and two layouts. Setup needs dimensions, cadence and measured currents for a few patterns. Validate transmission duration and those currents physically. Do not generalize a historical current rule across every strip, or imply that the visual checks distribution wiring, heat or installation safety.

**08 — Workstation dock, display and peripheral feasibility.** A small studio's IT generalist pastes laptop, monitor and dock specifications. The assistant resolves identities into a port graph; moving devices shows documented combinations and shared-link constraints. CalDigit publishes compatibility and shared-bandwidth information, illustrating why connector shape alone is insufficient. Its page's follow-up extraction was incomplete in this pass, so exact support rules require manual revalidation. [CalDigit SOHO Dock](https://www.caldigit.com/usb-c-soho-dock/).

The business owner decides docks, cables or direct connections during an equipment refresh. First scope: two owned laptop models, two monitors and three candidate docks. Setup requires exact identifiers and OS versions. Test every claimed supported combination physically. Fragmented manufacturer evidence makes broad coverage costly; bandwidth ceilings cannot stand in for benchmarks. Defer expansion without an OEM/reseller data route.

**09 — Logic-analyzer purchase matched to a debug task.** An embedded developer pastes a protocol description or intermittent-fault ticket. Extract channels, signal voltage, shortest relevant pulse and observation window. A sampling timeline demonstrates how rate and sample phase change captured edges; product rules check channels and thresholds. Saleae's current comparison exposes relevant purchase dimensions. [Saleae analyzers](https://www.saleae.com/logic).

A consultancy owner or engineering manager pays from the test-equipment budget. Begin with a low-voltage SPI task and two exact analyzer models. Setup needs signal requirements, not a full schematic. Validate with a calibrated pulse train and expert selection. Streaming or compressed capture cannot use an invented fixed-memory formula. A digital trace also cannot establish analog signal integrity or guaranteed decoder success.

**10 — Low-voltage DAQ range, resolution and sampling selector.** A test engineer pastes a conditioned sensor's data sheet and test protocol. Extract span, smallest relevant change, channels, bandwidth and permitted error. The deterministic engine overlays an ideal sampled/quantized waveform, flags clipping, and applies documented acquisition-mode limits. NI explicitly separates nominal resolution from accuracy in its selection framework. [NI DAQ selection](https://www.ni.com/en/shop/data-acquisition/how-to-choose-the-right-daq-hardware-for-your-measurement-system.html).

The consultancy owner or lab manager chooses an external ADC/DAQ, range or channel plan. Begin with one known voltage-output sensor and two manually curated devices. Setup is manageable if the user has the actual requirement and sensor sheet. Validate code transitions and sample timing using a known source; assess accuracy eligibility separately from the ideal waveform. Exclude unspecified conditioning, mains measurements and certified metrology.

## Inputs, rights and first experiment

The local model should propose scenario patches, with each extracted unit and source visible for review. Direct controls and conversation must share the same scenario. A source snapshot, engine version and declared external trace make replay reproducible. No model training, circuit-image generation or full electronics emulator is necessary to demonstrate these workflows.

Public documentation is accessible, but a readable website is not a commercial catalog license. Raspberry Pi states CC BY-SA terms and exceptions for originating content; code, hardware files, photographs and trademarks need separate handling. [Raspberry Pi documentation](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html). Elsewhere this pass did not establish blanket redistribution rights or universal APIs. Start with original diagrams, attributed factual profiles, source links and customer-owned traces. SparkFun's product page contains inconsistent storage descriptions, reinforcing the need to pin firmware and confirm requirements instead of copying marketing fields.

The recommended discovery experiment is a low-voltage DAQ selection session with a small test consultancy's actual upcoming purchase. Compare its present process—spec sheets, vendor advice and existing equipment—with a two-device scenario. Observe correct rejection of unsuitable configurations, remaining questions, decision changes and whether the owner will pay for another case. Avoid a claimed time-saving target until measured. If buyers primarily need calibration, noise characterization or vendor guarantees, this first market is too narrow; the sensor-bus workflow remains a clearer educational demonstration.

