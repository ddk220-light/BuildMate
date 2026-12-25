# Adafruit audience research for the Pi/Pico chooser

Research date: 8 September 2026. Scope confirmed by the user: prioritize people choosing one Raspberry Pi computer or Pico from Adafruit.

## Decision

Keep three profiles, organized around the visitor's purpose and decision context: **Robin, project maker; Alex, hands-on learner; Morgan, returning technical builder**. The original hobbyist/student/professional set was a reasonable starting hypothesis, but it overemphasized experience level and occupation.

The strongest addition is a journey shared across personas: **turn a tutorial or existing project into a compatible board choice**. “Build a plant monitor,” “learn electronics” and “run Pi-hole” are project examples; a journey also needs an entry trigger, the uncertainty to resolve and a useful endpoint.

These are research-informed hypotheses for BuildMate. We did not find reliable public Adafruit transaction data or a representative customer survey that ranks these audiences. We therefore cannot call them the retailer's three largest buyer segments or claim that the journeys are its most frequent. Their priority below reflects evidence of the problem and fit with our current product scope.

## Research approach and limits

The [evidence register](../research/adafruit-audience/2026-09-08/evidence.json) records 20 sources: nine retailer/manufacturer/context pages, nine public discussion threads, and two UX-method sources. The discussions were deliberately selected for board choice, beginner friction, existing equipment, or software/hardware compatibility. Five are from 2024–2026; four older examples help illustrate recurring problems. This is a qualitative, search-selected sample with no frequency estimates.

The forum records explicitly identify the search-indexed text used; they are not represented as full-page captures. Direct retrieval of the retained display-project thread returned 403. Public posters' descriptions and reported purchases were not independently verified. Support forums overrepresent people encountering problems; retailer guides show what Adafruit supports, rather than who actually buys most.

We screened out a tempting demographic shortcut: Adafruit's own write-up says the old Jameco hobbyist survey does not represent communities such as Adafruit. We did not copy its demographic percentages, use another retailer's audience as Adafruit's, or equate website traffic and forum counts with buyers. [E17: survey limitation](https://blog.adafruit.com/2015/08/13/jamecos-great-american-electronics-hobbyist-survey/)

