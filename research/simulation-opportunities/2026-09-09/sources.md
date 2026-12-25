# Research source inventory

Primary links and access notes for the opportunity study. A listed source supports the recorded claim; it does not validate every proposed product feature.

## Energy

### E-S01: PVWatts V8 API
[National Laboratory of the Rockies (NLR, formerly NREL)](https://developer.nlr.gov/docs/solar/pvwatts/v8/) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
V8 accepts coordinates, array geometry and losses; exposes hourly DC/AC power and weather metadata, using TMY resources.
Opened full API documentation. API key required; 1,000 requests/hour stated. Public documentation is not a product catalog license.

### E-S02: ModelChain
[pvlib contributors](https://pvlib-python.readthedocs.io/en/stable/user_guide/modeling_topics/modelchain.html) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
ModelChain combines a PVSystem, Location and selected models with weather input.
Opened stable documentation displaying version 0.15.2; this is a Python modeling library, not a weather source or calibrated portable-station model.

### E-S03: pvlib-python repository and license
[pvlib contributors](https://github.com/pvlib/pvlib-python) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
pvlib-python is available under BSD-3-Clause.
Opened repository and license declaration. Preserve applicable notices; upstream data rights remain separate.

### E-S04: Battery Storage: Front of Meter
[NLR / SAM](https://samrepo.nlr.gov/help/battery_storage_fom.html) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
SAM documents converter losses, ancillary consumption and charging/discharging/idle loss modes.
Opened help page. Reference for loss accounting; utility-oriented defaults do not establish a portable station's efficiency.

### E-S05: System Advisor Model repository
[NLR / Alliance for Energy Innovation](https://github.com/NatLabRockies/SAM) — published/updated: README cites System Advisor Model Version 2026.7.3 (2026); accessed: 2026-09-09.
SAM uses SSC compute modules; SAM code has BSD-3-Clause terms and bundled stepwise/LHS binaries have LGPL terms.
Opened repository. Review selected SSC dependency licenses separately before distributing a build.

### E-S06: PVGIS 5 user manual
[European Commission Joint Research Centre](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/pvgis-5-user-manual_en) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
PVGIS offers hourly multi-year data and off-grid calculations; manual states unrestricted use of results, and off-grid calculations use fixed whole-system performance ratio 0.67.
Opened manual; 5.3 described as current default. Useful baseline, not product-specific portable battery calibration.

### E-S07: PVGIS API non-interactive service
[European Commission Joint Research Centre](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/api-non-interactive-service_en) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
API provides hourly series and off-grid parameters including daily energy and 24-hour load shares; AJAX access is disallowed and rate limit is 30 calls/second/IP.
Opened API. Fetch through local service and retain data snapshots; inspect chosen database coverage/year availability.

### E-S08: Disclaimer: Data and Software
[NLR](https://www.nlr.gov/disclaimer) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
For covered server data, free use/copy requires retaining the full notice and crediting DOE/NLR/Alliance; endorsement is not granted.
Opened terms. Do not assume every third-party weather product inherits these terms; chosen NSRDB dataset terms need checking.

### E-S09: DELTA 3 Plus User Manual (US)
[EcoFlow](https://manuals.ecoflow.com/us/product/delta-3-plus?lang=en_US) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
US manual gives solar input and explicit total Voc/Isc limits per setup, with port, output and temperature constraints.
Search-index text read; opened URL returns limited dynamic content. Cross-checked accessible manufacturer-authored PDF E-S10. No bulk catalog reuse license established.

### E-S10: DELTA 3 Plus Portable Power Station User Manual
[EcoFlow; PDF hosted by EcoFlow Ireland](https://www.ecoflow.ie/wp-content/uploads/2025/03/EcoFlow-DELTA-3-Plus-Portable-Power-Station-User-Manual.pdf) — published/updated: PDF copyright 2024; no revision date verified; accessed: 2026-09-09.
Manual lists 1024 Wh capacity and region-specific AC specifications; solar input is 11–60 V, 15 A and 500 W per port.
Opened 29-page PDF, including specifications on pages 27–28. This mirror may lag the US live manual; bind each profile to model, region and revision.

### E-S11: MPPT sizing calculator
[Victron Energy](https://mppt.victronenergy.com/?locale=en) — published/updated: What's-new entries include 2026-03-10 and 2026-01-06; accessed: 2026-09-09.
Existing calculator accepts panel electrical parameters, series/parallel arrangement, temperatures and cable dimensions; shows voltage/current graphs.
Search-index interface read; opened application requires JavaScript. Calculator implementation/catalog reuse rights not verified.

### E-S12: Matching solar modules to MPPT charge controllers
[Victron Energy](https://www.victronenergy.com/blog/2014/03/28/matching-victron-energy-solar-modules-to-the-new-mppt-charge-regulators/) — published/updated: 2014-03-28; accessed: 2026-09-09.
Worked examples show voltage changes with temperature and the distinction between startup and operating voltage.
Opened article. Physics reference; its historical controller values must not be substituted for current product manuals.

### E-S13: What can a Yeti power?
[Goal Zero](https://help.goalzero.com/hc/en-us/articles/39082100367003-WHAT-CAN-A-YETI-POWER) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
Goal Zero offers a Watt Calculator and runtime guidance, establishing existing consumer sizing tools.
Opened support article. Calculator existence is precedent, not evidence of demand for a new tool or transferable content rights.

### E-S14: Starlink Mini specification sheet
[Starlink / SpaceX](https://www.starlink.com/public-files/specification_sheet_mini.pdf) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
Mini specification sheet lists average power and a separate USB-PD source requirement.
Opened 8-page PDF. No broad redistribution license established; use linked specifications and user-entered measurements.

### E-S15: How do I calculate how much power a CFX3 will draw?
[Dometic](https://support.dometic.com/en/cfx3-coolers/How-do-I-calculate-how-much-power-a-CFX3-will-draw-4b40) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
Dometic provides approximate battery-runtime arithmetic using usable battery capacity and average cooler consumption.
Opened support article. Its generic chemistry fractions are not universal measured efficiencies; no thermal/food-safety prediction is supported.

### E-S16: 800W Alternator Charger
[EcoFlow US](https://us.ecoflow.com/products/800w-alternator-charger) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
Commercial alternator charger connects vehicle charging to portable batteries; page says vehicle alternator capacity must support draw.
Opened product page. Advertised maximum is not a measured time-varying charge curve; availability/price and vehicle compatibility must be rechecked per selection.

### E-S17: ROLL-ON 7200W/3600W 2.5kWh Power Supply
[Milwaukee Tool](https://www.milwaukeetool.com/products/details/roll-on-7200w-3600w-2-5kwh-power-supply/3300r) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
Milwaukee sells jobsite battery power for tools and charging, with distinct peak power, continuous power and energy specifications.
Opened product page and official manufacturer video search result. No public fleet/API or catalog license established.

### E-S18: Power and HVAC Equipment Rental Solutions
[Sunbelt Rentals](https://www.sunbeltrentals.com/solutions/power-generation-equipment/) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
Sunbelt offers temporary battery storage for projects/events and existing load-sizing assistance.
Opened page. It establishes a rental channel, not demand for proposed software; local stock, quotes and telemetry feeds are unverified.

### E-S19: Backup Power Safety
[PG&E](https://www.pge.com/en/outages-and-safety/safety/electric-safety/backup-power-safety.html) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
PG&E supplies backup-power guidance and links a portable battery support program.
Opened page. California context only; no eligibility, availability or funding assumptions imported into proposed consumer tool.

### E-S20: pvlib.pvsystem.pvwatts_dc
[pvlib contributors](https://pvlib-python.readthedocs.io/en/stable/reference/generated/pvlib.pvsystem.pvwatts_dc.html) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
Documented PVWatts DC equation uses effective irradiance, reference power, cell temperature and temperature coefficient.
Opened stable 0.15.2 documentation. This documented function cites the V5 formulation; it is not automatically identical to the current V8 web engine.

### E-S21: NSRDB Data Query API
[NLR Developer Network](https://developer.nlr.gov/docs/solar/nsrdb/nsrdb_data_query/) — published/updated: Undated live page; no publication/update date verified; accessed: 2026-09-09.
Query API discovers available solar datasets and download links for a location.
Opened API documentation. Dataset-specific year/resolution/coverage and download requirements must be recorded; no blanket third-party reuse assumption.

### E-S22: OpenSolar Pro
[OpenSolar](https://www.opensolar.com/pro/) — published/updated: Undated live page; accessed current product presentation; accessed: 2026-09-09.
OpenSolar advertises AI-generated system alternatives, interactive customer energy/backup proposals, and integrated hardware catalog/BOM purchasing.
Opened current product page. Marketing demonstrates an existing workflow, not measured sales improvement or licensed access to its data.

## Finance

### FIN-S01: Loan Estimate Explainer
[Consumer Financial Protection Bureau](https://www.consumerfinance.gov/owning-a-home/loan-estimate/) — published/updated: Last modified 2025-10-29; accessed: 2026-09-09.
Loan Estimates distinguish principal and interest, escrow, non-escrowed costs, closing costs and cash to close.
Opened and read official HTML and field explanations. User-supplied document values are required; no lender quote API or permission to reuse document graphics established.

### FIN-S02: Supplemental Assessment
[California State Board of Equalization](https://www.boe.ca.gov/proptaxes/supplemental-assessment/) — published/updated: Not stated on page; accessed: 2026-09-09.
Change-of-ownership supplemental assessments can add separate bills; BOE gives prorating examples and directs users to county officials for local rates.
Opened and read calculation examples and billing guidance. Historical example rates are illustrative, not current California-wide rates. County data/API access and reuse terms not established.

### FIN-S03: Planning to refinance
[Freddie Mac, My Home](https://myhome.freddiemac.com/refinancing/planning-to-refinance) — published/updated: Not stated on page; accessed: 2026-09-09.
Refinancing replaces an existing loan; simple cost/monthly-saving break-even is unsuitable for cash-out or term-reduction cases; term extension matters.
Opened and read official guidance. No live rate used, no projected savings adopted, and no lender integration or license inferred.

### FIN-S04: Refinance Calculator
[Freddie Mac, My Home](https://myhome.freddiemac.com/resources/calculators/am-i-better-off-refinancing) — published/updated: Not stated on page; accessed: 2026-09-09.
An existing consumer refinancing calculator is offered as financial estimates with lender confirmation advised.
Opened public product page and inspected calculator link. Embedded calculator was not numerically exercised; implementation/API/reuse license not verified.

### FIN-S05: Rent vs. Buy Calculator
[Freddie Mac, My Home](https://myhome.freddiemac.com/resources/calculators/rent-vs-buy) — published/updated: Not stated on page; accessed: 2026-09-09.
Rent-versus-buy comparison is an established public calculator category.
Opened product page and its embedded calculator URL; the embed returned a JavaScript loading shell. Detailed engine behavior and reuse permission not verified.

### FIN-S06: How should I use lender credits and points (also called discount points)?
[Consumer Financial Protection Bureau](https://www.consumerfinance.gov/ask-cfpb/how-should-i-use-lender-credits-and-points-also-called-discount-points-en-136/) — published/updated: Reviewed 2023-10-19; modified 2024-10-01; accessed: 2026-09-09.
Points and credits trade upfront cash against rates; point-to-rate reductions vary; comparing several holding periods is relevant.
Opened and read official HTML. Guidance supplies semantics, not pricing. Exact paired offers must come from the consumer or lender.

### FIN-S07: Mortgage calculator
[Bankrate](https://www.bankrate.com/mortgages/mortgage-calculator/) — published/updated: Not stated on page; accessed: 2026-09-09.
Existing product describes editable taxes, insurance, HOA costs, amortization and extra payments; publishes the standard payment formula.
Opened product documentation, not the loaded calculator. Only its stated product features/formula are relied on; rate defaults and underwriting claims are not adopted. No software/data reuse license verified.

### FIN-S08: How to reduce your debt
[Consumer Financial Protection Bureau](https://www.consumerfinance.gov/archive/blog/how-reduce-your-debt/) — published/updated: Published 2019-07-16; modified 2026-06-25; accessed: 2026-09-09.
Highest-interest-first and smallest-balance-first are distinct repayment strategies; payment sequencing uses balances, rates and minimums.
Opened archived official article. Useful educational method evidence; archive status is explicit. Does not provide each creditor's interest or minimum-payment formula.

### FIN-S09: Free Debt Payoff Planner & Tracker
[Undebt.it](https://undebt.it/) — published/updated: Not stated for page; current product page accessed 2026-09-09; accessed: 2026-09-09.
Product advertises snowball/avalanche comparisons, custom ordering, extra payments, what-if scenarios and Undebt.AI.
Opened current product page. These are vendor feature claims, not independent outcome evidence. No account created, API or code license verified, or paid feature tested.

### FIN-S10: What is a balance transfer fee?
[Consumer Financial Protection Bureau](https://www.consumerfinance.gov/ask-cfpb/what-is-a-balance-transfer-fee-can-a-balance-transfer-fee-be-charged-on-a-zero-percent-interest-rate-offer-en-53/) — published/updated: Reviewed 2024-09-23; modified 2024-09-25; accessed: 2026-09-09.
A zero-percent balance-transfer offer can still charge a transfer fee.
Opened short official explanation. Does not establish any user's available offer or qualification.

### FIN-S11: I got a credit card promising no interest for a purchase if I pay in full within 12 months. How does this work?
[Consumer Financial Protection Bureau](https://www.consumerfinance.gov/ask-cfpb/i-got-a-credit-card-promising-no-interest-for-a-purchase-if-i-pay-in-full-within-12-months-how-does-this-work-en-40/) — published/updated: Reviewed 2024-01-22; modified 2024-02-02; accessed: 2026-09-09.
Deferred-interest purchases differ from ordinary introductory APR; missing the payoff deadline can activate accumulated interest.
Opened and read official explanation, including payment allocation and deadline distinctions. MVP excludes mixed balances and deferred-interest products.

### FIN-S12: Credit Card Balance Transfer Calculator
[Discover / Capital One](https://www.discover.com/credit-cards/credit-card-calculator/balance-transfer-calculator/) — published/updated: Not stated on page; accessed: 2026-09-09.
Existing calculator compares interest and transfer fees and explicitly assumes no new transactions or other existing balances.
Opened full product page and assumptions. Page footer identifies Capital One. Marketing example terms are not treated as current eligible offers; no API or reuse license established.

### FIN-S13: An essential guide to building an emergency fund
[Consumer Financial Protection Bureau](https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/) — published/updated: Last modified 2025-10-29; accessed: 2026-09-09.
Reserve needs vary by situation; cash-flow timing and unplanned expenses matter.
Opened official guidance. No universal reserve-month target inferred and no probability model for emergencies supplied.

### FIN-S14: Your Money, Your Goals toolkit
[Consumer Financial Protection Bureau](https://www.consumerfinance.gov/consumer-tools/educator-tools/your-money-your-goals/toolkit/) — published/updated: Page modified 2026-04-24; full toolkit marked June 2020; accessed: 2026-09-09.
An established educator workflow includes cash-flow budgets, bill calendars, debt logs and savings plans.
Opened toolkit index and relevant tool descriptions. Individual PDFs were not parsed. No automated bank connection or commercial demand inferred.

### FIN-S15: Savings Goal Calculator
[U.S. Securities and Exchange Commission, Investor.gov](https://www.investor.gov/financial-tools-calculators/calculators/savings-goal-calculator) — published/updated: Not stated on page; accessed: 2026-09-09.
Existing tool solves monthly contribution from goal, starting savings, horizon, estimated rate and compounding frequency.
Opened and inspected input labels. Numerical output not exercised; no API or source-code reuse permission established.

### FIN-S16: Compound Interest Calculator
[U.S. Securities and Exchange Commission, Investor.gov](https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator) — published/updated: Not stated on page; accessed: 2026-09-09.
Existing tool accepts contributions/withdrawals, an estimated annual rate, variance range and compounding frequency.
Opened and inspected documented input fields. An entered rate range is not a probability distribution or forecast.

### FIN-S17: Pay Off Credit Cards or Other High Interest Debt
[U.S. Securities and Exchange Commission, Investor.gov](https://www.investor.gov/introduction-investing/investing-basics/save-and-invest/pay-credit-cards-or-other-high-interest) — published/updated: Not stated on page; accessed: 2026-09-09.
Official education emphasizes the difference between eliminating high-interest debt and uncertain investment returns.
Opened official article. Its example rates are not current rate data or a personalized recommendation for any user.

### FIN-S18: Mastering the three stages of retirement planning
[Vanguard](https://advisors.vanguard.com/insights/article/mastering-the-three-stages-of-retirement-planning) — published/updated: Published 2025-08-06; accessed: 2026-09-09.
Vanguard identifies sequence-of-return risk and connects retirement planning to liquidity and spending needs.
Opened advisor-facing article. Marketing effectiveness numbers are not adopted. It does not grant access to underlying return datasets.

### FIN-S19: Retirement Planner
[Empower](https://www.empower.com/tools/retirement-planner) — published/updated: Not stated on page; accessed: 2026-09-09.
Existing planner advertises changing retirement ages, spending events and withdrawals; adjacent savings and debt tools are linked.
Opened product page. Screenshots explicitly described as illustrative; no account or calculation session used. Not evidence that BuildMate can access its engine.

### FIN-S20: Investor Bulletin: Robo-Advisers
[U.S. Securities and Exchange Commission, Investor.gov](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-45) — published/updated: Published 2017-02-23; accessed: 2026-09-09.
Automated programs using personal circumstances to create/manage portfolios are described as investment advisory programs.
Opened official educational bulletin. Supports a product-boundary concern, not a definitive legal classification of this proposal; launch classification remains unresolved.

### FIN-S21: CPI Inflation Calculator
[U.S. Bureau of Labor Statistics](https://www.bls.gov/data/inflation_calculator.htm) — published/updated: Not stated on page; accessed: 2026-09-09.
The BLS inflation calculator uses the all-items, not-seasonally-adjusted U.S. city average CPI-U series.
Opened official calculator explanation. It is historical aggregate inflation, not a household-specific or forward forecast. No CPI API used or data downloaded.

## Healthcare

### HC-S01: Your total costs for health care
[HealthCare.gov](https://www.healthcare.gov/choose-a-plan/your-total-costs/) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
Premiums and cost sharing both matter; Marketplace already offers utilization-level yearly-cost comparisons.
Opened and read. Public explanatory page; no plan-specific claims feed or reuse license verified.

### HC-S02: How much does it cost to buy insurance through Covered California?
[Covered California](https://www.coveredca.com/support/before-you-buy/cost-of-health-insurance/) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
Shop and Compare exists; price inputs include coverage-year income, ZIP, household size and age.
Opened and read. Public estimator; no API, bulk catalog permission, or underwriting/eligibility integration verified.

### HC-S03: Durable medical equipment (DME) coverage
[Medicare.gov / CMS](https://www.medicare.gov/coverage/durable-medical-equipment-dme-coverage) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
Rental versus purchase depends on equipment and coverage; Original Medicare assignment and deductible affect member costs.
Opened and read. Public coverage explanation, not a personal coverage authorization or supplier quote.

### HC-S04: Know your medical bill rights when not using insurance
[CMS](https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/know-your-medical-bill-rights/know-your-medical-bill-rights-when-not-using-insurance) — published/updated: 2026-08-25; accessed: 2026-09-09.
Self-pay good-faith estimates currently cover a single provider/facility; separate participants need separate estimates.
Opened and read. Official public guidance; no personalized quote API. Citation is context, not legal advice.

### HC-S05: Hospital Price Transparency
[CMS](https://www.cms.gov/priorities/key-initiatives/hospital-price-transparency) — published/updated: 2026-08-21; accessed: 2026-09-09.
Hospitals publish machine-readable prices and consumer displays; enforcement of revised 2026 requirements began April 1, 2026.
Opened and read. Links to CMS schema/resources; individual hospital file quality, applicable rate, coding rights and reuse terms require review.

### HC-S06: Risk-Free, Shoppable Episodes of Care - MDsave Direct
[MDsave](https://www.mdsave.com/providers) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
Existing marketplace/provider product assembles procedure bundles and upfront pricing.
Opened and read. Vendor feature evidence only; commercial performance claims not adopted; API or commercial reuse not verified.

### HC-S07: Frequently Asked Questions for Medi-Cal Transportation Services
[California DHCS](https://www.dhcs.ca.gov/services/medi-cal-resources/frequently-asked-questions-for-medi-cal-transportation-services/) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
Medi-Cal transportation includes covered appointments, prescription and supply pickup; NEMT requires a provider prescription; request lead time matters.
Opened and read. Public process guidance; eligibility, contracted rides and actual availability require plan/provider confirmation.

### HC-S08: Using the Wellthy Platform
[Wellthy](https://wellthy.com/faq-categories/using-the-wellthy-platform) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
Existing care coordination includes care projects, shared care circles, tasks and a calendar.
Opened and read. Vendor feature documentation; no public integration or license verified.

### HC-S09: Before using this payment option
[Medicare.gov / CMS](https://www.medicare.gov/prescription-payment-plan/before-payment-option) — published/updated: 2026 benefit year; page undated; accessed: 2026-09-09.
Prescription Payment Plan changes payment timing, not total costs; covered Part D out-of-pocket cap is $2,100 in 2026.
Opened and read. Public guidance. Use confirmed member liability inputs; no formulary/pricing feed acquired.

### HC-S10: Examples of this payment option
[Medicare.gov / CMS](https://www.medicare.gov/prescription-payment-plan/examples) — published/updated: 2026 examples; page undated; accessed: 2026-09-09.
First-month payment cap differs from later remaining-balance allocation; Medicare supplies three numerical examples and links to its estimator.
Opened and read. Public reference examples suitable for arithmetic checks; general claims adjustments need current plan rules.

### HC-S11: In-Home Supportive Services (IHSS) Program
[California CDSS](https://www.cdss.ca.gov/in-home-supportive-services) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
County assessment determines authorized tasks/hours; recipients hire providers; county rates vary.
Opened and read. Public program description; use the recipient's actual notice and agency quote, not inferred eligibility or clinical needs.

### HC-S12: Blue Streak Wheelchair, BLS18FBD-SF specifications
[Drive DeVilbiss Healthcare](https://shop.drivemedical.com/us/en/products/mobility/wheelchairs/standard-wheelchairs/blue-streak-wheelchair/p/BLS18FBD-SF) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
Manufacturer publishes distinct open/folded dimensions and model variants; product price requires sign-in.
Opened and read. Variant identity must be verified: page contains an inconsistent header item identifier. No geometry/CAD or catalog redistribution license verified.

### HC-S13: FAQs on COBRA Continuation Health Coverage for Workers
[U.S. Department of Labor](https://www.dol.gov/agencies/ebsa/about-ebsa/our-activities/resource-center/faqs/cobra-continuation-health-coverage-workers) — published/updated: Undated; current indexed page accessed; accessed: 2026-09-09.
Federal COBRA election and initial-payment windows depend on event/notice/election dates.
Official search extraction read, including questions 12-13; direct page opening returned an error. Use actual notice before any personalized deadline calculation.

### HC-S14: Special Enrollment
[Covered California](https://www.coveredca.com/special-enrollment/) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
Loss of job coverage and COBRA exhaustion are listed events; failure to pay COBRA is not a qualifying loss of coverage.
Opened and read. Public guidance; no eligibility engine or individualized enrollment confirmation obtained.

### HC-S15: Healthcare Simulation Software
[Simul8](https://www.simul8.com/applications/healthcare/) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
Commercial healthcare process simulation already addresses outpatient flow, staff schedules, equipment and bottlenecks.
Opened and read. Licensed product precedent, not an open-source engine; vendor outcome/ROI claims not used.

### HC-S16: Subscription Informational Page
[Medline at Home](https://athome.medline.com/en/subscription-info-page) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
Continence supplies have recurring-delivery options; site states cash sales and buyer payment responsibility.
Opened and read. Weekly/biweekly/monthly options and current discount are vendor terms, not permanent assumptions; no API or catalog reuse permission verified.

### HC-S17: Medline Extended Wear High-Capacity Disposable Brief, Large, 15 count
[Medline at Home](https://athome.medline.com/en/medline-ext-wear-high-capacity-disposable-brief-l-15ct-mtb80500z) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
A real catalog item specifies a 15-unit bag, demonstrating usable pack-size input.
Opened and read. Page shows out-of-stock messaging; used only as pack-data precedent. Price, stock and suitability not assumed; clinical marketing claims not adopted.

### HC-S18: Town Hall - Clinical Decision Support Software, Final Guidance
[U.S. FDA](https://www.fda.gov/medical-devices/medical-devices-news-and-events/town-hall-clinical-decision-support-software-final-guidance-03112026) — published/updated: 2026-03-11; discusses 2026-01-29 guidance; accessed: 2026-09-09.
FDA's current CDS policy distinguishes excluded non-device functions and device software, including patient/caregiver uses.
Opened and read. Supports a regulatory boundary, not a legal determination that proposed software is exempt.

### HC-S19: Resources for Mobile Health Apps Developers
[U.S. HHS](https://www.hhs.gov/hipaa/for-professionals/special-topics/health-apps/index.html) — published/updated: 2026-04-22; accessed: 2026-09-09.
Applicable laws depend on app function, data and relationships; official resources cover HIPAA and other health-app laws.
Opened and read. Local-first architecture alone does not establish legal exemption; no legal compliance review performed.

### HC-S20: Timely Access to Care
[California DMHC](https://www.dmhc.ca.gov/healthcareincalifornia/yourhealthcarerights/timelyaccesstocare.aspx) — published/updated: Undated; current page accessed; accessed: 2026-09-09.
Appointment-access standards and clinician-documented exceptions exist; urgency belongs to a qualified professional.
Opened and read. Applicability must be confirmed for the plan; published access targets are not real appointment inventory.

## Pets

### P-S01: Webinar Recap: Unleash Pawfect Schedules with Gingr Calendars
[Gingr](https://www.gingrapp.com/blog/webinar-recap-unleash-pawfect-schedules-with-gingr-calendars) — published/updated: not stated; accessed: 2026-09-09.
Existing room transfers, lodging utilization and capacity-aware booking; concrete boarding-software competition.
Opened and read room/calendar sections. Vendor capability evidence only; effectiveness claims not adopted. No account/API access or commercial reuse license established.

### P-S02: Automated Scheduling Solution for Pet Care Businesses
[MoeGo](https://www.moego.pet/scheduling?hsLang=en) — published/updated: not stated; accessed: 2026-09-09.
Existing availability, staff matching, booking limits and mobile routing; strong competition to a generic pet-service scheduler.
Opened official feature page. No claim that this page documents stage-level equipment simulation. Vendor marketing outcome claims excluded; APIs and exports not verified.

### P-S03: Pet Pro+ Van
[Wag'n Tails](https://wagntails.com/all-vehicles/pet-pro-groom-van/) — published/updated: not stated; accessed: 2026-09-09.
Purpose-built grooming vehicle with published physical dimensions and separate fresh/gray-water capacities.
Opened full product page; 50/50-gallon capacity shown. Promotional prices not used. Operator consumption and actual vehicle configuration still required; no vehicle safety validation.

### P-S04: The ReefCan reservoirs
[Red Sea](https://redseafish.com/accessories/reefcan/) — published/updated: not stated; accessed: 2026-09-09.
Reservoir capacity/footprint variants and fill/service openings support aquarium-cabinet equipment fit comparisons.
Opened and read dimensions/openings. Page links manufacturer configurator and AR tools. Do not infer universal ATO compatibility or welfare outcomes from marketing. No reuse license verified.

### P-S05: 4 Stage Value 75GPD RO/DI System
[Bulk Reef Supply / BRS Fresh](https://fresh.bulkreefsupply.com/75gpd-4-stage-value-ro-di-system-bulk-reef-supply.html) — published/updated: not stated; accessed: 2026-09-09.
Rated production, approximate reject/product ratio and specified pressure/temperature conditions; actual performance varies.
Opened manufacturer/retailer product specification. Duplicate width specifications conflict, so measured footprint or exact datasheet required. No water-quality performance inference.

### P-S06: Southwest Airlines Contract of Carriage - Passenger, 57th Revised
[Southwest Airlines](https://www.southwest.com/swa-resources/pdfs/corporate-commitments/contract-of-carriage.pdf?channel=mweb&clk=7396032) — published/updated: 2026-09-03; accessed: 2026-09-09.
Carrier must fit underseat; animal must stand/move; seat, booking and carrier-count constraints; airline acceptance remains separate.
Opened 49-page official PDF and pet section on printed pages 27-28. Help-center carrier page returned zero parsed lines, so exact numeric help-page limits are not relied upon. Recheck policy for any live itinerary.

### P-S07: Extra Wide Walk-Thru Pet Gate, model 0930 PW
[Carlson Pet Products](https://carlsonpetproducts.com/products/extra-wide-walk-thru-pet-gate-white) — published/updated: not stated; accessed: 2026-09-09.
Allowed opening intervals differ with extensions and contain an unsupported width gap; passage and small-door dimensions provided.
Opened full product page. Explicit proprietary-content restriction present; no copied imagery, CAD or catalog bulk reuse authorized. Geometry is not containment or installation assurance.

### P-S08: Litter-Robot 4 specifications
[Whisker](https://www.whisker.com/litter-robot-4) — published/updated: not stated; accessed: 2026-09-09.
Unit footprint, height, entry dimensions, modular servicing and manufacturer 360-degree viewer.
Opened full product page and dimension section. Consumption and performance marketing not adopted. No catalog or 3D-asset reuse rights established.

### P-S09: Getting started with Litter-Robot 4
[Whisker](https://www.litter-robot.com/getting-started/litter-robot-4) — published/updated: not stated; accessed: 2026-09-09.
Placement requires firm/level surface, outlet access and avoiding contact with walls/corners; waste drawer must be removed for service.
Opened official setup/maintenance page. Manual PDF fetch failed, so readable HTML is used. No animal suitability, acclimation or maintenance-frequency recommendation made.

### P-S10: Smart Feed Automatic Dog and Cat Feeder, 2nd Generation
[PetSafe](https://www.petsafe.com/product/smart-feed/?sku=PFD00-16828%3Fsku%3DPAL00-16965) — published/updated: not stated; accessed: 2026-09-09.
Hopper capacity, discrete portion range, maximum scheduled meals and device requirements are published.
Opened official page, which redirects to current product route. Feeding, health and multi-pet suitability marketing excluded. No current app integration/API or battery-runtime assumption.

### P-S11: Dog Poop Bag Refill Rolls
[Earth Rated](https://www.earthrated.com/products/bag-refills) — published/updated: not stated; accessed: 2026-09-09.
Discrete refill-pack quantities and bag/dispenser product connection support inventory and order simulation.
Opened US product page and pack selector. User quotes and exact selected packs needed; environmental/leakproof marketing not treated as modeled outcomes. No catalog-feed license established.

### P-S12: Autoship & Save
[Chewy](https://www.chewy.com/b/autoship-save-15682) — published/updated: not stated; accessed: 2026-09-09.
Existing repeat-delivery scheduling; next-order date and recurring frequency are independent controls.
Opened official FAQ including change/skip/frequency rules. No account access, actual order, verified API or permission to automate purchasing.

## Lego

### S01: Computer Science & AI Classroom Bundle 3–5, 5010028
[LEGO Education](https://education.lego.com/en-us/products/lego-education-computer-science-and-ai-bundle/5010028/) — published/updated: Not stated; accessed: 2026-09-09.
Current classroom bundle specifies six kits for 24 students and includes two multi-chargers; individual kit hardware and teacher resources are described.
Opened public U.S. product page. Snapshot supports quantities, not learning-effectiveness claims. Product-page access does not grant redistribution of lesson media or a catalog feed.

### S02: SPIKE Portfolio Retirement — What Users Need to Know
[LEGO Education](https://education.lego.com/en-us/spike-update-2026/) — published/updated: Not stated; accessed: 2026-09-09.
SPIKE company sales ended June 30, 2026; app support and curriculum availability continue through June 30, 2031. Retirement need not mean immediate replacement.
Opened official retirement notice and FAQ. Preserve dated rules and distinguish company sales, software support, resale availability and competition requirements. No automatic license to reproduce lessons.

### S03: Rebrickable API Documentation
[Rebrickable](https://rebrickable.com/api/) — published/updated: Not stated; accessed: 2026-09-09.
Developer API requires an account-generated API key; documentation directs whole-catalog/high-volume users to Downloads.
Opened documentation, not an authenticated API. Bulk Downloads page failed in this research tool; commercial redistribution, caching, rate limits and image rights remain unverified. Public API documentation is not a blanket data license.

### S04: Import a LEGO set in the viewport
[BrickLink Studio Help Center](https://studiohelp.bricklink.com/hc/en-us/articles/6153757706135-Import-a-LEGO-set-in-the-viewport) — published/updated: Not stated; accessed: 2026-09-09.
Studio already imports set inventories into a building palette and distinguishes regular, counterpart, alternate and extra inventory categories.
Opened public help article. This verifies competition and inventory complexity, not permission to extract or redistribute BrickLink catalog data.

### S05: LDraw.org Contributor Agreement
[LDraw.org](https://www.ldraw.org/docs-main/licenses/ldraw-org-contributor-agreement.html) — published/updated: 2024-06-06 revision; accessed: 2026-09-09.
Current contributor agreement offers CC BY 4.0 or CC0, while the page retains a legacy CC BY 2.0 agreement for authors who have not adopted the newer one.
Opened license document. Check each actual file's license and attribution; do not assume every historical asset has the same license or that trademark rights are included.

### S06: Collision
[BrickLink Studio Help Center](https://studiohelp.bricklink.com/hc/en-us/articles/5412820155927-Collision) — published/updated: Not stated; accessed: 2026-09-09.
Studio offers collision checking and explicitly says its guidance is not always accurate for real part connections.
Opened public help article. Useful fidelity boundary and direct competitor. Does not provide an electrical, structural or mechanical load validation engine.

### S07: Gear lesson
[LEGO Education](https://education.lego.com/en-us/lessons/advancing-with-spm/gear/) — published/updated: Not stated; accessed: 2026-09-09.
Official lesson explains tooth-count ratios, direction changes, idlers and compound gear arrangements.
Opened legacy Simple & Powered Machines lesson. Public lesson availability is not evidence its referenced kit remains on sale. Use independently implemented equations and original diagrams; lesson/instruction redistribution rights are not established.

### S08: A compilation of LEGO Technic parts to support learning experiments on linkages
[Zoltán Kovács and Benedek Kovács / arXiv](https://arxiv.org/abs/1712.00440) — published/updated: 2017-12-12, version 2; accessed: 2026-09-09.
Authors describe building basic planar linkages and using GeoGebra to resolve exact motion questions.
Opened abstract and version history; not a claim that mechanical performance or educational gains were validated. Do not copy figures or instructions without checking their separate license.

### S09: robotics — Robotics and drive bases, v3.5.0
[Pybricks](https://docs.pybricks.com/en/v3.5.0/robotics.html) — published/updated: Version 3.5.0; publication date not stated; accessed: 2026-09-09.
DriveBase takes wheel diameter and axle track; documentation warns wheel slip makes traveled distance and angle estimates.
Opened versioned primary API documentation. No firmware was installed or code reused. Device support, software licensing and calibration must be checked for any future integration.

### S10: BlueBrick start page
[BlueBrick / Alban Nanty](https://bluebrick.lswproject.com/doc/doc_main.php?lang=en&page=Start_Page.htm) — published/updated: Documentation identifies version 1.9.2; date not stated; accessed: 2026-09-09.
BlueBrick is existing exhibition-layout software with layers, annotation and area assignments, distributed under GPLv3.
Opened official documentation and homepage. Program license is explicit; third-party parts/image packages require their own rights review. No code or asset reuse occurred.

### S11: Mosaic Maker 40179
[LEGO](https://www.lego.com/en-us/product/mosaic-maker-40179) — published/updated: Not stated; accessed: 2026-09-09.
Mosaic Maker already converts uploaded photographs to digital building grids for a specified palette and baseplate.
Opened U.S. product page. Conflicting total-piece wording appears across sections, so no total kit-piece count is adopted. Images, branding and service access are not a reusable API license.

### S12: Fair Play
[LEGO](https://www.lego.com/en-us/legal/notices-and-policies/fair-play) — published/updated: Not stated; accessed: 2026-09-09.
Policy addresses noncommercial fan references and asserts rights in instructions, publications and photographs; it is not blanket permission for a commercial product.
Opened rights-holder policy. Source for stated permissions and restrictions, not an independent legal opinion. Commercial catalog/media use needs an appropriate rights basis.

## Electronics

### EL-S01: Pico microcontroller boards
[Raspberry Pi](https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html) — published/updated: Not stated; current documentation; accessed: 2026-09-09.
Board-specific GPIO and peripheral resources; linked datasheets; documentation license.
Opened and read. Public HTML and datasheets. Documentation states CC BY-SA 4.0, with some originating material CC BY-SA 3.0; preserve applicable attribution/share-alike terms. Hardware design files and code have separate terms.

### EL-S02: Supported Hardware
[Wokwi](https://docs.wokwi.com/getting-started/supported-hardware) — published/updated: Not stated; current documentation; accessed: 2026-09-09.
Existing simulation coverage includes RP2040, sensors, input devices, LEDs, motor drivers, and a digital logic analyzer.
Opened and read. Public documentation, not permission to embed Wokwi or redistribute simulation models. Commercial integration/license unverified; proposed MVP uses its own narrow rules engine.

### EL-S03: Working with Multiple Same Address I2C Devices
[Adafruit](https://learn.adafruit.com/working-with-multiple-i2c-devices?view=all) — published/updated: Published 2022-05-04; search-rendered metadata reports last edited 2026-01-15; accessed: 2026-09-09.
Address conflicts can be addressed through alternate addresses, multiplexers, or separate buses; guide provides concrete sensor/multiplexer examples.
Opened; detailed indexed text read, subsequent line extraction failed. Public tutorial; bulk reuse, images, and bundled derivative content rights not established in this pass. Link to source and curate attributed facts; verify each board revision.

### EL-S04: Power Profiler Kit 2 - Get Started
[Nordic Semiconductor](https://www.nordicsemi.com/Products/Development-hardware/Power-Profiler-Kit-2/GetStarted) — published/updated: Not stated; accessed: 2026-09-09.
PPK2 measures current on development boards/custom hardware and includes a desktop power-profiler application.
Opened and read. Instrument/software are existing measurement alternatives, not a licensed local simulation backend. Use customer-owned traces; export format and redistribution terms need checking before import integration.

### EL-S05: DRV8825 Stepper Motor Driver Carrier, High Current
[Pololu](https://www.pololu.com/product/2133/) — published/updated: Not stated; current product page; accessed: 2026-09-09.
Microstep options, step/direction control, minimum STEP high/low timing, current-limit method, thermal caveats, and A4988 comparison.
Opened and read. Public specifications, schematic and TI datasheet links. No bulk catalog feed or artwork-reuse license verified. Do not generalize board-specific current-limit constants to clones.

### EL-S06: Hand-Wiring Guide
[QMK](https://docs.qmk.fm/hand_wire) — published/updated: Not stated; current documentation; accessed: 2026-09-09.
Keyboard matrix rows plus columns consume controller pins; diodes and layout planning are documented; existing keyboard-layout and firmware tools are linked.
Opened and read. Public guide and firmware ecosystem. Reuse of QMK source, third-party photographs, and layouts requires checking respective licenses; MVP generates its own schematic and does not bundle firmware.

### EL-S07: Camera documentation
[Raspberry Pi](https://www.raspberrypi.com/documentation/accessories/camera.html) — published/updated: Not stated; current documentation; accessed: 2026-09-09.
Camera specifications and externally triggered GS-camera exposure relationship; board modification and logic-level requirements.
Opened and read. Public technical documentation under Raspberry Pi documentation license, subject to exceptions. Store exact sensor/mode/board revisions; no third-party image dataset needed.

### EL-S08: Adafruit NeoPixel Uberguide
[Adafruit](https://learn.adafruit.com/adafruit-neopixel-uberguide?view=all) — published/updated: Published 2013-08-30; last edited 2026-08-20; last major update 2026-07-21; accessed: 2026-09-09.
Pixel count affects data-transfer time; current varies with pattern; model-specific datasheets are linked; existing Wokwi NeoPixel simulator is linked.
Opened and read. Public tutorial; no general artwork/bulk-content redistribution permission established. Generic current heuristics are not SKU-specific guarantees; source exact strip data or measurements.

### EL-S09: USB-C SOHO Dock
[CalDigit](https://www.caldigit.com/usb-c-soho-dock/) — published/updated: Not stated; current product page; accessed: 2026-09-09.
Dock capabilities depend on host/display configuration; USB bandwidth is shared; vendor publishes compatibility information.
Page opened, but follow-up text extraction failed; indexed product text read. Treat as preliminary evidence and revalidate exact combinations against manual and manufacturer before MVP inclusion. No public catalog API or reuse license verified.

### EL-S10: Logic Analyzers comparison
[Saleae](https://www.saleae.com/logic) — published/updated: Not stated; current product comparison; accessed: 2026-09-09.
Logic-analyzer purchase dimensions include channel count, digital sampling, signal-rate limits, thresholds, analog bandwidth, and interface.
Opened and read. Public comparison links to detailed specifications. Do not combine model generations or interpret sample-depth marketing as guaranteed duration. No commercial database redistribution license verified.

### EL-S11: How to Choose the Right DAQ Hardware for Your Measurement System
[NI](https://www.ni.com/en/shop/data-acquisition/how-to-choose-the-right-daq-hardware-for-your-measurement-system.html) — published/updated: Updated 2026-01-27; accessed: 2026-09-09.
DAQ choice depends on signal type, conditioning, sampling, range/resolution, and allowed measurement error; nominal resolution differs from accuracy.
Opened and read. Public selection guidance and links to existing NI products/System Advisors. Per-SKU specifications and licenses still need curation; no bulk data API or permission to copy graphics verified.

### EL-S12: SparkFun OpenLog Artemis
[SparkFun](https://www.sparkfun.com/sparkfun-openlog-artemis.html) — published/updated: Not stated; current product page; accessed: 2026-09-09.
Existing preprogrammed Qwiic/serial/CSV logger, configurable sampling, power-state specifications, firmware links, and volume-pricing route.
Opened and read. Hookup guide direct extraction failed; product page was accessible. Open-source claim is not a blanket license for every asset: verify repository files separately. Page contains differing storage descriptions and stock labels; do not copy them into compatibility or availability guarantees.

## Home Automation

### HA-S01: Matter integration
[Home Assistant / Open Home Foundation](https://www.home-assistant.io/integrations/matter) — published/updated: No page date; documentation header 2026.9.1 at access; accessed: 2026-09-09.
Matter control is local; Thread and Matter are distinct; native versus bridged features differ; local IPv6/mDNS and topology affect integration.
Opened and read current official documentation, including Hue example and network prerequisites. Version-specific limitations need refresh. Public text is not a universal product capability feed; code/data reuse licenses were not audited.

### HA-S02: Matter FAQs
[Connectivity Standards Alliance](https://csa-iot.org/all-solutions/matter/matter-faq/) — published/updated: Not stated; accessed: 2026-09-09.
Multi-admin permits devices on multiple platforms; away-from-home control of Matter-only devices needs an internet-connected controller.
Opened/read official FAQ. Certification/DCL references do not establish a complete feature-compatibility dataset, API permission or security guarantee for a proposed installation.

### HA-S03: Automations in YAML
[Home Assistant / Open Home Foundation](https://www.home-assistant.io/docs/automation/yaml/) — published/updated: No page date; documentation header 2026.9.1 at access; accessed: 2026-09-09.
Automation configurations include triggers, conditions and actions; single/restart/queued/parallel modes have documented semantics.
Opened/read official configuration reference. Useful basis for a small deterministic replay engine, not proof a separate engine matches every template, integration or event ordering.

### HA-S04: Testing and troubleshooting automations
[Home Assistant / Open Home Foundation](https://www.home-assistant.io/docs/automation/troubleshooting/) — published/updated: No page date; documentation header 2026.9.1 at access; accessed: 2026-09-09.
Native traces show executed paths, actions, timing and configuration; Run actions skips triggers and conditions.
Opened/read official guide. Establishes an existing visual competitor and validation reference; traces describe specific observed executions, not all future events.

### HA-S05: PoE Availability and Modes
[Ubiquiti](https://help.ui.com/hc/en-us/articles/115000263008-PoE-Availability-and-Modes) — published/updated: Not stated; accessed: 2026-09-09.
PoE port types and source/device power limits differ; switch-wide available power is a separate constraint; model-specific specifications are required.
Opened/read full mode and power tables. Keep PSE/source budgets separate from delivered PD/device power. Page links Tech Specs and UniFi Design Center; no API/embedding/catalog redistribution rights established.

### HA-S06: Managing Storage and Retention in UniFi Protect
[Ubiquiti](https://help.ui.com/hc/en-us/articles/29393161732119-Managing-Storage-and-Retention-in-UniFi-Protect) — published/updated: Not stated; accessed: 2026-09-09.
Protect includes storage/retention visualization and quality-tier retention; recording settings and usable capacity affect retained footage.
Opened/read vendor guide. Do not adopt vendor compliance or compression claims as guarantees. No scene-to-bitrate model, recording-duty dataset or reusable storage-calculator API was established.

### HA-S07: Nest thermostat compatibility
[Google Home and Nest Help](https://support.google.com/googlehome/answer/9246656?hl=en) — published/updated: Not stated; accessed: 2026-09-09.
An existing pre-purchase compatibility checker distinguishes thermostat/system configurations and possible C-wire/Power Connector needs; terminal labels matter, not wire colors.
Opened/read U.S.-English official compatibility reference. Not a basis for remote electrical diagnosis; final eligibility and installation require the official checker and qualified confirmation where needed.

### HA-S08: Design Your Custom Smart Shade
[Serena Shades by Lutron](https://www.serenashades.com/design-your-shade/) — published/updated: Not stated; accessed: 2026-09-09.
Existing configurator covers shade type, dimensions, mounting, power/control accessories and priced bundles; Claro switch lists neutral requirement and accessory switch is not standalone.
Opened/read current configurator text. Extraction exposes mutually exclusive hidden shade rules together; never combine numeric deductions across styles. Prices/lead times are not treated as current quotes. Several Lutron support articles failed open, so this accessible source supplies limited product facts.

### HA-S09: Caséta Smart Home Lighting Control System
[Lutron](https://www.lutron.com/us/en/controls/systems/caseta) — published/updated: Not stated; accessed: 2026-09-09.
Lutron directly addresses customer/installer room projects and wireless Pico control points alongside dimmers, switches and shades.
Opened/read official product overview. It supports installer-channel plausibility, not willingness to pay for a third-party planner. Do not infer installation time, radio range or product electrical ratings from marketing.

### HA-S10: Smart Hub Advantage
[Caséta by Lutron](https://www.casetawireless.com/us/en/caseta-advantage/smart-hub-advantage) — published/updated: Not stated; accessed: 2026-09-09.
Caséta hub uses an Ethernet connection and Clear Connect; Lutron states lighting controls/scenes/schedules continue during Wi-Fi loss.
Opened/read manufacturer page. Wi-Fi failure is different from hub power, whole-LAN or internet loss. Vendor claims require controlled validation for exact topology and firmware; no radio-speed/reliability inference.

### HA-S11: Desktop UPS buyers guide
[Eaton](https://www.eaton.com/us/en-us/products/backup-power-ups-surge-it-power-distribution/backup-power-ups/desktop-ups-buying-guide.html) — published/updated: Not stated; accessed: 2026-09-09.
UPS sizing involves device watts, VA, receptacles and load-dependent runtime; Eaton offers a selection workflow.
Opened/read official guide. Specific runtime curves and their reuse rights were not obtained; require buyer-supplied documented points or measured scenarios. CyberPower product pages were searched but failed direct opening and are not used as retained evidence.

## Garden

### G-S01: EPANET
[US Environmental Protection Agency](https://www.epa.gov/water-research/epanet) — published/updated: 2025-09-15; accessed: 2026-09-09.
Public-domain hydraulic engine; pressure, flow, tanks, pumps, emitters, friction and minor losses.
Opened official page; no installation or engine run. Public-domain status explicit.

### G-S02: Dripline specifications
[Rain Bird](https://www.rainbird.com/professionals/specifier/dripline) — published/updated: not stated; accessed: 2026-09-09.
Product-specific pressure ranges, emitter flows, spacing, coil sizes, dimensions and filtration.
Opened full product listing. Some unit transcriptions conflict (e.g. PCD spacing); select exact SKU and confirm datasheet. No catalog reuse license established.

### G-S03: Design Tools
[Rain Bird](https://www.rainbird.com/designtools) — published/updated: not stated; accessed: 2026-09-09.
Existing design service, drip selection and point-source emitter calculators; vendor-supported product selection.
Opened official page. Linked calculator internals not tested; commercial reuse rights not established.

### G-S04: The Firm Yield of Rainwater Harvesting in Texas
[Texas State University, Meadows Center](https://www.meadowscenter.txst.edu/research/water-conservation/rainwater-firm-yield.html) — published/updated: not stated; accessed: 2026-09-09.
RAINFAL compares catchment, storage and daily demand over historical rainfall; original spreadsheet tools and independently maintained web implementation.
Opened current project page; reports dated September 2025 and July 2026 linked. Texas data cannot stand in for California. Spreadsheet reuse license not established.

### G-S05: ESP-LXD Controller Manual
[Rain Bird](https://www.rainbird.com/sites/default/files/media/documents/2018-02/man_ESP-LXD.pdf) — published/updated: not stated; accessed: 2026-09-09.
Water windows, cycle/soak, concurrent stations and flow management are concrete controller constraints; schedules can overrun.
Opened and read relevant manual text, printed pages 52, 56-58. URL folder is not a verified publication date. No live device access.

### G-S06: Soil & Mulch Calculator
[gardenUP](https://www.gardenup.com/tools/soil-mulch-calculator) — published/updated: not stated; accessed: 2026-09-09.
Existing calculator combines area, existing/target depth and product bag volume into quantity to buy.
Opened first-party tool page; displayed product specification and bag result. No pricing API or reuse permission verified.

### G-S07: Increasing Production Space in Greenhouses
[UMass Extension](https://www.umass.edu/agriculture-food-environment/greenhouse-floriculture/fact-sheets/increasing-production-space-in-greenhouses) — published/updated: not stated; accessed: 2026-09-09.
Fixed, peninsular, movable bench and tray arrangements trade access and handling against usable space.
Opened official article after initial fetch error. Historical illustrative wages/prices deliberately excluded. No code compliance or commercial reuse license established.

### G-S08: Ventilation for Greenhouses
[UMass Extension](https://www.umass.edu/agriculture-food-environment/greenhouse-floriculture/fact-sheets/ventilation-for-greenhouses) — published/updated: not stated; accessed: 2026-09-09.
Nominal fan-volume sizing, louver area and layout constraints; seasonal rates and outside conditions matter.
Opened and read fan sizing/location sections. Rule-of-thumb design guidance is not a temperature or CFD validation.

### G-S09: Manual for Virtual Grower 3.0
[USDA Agricultural Research Service](https://www.ars.usda.gov/ARSUserFiles/50820500/software/309/Manual%20for%20Virtual%20Grower%203_0.pdf) — published/updated: 2011 (version-era; document date not separately verified); accessed: 2026-09-09.
Existing greenhouse heating/cost simulator; area-times-U-times-temperature heat loss; user fuels/materials; stated curtain-model limitations.
Opened 47-page manual and relevant appendices. Dated benchmark, not evidence of modern platform support or a code redistribution license.

### G-S10: General Solar Position Calculations
[NOAA Global Monitoring Laboratory](https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF) — published/updated: not stated; accessed: 2026-09-09.
Documented equations for solar declination, equation of time, solar zenith and azimuth.
Opened two-page official equations PDF; proposed independent implementation, not a hosted API dependency.

### G-S11: Solar Calculation Details
[NOAA Global Monitoring Laboratory](https://www.gml.noaa.gov/grad/solcalc/calcdetails.html) — published/updated: not stated; accessed: 2026-09-09.
Solar calculator limitations, atmospheric variation and notice that calculator is no longer maintained.
Opened official page. Equations/reference access is verified; no promise of hosted-service support or commercial reuse terms.

### G-S12: SunGro Soil to Pots Conversion Tables
[Elfe Plastik / McConkey Grower Products; data attributed to Sun Gro](https://mcconkeyco.com/blogs/container-resource/7981527-sungro-soil-to-pots-conversion-tables) — published/updated: 2013-05-28; accessed: 2026-09-09.
Supplier pot/bag/bale conversion precedent; conversions depend on container manufacturer and handling.
Opened live first-party supplier page. Dated guide, not current SKU truth; manufacturer 2021 PDF initially indexed but returned 404 on refetch, so not relied upon. Table republication rights unknown.

## Home Space

### HS-S01: Measuring for Furniture Delivery
[Room & Board](https://www.roomandboard.com/customer-service/measuring-for-delivery) — published/updated: Not stated; current customer-service page; accessed: 2026-09-09.
Furniture fit requires delivery-path measurements, including doorways, hallways, stairs, elevators and fixed obstructions; an existing Fit Call service helps evaluate purchases.
Opened and read. Public measurement guidance; no permission to reuse images, furniture meshes or a bulk product feed established. Proposed MVP uses customer measurements and original bounding geometry.

### HS-S02: Office Design Software - Plan and Create Your Office Layout
[RoomSketcher](https://www.roomsketcher.com/office-design/office-design-software/) — published/updated: Not stated; current product page; accessed: 2026-09-09.
Existing office planner supports floor plans, dimensions, furniture placement and 3D views.
Opened and read. Evidence of competition only; product, furniture library and floor-plan assets are not a licensed backend for the proposed tool. Customer may provide a floor plan they have rights to use.

### HS-S03: Design and planning tools
[IKEA U.S.](https://www.ikea.com/us/en/planners/) — published/updated: Not stated; current U.S. page; accessed: 2026-09-09.
Existing kitchen, office and storage planners; technical room details; modular configuration; business planning service.
Opened and read. Public planner links do not establish access to underlying product data/API or asset redistribution rights. Curate a small U.S. SKU set from current specifications or obtain a retailer agreement.

### HS-S04: Planning tools
[Elfa](https://elfa.com/en-gb/plan) — published/updated: Not stated; current page; accessed: 2026-09-09.
Storage planning tool accepts room measurements, modular products and doors, and produces a picking list for a dealer; tool prices are approximate.
Opened and read. This is an international/UK page: evidence of tool functionality, not U.S. assortment or prices. U.S. product dimensions must be verified separately. No public API or unrestricted catalog/mesh reuse established.

### HS-S05: Shelf Bin Organizer H-2239G
[Uline](https://www.uline.com/Product/Detail/H-2239G/Bin-Organizers/Shelf-Bin-Organizer-36-x-18-x-75-with-11-x-18-x-4-Green-Bins) — published/updated: Not stated; current product page; accessed: 2026-09-09.
Actual shelving/bin product publishes rack size, bin count, adjustable shelf spacing, and separate inside/outside bin dimensions.
Opened and read. Public specifications and instructions support a manually curated profile. Do not treat load ratings as structural validation. No bulk catalog API or artwork-reuse license verified.

### HS-S06: Measuring for the Perfect Refrigerator Fit
[GE Appliances](https://www.geappliances.com/ge/refrigerators/refrigerator-measurements.htm) — published/updated: Not stated; current page; accessed: 2026-09-09.
Refrigerator selection requires room, door-opening, hinge-side, ventilation and delivery-path consideration; exact instructions/specification sheets matter.
Opened and read. Generic clearance advice is not a substitute for exact model instructions. Public guidance; no bulk SKU feed or geometry-reuse license verified. Use source-linked factual profiles and buyer-provided cut sheets.

### HS-S07: Learn About IES Files
[Illuminating Engineering Society](https://ies.org/education/learn-about-ies-files/) — published/updated: Not stated on page; accessed: 2026-09-09.
IES files contain measured angular luminous-intensity data and model information; data ownership belongs to manufacturers, while standards belong to IES.
Opened and read. Public explainer, not permission to redistribute manufacturer photometry or reproduce a paid standard. Obtain rights for bundled files or accept user-provided files for local analysis.

### HS-S08: Frequently asked questions about DIALux
[DIAL](https://www.dialux.com/en-GB/frequently-asked-questions) — published/updated: Not stated; current FAQ references evo 14 Patch 5; accessed: 2026-09-09.
Existing professional lighting calculation/visualization, IES/LDT import, manufacturer catalogs and subscription restrictions for nonmember products.
Opened and read. Free use of the application is not an embedding or engine-redistribution license. Nonmember product access and some functions require subscriptions; no automation API verified.

### HS-S09: AGi32 Glossary
[Lighting Analysts / AGi32](https://docs.agi32.com/AGi32/Content/Glossary.htm) — published/updated: Not stated; publicly maintained documentation; accessed: 2026-09-09.
Definitions of illuminance, point-source inverse-square behavior, interreflection and lighting-model terminology.
Opened and read. Foundational physics reference and competing tool documentation; no engine/source license assumed. Proposed first model is original direct-only arithmetic.

### HS-S10: Frequently Asked Questions
[Milton & King](https://www.miltonandking.com/faqs/) — published/updated: Not stated; current FAQ; accessed: 2026-09-09.
Pattern repeat differs from pattern match; repeat/match affect quantity; product-page calculators already account for repeat; later print runs may not color-match.
Opened and read. Product-specific roll dimensions and match requirements need exact SKU verification. Artwork rights are not granted by public viewing; use original symbolic marks, not copied wallpaper art. No catalog API verified.

### HS-S11: Create Custom Tile Patterns with Daltile's Pattern Tool
[Daltile](https://www.daltile.com/design-tools/pattern-tool) — published/updated: Not stated; current product page; accessed: 2026-09-09.
Existing tile-pattern tool provides layout experimentation and a dealer/representative quote route.
Opened; detailed indexed page text read; follow-up find returned no match. No permission to copy tile artwork, product meshes or tool implementation established. Quantities require actual tile dimensions/pack sizes, separately verified.

### HS-S12: Event Design Software
[Cvent](https://www.cvent.com/en/event-marketing-management/cvent-event-design-software) — published/updated: Not stated; current product page; accessed: 2026-09-09.
Existing to-scale event diagrams, seating, reusable layouts and AI-assisted diagram changes; direct competitive overlap with conversational layout planning.
Opened and read. Product capability evidence, not permission to reuse venue floor plans, proprietary object libraries or integrate private APIs. Initial customer geometry and inventory must be supplied with permission.

## Mobility

### MOB-S01: Electric Vehicles for Fleets
[U.S. Department of Energy, Alternative Fuels Data Center](https://afdc.energy.gov/vehicles/electric-fleets) — published/updated: Not stated; accessed: 2026-09-09.
Charging decisions depend on vehicle compatibility, dwell times, electricity-use/time requirements, network and ownership options, and utility coordination.
Opened and read relevant planning sections; public guidance, not a fleet performance dataset or electrical design. No reuse license reviewed.

### MOB-S02: Tools
[U.S. Department of Energy, Alternative Fuels Data Center](https://afdc.energy.gov/tools) — published/updated: Not stated; accessed: 2026-09-09.
AFLEET and other official transportation tools provide existing cost-comparison and fleet-analysis precedents.
Opened source directory. AFLEET landing was also opened but its client-rendered calculation internals were not inspectable; no claim of audited model code or license.

### MOB-S03: Find the Right Fit – Check Product Compatibility for Your Vehicle
[Thule](https://www.thule.com/en-us/buyers-guide-info) — published/updated: Not stated; accessed: 2026-09-09.
Thule offers vehicle/roof-rack-based product compatibility selection, including roof bike racks and roof boxes.
U.S. guide opened. No public bulk fit API or commercial reuse agreement verified; individual purchase fit must remain exact and source-backed.

### MOB-S04: Features
[Booqable](https://booqable.com/features/) — published/updated: Not stated; accessed: 2026-09-09.
Rental software already provides product variations, component-dependent bundles, buffer time, availability, downtime and temporary sub-rental stock.
Opened inventory sections. Customer-authorized files are possible MVP inputs; API entitlements/export availability for a particular customer were not audited.

### MOB-S05: The Right Rival Gearing For You
[SRAM](https://www.sram.com/en/life/stories/the-right-rival-gearing-for-you) — published/updated: Not stated; accessed: 2026-09-09.
Manufacturer publishes gearing options and points to its gearing calculator.
Opened and read. Page is precedent, not permission to copy a calculator or apply its compatibility claims to other generations.

### MOB-S06: Make the most of your efforts.
[SRAM](https://www.sram.com/en/learn/force-axs-welcome-guide/make-the-most-of-your-efforts) — published/updated: Not stated; accessed: 2026-09-09.
AXS Web interprets recorded gear use; component compatibility depends on the derailleur, chain and cassette combination.
Opened gearing sections. Linked compatibility map was not audited; implementation needs exact model-code records and authorized ride data.

### MOB-S07: Alternative Fuel Stations API
[National Laboratory of the Rockies, Developer Network](https://developer.nlr.gov/docs/transportation/alt-fuel-stations-v1/) — published/updated: Not stated; accessed: 2026-09-09.
Documents station queries, nearby-route search, EV port data and last-updated endpoints.
Current official endpoint documentation opened; it reports former developer.nrel.gov domain retirement on May 29, 2026. Dataset terms, attribution, API quotas and redistribution still require review; no station availability guarantee.

### MOB-S08: Cargo Van Rental
[U-Haul](https://www.uhaul.com/Truck-Rentals/Cargo-Van/) — published/updated: Not stated; accessed: 2026-09-09.
Publishes interior and rear-door dimensions and weight information but explicitly says actual rental models and measurements vary.
Opened full relevant specifications. Reference class is approximate; actual assigned van, labels and operator-approved load limits must replace website assumptions. No reusable model geometry or license verified.

### MOB-S09: Flying With Sports Equipment
[Delta Air Lines](https://www.delta.com/us/en/baggage/special-items/sporting-equipment?staticurl=t) — published/updated: Not stated; accessed: 2026-09-09.
Bicycle acceptance and fees depend on equipment, packaging, size/weight, cabin/region and operating-carrier exceptions.
Opened bicycle and general policy sections; policy snapshot only, not a booking quote or acceptance commitment. No machine-readable policy license/API verified.

### MOB-S10: Hubba Hubba NX 2-Person Backpacking Tent
[MSR / Cascade Designs](https://cascadedesigns.com/en-eu/products/hubba-hubba-nx-2-person-backpacking-tent) — published/updated: Not stated; accessed: 2026-09-09.
Exact SKU 06204 page gives floor dimensions, peak height and packed size; nominal person capacity alone is not a geometric layout.
Opened and read specs. EU storefront is evidence of available dimension fields, not U.S. availability or identical future SKU; no full interior mesh or bulk-reuse license supplied.

### MOB-S11: Thule Motion 3 L, model 639701
[Thule](https://www.thule.com/en-ie/cargo-carrier/car-top-carrier/thule-motion-3-l-_-639701) — published/updated: Not stated; accessed: 2026-09-09.
Publishes separate internal/external dimensions, height above crossbar, item weight and accessory compatibility fields.
Opened and read specs. Ireland SKU is evidence of input types; do not transfer prices, availability or limits to U.S. variants. Maximum internal dimensions do not define a full usable solid; no CAD/reuse license verified.

### MOB-S12: API Documentation
[A Better Routeplanner / Iternio](https://web.abetterrouteplanner.com/resources/api) — published/updated: Not stated; accessed: 2026-09-09.
Existing vehicle-aware EV planning API includes energy and charging models; planning has variable setup/per-plan pricing, and telemetry/history access uses authorization and sometimes vendor contact.
Opened API page. Public documentation is not free planning access; no API invoked, credentials requested or models copied. Contract and permitted result storage need verification.

## Fabrication

### FAB-S01: MaxCut Features
[MaxCut Software](https://maxcutsoftware.com/features/) — published/updated: Not stated; accessed: 2026-09-09.
Existing cutting optimizer includes kerf, trim, grain alignment, costing and quotations; distinguishes free community and subscription business editions.
Opened public vendor feature comparison. Commercial product; no integration API or redistribution permission established. Separate cutting-optimization page initially opened but later line fetches failed; this accessible feature page is the retained citation.

### FAB-S02: Deepnest — open source nesting software
[Deepnest](https://deepnest.io/) — published/updated: Not stated; accessed: 2026-09-09.
Irregular nesting application reads DXF/SVG, exports DXF/SVG, supports part-in-part placement and line merging; searches for improvements until stopped.
Opened and read official product page. It calls the application open source; exact repository/dependency licensing and any redistribution obligations were not audited. No solver optimum or reproducibility guarantee inferred.

### FAB-S03: 3D Printing Price Calculator
[Prusa Research](https://blog.prusa3d.com/3d-printing-price-calculator_38905/) — published/updated: Not stated on calculator; accessed: 2026-09-09.
Existing calculator accepts G-code or manually entered print time and filament weight, with spool, electricity, labor and machine-cost inputs.
Opened public interactive calculator and read its inputs. Default rates are illustrative vendor defaults, not adopted as customer facts. No published reusable API established.

### FAB-S04: Vendor bundles and updating process
[prusa3d / PrusaSlicer](https://github.com/prusa3d/PrusaSlicer/wiki/Vendor-bundles-and-updating-process) — published/updated: 2025-06-20; accessed: 2026-09-09.
Printer, print and filament presets are separate; bundles and compatibility constraints are versioned, and local configuration sources exist.
Opened official project wiki; displayed edit date read. Documentation is evidence for provenance requirements, not permission to redistribute vendor profiles or logos. Profile prices and example temperatures are not current recommendations.

### FAB-S05: Wipe tower
[Prusa Research Knowledge Base](https://help.prusa3d.com/article/wipe-tower_125010) — published/updated: Not stated; accessed: 2026-09-09.
A batch shares a wipe tower; color changes influence tower material, and final geometry appears after slicing. Thus multiplying single-part material can misstate batch consumption.
Opened and read official documentation. Page appears under PrusaSlicer 2.9 legacy topics at access time; pin tested version. Do not generalize to other multi-material architectures or use experimental settings to promise savings.

### FAB-S06: Auto-arrange tool
[Prusa Research Knowledge Base](https://help.prusa3d.com/article/auto-arrange-tool_1770) — published/updated: Not stated; accessed: 2026-09-09.
PrusaSlicer arranges objects on a bed with configurable spacing and Z-axis rotation.
Opened official documentation; legacy 2.9 topic label visible. Geometry placement alone does not establish printable supports, adhesion, mechanical quality or collision-free sequential printing.

### FAB-S07: #201 .25-inch Flat Cutter (Qty 2)
[Carbide 3D](https://shop.carbide3d.com/products/201-25-end-mill-cutter) — published/updated: Not stated; accessed: 2026-09-09.
Manufacturer explicitly says a Nomad requires a .25-inch collet and nut for this cutter; tooling purchases have accessory dependencies.
Opened product page. Several numeric dimension cells were blank in retrieved text, so no cutting-length or reach values inferred. Listed availability and price are not used as reliable live inventory or quote data. No catalog API/reuse license established.

### FAB-S08: FashionFreedom/Seamly2D
[FashionFreedom](https://github.com/FashionFreedom/Seamly2D) — published/updated: Not stated for README; accessed: 2026-09-09.
Open-source patternmaking project has GPLv3+ licensing and explicitly marks its user wiki as needing updates.
Opened official repository README and licensing section. Code licensing does not grant rights to third-party sewing patterns. Source reuse requires complying with applicable component licenses; prototype can consume user-exported outlines.

### FAB-S09: Creating Layouts with optimised space and pages
[Seamly Patterns Forum; participant/developer discussion](https://forum.seamly.io/t/creating-layouts-with-optimised-space-and-pages/4358) — published/updated: 2025-03-02 latest substantive posts read; accessed: 2026-09-09.
Firsthand discussion distinguishes printable paper layout from grain-constrained fabric markers and describes manual marker workflows.
Opened and read dated posts including 2025 discussion. Primary qualitative workflow evidence, not a current benchmark or proof the latest version lacks a feature. No representative demand or willingness-to-pay inference.

### FAB-S10: Quilting Calculators App
[Robert Kaufman Fabrics / Quilter's Paradise](https://www.robertkaufman.com/quilting-calculators/) — published/updated: Not stated; accessed: 2026-09-09.
Existing calculators cover rectangular piece counts and backing, batting, borders, triangles and unit conversion.
Opened public publisher page. Marketing testimonials are not independent validation; app store availability and commercial integration rights unverified. No need to copy pattern artwork for rectangular arithmetic.

### FAB-S11: Hatch Embroidery Composer
[Wilcom / Hatch Embroidery](https://hatchembroidery.com/products/hatch-embroidery/composer?setCurrencyId=2) — published/updated: Not stated; page describes Hatch 4; accessed: 2026-09-09.
Commercial embroidery software offers automatic multi-hoop layout, splitting, registration marks and preview/export.
Opened current vendor product page. Vendor claims about minimum hoopings and alignment not independently verified. Proprietary software; file-format parsing and integration/embedding rights not established.

### FAB-S12: How to load/unload mats and materials — Cricut Joy series machines
[Cricut Help Center](https://help.cricut.com/hc/en-us/articles/360040664714-How-to-load-unload-mats-and-materials-Cricut-Joy-series-machines) — published/updated: Not stated in opened text; accessed: 2026-09-09.
Joy and Joy Xtra have model-specific continuous/repeated cut limits; Smart Material feed allowances consume material; Design Space already reports required material.
Opened official U.S.-English help article. Scope is the named Joy models; do not transfer dimensions to Maker/Explore. Public documentation is not a bulk catalog or artwork redistribution license.

## Business

### BUS-S01: Square Processing Fees, Plans, and Software Pricing
[Square](https://squareup.com/us/en/pricing) — published/updated: Undated; current pricing page; accessed: 2026-09-09.
Different rates for in-person, online, API, invoice ACH, and manually entered payments; location and device fees; vendor plan comparison.
Opened full page and relevant fee lines. Customer contracts override public list rates; no catalog redistribution license established.

### BUS-S02: DoorDash Merchant Fees & Pricing
[DoorDash](https://merchants.doordash.com/en-us/pricing) — published/updated: Undated; current pricing page; accessed: 2026-09-09.
Marketplace commission plans, pickup pricing condition, and separate commission-free online ordering; merchant portal exists.
Opened pricing and footnotes. Marketing claims about incremental demand were not treated as model inputs.

### BUS-S03: Pricing | Simple Plans for Shared-Use Kitchens
[The Food Corridor](https://www.thefoodcorridor.com/pricing/) — published/updated: Undated; current pricing page; accessed: 2026-09-09.
Existing operator software supports bookings, custom rates, recurring fees, equipment reservations, and storage billing.
Opened pricing and feature sections. API and commercial data-reuse permissions were not established.

### BUS-S04: Rates
[Kitchen Place](https://kitchenplace.us/rates/) — published/updated: Undated; current public rate page; accessed: 2026-09-09.
A Canoga Park kitchen publishes monthly and per-shift minima, peak/off-peak rates, deposit, and separate storage charges.
Opened full short page. Rates demonstrate contract structure, not guaranteed current inventory or a binding quote.

### BUS-S05: Terms & Conditions - United States
[Sunbelt Rentals](https://www.sunbeltrentals.com/legal/terms-and-conditions/us/) — published/updated: Undated on opened page; accessed: 2026-09-09.
Rental charges accrue through weekends/holidays; weekly/four-week rates are not prorated; shifts and ancillary charges matter.
Opened definitions and rental-rate/payment sections. Regional negotiated prices require customer quotes.

### BUS-S06: Hobart LXnR Advansys Undercounter Commercial Dishwasher
[Hobart](https://www.hobartcorp.com/products/commercial-dishwashers/undercounters/hobart-advansys-lxnr-undercounter-dishwasher) — published/updated: Undated; current product page; accessed: 2026-09-09.
Cycle-dependent rack ratings, water per cycle, optional second-level rack, sanitization differences, and vendor cost-of-operations audit.
Opened comparison table. Rated output is not measured restaurant throughput; no numerical energy-saving claim imported.

### BUS-S07: Salon Suites for Rent
[Sola Salons](https://www.solasalonstudios.com/about/rent-a-salon-suite) — published/updated: Undated; current product page; accessed: 2026-09-09.
Weekly suite charge bundles specified amenities; move-in fixtures vary; vendor already offers an independence economics guide.
Opened FAQ. Actual suite rent, dimensions, lease, and permitted specialty require local quote.

### BUS-S08: HP All-In Terms of Service
[HP](https://www.hp.com/us-en/all-in-plan/terms.html) — published/updated: Undated on opened page; accessed: 2026-09-09.
Plan page accounting, capped rollover, duplex billing, cancellation and no-ownership provisions; service-use restrictions.
Opened terms. Store page returned only its shell; support page was blocked. No store price asserted. Terms require review for shared office eligibility.

### BUS-S09: WeWork All Access
[WeWork](https://www.wework.com/solutions/wework-all-access) — published/updated: Current page includes offer dated September 8-21, 2026; accessed: 2026-09-09.
Membership access, expiring credits, guest limitations, commitment options, and distinct day/meeting products.
Opened US page and FAQs. Quote-specific room credit prices and actual availability require user input; promotional prices not extrapolated.

### BUS-S10: WM 2026 Commercial Rates — Oceanside
[WM](https://www.wm.com/content/dam/wm/local-pages/california/oceanside/documents/commercial/2026_WM_CMRateSheet_v1.pdf) — published/updated: 2026 rate sheet; precise publication date not stated; accessed: 2026-09-09.
Local commercial rates vary by waste stream, container capacity, and pickup frequency; extra-service charges are separate.
Opened and read two-page PDF text. One municipality only; public accessibility does not establish unrestricted redistribution rights.

### BUS-S11: Accept ACH Direct Debit and Instant Bank Payments
[Stripe](https://stripe.com/payments/us-bank-debits) — published/updated: Undated; current US product page; accessed: 2026-09-09.
ACH and Instant Bank Payments have different fees, confirmation, and processor-balance settlement timing.
Opened US comparison. Bank payout timing and account-specific eligibility are additional inputs. General pricing URL redirected to Spain and was not used for US rates.

### BUS-S12: Brother Refresh EZ Print Subscription Frequently Asked Questions
[Brother](https://www.brother-usa.com/ink-toner/learn-more/refresh-ez-print-subscription/subscription-faqs) — published/updated: Undated; current FAQ; accessed: 2026-09-09.
Plan-specific rollover/overage rules, historical print volume dashboard, and different effective dates for upgrades and downgrades.
Opened FAQ. No public usage-export API or reusable price feed established.

## Erp

### ERP-S01: Business Central pricing
[Microsoft](https://www.microsoft.com/en-us/dynamics-365/products/business-central/pricing) — published/updated: not stated; accessed: 2026-09-09.
Current US annual-billing list prices, limited versus full access, module differences.
Opened and read. Public facts; not a licensed pricing feed. Customer quote controls final price.

### ERP-S02: Business Central licensing guidance
[Microsoft](https://www.microsoft.com/licensing/guidance/Dynamics-365-Business-Central) — published/updated: not stated; accessed: 2026-09-09.
Named-user and limited-use rights; licensing guidance is informational.
Opened. Embedded example prices differ from current pricing page; do not use those examples as current rates.

### ERP-S03: Zoho One pricing FAQ
[Zoho](https://www.zoho.com/one/pricing/faq.html) — published/updated: not stated; accessed: 2026-09-09.
Flexible user versus all-employee licensing obligation; separate application terms.
Opened. Dynamic price amounts not returned; customer quote needed. No bulk reuse permission established.

### ERP-S04: Odoo pricing
[Odoo](https://www.odoo.com/pricing) — published/updated: not stated; accessed: 2026-09-09.
Custom plan supports multi-company, customization and external API requirements.
Official search content retrieved; direct opens timed out. Do not freeze numerical rates from this session.

### ERP-S05: Understand marketing contacts billing
[HubSpot](https://knowledge.hubspot.com/account/understand-marketing-contacts-billing) — published/updated: 2026-08-14; accessed: 2026-09-09.
Tier crossings, update dates, automatic upgrades and renewal-bound downgrades.
Opened and read. Customer contract and account type must be confirmed.

### ERP-S06: Understand marketing contacts
[HubSpot](https://knowledge.hubspot.com/records/marketing-contacts) — published/updated: 2026-08-12; accessed: 2026-09-09.
Marketing versus non-marketing status; account-level counts and exposed status properties.
Opened and read; properties are documented, customer data requires permission.

### ERP-S07: Marketing software pricing
[HubSpot](https://www.hubspot.com/pricing) — published/updated: not stated; accessed: 2026-09-09.
Native price calculator, included seats/contacts and additional onboarding charges.
Opened and read. Dynamic promotions and billing selectors; use dated quote for rates.

### ERP-S08: Pricing plans, United States
[Xero](https://www.xero.com/us/pricing-plans/) — published/updated: not stated; accessed: 2026-09-09.
Early invoice/bill limits, plan capabilities and add-ons.
Opened and read. Public USD price page; no reusable bulk catalog license established.

### ERP-S09: Upcoming US price changes
[Xero](https://www.xero.com/us/pricing-plans/update/) — published/updated: Effective 2026-10-01; accessed: 2026-09-09.
Early/Growing/Established increase to $27/$59/$97 monthly; multi-organization discount phased out.
Opened and read. Effective date matters; taxes and add-ons excluded.

### ERP-S10: Compare QuickBooks products and pricing
[Intuit](https://quickbooks.intuit.com/products/) — published/updated: not stated; accessed: 2026-09-09.
QuickBooks Online billable-user limits by tier and accountant access distinction.
Opened and read. Entitlements and dynamic offers should be captured per customer.

### ERP-S11: Invoicing policies, Odoo 19
[Odoo](https://www.odoo.com/documentation/19.0/applications/sales/sales/invoicing/invoicing_policy.html) — published/updated: Odoo 19.0 documentation; accessed: 2026-09-09.
Ordered versus delivered quantity policies, partial deliveries and invoice eligibility.
Substantial official search content read; direct opens timed out. Proposed model needs trial replay.

### ERP-S12: QuickBooks Data Migration Extension
[Microsoft](https://learn.microsoft.com/en-us/dynamics365/business-central/ui-extensions-quickbooks-data-migration) — published/updated: 2025-08-21; accessed: 2026-09-09.
Importable objects, omitted orders, partial-payment treatment and desktop exporter limitations.
Opened and read. Page mixes Online wording and a desktop heading; confirm actual source edition.

### ERP-S13: Export and import data, Odoo 19
[Odoo](https://www.odoo.com/documentation/19.0/applications/essentials/export_import_data.html) — published/updated: Odoo 19.0 documentation; accessed: 2026-09-09.
External IDs and prior import of related records preserve record relationships.
Substantial official search content read; direct opens timed out. CSV import documented; no customer data accessed.

### ERP-S14: BILL pricing and plans
[BILL](https://www.bill.com/product/pricing/) — published/updated: not stated; accessed: 2026-09-09.
Per-user plans, approver-only distinctions, integration tiers and transaction fees.
Opened and read. Custom roles/rates require confirmed plan or quote. No event-log API rights established.

### ERP-S15: Payment approvals
[BILL](https://www.bill.com/product/payment-approvals) — published/updated: not stated; accessed: 2026-09-09.
Approval groups, sequential routing and configurable amount-based policies.
Opened and read. Vendor speed/savings marketing claims are not used as simulated assumptions.

### ERP-S16: QuickBooks payment rates
[Intuit](https://quickbooks.intuit.com/payments/payment-rates/) — published/updated: Displayed comparison accurate as of 2026-04-30; accessed: 2026-09-09.
Own merchant pricing and presence of a native fee-savings calculator.
Opened and read. Use only Intuit's own rates; competitor columns are not independent vendor verification.

### ERP-S17: Stripe Invoicing pricing
[Stripe](https://support.stripe.com/questions/stripe-invoicing-pricing) — published/updated: not stated; accessed: 2026-09-09.
One-time invoice fees are distinct from processing and recurring Billing charges.
Official search content read; detailed public support explanation. Main pricing open redirected to Spain, so it is not used for US processing rates.

### ERP-S18: Manage intercompany transactions
[Microsoft](https://learn.microsoft.com/en-us/dynamics365/business-central/intercompany-manage) — published/updated: 2026-06-17; accessed: 2026-09-09.
Company relationships, mapping, supported document flows and limits.
Opened and read. Operational workflow support, not accounting-policy advice or quantified savings.

### ERP-S19: Create or add another company file
[Intuit](https://quickbooks.intuit.com/learn-support/en-us/help-article/account-management/create-add-another-company-file-quickbooks-online/L1WEnRQs1_US_en_US) — published/updated: 2026-08-05; accessed: 2026-09-09.
QuickBooks Online requires a separate paid subscription per company; shared sign-in does not merge data.
Official support search content read. Intuit Enterprise Suite is a distinct offering and must not inherit this pricing rule.

### ERP-S20: API usage guidelines and limits
[HubSpot](https://developers.hubspot.com/docs/developer-tooling/platform/usage-guidelines) — published/updated: 2026-08-31; accessed: 2026-09-09.
Private/public distribution differences, account/day versus app/burst budgets, API-specific limits and monitoring.
Opened and read. Current guide has 625,000 Professional daily calls; older changelog says 650,000. Pin current guide and confirm account limits.

### ERP-S21: Xero Developer pricing and policies
[Xero](https://developer.xero.com/pricing) — published/updated: New app model effective 2026-03-02; accessed: 2026-09-09.
Connection tiers, API egress pricing, endpoint gating and prohibition on training AI/ML with API data.
Opened and read. Amounts displayed in AUD; customer subscription is separate. Commercial/API terms apply.

### ERP-S22: External JSON-2 API, Odoo 19
[Odoo](https://www.odoo.com/documentation/19.0/developer/reference/external_api.html) — published/updated: Odoo 19.0 documentation; accessed: 2026-09-09.
Hosted external API available on Custom plans; model and field availability is database-specific.
Official search content read; direct open timed out. Authentication and authorized database required.

### ERP-S23: Odoo 19 licenses
[Odoo](https://www.odoo.com/documentation/19.0/legal/licenses.html) — published/updated: Odoo 19.0 documentation; accessed: 2026-09-09.
Community LGPLv3 versus Enterprise subscription license and redistribution restrictions.
Full official search text read; direct open timed out. No claim that Enterprise code/data is freely redistributable.

### ERP-S24: Invoice project milestones, Odoo 19
[Odoo](https://www.odoo.com/documentation/19.0/applications/sales/sales/invoicing/milestone.html) — published/updated: Odoo 19.0 documentation; accessed: 2026-09-09.
Completed milestones update delivered quantity; invoice creation remains a separate step.
Substantial official search content read; direct opens timed out. Version-specific behavior needs trial confirmation.

### ERP-S25: Software-selection solutions
[SelectHub](https://www.selecthub.com/solutions/) — published/updated: not stated; accessed: 2026-09-09.
Existing requirements, vendor scorecard, RFP and proof-of-concept selection platform.
Official search text read. Direct open returned unsupported content type. No rights to reuse its requirements catalog established.

### ERP-S26: Simulating BPMN models
[SAP](https://help.sap.com/docs/signavio-process-modeler/user-guide/simulating-bpmn-diagrams) — published/updated: not stated; accessed: 2026-09-09.
Existing process simulation for costs, cycle time, resource use and bottlenecks; licensed access.
Substantial official search text read; direct open returned no text. Evidence of competition, not source code availability.

### ERP-S27: Vendr Pricing API
[Vendr](https://developers.vendr.com/api/pricing-api) — published/updated: not stated; accessed: 2026-09-09.
Existing scope-specific basic and advanced pricing-estimate endpoints requiring authorization.
Opened and read. Public documentation is not free API access; commercial availability/reuse terms unverified.

## Logistics

### L-S01: DMM 283: USPS Ground Advantage—Commercial
[USPS](https://pe.usps.com/text/dmm300/283.htm) — published/updated: DIM sections marked 2026-07-12; accessed: 2026-09-09.
Sections 1.4.1–1.4.3: zones 1–9, volume over 1,728 in³; round dimensions up, divisor 139, round DIM pounds up, greater actual/DIM, 70-pound pricing cap; nonrectangular adjustment 0.785.
Opened and inspected current DMM. Authoritative rule scope; cubic pricing is a separate eligibility/pricing method.

### L-S02: Postal Bulletin: competitive product changes effective July 12, 2026
[USPS](https://about.usps.com/postal-bulletin/2026/pb22705/html/updt_001.htm) — published/updated: Effective 2026-07-12; accessed: 2026-09-09.
Corroborates DIM change and increases maximum side for Priority Mail Cubic and Ground Advantage Cubic from 18 to 22 inches.
Opened. Date-specific amendment takes precedence over older explanatory copy for changed provisions.

### L-S03: Parcel Size, Weight, and Fee Standards
[USPS](https://faq.usps.com/articles/Knowledge/Parcel-Size-Weight-Fee-Standards) — published/updated: Not displayed; accessed: 2026-09-09.
General parcel limits and a nearest-whole-inch volume explanation that conflicts with updated DMM rounding.
Opened; retained to document source conflict, not used to override DMM 283.

### L-S04: Package Dimensions, Size Limits and Weight Guide
[UPS](https://www.ups.com/us/en/support/shipping-support/shipping-dimensions-weight) — published/updated: Not displayed; accessed: 2026-09-09.
Round package dimensions up; public DIM divisors differ between Daily Rates (139) and Retail Rates (166).
Opened. Public rules do not establish a customer's negotiated divisor or price.

### L-S05: How to Avoid Shipping Charge Corrections
[UPS](https://www.ups.com/us/en/support/shipping-support/shipping-dimensions-weight/avoid-additional-shipping-fees) — published/updated: Not displayed; accessed: 2026-09-09.
Additional handling can depend on dimensions, weight, packaging, and domestic cubic size; geometric fit alone does not determine charges.
Opened. Tariff/contract and effective date must govern actual fee computation.

### L-S06: 2026 FedEx Service Guide
[FedEx](https://www.fedex.com/content/dam/fedex/us-united-states/services/Service_Guide_2026.pdf) — published/updated: 2026 guide; effective date must be pinned per section; accessed: 2026-09-09.
Printed pages 136–137 describe DIM calculation using 139 and rounding fractional inches up; scope and contractual variations matter.
Opened current PDF via FedEx service-guide page and inspected DIM section. A future September 11 update was advertised but was not applied to September 9 scenarios.

### L-S07: Rates and Transit Times API Documentation
[FedEx](https://developer.fedex.com/api/en-us/catalog/rate/docs.html) — published/updated: Not displayed; accessed: 2026-09-09.
Account number and shipment details are required; list/account rates differ; returned quotes are estimates and may differ from invoices; a rated service is not itself proof of availability for a ship date.
Opened and inspected request, response, and limitations. Developer/account access required; redistribution rights not established.

### L-S08: Fuel Surcharges
[FedEx](https://www.fedex.com/en-us/shipping/fuel-surcharge.html) — published/updated: Live schedule; accessed 2026-09-09; accessed: 2026-09-09.
Fuel applies to net transportation plus specified applicable surcharges, with service-specific bases.
Opened and inspected applicable surcharge lists. Snapshot dates and contract exceptions needed; do not apply one percentage indiscriminately.

### L-S09: UPS API Getting Started and official Rating schema
[UPS](https://developer.ups.com/get-started) — published/updated: Not displayed; accessed: 2026-09-09.
UPS direct APIs require an application/OAuth credentials; account association is relevant to negotiated rates.
Portal text partly script-rendered; search-index content corroborated with opened official schema https://github.com/UPS-API/api-documentation/blob/main/Rating.yaml . Schema documentation is not a license to share account rates.

### L-S10: Getting Started with USPS APIs
[USPS](https://devs.usps.com/getting-started) — published/updated: Not displayed; accessed: 2026-09-09.
USPS business account and developer app onboarding; default product has specified API quotas and OAuth; extra access/quota requests exist.
Opened. Do not design an unrestricted anonymous rates or tracking feed.

### L-S11: USPS API Terms and Conditions
[USPS](https://developers.usps.com/terms-and-conditions) — published/updated: Updated 2026-01-22; accessed: 2026-09-09.
Non-published rates and Business Rate Card prices are confidential; public/third-party disclosure and rate/service resale are restricted.
Opened exact confidentiality section. Local customer-controlled processing is a proposed access pattern, not a legal determination of permission.

### L-S12: Outsourced Fulfillment Pricing
[ShipBob](https://www.shipbob.com/pricing/?locale=en-US) — published/updated: Not displayed; accessed: 2026-09-09.
Customized quotes; implementation, receiving, storage and order fulfillment categories; optional return label purchase and separate return processing; special work can cost extra.
Opened. No universal customer price; public marketing assertions about savings are not independent evidence.

### L-S13: 3PL Fulfillment Pricing
[ShipMonk](https://www.shipmonk.com/pricing) — published/updated: Not displayed; accessed: 2026-09-09.
Quote-specific minimums, pick fees, platform/onboarding/add-ons; returns per carton and extra items; batch setup thresholds.
Opened detailed FAQ. Examples explain semantics, not a reusable tariff or a complete contract.

### L-S14: Carrier Contract Negotiation and Parcel Optimization
[Shipware](https://shipware.com/) — published/updated: Not displayed; accessed: 2026-09-09.
Existing paid/service offerings cover carrier and 3PL contract optimization, modal optimization, invoice audit and spend reporting.
Opened. Evidence of direct competition and operational buyer precedent, not verified savings or whitespace.

### L-S15: 3D Bin Packing API Reference
[3DBinPacking](https://www.3dbinpacking.com/en/api-doc) — published/updated: Not displayed; accessed: 2026-09-09.
Existing commercial packing API returns box assignments, coordinates and packing visualizations.
Opened; also inspected https://www.3dbinpacking.com/en/faq . Paid plans/terms and reseller permission matter; no open-source implementation/license asserted.

### L-S16: Order Fulfillment Dashboard
[ShipBob](https://www.shipbob.com/fulfillment-dashboards/) — published/updated: Not displayed; accessed: 2026-09-09.
Existing dashboard compares current/ideal inventory distribution and exposes fulfillment costs and transit metrics.
Opened. Vendor network analytics are strong incumbent competition; marketing outcome percentages not adopted.

### L-S17: UPS Service Guarantee
[UPS](https://www.ups.com/us/en/support/shipping-support/legal-terms-conditions/ups-service-guarantee) — published/updated: Live policy; accessed 2026-09-09; accessed: 2026-09-09.
Guarantee applies to listed eligible services; otherwise remains suspended, subject to conditions and changing status.
Opened. Estimated delivery time and reimbursement eligibility must be separate controls.

### L-S18: Understanding Order Routing
[Shopify](https://help.shopify.com/en/manual/fulfillment/setup/order-routing/understanding-order-routing) — published/updated: Not displayed; accessed: 2026-09-09.
Routing rules minimize splits and prioritize locations; closest is measured in straight-line distance, not carrier cost.
Opened. Confirms implementation competition; documentation is not proof that a new visual simulator will sell.

### L-S19: Destinations
[Loop Returns](https://help.loopreturns.com/en/articles/1911233) — published/updated: Edited 2026-05-22; accessed: 2026-09-09.
Return destinations can use rate shopping, product rules and workflow conditions; multiple destinations can split returns.
Opened. Current feature availability and API rights remain plan/contract dependent.

### L-S20: Rate and Ship LTL Freight
[FedEx Freight](https://www.fedexfreight.com/en-us/rate-ship) — published/updated: Not displayed; accessed: 2026-09-09.
Traditional freight classification and quote tools coexist with Space and Pace pricing based on dimensions, speed and origin/destination; account manager onboarding described.
Opened. Do not infer freight class from density alone or assume every customer has Space and Pace.

### L-S21: Freight Packing and Packaging Guidelines
[FedEx](https://www.fedex.com/en-us/shipping/freight/resources/packing-guide.html) — published/updated: Not displayed; accessed: 2026-09-09.
Freight handling depends on packaging and destination facilities; liftgate size and weight limits can constrain service.
Opened. Cost comparison cannot certify pallet stability, load securement, or carrier acceptance.

### L-S22: ShipStation Pricing
[ShipStation](https://www.shipstation.com/pricing/) — published/updated: Live pricing; accessed 2026-09-09; accessed: 2026-09-09.
Volume/feature plan tiers, rate shopping, parcel/LTL comparison and BYO carrier availability; older registrations may incur extra connection fees.
Opened detailed current page. Account-specific plan vintage controls; marketing copy is not a signed customer quote.

### L-S23: Shippo Shipping API Pricing
[Shippo](https://goshippo.com/pricing/api) — published/updated: Live pricing; accessed 2026-09-09; accessed: 2026-09-09.
API pricing differentiates labels, rating, tracking, estimates and address validation; web-app and API plans should not be conflated.
Opened. Paid API and rate-provider terms require review before commercial integration; do not assume bulk what-if quotes are free.

### L-S24: Declared Value and Limits of Liability
[FedEx](https://www.fedex.com/en-us/shipping/declared-value.html) — published/updated: Not displayed; accessed: 2026-09-09.
Declared value raises maximum carrier liability and is not shipping insurance; proof, category limits and other conditions apply.
Opened. Insurance policy wording, exclusions and claim eligibility require separate verification; no outcome prediction.

### L-S25: What Is Dimensional Weight?
[FedEx](https://www.fedex.com/en-us/shipping/packaging/what-is-dimensional-weight.html) — published/updated: Not displayed; accessed: 2026-09-09.
Explainer says nearest-whole-inch rounding, conflicting with current service-guide round-up language.
Inspected search-rendered page text; used only to flag stale explanatory wording, not as governing calculation source.

### L-S26: Can I Use My Own Carrier Rates?
[ShipStation](https://help.shipstation.com/hc/en-us/articles/360045863991-Can-I-use-my-own-carrier-rates) — published/updated: Updated 2026-03-11; accessed: 2026-09-09.
Help article describes account/plan-dependent add-on or per-shipment charges for customer carrier accounts.
Read retrieved full article. Reconcile with current pricing page's older-registration caveat; use actual customer billing plan.

### L-S27: Modal Optimization for Parcel, LTL and Freight
[Shipware](https://shipware.com/solutions/modal-optimization/) — published/updated: Not displayed; accessed: 2026-09-09.
Existing service compares modes and contracts; shifting volume can change earned discount/portfolio incentives.
Read retrieved full page. Proprietary benchmark data inaccessible; no benchmark rate or savings claim reused.

## Marketing

### MKT-S01: PPC management services and published plans
[WebFX](https://www.webfx.com/ppc/services/) — published/updated: No publication/update date shown; accessed: 2026-09-09.
Published agency plan structure includes media paid to networks, initial management, fee floors/percentages, add-ons and a minimum contract term.
Official public sales page opened. Illustrative catalog evidence; not a customer quote. Rate-card and FAQ spend ranges differ. Promotional performance claims were not adopted.

### MKT-S02: About spending limits
[Google Ads Help](https://support.google.com/google-ads/answer/10486637?hl=en) — published/updated: No publication/update date shown; accessed: 2026-09-09.
For most campaigns, daily billed limit is twice average daily budget and monthly limit is 30.4 times it; changes and scheduling affect pacing.
Official page opened. Campaign-specific exceptions apply. Rules snapshot, not an account forecast or guarantee of delivery.

### MKT-S03: Campaign and ad set budgets
[LinkedIn Help](https://www.linkedin.com/help/linkedin/answer/a422101/campaign-budgets?lang=en) — published/updated: Page showed relative update wording; absolute date not established; accessed: 2026-09-09.
Daily and lifetime controls differ; actual daily spend can be 50% above daily budget in described settings.
Official page opened. Hierarchy and schedule matter; use customer settings rather than universalizing an example.

### MKT-S04: About Performance Planner
[Google Ads Help](https://support.google.com/google-ads/answer/9230124?hl=en) — published/updated: Undated page; explicit product change effective 2026-03-09; accessed: 2026-09-09.
Existing planner offers refreshed forecasts and adjustable campaign scenarios; eligibility depends on campaign history/settings.
Official page opened. Account forecasts are proprietary and require account access. Display/Video planning support ended March 9, 2026 according to page.

### MKT-S05: Optmyzr Budget Tools: When to Use Them
[Optmyzr Help Center](https://help.optmyzr.com/en/articles/8503739-optmyzr-budget-tools-when-to-use-them) — published/updated: 2026-05-19; accessed: 2026-09-09.
Existing tools cover budget reallocation, pacing, alerts, spend projection and optional automation across supported platforms.
Official help page opened. Product capability evidence only; no outcome or affordability claim.

### MKT-S06: Configure the calculation of ROI for paid ad campaigns
[HubSpot Knowledge Base](https://knowledge.hubspot.com/ads/configure-the-calculation-of-roi-for-paid-ad-campaigns) — published/updated: 2026-01-10; accessed: 2026-09-09.
HubSpot distinguishes deal-based revenue from estimates using sale price and contact-to-customer rate.
Official page opened. Describes Marketing Hub Professional/Enterprise and noted legacy access. Attributed deals do not establish incrementality.

### MKT-S07: power_proportions_2indep
[statsmodels documentation](https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.power_proportions_2indep.html) — published/updated: No page update date established; accessed: 2026-09-09.
Available implementation calculates power for a z-test comparing two independent proportions, with explicit baseline, difference, sample size, ratio and alpha.
Official API page opened. Stable page version differed between search and open; pin a verified version for any future implementation. Library not installed or executed here; redistribution license not assessed.

### MKT-S08: Sample Size Genie
[Optimizely](https://www.optimizely.com/connectors/sample-size-genie) — published/updated: No publication/update date shown; accessed: 2026-09-09.
A listed connector already accepts plain-language planning requests and uses GA4 or manual inputs for sample size and duration.
Official product page opened. Listing supports competitive precedent; actual access, pricing and model accuracy not independently tested.

### MKT-S09: Experiments FAQs
[Google Ads Help](https://support.google.com/google-ads/answer/13826584?hl=en-A) — published/updated: No publication/update date shown; accessed: 2026-09-09.
Budget splitting and traffic splitting are different; traffic split does not ensure a matching budget split.
Official page opened via English alternate locale after initial canonical URL fetch failed. No experiments created.

### MKT-S10: Newsletter Ad Network
[beehiiv](https://www.beehiiv.com/ad-network) — published/updated: No publication/update date shown; accessed: 2026-09-09.
Network distinguishes publisher CPM based on unique opens from CPC based on verified unique clicks and describes verification.
Official page opened. Publisher payout definitions are not advertiser rate cards; customer insertion orders must establish buying price, denominator and guarantees.

### MKT-S11: Planning your implementation
[PartnerStack documentation](https://docs.partnerstack.com/docs/plan-your-implementation) — published/updated: Relative update shown; absolute date not established; accessed: 2026-09-09.
Partner incentives may be flat or percentage commissions triggered by lifecycle milestones; partnership reporting supports exports.
Official documentation opened. No API access tested, program price inferred, or partner performance assumed.

### MKT-S12: NA Summit 2026 Sponsorship Packages
[Armstrong & Associates](https://www.3plogistics.com/na-summit-2026-sponsorship-packages/) — published/updated: 2026 event edition; page date not shown; accessed: 2026-09-09.
Actual B2B sponsorship tiers bundle different pass counts, advertising space and private meeting-room allocations.
Official organizer HTML opened. Package existence and entitlements are evidence; attendance quality and actual inventory remain unverified.

### MKT-S13: 2026 Community Summit Exhibitor Rules and Regulations
[Dynamic Communities](https://www.summitna.com/wp-content/support/2026/2026-toc.pdf) — published/updated: 2026 event document; footer contains older form revision; accessed: 2026-09-09.
Event package excludes booth-building-related costs and specifies staged cancellation/refund terms and payment obligations.
Official 16-page PDF opened/read. Signed agreement controls; no legal interpretation beyond extracting explicit economic terms. Larger prospectus partially loaded but screenshots failed; not relied on for exact prices or deadline calculations.

### MKT-S14: Event Budget Management
[Cvent](https://www.cvent.com/en/event-marketing-management/event-budget-management) — published/updated: No publication/update date shown; accessed: 2026-09-09.
Existing event software supports event budget management, expense tracking and financial visibility.
Official product page opened following redirect. Existing competitor, not proof of an underserved sponsor-side market.

### MKT-S15: Every Door Direct Mail (EDDM)
[USPS](https://www.usps.com/business/every-door-direct-mail.htm) — published/updated: No publication/update date shown; accessed: 2026-09-09.
Official route-selection workflow provides mailing quantities/cost planning and describes Retail order limits.
Official public page opened. Customer can supply route totals and quoted postage; route geometry reuse/API rights not established, and postal rates must be date-stamped.

### MKT-S16: Which Plan Should I Subscribe To?
[Design Pickle Help Center](https://help.designpickle.com/en/articles/3809732-which-plan-should-i-subscribe-to) — published/updated: 2026-06-11; accessed: 2026-09-09.
Creative-services subscriptions reserve daily design hours, with platform subscription and service additions.
Official help page opened. Capacity entitlement is not a guarantee of completed assets or quality. Actual quote needed.

### MKT-S17: Pricing That Scales With Your Business
[Design Pickle](https://designpickle.com/pricing) — published/updated: No publication/update date shown; accessed: 2026-09-09.
Current pricing page requires scoped consultation and describes billing/cancellation terms.
Official sales page opened. Historic pricing blog differs; no old dollar price reused. Obtain written current quote before comparison.

### MKT-S18: Creative Services Boost
[Design Pickle Help Center](https://help.designpickle.com/en/articles/11950338-creative-services-boost) — published/updated: Relative date shown; absolute publication date not established; accessed: 2026-09-09.
Current subscribers can add daily creative hours for one month; page describes a non-renewing default.
Official help page opened. Eligibility and actual price are account-specific; no subscription changes made.

### MKT-S19: About Conversion Lift
[Google Ads Help](https://support.google.com/google-ads/answer/12003020?hl=en) — published/updated: No publication/update date shown; accessed: 2026-09-09.
Controlled treatment/control experiments target incremental conversions; availability is restricted by account.
Official page opened. Measurement precedent, not a causal model recoverable from ordinary attribution exports.

### MKT-S20: Set up Conversion Lift based on users
[Google Ads Help](https://support.google.com/google-ads/answer/12005564?hl=en) — published/updated: No publication/update date shown; accessed: 2026-09-09.
Study eligibility, holdout and detectable lift depend on budget/conversions; described directional-result access has thresholds.
Official page opened. Thresholds do not imply universal access or adequate power. No study or account connection attempted.

### MKT-S21: Annual marketing planning
[Planful](https://planful.com/solution-hub/marketing-planning/) — published/updated: No publication/update date shown; accessed: 2026-09-09.
Existing product supports marketing budget what-if scenarios by channel, campaign and activity linked to financial planning.
Official product page opened. No SMB price or willingness-to-pay inference.

### MKT-S22: About Google third-party policies
[Google Advertising Policies Help](https://support.google.com/adspolicy/answer/6086450?hl=en) — published/updated: No publication/update date shown; accessed: 2026-09-09.
Google's policies emphasize transparent associated costs and expected results, and disallow misleading claims.
Official policy page opened. Not treated as a guarantee that any particular proposal is compliant.

## Cloud It

### CI-S01: What is AWS Pricing Calculator?
[Amazon Web Services](https://docs.aws.amazon.com/pricing-calculator/latest/userguide/what-is-pricing-calculator.html) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
Free architecture cost planning and inspectable estimates are an established incumbent workflow.
Opened official documentation. No calculator integration or price API was tested.

### CI-S02: Understanding how Savings Plans apply to your usage
[Amazon Web Services](https://docs.aws.amazon.com/savingsplans/latest/userguide/sp-applying.html) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
Savings Plans allocation order, uncovered On-Demand usage, and non-transferable hourly commitment.
Opened complete rule examples. Example prices are explicitly hypothetical, not usable production rates.

### CI-S03: Amazon S3 Pricing
[Amazon Web Services](https://aws.amazon.com/s3/pricing/) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
Storage, request, retrieval, transition and minimum-duration charges affect storage decisions.
Opened pricing rules. Regional rate tables can be dynamic; a prototype needs a dated customer-approved rate sheet.

### CI-S04: Pricing: Cloudflare R2
[Cloudflare](https://developers.cloudflare.com/r2/pricing/) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
R2 separates storage and operation classes, describes retrieval/minimum duration/rounding, and offers a pricing calculator.
Opened pricing and migration sections. Direct R2 internet egress treatment does not erase source-provider migration charges. The R2 Infrequent Access worked example appears inconsistent between read-count prose and retrieval-volume arithmetic; independently reconcile quantities with tariff rules and customer bills.

### CI-S05: Amazon VPC Pricing
[Amazon Web Services](https://aws.amazon.com/vpc/pricing/) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
NAT gateway hours and processed bytes are separate from applicable transfer charges; gateway endpoints change some paths.
Opened NAT examples and regional NAT rules. Examples apply to stated configurations, not every network.

### CI-S06: Pricing: Claude Platform Docs
[Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
API billing distinguishes token categories, caching, batch use, geography and tool charges.
Opened current redirected official page. No paid API call, performance benchmark, or tokenizer integration performed.

### CI-S07: AWS Lambda Pricing
[Amazon Web Services](https://aws.amazon.com/lambda/pricing/) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
Lambda pricing uses request and duration dimensions, with separate provisioned-capacity and other feature charges.
Opened function and capacity pricing sections. Vendor worked examples are not evidence of a customer's runtime.

### CI-S08: Datadog Pricing
[Datadog](https://www.datadoghq.com/pricing/) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
Log ingestion, indexing/retention, Flex storage, forwarding and archive search have distinct billing and feature tradeoffs.
Opened main pricing page after two narrower documentation URLs failed. Customer contract terms must override public prices.

### CI-S09: AWS Backup Pricing
[Amazon Web Services](https://aws.amazon.com/backup/pricing/) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
Backup pricing separates retained storage, cross-region copies, restores and restore testing; cold-tier eligibility varies.
Opened storage, restoration and testing rules. No backup API connection or measured recovery timing.

### CI-S10: Zero Trust & SASE Plans & Pricing
[Cloudflare](https://www.cloudflare.com/plans/zero-trust-services/) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
Cloudflare offers workspace security and SASE packaging with sales-assisted packaging options.
Opened current page. Extracted content does not provide a dependable complete seat-price table; obtain actual quotes.

### CI-S11: Amazon RDS for PostgreSQL Pricing
[Amazon Web Services](https://aws.amazon.com/rds/postgresql/pricing/) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
Single-AZ, one-standby and two-readable-standby topologies have distinct resource and billing implications.
Opened deployment, billing and storage descriptions. No claim that provisioned IOPS equals achieved database throughput.

### CI-S12: Get started: Infracost
[Infracost](https://www.infracost.io/docs/) — published/updated: Not stated on the reviewed page; accessed: 2026-09-09.
Existing IaC cost tooling parses projects locally and supports cost analysis within engineering and AI-agent workflows.
Opened current documentation. API key workflow is documented; fully offline operation and redistribution rights were not established.

## Manufacturing

### MFG-S01: Purchase Terms
[MRPeasy](https://www.mrpeasy.com/resources/user-manual/stock/items/details/purchase-terms/) — published/updated: Not displayed; accessed: 2026-09-09.
Multiple suppliers, vendor units, minimum quantities and price tiers are existing structured procurement capabilities.
Opened and read public official HTML documentation or product page. Publication date is not inferred from crawl date. Documentation is evidence of workflow, not permission to copy product data/code; reuse terms and API rights were not established.

### MFG-S02: Create a New Manufacturing Order
[MRPeasy](https://www.mrpeasy.com/resources/user-manual/production-planning/manufacturing-orders/add/) — published/updated: Not displayed; accessed: 2026-09-09.
Finite resource scheduling, routings, material lead times and editable proposed schedules are established product capabilities; incomplete lead times affect scheduling.
Opened and read public official HTML documentation or product page. Publication date is not inferred from crawl date. Documentation is evidence of workflow, not permission to copy product data/code; reuse terms and API rights were not established.

### MFG-S03: Purchase Order Details
[MRPeasy](https://www.mrpeasy.com/resources/user-manual/procurement/purchase-orders/details/) — published/updated: Not displayed; accessed: 2026-09-09.
Purchase orders support invoice, prepayment and payment records, establishing the operational inputs for a purchasing cash calendar.
Opened and read public official HTML documentation or product page. Publication date is not inferred from crawl date. Documentation is evidence of workflow, not permission to copy product data/code; reuse terms and API rights were not established.

### MFG-S04: Stock Lots
[MRPeasy](https://www.mrpeasy.com/resources/user-manual/stock/lots/) — published/updated: Not displayed; accessed: 2026-09-09.
Bookings connect lots to manufacturing/customer orders and prevent double allocation; manual and automatic booking are supported.
Opened and read public official HTML documentation or product page. Publication date is not inferred from crawl date. Documentation is evidence of workflow, not permission to copy product data/code; reuse terms and API rights were not established.

### MFG-S05: How to use the Make screen (Schedule)
[Katana](https://support.katanamrp.com/en/articles/5914378-how-to-use-the-make-screen-schedule) — published/updated: 2025-05-29; accessed: 2026-09-09.
Drag-and-drop order priorities, ingredient availability and production/customer deadlines are already offered; done orders can be exported as CSV.
Opened and read public official HTML documentation or product page. Publication date is not inferred from crawl date. Documentation is evidence of workflow, not permission to copy product data/code; reuse terms and API rights were not established.

### MFG-S06: Expiry Date
[MRPeasy](https://www.mrpeasy.com/demo-videos/expiry-date/) — published/updated: Not displayed; accessed: 2026-09-09.
Lot shelf-life tracking, editable expiry dates and FEFO bookings exist; manufacturer-specific dates can replace default estimates.
Opened and read public official HTML documentation or product page. Publication date is not inferred from crawl date. Documentation is evidence of workflow, not permission to copy product data/code; reuse terms and API rights were not established.

### MFG-S07: Subcontracting
[MRPeasy](https://www.mrpeasy.com/demo-videos/subcontracting/) — published/updated: Not displayed; accessed: 2026-09-09.
The product supports purchased outsourced operations and complete subcontract production with customer-supplied materials.
Opened and read public official HTML documentation or product page. Publication date is not inferred from crawl date. Documentation is evidence of workflow, not permission to copy product data/code; reuse terms and API rights were not established.

### MFG-S08: APS for Printing & Packaging
[PlanetTogether](https://www.planettogether.com/aps/industries/printing-packaging/all) — published/updated: Not displayed; accessed: 2026-09-09.
Vendor describes setup matrices, tooling constraints, interactive Gantt rescheduling and rush-order scenarios, establishing direct advanced-planning competition.
Opened and read public official HTML documentation or product page. Publication date is not inferred from crawl date. Documentation is evidence of workflow, not permission to copy product data/code; reuse terms and API rights were not established.

### MFG-S09: The Job Shop Problem
[Google for Developers](https://developers.google.com/optimization/scheduling/job_shop?hl=en) — published/updated: 2024-08-28; accessed: 2026-09-09.
OR-Tools example models operation precedence and machine non-overlap and minimizes makespan; exposes a concrete implementable scheduling formulation.
Opened and read. Page states CC BY 4.0 for content and Apache 2.0 for code samples; implementation dependency license must also be checked when selected.

### MFG-S10: Critical On-hand
[MRPeasy](https://www.mrpeasy.com/resources/user-manual/stock/critical-on-hand/) — published/updated: Not displayed; accessed: 2026-09-09.
Existing replenishment workflow identifies below-reorder-point stock and groups supplier purchases with saved minimum quantities and delivery dates.
Opened and read public official HTML documentation or product page. Publication date is not inferred from crawl date. Documentation is evidence of workflow, not permission to copy product data/code; reuse terms and API rights were not established.

### MFG-S11: Automation ROI Calculator
[Graco](https://www.graco.com/us/en/in-plant-manufacturing/support/tools/automation-roi.html) — published/updated: Not displayed; accessed: 2026-09-09.
Manufacturer offers paint automation comparison using labor, throughput, material, reject and equipment inputs and reports cost per part and breakeven.
Opened and read public official HTML documentation or product page. Publication date is not inferred from crawl date. Documentation is evidence of workflow, not permission to copy product data/code; reuse terms and API rights were not established.

### MFG-S12: Getting Started
[MRPeasy](https://www.mrpeasy.com/resources/user-manual/getting-started/) — published/updated: Not displayed; accessed: 2026-09-09.
Implementation requires procured item terms plus manufactured-item BOMs and routings; demo uses a small wooden-table example.
Opened and read public official HTML documentation or product page. Publication date is not inferred from crawl date. Documentation is evidence of workflow, not permission to copy product data/code; reuse terms and API rights were not established.

## Workforce

### WF-S01: Homebase Pricing
[Homebase](https://wf.joinhomebase.com/pricing) — published/updated: Not stated; accessed: 2026-09-09.
Existing scheduling, time tracking, labor-budget and payroll features; per-location subscription structure and payroll add-on establish purchase variables.
Opened public pricing and feature page. Annual and monthly values coexist; use a dated customer-confirmed quote. API mentioned, but API eligibility and reuse rights not verified. No vendor savings claims adopted.

### WF-S02: Create and edit processing time for appointments
[Square](https://squareup.com/help/us/en/article/6756-add-gap-times-to-your-square-appointments-services) — published/updated: Not stated; accessed: 2026-09-09.
Appointments may contain initial, processing and final durations; processing gaps can support overlapping appointments; plan access is qualified.
Opened U.S. support article. Documentation establishes product behavior, not customer service durations or new-booking demand. No commercial reuse license verified.

### WF-S03: Create, edit, and assign resources for appointments
[Square](https://squareup.com/help/us/en/article/7065-square-appointments-resource-management) — published/updated: Not stated; accessed: 2026-09-09.
Rooms, stations, equipment and chairs can be required appointment resources; booking reserves the resource; resource-management availability depends on plan.
Opened U.S. support article through the processing-time article. Customer may manually supply a service/resource inventory. Booking API scope and import/export permissions not evaluated.

### WF-S04: Schedule Overview | New Schedule
[Jobber](https://help.getjobber.com/en/articles/schedule-overview-new-schedule/) — published/updated: 2026-08-11; accessed: 2026-09-09.
Existing visit scheduling considers appointment duration, working hours and drive time; documentation explicitly qualifies travel estimates and excludes first/last depot journeys from its between-appointment calculation.
Opened and read scheduling and drive-time sections. Page describes a new schedule available to try before official rollout. Use customer-owned calendar and recorded/manual travel matrix; no mapping data license or Jobber API integration assumed.

### WF-S05: Smith.ai Plans & Pricing for 24/7 Sales & Support
[Smith.ai](https://smith.ai/pricing/receptionists) — published/updated: Not stated; accessed: 2026-09-09.
Human receptionist packages have included calls, per-call overages and optional per-call functions, making overflow-plan cost comparison possible.
Opened current human-first pricing. Displayed Starter: 30 calls for $300/month, $11.50 per excess call. Rates are an access-date snapshot, not a binding quote. No service success, conversion or quality claims adopted.

### WF-S06: Workloading: Finding the Right Balance
[ISSA](https://www.issa.com/articles/workloading-finding-the-right-balance/) — published/updated: 2018-01-03; accessed: 2026-09-09.
Workloading decomposes cleanable surfaces, task frequencies and task times; customer time studies are an input option; labor and other job costs form a bid.
Opened article and read methodology. Older source used for arithmetic/process, not current prices, regulations or market-size estimates. Proprietary cleaning-time tables are not reproduced or presumed licensed.

### WF-S07: What are the ISSA Calculators?
[Janitorial Manager](https://janitorialmanagersupport.zendesk.com/hc/en-us/articles/360040281813-What-are-the-ISSA-Calculators) — published/updated: 2026-08-03; accessed: 2026-09-09.
Janitorial Manager documents calculators developed with ISSA for cleaning-time, manpower and bid estimation, establishing direct competition.
Opened public product support page. Existence and functions verified; account access, rate-table licensing and price were not verified.

### WF-S08: Deputy Pricing - Compare Our Plans & Try For Free
[Deputy](https://www.deputy.com/pricing) — published/updated: Not stated; accessed: 2026-09-09.
Per-user scheduling/time-tracking plans and separately priced add-ons differ from per-location billing; public billing FAQ describes full-month charges for added/archived users.
Opened USD pricing, feature and billing sections. Contract, account eligibility, taxes and billing cadence must be confirmed for a purchase. Exclude biometric and employee-performance features from the proposed simulator.

### WF-S09: Gusto Pricing, Plans & Fees
[Gusto](https://gusto.com/product/pricing) — published/updated: Not stated; accessed: 2026-09-09.
Payroll plans combine base and per-person charges; plan eligibility and optional time, HR, support and payment-speed services affect total subscription cost.
Opened public pricing and add-on sections. Use confirmed billable populations and quotes. Do not infer worker classification, payroll taxes, legal compliance or benefit suitability.

### WF-S10: How TalentLMS subscription plans work
[TalentLMS](https://help.talentlms.com/hc/en-us/articles/9652402239516-How-TalentLMS-subscription-plans-work) — published/updated: Not stated; accessed: 2026-09-09.
Standard plans count active users; optional flexible limits count unique logins per billing cycle; course-library add-ons and renewal cadence change procurement arithmetic.
Opened support documentation; it warns screenshot prices are indicative and links current pricing. Current pricing was also opened, but the proposal requires a dated quote rather than extracting ambiguous interactive tier values. No course-content reuse license or learning-effect claim assumed.

### WF-S11: Role-based planning: role supply and demand
[Float](https://support.float.com/en/articles/13750588-role-based-planning-role-supply-and-demand) — published/updated: 2026-02-17; accessed: 2026-09-09.
Existing role-level planning compares scheduled demand with available capacity, including unassigned project demand and time-off effects.
Opened full support article. This is strong direct competition, not evidence of whitespace. Proposed model uses anonymous role-hour aggregates and customer task dependencies; no people matching or API access is assumed.

### WF-S12: Understanding what goes into a staffing company's bill rate
[PeopleReady](https://www.peopleready.com/staffing-resources/breaking-down-your-peopleready-bill-rate/) — published/updated: Not stated; article contains historical May 2022 figures; accessed: 2026-09-09.
Agency bill rate differs from worker pay rate and bundles designated costs; PeopleReady/JobStack is an existing staffing-purchase and scheduling channel.
Opened full article. Historical taxes, labor-market numbers and claimed savings are intentionally not used. Actual current agency quote, exclusions, availability and cancellation terms are required; no public rate API or fill-rate guarantee verified.

## The basics
[JSON Schema](https://json-schema.org/understanding-json-schema/basics) — Undated documentation; accessed: 2026-09-09.
Typed scenario structure can be validated against an explicit schema; physical correctness requires separate checks.
Official page opened.

## Tool use
[Hugging Face Transformers](https://huggingface.co/docs/transformers/en/chat_extras) — Undated current documentation; accessed: 2026-09-09.
Tool-capable chat models can request functions such as calculators; the application executes them.
Official page opened. Does not establish any particular local model's quality or hardware fit.

## Binding a Parameter
[Vega-Lite](https://vega.github.io/vega-lite/docs/bind.html) — Undated documentation; accessed: 2026-09-09.
Visual parameters can be bound to direct controls and synchronized views.
Official page opened; a feasibility reference, not a dependency selected for implementation.

## Compensatory vs Noncompensatory: 2 Decision-Making Strategies
[Nielsen Norman Group](https://www.nngroup.com/articles/compensatory-noncompensatory-decisions/) — 2020-10-25; accessed: 2026-09-09.
People eliminate alternatives against requirements and compare tradeoffs among a smaller set.
Full page opened in earlier brainstorming and current research.

## Choice overload: A conceptual review and meta-analysis
[Journal of Consumer Psychology / Chernev and colleagues](https://myscp.onlinelibrary.wiley.com/doi/10.1016/j.jcps.2014.08.002) — 2015; accessed: 2026-09-09.
Choice complexity, task difficulty, preference uncertainty and decision goal moderate choice overload.
Publisher abstract/page opened. No claim based on inaccessible full text.

## Pro: solar design, sales and project management
[OpenSolar](https://www.opensolar.com/pro/) — Undated current product page; accessed: 2026-09-09.
Existing solar software advertises AI-assisted designs, interactive proposals, energy-flow views, and catalog/BOM ordering.
Official page opened; vendor feature descriptions, not independently measured performance or demand.

## Pricing & Subscriptions
[ProjectionLab](https://projectionlab.com/pricing) — Undated current product page; accessed: 2026-09-09.
Existing product offers visual financial scenario planning; evidence of a competitor, not proof of BuildMate willingness to pay.
Official page opened. No current price quoted in the report.

## pvlib-python LICENSE
[pvlib project](https://github.com/pvlib/pvlib-python/blob/main/LICENSE) — Current repository license at access; accessed: 2026-09-09.
pvlib-python is distributed under BSD 3-Clause terms; source-data rights are separate.
Official repository license opened.

## G2 2026 Buyer Behavior Report
[G2](https://sell.g2.com/2026-buyer-behavior-report) — 2026; survey conducted June 2026; accessed: 2026-09-09.
In a global online survey of 1,038 B2B software decision-makers, 40% named evaluation the longest buying stage. This supports investigating decision evaluation, not a claim that BuildMate has product-market fit.
Official report page and methodology opened. Marketplace-sponsored, self-reported global software survey; not a representative estimate for US small firms or logistics/energy buyers. No causal inference or TAM derived.
