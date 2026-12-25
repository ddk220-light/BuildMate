// Authored customer examples. This compiles the references; it does not call an answer model.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const root = new URL('./', import.meta.url), prior = new URL('../2026-09-08-jtbd/', root);
const read = async (name, base = root) => JSON.parse(await readFile(new URL(name, base), 'utf8'));
const write = async (name, data) => writeFile(new URL(name, root), typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n');
const [jobs, catalog, oldDesign, oldCorpus] = await Promise.all([read('jobs.seed.json'), read('catalog-context.json', prior), read('dialogue-design.json', prior), read('corpus.json', prior)]);
const products = new Map(catalog.products.map(p => [p.sku_id, p]));
const names = { hobbyist: 'Robin — Project maker', student: 'Alex — Hands-on learner', 'experienced-builder': 'Morgan — Returning technical builder' };
const union = (...lists) => [...new Set(lists.flat())];
// sku, role, reasoning, tradeoff, optional condition
const option = (sku, best, why, tradeoff, condition = '') => ({ sku, best, why, tradeoff, condition });
const questions = [
  ['JT01', "I want to automate watering my plants. Should I buy a Pi or a Pico?", true,
    'Do you want this board to run Home Assistant, or just control the watering schedule?',
    "Just the schedule and a moisture sensor. I don't need a home-automation server.",
    'A standalone controller and a Home Assistant host need different software environments.', ['C-K01', 'C-K02'],
    'Which board class can control a scheduled output, and which can host Home Assistant?'],
  ['JT02', 'I want to see my greenhouse temperature and humidity on an Adafruit IO dashboard over Wi-Fi. What board should I buy?', false, '', '',
    'The task already names wireless sensor reporting and the dashboard. A wireless microcontroller can serve that role.', ['C-K03', 'J-K06'],
    'Which wireless Picos support the documented WipperSnapper path and what measures ambient conditions?'],
  ['JT03', "I found Adafruit's Pi-hole guide and want to block ads on my home network. What board should I get?", false,
    'Will it connect to your router by Ethernet, or use Wi-Fi?', 'Ethernet. It will sit beside the router.',
    'The wired-versus-wireless connection changes which Linux boards fit; asking about Pi versus Pico would add no value.', ['C-K04'],
    'Is the retailer guide current, what are Pi-hole requirements, and which offered boards have the needed network interface?'],
  ['JT04', 'I want to learn coding and electronics after class. Do I need a Pi or a Pico?', true,
    'Will you program it from a computer you already have, or does this need to be your computer too?', 'I have a laptop. I want to start with circuits and small programs.',
    'Access to a programming computer determines whether the first purchase needs to supply a Linux desktop.', ['J-K01', 'J-K07'],
    'How do embedded electronics learning and learning on a Linux computer differ?'],
  ['JT05', "I'm following a CircuitPython lesson to wire a button and blink an LED. I have a laptop and can't solder. Which board should I buy?", false, '', '',
    'The user has already supplied the runtime, task, programming computer and no-solder constraint.', ['C-K05', 'J-K03', 'J-K04'],
    'Which fitted-header Pico variants support a suitable CircuitPython learning path, and how does firmware selection change?'],
  ['JT06', 'I need a board under $15 for a classroom temperature logger. I already have a laptop and a USB data cable.', false,
    'Do the readings need to reach a dashboard over Wi-Fi, or can they stay on the device?', 'We need to view them on a dashboard over Wi-Fi.',
    'Connectivity determines whether a wireless board is required. Budget and access to a programming computer are already stated.', ['C-K03', 'C-K05', 'J-K05'],
    'Which Pico variants fit a board-only budget and local versus wireless temperature logging?'],
  ['JT07', 'For a prototype that reads sensors and controls outputs, should I use a Pi or a Pico? I might add a web interface.', true,
    'Does the prototype need to run existing Linux software?', 'Yes. I already have a Linux Python service and packages I need to keep.',
    'An existing Linux runtime is decisive. A web interface by itself does not require Linux.', ['J-K01', 'C-K01'],
    'Which execution environment preserves an existing Linux application, versus a new embedded controller?'],
  ['JT08', "I'm moving my Linux data-logging service onto a dedicated board. It uses under 1 GB of RAM and needs Ethernet plus two USB 3 devices. What should I buy?", false, '', '',
    'Linux, measured RAM use, Ethernet and USB 3 are already stated. Compare compatible computer options directly.', ['J-K08', 'J-K10', 'J-K11'],
    'Which available Pi computers meet the stated ports, and what distinguishes RAM headroom from a platform change?'],
  ['JT09', 'My Pi 4 service peaks at about 3 GB of total RAM use and I expect it to grow. Which board should I buy for another instance?', false, '', '',
    'The platform, measured total memory use and growth intention are enough to explain capacity choices. Do not ask for the measurement again.', ['J-K09', 'J-K10', 'J-K11'],
    'What are the tradeoffs between a modest memory margin, more RAM on Pi 4, and migration to Pi 5?'],
].map(([id, opener, explicit_board_comparison, question, answered, reason, cards, research], i) => ({
  id, job_id: jobs.jobs[i].id, persona_id: jobs.jobs[i].personaId, opener, explicit_board_comparison, research, cards,
  clarification: { needed: Boolean(question), question: question ? question + ' You can skip this.' : null, answered: answered || null, skipped: question ? 'Skip for now; show me the choices.' : null, reason },
}));
const variants = [];
const add = (group, branch, intro, options) => variants.push({ group, branch, intro, options });
add('JT01', 'answered', 'For a standalone watering controller, these three Picos offer different setup and expansion tradeoffs. A pump or valve needs an appropriate driver and power supply; do not connect it directly to a GPIO pin.', [
  option('6328', 'Start wiring with fitted headers', 'Runs the small embedded program and connects to a breadboard without soldering board headers.', 'No built-in Wi-Fi; controller code and the sensor/output interface still need to be built.'),
  option('6006', 'The same controller with a lower board price', 'Has the same Pico 2 processor and memory as A.', 'Bare pads mean you must arrange soldered headers or another suitable connection.'),
  option('5526', 'Leave room for remote readings', 'Adds Wi-Fi if you later want to report plant conditions.', 'Older processor and less memory than Pico 2; bare pads and wireless setup add work. Wi-Fi is optional for this task.'),
]);
add('JT01', 'skipped', 'These represent two different roles: a small watering controller, or a Linux host for Home Assistant. The host is not a complete irrigation controller; neither board should drive a pump directly from GPIO.', [
  option('6328', 'A dedicated watering controller', 'Fits an embedded schedule-and-sensor program without running a desktop or server.', 'No wireless or Linux applications.', 'Choose for a standalone controller; you need access to a programming computer and USB data cable.'),
  option('4296', 'Host Home Assistant and coordinate automation', 'Pi 4 with 4 GB exceeds the current Home Assistant guide’s 2 GB suggested minimum.', 'Adds OS, storage and power setup; a separate compatible interface must operate the watering hardware.', 'Choose if this board should host Home Assistant, not just run a small controller program.'),
  option('5813', 'A newer Home Assistant host with more capacity', 'Pi 5 with 8 GB is within the documented Home Assistant installation route and leaves more RAM for a measured larger workload.', 'Highest snapshot board price here; extra RAM is not needed for a simple schedule and Pi 5 changes power/cooling considerations.', 'Choose for a broader home-automation host and check the current Home Assistant Pi 5 setup requirements.'),
]);
const wireless = () => [
  option('5526', 'An economical wireless sensor node', 'Pico W is explicitly supported in the Adafruit WipperSnapper guide and connects over 2.4 GHz Wi-Fi.', 'Bare pads require an appropriate sensor connection; less memory than Pico 2 W.'),
  option('6087', 'More embedded memory for future work', 'Pico 2 W is also covered by the guide and provides more SRAM and flash than Pico W.', 'Bare pads still need connections. Use the Pico 2 W firmware, not the Pico W image.'),
  option('6315', 'Wireless sensing with fitted headers', 'Provides Pico 2 W capability with headers ready for breadboard wiring.', 'Out of stock in the saved catalog; it is a restock alternative, not an immediately available offer.', 'Only if Adafruit restocks this SKU; recheck the listing before planning around it.'),
];
add('JT02', 'direct', 'A wireless Pico is sufficient for this sensor-to-dashboard role. The Adafruit guide supports Pico W and Pico 2 W with board-specific WipperSnapper firmware. Ambient temperature and humidity require an external sensor; the chip’s own temperature is not greenhouse temperature.', wireless());
const smallLinux = () => [
  option('3055', 'A modest wired DNS-filter host', 'Provides Ethernet and 1 GB RAM, above Pi-hole’s documented 512 MB floor.', '100 Mbps Ethernet and USB 2.0; this is a lightweight-service option, not a throughput guarantee.'),
  option('3775', 'Another Pi 3 wired option', 'Also provides 1 GB RAM with onboard Ethernet and runs a supported Linux setup.', 'Costs more in this snapshot. Ethernet shares the USB 2.0 path; Pi-hole alone does not imply a need for this upgrade.'),
  option('4296', 'Room for additional measured Linux services', 'Has Ethernet, 4 GB RAM and USB 3.0 for a broader host role.', 'Much higher board price than A; Pi-hole by itself does not justify 4 GB.'),
];
const piholeIntro = 'Adafruit’s old guide explicitly warns that its steps do not work with Pi-hole 6 and later. Use Pi-hole’s current instructions on a maintained supported OS. Pi-hole needs a Linux host, with a documented 512 MB RAM floor; the board must support a maintained Linux installation.';
add('JT03', 'answered', piholeIntro + ' All three below include Ethernet for your router-side setup.', smallLinux());
add('JT03', 'skipped', piholeIntro + ' Since the connection is unspecified, compare a Wi-Fi-only board with two wired-capable hosts.', [
  option('4027', 'A minimal Wi-Fi-only host', 'The Pi 3 A+ has Wi-Fi and reaches the documented 512 MB RAM minimum.', 'No onboard Ethernet and no margin above the RAM floor; only one USB port.', 'Choose only if Wi-Fi is acceptable, use a maintained supported OS, and keep the workload within its small memory budget.'),
  smallLinux()[0], smallLinux()[2],
]);
add('JT04', 'answered', 'With a laptop available, a Pico is a practical base for learning code that controls electronics. These choices differ in wiring convenience and whether you want wireless experiments later.', [
  option('6328', 'Start with breadboard experiments', 'Fitted headers and Pico 2 capability support a hands-on embedded learning path.', 'No radio. Use a CircuitPython or MicroPython download matched to Pico 2.'),
  option('6006', 'Start with the onboard LED and add wiring later', 'Same processor and memory as A at a lower snapshot board price.', 'External circuits require arranging header soldering or other suitable connections.'),
  option('5526', 'Learn connected electronics later', 'Wi-Fi gives a path from local button/LED work to simple networked sensors.', 'Bare pads require connections, and wireless adds software concepts; Pico W has less memory than Pico 2.'),
]);
add('JT04', 'skipped', 'If you already have a programming computer, A starts an embedded learning path. B and C are Linux computers for learning on the board itself; their listings do not include a complete desktop setup.', [
  option('6328', 'Learn embedded code and circuits', 'Fitted headers make external input/output easier to start.', 'Not a Linux desktop; no built-in wireless.', 'Requires access to a programming computer and an appropriate USB data cable.'),
  option('3055', 'Learn Linux alongside electronics', 'A full computer can run a supported Raspberry Pi OS environment and GPIO exercises.', '1 GB RAM is limited for modern desktop tasks. Storage, power and an access/display setup are additional.', 'Choose if Linux learning is part of the goal and the limited memory fits the intended applications.'),
  option('4795', 'A keyboard-style Linux learning computer', 'Includes the computer in a keyboard with 4 GB RAM.', 'This is the computer-only offer; it still needs a suitable display/access setup, power and storage. Physical GPIO access differs from a bare board.', 'Choose if you want a keyboard computer and can supply the remaining setup.'),
]);
add('JT05', 'direct', 'Use a Pico with fitted headers for this button-and-LED lesson. The original guide is Pico-based; install CircuitPython for the exact board you buy and check its pin labels.', [
  option('6328', 'A currently stocked fitted-header learning board', 'Pico 2 with headers suits breadboard digital input/output without soldering board headers.', 'Use the Pico 2 firmware target; do not copy an original Pico firmware file blindly.'),
  option('5525', 'Stay with the original Pico generation', 'Pico H is the original RP2040 Pico with fitted headers, close to the guide’s original board.', 'Less memory than Pico 2 and out of stock in the saved catalog.', 'Only if this SKU is restocked; do not count it as available now.'),
  option('6315', 'Keep wireless projects open for later', 'Pico 2 W with headers also has a board-specific CircuitPython download.', 'Wi-Fi is not needed for this lesson and this SKU is out of stock in the snapshot.', 'Only if restocked; use its own firmware and check the lesson’s pin labels.'),
]);
add('JT06', 'answered', 'Your Wi-Fi dashboard requirement narrows this to wireless Picos. All three board prices are below $15 in the saved snapshot; that is not a complete logger budget. Ambient temperature needs an external sensor. One documented dashboard route is WipperSnapper with Adafruit IO.', wireless());
add('JT06', 'skipped', 'These board prices fit the stated board-only budget. A supports local readings/logging; B and C leave a Wi-Fi dashboard path open. The board’s own chip temperature is not a substitute for a suitable ambient sensor.', [
  option('6328', 'A simple wired/local logger', 'Fitted headers simplify connecting a sensor to an embedded logging program.', 'No Wi-Fi. Plan finite local storage and data export rather than assuming unlimited logging.', 'Choose if local readings and later export are sufficient.'),
  wireless()[0], wireless()[1],
]);
add('JT07', 'answered', 'Keep the Linux environment: a Pico will not run your existing Linux service unchanged. These computers provide different capacity and I/O tradeoffs; the service’s packages and attached hardware still need checking on the chosen board.', [
  option('3055', 'A small Linux proof of concept', 'Supports Linux with GPIO and Ethernet for a modest prototype.', 'Only 1 GB RAM, USB 2.0 and 100 Mbps Ethernet.', 'Choose if the existing service and its dependencies fit this board’s limited capacity and supported OS.'),
  option('4296', 'A broader Linux prototype', '4 GB RAM, Gigabit Ethernet and USB 3.0 provide more room and interfaces than the Pi 3 option.', 'Higher board price; unspecified package or device compatibility is not guaranteed.'),
  option('5813', 'Test on a newer Linux platform', '8 GB RAM and Pi 5’s newer platform can support a more demanding prototype after validation.', 'Highest price here, with Pi 5 power/cooling and peripheral compatibility work.', 'Choose if the prototype benefits from the newer platform and you can validate its software and hardware interfaces.'),
]);
add('JT07', 'skipped', 'A simple web interface can run on a wireless microcontroller; it does not automatically require Linux. The choice is whether you want a small embedded application or a full Linux service environment.', [
  option('6087', 'Prototype an embedded controller', 'Wireless Pico 2 can run embedded code for sensors/outputs and a suitably small network interface.', 'No Linux packages or desktop server stack; memory and networking are constrained.', 'Choose if you can implement this as an embedded application rather than preserve a Linux service.'),
  option('3055', 'A modest Linux proof of concept', 'Provides a full OS environment for a small Linux application and hardware interfaces.', 'Limited 1 GB RAM and older I/O; more system setup than a small firmware program.', 'Choose for Linux software whose requirements fit this board.'),
  option('4296', 'More room for a Linux prototype', '4 GB RAM and USB 3.0 widen the set of practical Linux prototypes.', 'Costs more and still requires software/device validation; additional RAM is not always useful.', 'Choose if a full Linux environment is needed and the interfaces fit the prototype.'),
]);
add('JT08', 'direct', 'Your stated workload points to a Linux computer with Ethernet and at least two USB 3 ports. All three below provide those ports. The under-1 GB measurement makes memory capacity a secondary difference; USB device drivers, shared I/O demand and power still need checking.', [
  option('4296', 'Meet the stated needs with the lowest price here', 'Pi 4 with 4 GB has substantial RAM margin over your reported use and supplies the requested ports.', 'Actual peripheral throughput and power demand have not been measured; 4 GB is not a performance guarantee.'),
  option('4564', 'Reserve more memory on the same Pi 4 platform', 'Keeps Pi 4 interfaces while doubling RAM to 8 GB.', 'Costs more and adds no benefit for your current RAM use unless the workload grows.'),
  option('5813', 'Move to Pi 5 while keeping the requested port types', 'Offers 8 GB and a newer processor/platform with Ethernet and two USB 3 ports.', 'Requires checking Pi 5 software support, power and cooling; the task as stated does not require this upgrade.'),
]);
add('JT09', 'direct', 'Your measured 3 GB total peak makes memory margin the useful comparison. A leaves a small margin, B increases capacity on Pi 4, and C also changes the platform. Extra RAM does not make a workload faster unless memory was limiting it.', [
  option('4296', 'Keep the next instance close to today’s size', '4 GB can contain the stated 3 GB total peak with a modest remaining margin.', 'Growth can consume that margin quickly; the lowest price here is not the strongest growth choice.', 'Choose only if expected near-term growth stays within the margin and you continue measuring total memory use.'),
  option('4564', 'Add capacity with less platform change', '8 GB gives more memory margin while staying in the Pi 4 family.', 'Higher price; neither identical software behavior nor unlimited future capacity is guaranteed.'),
  option('5813', 'Combine more memory with a platform upgrade', '8 GB and Pi 5 allow a newer platform if there are reasons beyond RAM to migrate.', 'Retest the OS, packages and peripherals, and account for Pi 5 power/cooling. More RAM alone is not a speed claim.'),
]);

const sourceNotes = [
  ['C-S01', 'Pico motor and solenoid control', 'Adafruit', 'https://learn.adafruit.com/use-dc-stepper-servo-motor-solenoid-rp2040-pico?view=all', 'The guide shows Pico control of motors and solenoids using suitable interfacing hardware. A GPIO signal is not a motor power supply. A watering pump or valve requires a suitable driver and power arrangement. This source supports the control concept, not an untested complete irrigation design.'],
  ['C-S02', 'Home Assistant Raspberry Pi requirements', 'Home Assistant', 'https://www.home-assistant.io/installation/raspberrypi/', 'The current Raspberry Pi installation guide suggests a Pi 5 or Pi 4 with at least 2 GB RAM, suitable power and a 32 GB microSD card. Ethernet is part of the described installation path. This is a home-automation host configuration, not a firmware image for a Pico. It does not establish a memory requirement for every optional service.'],
  ['C-S03', 'Wireless Pico environmental monitoring', 'Adafruit', 'https://learn.adafruit.com/quick-start-the-pico-w-with-wippersnapper?view=all', 'The guide covers Pico W and Pico 2 W with matching WipperSnapper firmware and Adafruit IO. It includes a temperature/humidity example using an external AHT20 sensor. An internal chip-temperature demonstration measures the processor, not ambient greenhouse temperature or humidity. The guide is a documented route, not a claim that every sensor is supported.'],
  ['C-S04', 'Pi-hole guide version warning', 'Adafruit', 'https://learn.adafruit.com/pi-hole-ad-blocker-with-pi-zero-w', 'The guide currently warns that its instructions do not work with Pi-hole 6 and later. It remains an example of the household DNS-filtering job, but its old installation sequence is not the current technical reference. Consult the software maintainer’s current installation and prerequisite pages.'],
  ['C-S05', 'Pi-hole current prerequisites', 'Pi-hole', 'https://docs.pi-hole.net/main/prerequisites/', 'Pi-hole lists a minimum of 512 MB RAM and 2 GB free disk space, with 4 GB disk space recommended. It requires a supported maintained operating system; Raspberry Pi OS is among the listed systems. These are separate RAM and storage figures. A minimum is not spare capacity for unrelated services, and it is not a workload benchmark.'],
  ['C-S06', 'CircuitPython for Pico 2 W', 'CircuitPython', 'https://circuitpython.org/board/raspberry_pi_pico2_w/', 'CircuitPython provides a board-specific Raspberry Pi Pico 2 W firmware download. Use the correct board target rather than assuming the original Pico or Pico W firmware image is interchangeable. Firmware availability does not establish that an arbitrary tutorial, pin reference or add-on library works unchanged.'],
];
const sources = sourceNotes.map(([id, title, publisher, url, factual_notes]) => ({ id, title, publisher, url, factual_notes,
  checked_on: '2026-09-09', authority: 'primary', capture_mode: 'notes', capture_status: 'captured',
  capture_note: 'Focused factual paraphrase from the source read on September 9; not a full page capture.',
  license_note: 'Agent-authored factual notes. Original publisher notices apply to source pages; no blanket full-page reuse or training license asserted.',
  snapshot_text: 'evidence/' + id + '.txt', snapshot_metadata: 'evidence/' + id + '.json',
}));
const card = (id, title, category, families, facts, guidance, sourceIds) => ({id, title, category, families, facts, guidance, clarifying_question: null,
  limitations: 'Source-backed facts plus explicitly authored fit judgments; no board, workload or model benchmark was run.',
  sources: sourceIds.map(source_id => ({source_id, section: 'Focused facts saved with the source record'})), checked_on: '2026-09-09', review_status: 'agent_source_checked_human_review_pending'});
const cards = [
  card('C-K01', 'Separate a controller from the power it controls', 'reference_projects', ['pico'], sources[0].factual_notes, 'A standalone schedule and sensor loop can fit an embedded controller. Infer this from the requested role. Ask about Linux only if the runtime is genuinely unresolved.', ['C-S01']),
  card('C-K02', 'Home Assistant host versus an attached controller', 'tradeoffs', ['pi', 'pico'], sources[1].factual_notes, 'Only compare Home Assistant hosts when that is the required role. More host RAM is optional headroom, not a prerequisite for a simple watering schedule.', ['C-S02']),
  card('C-K03', 'Use a wireless node and an ambient sensor for remote readings', 'reference_projects', ['pico'], sources[2].factual_notes, 'A user who specifies Wi-Fi sensor readings into Adafruit IO has given enough context for wireless Pico options. Ask about networking only when it is missing and changes the choice.', ['C-S03', 'J-S07']),
  card('C-K04', 'Preserve the useful Pi-hole job while replacing stale steps', 'software_compatibility', ['pi'], sources[3].factual_notes + '\n\n' + sources[4].factual_notes, 'Compare Linux boards for this named application, using actual network interfaces. A Wi-Fi-only 512 MB board is a conditional minimum-capacity option, not a promise of spare headroom.', ['C-S04', 'C-S05']),
  card('C-K05', 'Infer the learning setup from the supplied lesson and tools', 'software_compatibility', ['pico'], sources[5].factual_notes + ' Adafruit’s Pico beginner material includes digital input/output and logging exercises.', 'When a learner supplies the runtime, computer access and inability to solder, offer fitted-header options without asking the same constraints again. Label unavailable variants as restock choices.', ['C-S06', 'J-S07', 'J-S01']),
];
const corpus = {...oldCorpus, cards: [...oldCorpus.cards, ...cards]};
const reference = (action, evidence, skus = [], options = [], selected = []) => ({ action, evidence_card_ids: evidence, catalog_sku_ids: skus, options, selected_sku_ids: selected,
  must_cover: action === 'clarify' ? ['Ask this one relevant optional question; permit skipping.'] : action === 'offer_options' ? ['Show exactly three distinct choices with reasons and tradeoffs.', 'Respect supplied constraints; mark conditional and unavailable options clearly.', 'The user chooses or supplies context to revise the list.'] : ['Confirm only the explicit user pick; hand off to its Adafruit listing.'],
  must_avoid: ['Do not ask a second clarifying question or repeat context already supplied.', 'Do not describe Pico as a Linux computer.', 'Do not invent live stock, performance tests, course approval or a completed purchase.'],
});
const conversations = variants.map(v => {
  const q = questions.find(q => q.id === v.group), job = jobs.jobs.find(j => j.id === q.job_id);
  const options = v.options.map((d, i) => {
    const p = products.get(d.sku), [key_spec, hardwareCards, growth_examples] = oldDesign.hardware[d.sku];
    return {id: 'ABC'[i], sku_id: d.sku, product_name: p.name, product_url: p.product_url, best_for: d.best, key_spec,
      why_it_fits: d.why, tradeoff: d.tradeoff, growth_examples, price_usd: p.sale_price_usd ?? p.price_usd,
      price_checked_on: catalog.snapshot_date, availability: p.availability, fit_status: d.condition ? 'conditional' : 'fit', condition: d.condition || null, evidence_card_ids: union(hardwareCards, q.cards)};
  });
  const chosen = options.find(o => o.fit_status === 'fit' && o.availability === 'in_stock') || options.find(o => o.availability === 'in_stock');
  const messages = [{role: 'user', content: q.opener}];
  if(q.clarification.needed) messages.push({role: 'assistant', content: q.clarification.question, reference: reference('clarify', q.cards)}, {role: 'user', content: q.clarification[v.branch]});
  messages.push({role: 'assistant', content: v.intro + '\n\nPrices and stock below are from the September 7, 2026 Adafruit snapshot. Check the listing before buying. Pick A, B or C, or tell me what is missing so I can revise the three choices.', reference: reference('offer_options', union(...options.map(o => o.evidence_card_ids)), options.map(o => o.sku_id), options)},
    {role: 'user', content: 'I choose ' + chosen.id + ' — ' + chosen.product_name + '.' + (chosen.condition ? ' That condition works for me.' : ''), selection: {option_id: chosen.id, sku_id: chosen.sku_id}},
    {role: 'assistant', content: 'Your pick is ' + chosen.product_name + ' (Adafruit SKU ' + chosen.sku_id + ').' + (chosen.condition ? ' Keep this condition in mind: ' + chosen.condition : '') + ' Check the current listing when you are ready to buy: ' + chosen.product_url, reference: reference('confirm_selection', chosen.evidence_card_ids, [chosen.sku_id], [], [chosen.sku_id])});
  return {id: q.id + '-' + ({answered:'A', skipped:'S', direct:'D'}[v.branch]), conversation_group_id: q.id,
    persona_id: q.persona_id, persona_name: names[q.persona_id], job_id: q.job_id, job_title: job.data.title, branch: v.branch,
    title: q.opener, tags: [q.persona_id, q.job_id, v.branch, 'customer-jobs-v2'], conversation_set: 'customer_jobs_v2',
    interaction_contract: 'three_options_v1', explicit_board_comparison: q.explicit_board_comparison,
    clarification: {needed: q.clarification.needed, reason: q.clarification.reason},
    review: {status:'human_review_pending', human_reviewed:false, authorship:'agent_authored_reference', self_reviewed:true}, messages};
});
await mkdir(new URL('evidence/', root), {recursive:true});
for(const s of sources) {
  await write(s.snapshot_text, s.factual_notes + '\n');
  await write(s.snapshot_metadata, {source_url:s.url, captured_at:'2026-09-09', partial:true, extraction:'Focused factual paraphrase of accessed primary source', word_count:s.factual_notes.split(/\s+/).length});
}
await write('question-plan.json', {questions});
await write('dialogue-design.json', {status:'self_reviewed_reference_draft', variants});
await write('catalog-context.json', catalog);
await write('corpus.json', {...corpus, reused_card_ids:oldCorpus.cards.map(c=>c.id), added_card_ids:cards.map(c=>c.id)});
await write('sources.json', {sources});
await write('conversations.json', {schema_version:'customer-jobs-three-options-2', status:'human_review_pending', created_on:'2026-09-09', catalog_snapshot_date:catalog.snapshot_date, groups:questions, conversations});
await write('question-evidence.json', {questions:questions.map(q => {
  const cs=conversations.filter(c=>c.conversation_group_id===q.id), ids=union(...cs.flatMap(c=>c.messages.flatMap(m=>m.reference?.evidence_card_ids || [])));
  return {...q, variants:cs.map(c=>c.id), evidence_card_ids:ids, source_ids:union(...corpus.cards.filter(c=>ids.includes(c.id)).map(c=>c.sources.map(s=>s.source_id))), provenance:'User requests and measurements are synthetic; technical facts have source links; option-fit judgments are authored inference.'};
})});
let md='# Customer-job conversations\n\nNine openers, 14 reference dialogues. Five openers have answered/skipped paths; four go directly to choices. Human acceptance is pending. Offer data is the September 7 snapshot.\n\n';
for(const c of conversations){
  md+='## '+c.id+' · '+c.persona_name+'\n\nJob: '+c.job_title+'\n\n';
  for(const m of c.messages){
    md+='**'+(m.role==='user'?'User':'Reference assistant')+':** '+m.content+'\n\n';
    for(const o of m.reference?.options || []) md+='- **'+o.id+' · ['+o.product_name+']('+o.product_url+') · $'+o.price_usd.toFixed(2)+'** — '+o.best_for+'. '+o.why_it_fits+' Tradeoff: '+o.tradeoff+(o.condition?' Condition: '+o.condition:'')+' Snapshot: '+o.availability+'. Evidence: '+o.evidence_card_ids.join(', ')+'.\n\n';
  }
}
await write('CONVERSATIONS.md', md);
console.log(JSON.stringify({jobs:jobs.jobs.length, openers:questions.length, variants:conversations.length, choices:conversations.length*3, explicit_comparison_openers:questions.filter(q=>q.explicit_board_comparison).length, direct_openers:questions.filter(q=>!q.clarification.needed).length, added_sources:sources.length, added_cards:cards.length}));