The profile names, personal interests, opening questions and predicted reactions are fictional design choices. Their supporting needs are traceable below; no interview quotes have been invented. UX guidance supports combining behavioral context with the tasks people are trying to accomplish, and then testing those assumptions with likely users. [E18: personas and jobs](https://www.nngroup.com/articles/personas-jobs-be-done/), [E19: learning user needs](https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs)

## What the evidence changes

**Project fit and a usable learning path belong beside specifications.** Adafruit's board-selection guide explicitly addresses overlapping features and explains reasons to choose between boards. Its Pico learning materials support both programming-led exploration and a low-code route. We should compare the effort and example path that come with a board, along with its capabilities. This is a product inference from retailer guidance, not a measured shopper preference. [E03: board choice](https://learn.adafruit.com/choose-your-circuitpython-board/overview), [E04: Pico and CircuitPython](https://learn.adafruit.com/getting-started-with-raspberry-pi-pico-circuitpython?view=all), [E05: Pico with WipperSnapper](https://learn.adafruit.com/quick-start-the-pico-w-with-wippersnapper)

**An outcome-led maker is well supported.** A July 2026 newcomer asked for the cheapest Raspberry device for an outdoor sensing/control idea. Another shopper described an art project, reported buying a Pi and an unsuitable display combination, and sought a workable alternative. These examples support a persona who can describe the desired result but needs help translating it into a platform choice. They do not establish that gardening or art is the largest category. [E08: first controller project](https://forums.adafruit.com/viewtopic.php?t=224398), [E09: display project](https://forums.adafruit.com/viewtopic.php?t=221855)

**“Student” is unnecessarily narrow.** Adafruit's stated audience spans ages and skill levels; its learning paths are available to independent learners as well as formal students. Keep first-success, understandable prerequisites and spending limits, while removing assumptions that being young, enrolled or having little money defines the visitor. A first-time Pico sensor user's support request illustrates the gap between buying a board and getting the first example working. [E01: Adafruit's audience](https://www.adafruit.com/about), [E11: first sensor project](https://forums.adafruit.com/viewtopic.php?t=184555)

**Expertise is uneven.** A software developer who already owned Pis still needed help choosing an architecture for an animatronic prop. A separate software-oriented customer was unsure about power and reused parts for an art project. Morgan should be a returning builder with specific requirements and some knowledge gaps, rather than an all-knowing professional. Both examples include hardware beyond this catalog; their relevance is behavioral. [E10: Pi project planning](https://forums.adafruit.com/viewtopic.php?t=210552), [E16: software and electronics confidence](https://forums.adafruit.com/viewtopic.php?t=222870)

**Tutorial compatibility needs an explicit journey.** A Pi-hole customer reported a mismatch between a purchased display and the linked instructions. Today, Adafruit's Pi-hole guide warns about reports of incompatibility with version 6 and later. Guide date, supported software and exact board/peripheral identity can be decisive, even when a product's headline specifications look sufficient. [E13: purchaser's mismatch](https://forums.adafruit.com/viewtopic.php?t=160540), [E06: current guide warning](https://learn.adafruit.com/pi-hole-ad-blocker-with-pi-zero-w)

**Educators are a real audience with different buying needs.** Adafruit explicitly offers classroom resources, packs and educator support. One teacher's project request combines student learning, display quality, batteries and a multi-unit budget. For our single Pi/Pico choice spike, retain a teacher selecting a trial board as a secondary journey. Full classroom purchasing deserves its own persona and workflow when it becomes a target; merging all teacher needs into Alex would hide the buyer/user distinction. [E02: educator offering](https://www.adafruit.com/educators), [E15: teacher's project](https://forums.adafruit.com/viewtopic.php?p=770203)

## The revised three personas

The [editable profiles](../review-studio/personas.seed.json) contain about 165–175 words each, with the same fields. The table explains why their distinctions matter.

| Persona | What defines this visit | What should distinguish the three choices | Evidence and remaining assumptions |
| --- | --- | --- | --- |
| 🌱 Robin — Project maker | Has a concrete idea or inspiring example; needs a feasible route to it. | Fit to the outcome, setup effort, existing parts, power/space, and a useful guide. | E03, E05, E08, E09, E12. Exact interests and preference for a short setup are hypotheses. Do not assume Robin can code or solder. |
| 🎓 Alex — Hands-on learner | Wants an understandable first success and a next experiment. May be a student or an adult learning independently. | Learning path, programming environment, included headers, prerequisites and cost to get started. | E01, E04, E05, E07, E11. The example budget constraint and confidence level need validation; age and enrollment are not selection rules. |
| 🛠️ Morgan — Returning technical builder | Brings existing code, equipment or requirements; needs to resolve a specific trade-off. | Software/peripheral compatibility, reuse versus replacement, resource needs and integration effort. | E06, E10, E13, E14, E16. Do not assume expert knowledge of every electronics topic, or that a new purchase is necessary. |

A real person may resemble different profiles on different visits. These are design aids for shaping examples and explanations, not labels the model should silently assign to a shopper.

## Critical journey candidates

**Decision update, 8 September 2026:** the user agreed J1, J2 and J3 as the starting set and requested a dedicated Journeys tab. It is now available with editable details. J3 starts with **pasted tutorial text**, with URL input deferred. The [journey record](buildmate-journeys.md) separates the delivered design workspace from future advisor behavior. This agreement does not change the research limitations below.

Priority means **what to develop and test first for this spike**, based on relevance and a distinct decision problem. It is not a sales-volume ranking. No conversion or interview study has validated the order.

| Priority / journey | Likely visitor and entry | Main uncertainty | Useful endpoint and evidence |
| --- | --- | --- | --- |
| First — J1: Turn an idea into a board shortlist | Robin; “I want a plant monitor / interactive object.” | What does the project need, and does a microcontroller or Linux computer suit it? | Three scoped options with understandable effort and capability trade-offs; user picks or gives one missing constraint. E03, E05, E08, E09. |
| First — J2: Choose a first learning board | Alex; “I know a little Python and want to try LEDs and sensors.” | What will be easiest to learn with the tools and budget available? | Three choices explain a first exercise, what setup is needed and the next learning step. E04, E05, E07, E11. |
| First — J3: Follow or adapt a tutorial | Any persona; brings a guide, board name or existing part. | Does the exact variant, software version and peripheral combination work, and what changes if I substitute? | Three clearly qualified choices; mismatches and unverified compatibility remain visible. E04, E06, E09, E10, E13. |
| Next — J4: Choose a board for a named software workload | Morgan, sometimes Robin; “I want a small home dashboard / Pi-hole service.” | Software support, capacity, connectivity and whether a larger model provides a useful benefit. | Three compatible comparisons with stated workload assumptions; no invented RAM requirements. E06 and E13 support this example but not its relative popularity. |
| Next — J5: Reuse, replace or upgrade | Morgan; has a current board and a new constraint or deployment setting. | Is the existing setup enough, and what would a change actually solve? | User understands the case for reuse and the trade-offs between purchasable alternatives. E10, E14, E16. The exact reuse presentation needs a product decision. |
| Later — J6: Choose one board to trial for teaching | An educator choosing a sample before a workshop/class. | Fit to lessons, learner equipment and teaching setup. | A single-board decision with classroom needs recorded for later validation. Bulk procurement and kit assembly remain a separate workflow. E02, E15. |

Suggested next conversation exercise: write one detailed example for each of J1, J2 and J3 before expanding the development set. Test both an answered clarification and a skipped clarification across those examples, plus one user refinement. This allocation is our proposed coverage plan, not a discovered market statistic.

## Implications for the choice flow and research corpus

Preserve the user's product contract: at most one optional clarifying question, then three explained options, followed by a pick or added context and a revised set. The maximum number of questions and the number three are product decisions; the research does not validate them.

The most useful question should resolve the largest remaining decision gap for that request. For example: whether a project needs to run Linux software, whether a beginner needs a soldering-free start, or whether a tutorial must work unchanged. These are alternative examples, not a questionnaire to ask every visitor.

For later RAG and conversation work, each candidate needs traceable evidence for exact board identity, task fit, software/library compatibility, meaningful limitations, setup prerequisites, and a current usable example. Prices and stock still come from the catalog. Public forum accounts belong in audience research as evidence of decision friction; their technical answers must not become authoritative RAG facts without separate checking.

A Pico supports embedded applications. Explain its limits through the operating system, resources and interfaces; avoid the earlier wording that a microcontroller cannot run applications. [E07: manufacturer documentation](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html)

The three-choice design also needs two explicit decisions before writing golden conversations. First, a constrained catalog may not contain three suitable choices: E09's eventual solution was outside Pi/Pico. Do not label an incompatible option as a valid fit to fill a slot; decide how to present conditional alternatives or an honest catalog gap. Second, J5 may conclude that an existing board is sufficient. Agree how reuse appears while keeping the product focused on a single choice. This research records these questions; it does not silently change the interaction contract.

## What would validate this

Run a small first round with recent or prospective Pi/Pico choosers: for example, two visitors matching each buying context. This is a practical initial test suggestion, not a statistically representative sample or a fixed research requirement.

Ask them to bring their actual project, existing equipment and any tutorial. Observe how they choose today, which facts change their minds, whether the optional question helps, and whether the three choices let them explain a preference. Record selection, need for refinement, uncertainty about compatibility, and reasons to leave. Recruit at least one teacher separately if J6 is promoted.

Only real behavioral evidence and, if available later, consented retailer/customer analytics can establish prevalence, conversion impact or journey priority. Update the profiles when observations disagree with them.

## Delivery and generalization

The three short profiles and their source links were revised in the local Personas workspace. A copy of the earlier seed is retained in the [research folder](../research/adafruit-audience/2026-09-08/personas-before-research.json). Existing catalog decisions and conversation drafts are separate.

The repeatable process is: define the chooser's scope; examine the retailer's offering; collect several concrete customer decision accounts; distinguish observed needs from inferred behavior; select a small number of useful profiles; map journeys to sources; then validate with actual choices. For Best Buy/laptops, redo the evidence and decision attributes. The persona format can transfer; these Adafruit profiles should not simply be renamed.
