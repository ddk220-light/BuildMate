**Healthcare simulation opportunities — U.S. / California — 9 September 2026**

The strongest healthcare entry point is a supplier-embedded comparison of **cash rental versus purchase for an already-approved equipment item**. It has a tangible commitment, a small deterministic engine, understandable duration sensitivity, and a direct quote/catalog connection. The product would answer “At what duration does buying become cheaper, and when can this arrive?” Clinical equipment selection remains external. Two useful comparison candidates are **Medicare prescription-payment timing** and **home-care shift coverage**. A **consumable replenishment planner** is the simplest commerce fallback, although its consequences may be too small to justify a separate product.

Healthcare should enter the broader market comparison as a selective opportunity, with conditions attached. Deterministic cost and schedule calculations can be trustworthy; diagnosis, treatment selection, recovery prediction, personalized biological outcomes and medication optimization are unsuitable first MVPs. This study proposes products, not medical or insurance advice. All scores are analyst judgments, using the shared seven dimensions and weights. A high score does not establish customer demand.

| ID | Opportunity | Score / 100 | Gate |
|---|---|---:|---|
| 01 | Plan cost and cash demand | 75 | Conditional |
| 02 | Self-pay quote completeness | 77 | Conditional |
| 03 | Equipment rental versus purchase | 86 | Pass |
| 04 | Appointment/transport commitment | 76 | Conditional |
| 05 | Medicare payment timing | 82 | Pass |
| 06 | Home-care shift coverage | 81 | Conditional |
| 07 | Approved equipment physical fit | 72 | Conditional |
| 08 | Coverage-transition dates | 74 | Conditional |
| 09 | Clinic equipment capacity | 75 | Conditional |
| 10 | Consumable supply cadence | 82 | Pass |

“Pass” refers to the explicitly bounded prototype, not production readiness, clinical suitability or demonstrated commercial success.

**01. Health-plan cost and cash-demand explorer**

A person compares two offered plans across a user-defined sequence of covered services. Premiums, deductible spending and later cost sharing appear as cumulative curves and monthly cash bars. Moving a hypothetical service between scenarios shows whether a higher premium changes the preferred option or simply shifts when money is needed. The assistant parses benefit summaries and identifies missing allowed charges; it never forecasts illness.

