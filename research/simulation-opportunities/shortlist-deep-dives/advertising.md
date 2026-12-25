# Advertising budgets, channels, and packages

Research date: **2026-09-10**. U.S. first; readiness grades are analyst judgments.

**Recommendation: conditional overall; ready for a CSV-first budget and package replay spike.** A small-business owner, ecommerce operator, or agency buyer can compare what a budget actually buys, what assets and measurement it requires, and the contribution needed to break even. Public catalogs describe advertising capabilities. Merchant-authorized exports supply observed performance. Neither supplies a universal price/performance catalog.

| Route | Obtainable catalog and fields | Access and limitations |
|---|---|---|
| Google public solutions | Search, Shopping, video, Demand Gen, Performance Max; objectives, inventory, required assets | Public pages support a small curated capability catalog, not auction prices or guaranteed reach. Review at spike start and before recommendations. [S1](https://business.google.com/us/ad-solutions/) |
| Google Ads reporting and planning | Campaign/conversion metrics; keyword ideas, monthly history, forecast impressions/clicks/CPC/cost; location, language, bids, dates | OAuth and advertiser permission; Cloud-project access level. Explorer excludes planning; Basic permits relevant services subject to permissible use. Planning is specially rate-limited; historical metrics refresh monthly. [S2](https://developers.google.com/google-ads/api/docs/api-policy/access-levels), [S3](https://developers.google.com/google-ads/api/docs/keyword-planning/overview), [S4](https://developers.google.com/google-ads/api/docs/keyword-planning/generate-forecast-metrics), [S5](https://developers.google.com/google-ads/api/docs/conversions/reporting) |
| Meta | Public educational objective taxonomy; authenticated campaign/ad-set/ad structure, spend, impressions, clicks, actions, action values, reach | Meta's own Postman collection requires an app, token, permissions and ad account. Other advertisers' accounts require Advanced Access to ads_read and/or ads_management; read-only reporting should request the needed read permission. [S6](https://www.postman.com/meta/facebook-marketing-api/documentation/0zr4mes/facebook-marketing-api-mapi), [S7](https://www.postman.com/meta/facebook-marketing-api/request/u07tack/get-ad-insights-l1) |
| Microsoft Advertising | Public Search capability/format pages; authenticated keyword estimates by bid, language, location, network and optional budget | A relevant third route for search-led businesses. OAuth consent, advertiser account and developer token remain required. Estimates include CPC, clicks, CTR, impressions and cost; they are not observed results. [S8](https://about.ads.microsoft.com/en/solutions/ad-products-formats/search), [S9](https://learn.microsoft.com/en-us/advertising/guides/get-started?view=bingads-13), [S10](https://learn.microsoft.com/en-us/advertising/ad-insight-service/getkeywordtrafficestimates?view=bingads-13) |
| Agency/media packages | User-provided proposal: setup fee, retainer, media allowance, markup basis, minimum term, creative deliverables, channels, measurement and cancellation terms | Obtain pasted quotes or exports with permission. No comprehensive public offer API was established. Quotes and promotional credits must carry dates and eligibility; unknown terms remain unknown. |

**A material current change:** Google sunset developer tokens on September 9, 2026; API access is now attached to the Google Cloud project. New Basic/Standard applications require brand verification. The migration page's generated summary still describes the old process; its body and current access table establish the change. [S11](https://developers.google.com/google-ads/api/docs/api-policy/developer-token)

Meta's main developer pages returned retrieval errors, and its Reels product page redirected to login. Advanced Access is verified through Meta's published collection, but the exact current App Review/business-verification steps remain an onboarding blocker, not a verified timeline. Microsoft/Meta numerical quotas were not established here. Start with manually supplied snapshots; later connectors must obey current endpoint quotas and advertiser consent. A successful API request would establish access to the returned account/scope only, not complete market coverage.

**Existing worked references**

| Reference | Concrete completed example | Reuse in the first result |
|---|---|---|
| Meridian demo | Simulated CSV with weekly geography, five paid channels, conversions, revenue per conversion, controls and population; notebook proceeds through modeling and reporting | Use its schema and existing illustrated outputs as a separate educational case; do not transfer fitted returns to an actual merchant. [S12](https://developers.google.com/meridian/notebook/meridian-getting-started) |
| Robyn | Weekly simulated data with TV, outdoor, print, Facebook and search; bounded allocation for maximum response or a target efficiency | Demonstrates carryover, saturation and budget comparison. Documentation is dated December 2024 and labels some features prototypes; verify versions before adopting those features. [S13](https://facebookexperimental.github.io/Robyn/docs/features/) |
| GeoLift | End-to-end simulated 40-U.S.-city case: 90 historical days, constrained market selection, assumed $7.50 incremental-conversion cost and $100,000 ceiling, then a 15-day Chicago/Portland test | Anchor a visual experiment timeline and explain the distinction between attributed conversions and incremental lift. Its sample economics are tutorial assumptions. [S14](https://facebookincubator.github.io/GeoLift/docs/GettingStarted/Walkthrough/) |

These examples are inspectable workflows, not evidence of generic channel ROAS. No model training or account connections were performed.

**Three purchase conversations**

1. **“My Sacramento HVAC business has $6,000 next month; Google, Microsoft, or an agency bundle?”** Illustrative user inputs: $1,000 fees, $5,000 media, $250 contribution per completed job, 20% qualified-lead close rate, and 30 available jobs. The engine calculates 24 jobs/120 qualified leads to cover total spend and a maximum media CPL of $41.67. A funnel and capacity line show that halving close rate doubles the required leads. Choice changes with actual quote coverage, local search history, call qualification and staff capacity; no new-channel CPL is invented.

2. **“Can our clothing store afford a $20,000 launch across Google and Meta?”** Illustrative inputs: $5,000 creative/fees, $15,000 media, $100 net order revenue, $60 variable costs, 350 available orders. Break-even requires 500 orders; inventory can produce only $14,000 contribution even if every unit sells. A stacked cash bar and inventory ceiling make the $6,000 gap visible. Compare a smaller package, more stock or better margin; asset requirements and existing product-feed/creative readiness change feasible channels. Past platform-attributed purchases remain separate from deduplicated store orders.

3. **“Our regional retailer has $100,000; which media package leaves room to learn?”** Illustrative inputs: $15,000 creative/fees, $10,000 measurement and $75,000 media, including a proposed $10,000 test. Import city/week sales, campaign spend, promotions, package channel floors and any existing experiment estimates. Drag a test reserve on a timeline and inspect package coverage for measurement, market exclusions and reporting. The decision is an affordable testable allocation. Whether the test has adequate power requires suitable historical data and experimental analysis; $10,000 alone establishes neither lift nor sufficient power.

**Deterministic engine and bounded spike**

Build one local page with editable quote cards, a channel/asset coverage matrix, budget sliders, historical weekly playback, and a break-even curve. The language model maps pasted goals and proposals into typed fields; the user reviews extracted values. A separate engine computes:

- Total outlay = media + fixed fees + explicitly defined variable fees + creative + measurement.
- Contribution/order = net revenue − fulfillment, goods, payment and other variable costs.
- Break-even orders = ceiling(total outlay / contribution/order); media CPA ceiling = media / break-even orders.
- Lead threshold = break-even jobs / assumed close rate; package feasibility follows budget, asset and service-capacity constraints.

Keep three labeled views: **recorded actuals**, **fixed-assumption scenarios**, and **external model estimates**. Reweighting historical spend at fixed historical rates is a conditional arithmetic exercise; it cannot show what a changed auction would actually have delivered. Freeze input versions, attribution windows, conversion definitions, currency, time zone, scenario assumptions and external model outputs. Do not sum cross-platform attributed sales or unique reach into business totals. Attribution assigns credit; incrementality estimates outcomes relative to a counterfactual.

Inputs are two user-approved quotes, an advertiser CSV and an original clearly labeled synthetic fallback. Smoke-check the three arithmetic examples, one export reconciliation and repeatable replay. First blocker: obtaining comparable advertiser history and actual package terms, rather than building visual controls.

MMM is a later optional import. Meridian recommends roughly two years of weekly geo data or three years nationally, with adequacy depending on variation and model complexity. Merchant data and causal assumptions remain necessary. [S15](https://developers.google.com/meridian/docs/pre-modeling/collect-data)

**Learning corpus, rights, and competition**

Organize RAG records by objective → eligibility/assets → metrics → budget mechanics → attribution → causal measurement, carrying publisher, date, version, geography, evidence type and rights. Google developer documentation declares CC BY 4.0 and samples Apache 2.0; Meridian's repository is Apache 2.0. Robyn is MIT. Retain notices and attribution for reused material; verify individual assets separately. These licenses do not grant rights to advertiser records or vendor marketing creative. [S11](https://developers.google.com/google-ads/api/docs/api-policy/developer-token), [S16](https://github.com/google/meridian), [S17](https://github.com/facebookexperimental/Robyn)

Meta Blueprint provides structured objective/measurement lessons but displays “All Rights Reserved”; initially index descriptions and links, not full lessons. Use concise original notes and links for public product pages and Microsoft references until reuse rights are established. Public readability, scraping permission, redistribution and training permission are separate; no training corpus is proposed. [S18](https://www.facebookblueprint.com/student/path/211544-ads-manager-objectives)

Native Keyword Planners already provide account-specific planning; Robyn supplies allocation, and Meridian now has an interactive Scenario Planner in open beta with spend constraints and response curves. Thus “interactive budget optimization” alone is weak differentiation. The unproven BuildMate hypothesis is that smaller buyers value quote normalization, creative/measurement coverage and business break-even decisions before they have MMM-ready history. [S4](https://developers.google.com/google-ads/api/docs/keyword-planning/generate-forecast-metrics), [S13](https://facebookexperimental.github.io/Robyn/docs/features/), [S19](https://developers.google.com/meridian/docs/scenario-planning/meridian-scenario-planner)

| Readiness | Grade | Reason |
|---|---|---|
| Catalog | conditional | Public capability taxonomy; personalized prices, quotes and performance need user inputs/access. |
| Simulation | ready | Budget, coverage and replay are obtainable; future causal allocation remains conditional. |
| RAG | ready | Strong structured technical resources; selectively licensed ingestion. |
| Overall | conditional | Useful narrow spike; account-independent ROAS prediction is unsupported. |

Source inventory: S1–S19 above are primary publisher resources, retrieved 2026-09-10; all were opened successfully. Microsoft documentation displayed an authorization banner but exposed the cited body. Meta sources S6/S7 are Meta's official Postman publication; S18 exposes its course outline. Exact titles, publishers, URLs, supported claims and access notes are in advertising.json, including the separately recorded Meta developer-page retrieval failures.

