# Phones: quote-based ownership and fit simulator

**Recommendation: conditional go.** Start with a curated U.S. catalog of exact regional variants plus shopper-supplied, dated OEM/retailer/carrier quotes. Build a deterministic ownership-cost and storage/compatibility comparison. Do not make the first spike depend on a Best Buy key, a universal live-price feed, or predicting camera quality. This addresses an individual or family deciding which phone, storage option and purchase arrangement to buy.

Research checked **2026-09-10**. Catalog/API descriptions below establish possible routes, not successful authenticated access or complete coverage. No accounts, paid calls, bulk collection or purchases were made.

## Catalog routes and concrete access

| Route | Obtainable fields and access | Practical limitation |
|---|---|---|
| **Best Buy** | Documented Products API: SKU, UPC, manufacturer model number, variations, specs, price timestamps, availability and mobile-contract price fields. JSON/XML examples and pagination are public. | User has no usable key. Contract fields do not establish complete customer-specific promotional eligibility. Checkout price restrictions can hide actual prices. [Documentation](https://bestbuyapis.github.io/api-documentation/) |
| **eBay Browse** | Listing search by keyword, GTIN/category/aspects; item details add condition, shipping, seller and returns. Application OAuth token uses client credentials. | Requires developer credentials; documented production route adds partner approval/contracts, with no guarantee. A listing catalog is not an authoritative SKU database. [Guide](https://developer.ebay.com/api-docs/buy/api-browse.html), [authentication](https://www.developer.ebay.com/develop/api/buy/browse_api), [requirements](https://developer.ebay.com/api-docs/buy/buy-requirements.html) |
| **OEMs** | Apple identification tables, Google model/region specifications, Samsung part-number/UPC sheet; public comparison pages supply structured attributes. | No anonymous retail catalog API or export entitlement established. Samsung's March 2026 MSRP PDF is a dated business/government-hosted reference, not today's consumer checkout price. [Apple](https://support.apple.com/en-us/108044), [Google](https://support.google.com/pixelphone/answer/7158570?hl=en), [Samsung sheet](https://image-us.samsung.com/SamsungUS/business/solutions/industries/government/msrp-price-sheets/04072026/Samsung_HHP_MSRP_Price_File_%28March_2026%29.pdf) |
| **Carrier quotes** | Public offer/policy pages plus a user's exact agreement: installment schedule, bill credits, required plan, trade-in, activation charges and exit conditions. | Eligibility remains account/device dependent. Verizon requires an unlocked compatible BYOD device and its identifier; supported radio bands alone do not prove activation. [BYOD FAQ](https://www.verizon.com/support/bring-your-own-device-faqs/) |
| **EPREL** | Public EU product fiches; regulated battery endurance, cycles, repairability, durability and identifiers. One FP5 fiche downloaded through the web reader without a key. | Programmatic search requires a key application. The indexed form requires a signed/sealed declaration; its direct page was a JavaScript shell. [Fiche](https://eprel.ec.europa.eu/fiches/smartphonestablets20231669/Fiche_2378858_EN.pdf), [key request](https://eprel.ec.europa.eu/screen/requestpublicapikey) |

Best Buy describes frequent catalog updates, but its API agreement limits caching to **72 hours** and requires attribution; permanent response archives or unrestricted RAG reuse cannot be assumed. eBay lists default Browse limits of 5,000 calls/day for methods other than getItems, and a separate 5,000 for getItems; Buy APIs require an additional license. Its agreement expressly bars using eBay content for machine-learning training. [Best Buy overview](https://developers.bestbuy.com/apis), [terms](https://developer.bestbuy.com/legal), [eBay limits](https://developer.ebay.com/develop/get-started/api-call-limits), [license](https://developer.ebay.com/join/api-license-agreement)

EPREL's API license explicitly permits value-added comparison tools, attribution preserved, with corrections/deletions reflected and locally stored data kept current; selling raw data is restricted. This is a promising enrichment route after access, not an unlicensed global phone catalog. A successful public fiche fetch proves one document's accessibility only. [EPREL terms](https://ec.europa.eu/assets/move-ener/eprel/EPREL%20Public/Public%20API%20Term%20and%20Conditions/API_TERMS_AND_CONDITIONS_EN.pdf)

## Data model, references and RAG

Separate four linked records: **hardware family**, **regional/storage SKU**, **dated merchant offer**, and **carrier commitment**. Preserve model number, UPC where available, storage, SIM configuration, condition/warranty, currency, location, timestamp, eligibility status and source. Apple lists iPhone 17 A3258 for the U.S./Puerto Rico and A3520 for other countries/regions. An EU label must not be joined to a U.S. offer by “iPhone 17” alone. [Model identifiers](https://support.apple.com/en-us/108044)

Usable reference workflows already exist:

- [Apple comparison](https://www.apple.com/iphone/compare/), [Google comparison](https://store.google.com/magazine/compare_pixel?hl=en-US) and [Samsung comparison](https://www.samsung.com/us/smartphones/galaxy-s26/compare/) demonstrate side-by-side specification decisions. Apple's captured page contained unresolved price tokens, demonstrating why generic page extraction is not a dependable quote.
- Best Buy's queries and eBay's phone/category examples show catalog filtering and detail retrieval; these are documented requests, not executions completed here.
- EPREL's FP5 fiche is a worked structured record, including repair links and market dates. Its recorded EU market end also shows that a retrievable fiche need not represent a currently offered product.
- Carrier FAQs provide actual schedule rules: Verizon describes 36 installments and stops promotional credits on payoff; T-Mobile explains service/EIP cancellation and trade-in allocation. Neither substitutes for the exact promotion. [Verizon](https://www.verizon.com/support/device-payment-faqs/), [T-Mobile](https://www.t-mobile.com/support/new-to-tmobile/promotional-cards-credits-and-rebates)

For RAG, use short, attributed technical/policy chunks keyed by model, region, topic, effective/retrieval date and source section. Put volatile prices in typed offer records with expiry, not narrative embeddings. Public readability does not establish scraping, redistribution or training rights. OEM documentation is strong explanatory evidence; unrestricted bulk reuse remains unverified. Keep API-content retention distinct from permitted user-owned scenario inputs.

## Three concrete shopping cases

The figures below are **illustrative inputs, not current offers**.

1. **“Is the free carrier phone cheaper than buying unlocked?”** Input a $720 unlocked phone with a $30/month existing plan, versus a $720 financed phone with $20 monthly credits for 36 months and a $55/month required plan. With equal taxes/fees excluded for illustration, full-term totals are $1,800 versus $1,980: **buy unlocked**, saving $180. A month-by-month chart shows credits earned, outstanding balance and exit cost. The maximum additional service cost that $720 of full-term credits offsets is $20/month, before other charges. Re-run with the actual quote, eligible trade-in and selected exit month.

2. **“Which storage size should I buy for six months travelling?”** Inputs: 180 GB currently retained, measured growth of 4 GB/week, 26 weeks without offloading, 20 GB reserve, and confirmed usable capacities of 230/470 GB for the offered 256/512 GB variants. Required space is 304 GB: **choose the eligible 512 GB variant** if that offline requirement is firm. Show a storage-fill timeline and the premium versus a priced offload/cloud alternative. Cloud capacity does not automatically expand local storage. Confirm SIM/roaming support separately; do not infer image quality from megapixels.

3. **“Can a refurbished phone cover my next four years?”** Inputs: two exact U.S. variants, new/refurbished quotes, seller return terms, observed battery health, repair quote, remaining support and carrier eligibility. Illustratively, a $420 refurbished candidate has only 30 supported months remaining, while a $650 new candidate has 60; a firm 48-month supported-use requirement means **choose the new candidate**. Visualize cost alongside the support cutoff and optional quoted battery replacement. If the requirement relaxes, reconsider the cheaper offer. Remaining support starts from the applicable vendor clock, not purchase date; Google explicitly anchors relevant seven-year policies to first U.S. Store availability. [Google specifications](https://support.google.com/pixelphone/answer/7158570?hl=en)

## Deterministic boundary and first spike

Compute upfront payments + installments paid + remaining balance settled on exit + service + supplied taxes/fees/accessories/subscriptions − credits actually earned − separately identified proceeds. Do not double-count financed principal or trade-in value. Show both full spend and incremental cost against the user's existing plan. Repairs, future plan changes and resale are explicit alternative assumptions.

Storage arithmetic and documented constraint checks are credible. Network speed, future battery degradation and photo appearance are not determined by specifications. EU labels describe regulated test outcomes for matched models, not the user's daily endurance; DXOMARK's camera protocol is measured evidence with version-dependent scoring, not permission to predict arbitrary photographs or freely redistribute its dataset. [EU explanation](https://energy-efficient-products.ec.europa.eu/product-list/smartphones-and-tablets_en), [camera protocol](https://www.dxomark.com/dxomark-smartphone-camera-protocol-v6/)

**Spike:** six verified U.S. variants, two storage tiers, four manual offers and one carrier-credit schedule. Let the LLM propose editable typed inputs; use a versioned deterministic engine for 12/24/36/48-month cashflows, exit-month break-even, storage fill and eligibility flags. Validate against hand-calculated cases above and the exact quoted schedule. No camera scoring in this spike.

OEM comparators, retailer filters, carrier shopping flows and EPREL already address pieces. The product hypothesis is that a combined commitment timeline and variant checks change a purchase decision; demand remains untested.

**First blocker:** obtaining a complete, current offer with its actual plan, trade-in and eligibility conditions. Best Buy credentials are the next automation blocker; eBay approval, OEM reuse rights and EU-to-U.S. model mapping are separate gates. **Readiness:** catalog conditional; simulation ready; RAG conditional; overall conditional. A manual evidence-backed spike can proceed now.

## Source inventory

All accessed 2026-09-10. Exact metadata and access limitations are in phones.json.

| IDs | Publisher | Inspected material / status |
|---|---|---|
| P01–P03 | Best Buy | API overview, reference and terms; public docs, API untested |
| P04–P08 | eBay | Browse, auth, requirements, quotas, license; public docs, API untested |
| P09–P10 | Apple | Comparator partly rendered; identifiers readable |
| P11–P12 | Google | Model specifications and comparator readable |
| P13–P14 | Samsung | March 2026 PDF and comparator readable |
| P15–P17 | Verizon / T-Mobile | Payment, credit and BYOD policies readable |
| P18–P21 | European Commission / Fairphone | Rules and PDFs readable; key form index only |
| P22 | DXOMARK | Protocol article readable; dataset rights unverified |