[HealthCare.gov already estimates yearly costs using utilization levels](https://www.healthcare.gov/choose-a-plan/your-total-costs/), and [Covered California operates Shop and Compare](https://www.coveredca.com/support/before-you-buy/cost-of-health-insurance/). Therefore, the proposed differentiation is an inspectable event-by-event explanation. Begin with two single-adult employer plans sharing a simple deductible/coinsurance structure. A benefits specialist should verify scripted calculations, while users compare the visual against their existing table. Employer or benefits-platform distribution is a hypothesis; another generic plan calculator has weak differentiation.

**02. Self-pay episode quote completeness map**

For an already-ordered outpatient service, compare two locations using their written estimates. A diagram separates facility, professional and ancillary components. Missing quotes remain visibly unpriced, so a low advertised charge cannot silently win. Users add confirmed travel expenses and their own time-cost assumptions; changing an unresolved component reveals whether it could reverse the decision.

The key source finding is that [CMS currently describes good-faith estimates as covering one provider or facility](https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/know-your-medical-bill-rights/know-your-medical-bill-rights-when-not-using-insurance); multiple participants may require separate estimates. [MDsave already assembles and sells upfront procedure bundles](https://www.mdsave.com/providers). Start with identical clinician-confirmed imaging protocols and explicit radiologist-fee inclusion. Compare extraction and totals with billing staff. Neither clinical equivalence nor a final guaranteed bill follows from this visualization.

**03. Medical-equipment rental versus purchase timeline**

This is the recommended first experiment. Give a supplier two verified quotes for the same approved manual-wheelchair configuration. Normalize billing periods, delivery, collection, accessories, deposits and cancellation terms. A duration slider moves the return date; the rental cost rises in billed steps while a purchase line stays visible. Refundable deposits appear as tied-up cash, distinct from expense.

[Medicare explains that rental, purchase and eventual ownership depend on the equipment and coverage](https://www.medicare.gov/coverage/durable-medical-equipment-dme-coverage). The first MVP should consequently use cash quotes, with an optional separately confirmed insurance-payment schedule. It must not assume that anyone can substitute buying for a required rental. Expected use is a user-selected range, never a predicted recovery date. Validate against supplier invoices for fixed durations and measure whether buyers understand the break-even point. Supplier payment for an embedded tool remains unproven.

**04. Appointment and transportation commitment planner**

A caregiver pastes already-offered appointment slots and a clinician-supplied timing window. The engine enumerates a small number of feasible itineraries, checks overlaps and totals travel, unpaid time and outlay. Parallel patient, driver and appointment lanes show when “combining trips” creates an impossible pickup or a long idle interval.

[DHCS describes Medi-Cal transportation for covered visits and prescription/equipment pickup, including booking lead-time considerations](https://www.dhcs.ca.gov/services/medi-cal-resources/frequently-asked-questions-for-medi-cal-transportation-services/). Eligibility and transport mode require confirmation. [DMHC access standards also contain clinical exceptions](https://www.dmhc.ca.gov/healthcareincalifornia/yourhealthcarerights/timelyaccesstocare.aspx); they cannot become invented appointment availability or an urgency algorithm. Begin with three appointments in one metro and manually entered travel times. A coordinator reviews feasibility and compares the result with manual scheduling. This could complement an existing navigator rather than become another calendar.

**05. Medicare drug-payment cash-flow replay**

The member keeps the same prescriptions and expected pharmacy liabilities, then compares paying at the pharmacy with the Medicare Prescription Payment Plan. Two monthly bar series share one annual-total marker; a ribbon shows the unpaid balance. The consequential lesson is that deferring a payment creates later obligations, which can grow as fewer months remain.

[Medicare states that this option changes timing without lowering drug costs and identifies the 2026 covered Part D cap as $2,100](https://www.medicare.gov/prescription-payment-plan/before-payment-option). Its [worked examples explicitly use a different first-month cap calculation](https://www.medicare.gov/prescription-payment-plan/examples). Reproducing those examples supplies a useful correctness check. Start with confirmed monthly member liability and no assistance-program coordination. The arithmetic is attractive, but Medicare already offers examples and estimates: interactive budget comprehension must beat that free alternative. Plan or counseling distribution is more plausible than an unsupported consumer subscription.

**06. Home-care shift coverage and household budget planner**

Families compare agency commitments against an established weekly care plan and known family availability. A coverage heatmap exposes unfilled intervals, overlaps and workers unavailable for a required task. Dragging a quoted minimum-length shift fills some gaps and updates total cost and separately tracked authorized hours. This resolves a real purchasing uncertainty: a low hourly rate may imply an expensive or impractical shift package.

[California CDSS says county assessment establishes IHSS services and hours, and recipients hire providers](https://www.cdss.ca.gov/in-home-supportive-services). The simulation imports the actual authorization; it does not infer entitlement or care needs. [Wellthy already provides coordinated care projects, shared participation and calendars](https://wellthy.com/faq-categories/using-the-wellthy-platform), establishing competition and an adjacent distribution model. Start with one adult, two family helpers and one agency quote. A care coordinator validates every interval and fee. Better gap detection is the outcome to test, not improved health.

**07. Approved mobility-equipment delivery and home-fit rehearsal**

The user measures an opening and delivery path, then drags an equipment footprint through a scale drawing. Open and folded configurations remain distinct; measurement uncertainty appears as an envelope. The decision is whether a supplier needs to inspect an uncertain corner before the order, or whether one externally approved variant poses an obvious physical conflict.

[Drive publishes open/folded dimensions for its Blue Streak wheelchair](https://shop.drivemedical.com/us/en/products/mobility/wheelchairs/standard-wheelchairs/blue-streak-wheelchair/p/BLS18FBD-SF). However, the retrieved page also contains an inconsistent item identifier, illustrating why exact SKU confirmation matters. A bounding box cannot certify turning, occupied clearance, transfers, safe use or clinical fit. Restrict the first prototype to unoccupied folded-chair delivery/storage screening, and check it against measured equipment and a real route. Catalog redistribution and CAD rights were not established.

**08. Coverage-transition dates and cash commitment map**

A person leaving a job imports a continuation notice and a confirmed alternative coverage offer. Policy bands show active dates, gaps, overlap and premiums; the initial payment and deductible reset are separate events. The assistant helps reconcile termination letters and employer messages, without selecting insurance or calculating eligibility.

[The Department of Labor describes federal COBRA election and initial-payment windows](https://www.dol.gov/agencies/ebsa/about-ebsa/our-activities/resource-center/faqs/cobra-continuation-health-coverage-workers). Its official search extraction was readable, but direct opening failed; an actual notice is essential for personalized dates. [Covered California distinguishes COBRA exhaustion from nonpayment](https://www.coveredca.com/special-enrollment/). Begin with counselor-assisted comparison for one adult and explicitly confirmed effective dates. The value is recognizing coverage gaps and catch-up cash obligations. Rule variants and consequences make autonomous enrollment guidance unsuitable for an initial product.

**09. Small-clinic equipment and appointment capacity sandbox**

A practice deciding whether to buy a second shared device replays one de-identified day. Anonymous patient tokens move through two workflow stages, while resource lanes show staff, room and device occupancy. Turning on an additional device reveals whether another resource still constrains throughput. Deterministic event timing uses observed arrivals and fixed stage durations; alternative delays are named scenarios, not demand forecasts.

[Simul8 already offers healthcare simulation covering outpatient flow, staffing and equipment bottlenecks](https://www.simul8.com/applications/healthcare/). This confirms precedent, not a vacant market. The first scope needs one workflow, one shared device and an operations partner with usable logs. Validate replay timing and staff assumptions before comparing purchases. Useful decision value is high, but calibration and institutional sales make this a weaker small-team entry than quoted household equipment.

**10. Home-care consumable supply cadence planner**

For a product the household already uses, simulate whole-pack orders against observed consumption, current inventory and confirmed delivery timing. A stock curve steps downward between deliveries; a cadence change reveals shortages, excessive storage and payment spikes. The assistant turns “a bag lasts about a week” into a usage assumption that the user confirms, and resolves bag-versus-case units.

[Medline offers recurring delivery choices for continence supplies](https://athome.medline.com/en/subscription-info-page), while an [actual product page specifies a 15-unit bag](https://athome.medline.com/en/medline-ext-wear-high-capacity-disposable-brief-l-15ct-mtb80500z). That example shows out-of-stock messaging and must not become a live availability claim. Start with one existing SKU over eight weeks and confirmed cart terms. Compare decisions with the retailer’s existing selector and observed household use. The engine never recommends lower hygiene frequency, different absorbency or clinical substitutions to save money.

The evidence suggests that **inputs and distribution, rather than numerical sophistication, are the main constraints**. [CMS requires hospital price displays and machine-readable files and updated enforcement in 2026](https://www.cms.gov/priorities/key-initiatives/hospital-price-transparency), but a public hospital rate is not a complete personalized episode quote. Likewise, a catalog dimension is not a professional fitting, and a program webpage is not a benefits authorization. The JSON records source dates, access notes, reuse uncertainty and one relevant source for every idea. No public API or commercial catalog-reuse license was assumed.

The shared architecture fits these opportunities well. Conversation proposes a typed patch to price periods, dates, inventory or resource constraints; the user confirms uncertain fields; a deterministic engine recalculates from the same scenario and source snapshot. Direct controls edit that same state. Every result should expose its inputs and show missing information that could change the choice. No model training, generated media, live claims integration or production connection is needed to demonstrate initial utility.

Clinical prediction stays outside this scope. [FDA’s current clinical-decision-support material distinguishes non-device functions from device software, including patient/caregiver uses](https://www.fda.gov/medical-devices/medical-devices-news-and-events/town-hall-clinical-decision-support-software-final-guidance-03112026). [HHS explains that health-app obligations depend on function, information and relationships](https://www.hhs.gov/hipaa/for-professionals/special-topics/health-apps/index.html). These sources support identifying boundaries; they do not determine that any eventual product is exempt. For research prototypes, manual non-identifying quotes and hypothetical schedules are sufficient.

The recommended next research step is a small supplier-assisted comparison of the equipment prototype concept against ordinary quotes. Establish whether buyers can identify the consequential duration and fee differences, whether source entry is manageable, and whether a supplier wants to embed it. Use medication-payment timing as the strongest arithmetic benchmark and care-shift coverage as the stronger human coordination alternative. If partner access proves difficult, consumable cadence is a simpler test, with a lower ceiling on decision value. Do not invest in broad health prediction, comprehensive insurance adjudication or a generalized hospital digital twin before those narrower value hypotheses are supported.

