# Smart-home and camera ecosystem selection

As of 2026-09-10; U.S.-first. **Recommendation: conditional, attractive for a tightly curated spike.** A homeowner, renter, or installer chooses a complete system: devices, controllers, bridges, recording destination, subscriptions, and installation. BuildMate can show which requested functions survive an outage and what a three-year offer really costs. It should not promise universal compatibility or predict detection accuracy from specifications.

## Obtainable catalogs and access

Keep `product/model/hardware/firmware` separate from `retailer SKU/region/price/stock/bundle`, and attach evidence to individual capabilities.

| Route | Useful structure and access | Barrier or limitation |
|---|---|---|
| [Best Buy Products API](https://bestbuyapis.github.io/api-documentation/) | Documented `GET https://api.bestbuy.com/v1/products?...&apiKey=...`; SKU, manufacturer, modelNumber, UPC, salePrice, availability, categoryPath, itemUpdateDate. Pagination and update queries are documented. | Developer account/key required; no credentialed call made. Coverage and current key issuance remain untested. |
| [Best Buy terms](https://developers.bestbuy.com/legal) | Published limits: 5 calls/second, 50,000/day. | Content cache limited to 72 hours; attribution/commerce conditions apply. A key does not license a permanent historical catalog. Commerce Gateway needs separate preapproval. |
| [CSA DCL](https://github.com/zigbee-alliance/distributed-compliance-ledger) | Public read REST; [official observer](https://github.com/zigbee-alliance/distributed-compliance-ledger/blob/master/deployment/persistent_chains/main-net/main-net-csa-endpoints.md) is `https://on.dcl.csa-iot.org`. [Routes](https://github.com/zigbee-alliance/distributed-compliance-ledger/blob/master/docs/transactions.md): `/dcl/model/models/{vid}/{pid}`, model versions, certified/revoked records. [Fields](https://github.com/zigbee-alliance/distributed-compliance-ledger/blob/master/docs/transactions/model.md) include productName, partNumber, userManualURL. | Documentation verified; live endpoint payload not tested. Manufacturer/certifier writes are role-gated. Certification is not retailer availability or complete feature support. No published bulk-data reuse grant or refresh SLA established. |
| [CSA search](https://csa-iot.org/csa-iot_products/) / [Thread directory](https://threadgroup.org/What-is-Thread/Certified-Products) | Public certification pages; product/company/certificate; Thread details expose model, version, certification date, supported ecosystems. | No documented public bulk API found for these search pages; do not infer scraping permission or complete retail coverage. |
| [Home Assistant manifests](https://developers.home-assistant.io/docs/creating_integration_manifest/) | Public source metadata: domain, dependencies, documentation, integration_type, iot_class; local/cloud and push/poll distinctions. | Integration-level metadata, not an exhaustive model registry. Individual Reolink manifest fetch failed in this browser; schema and integration page were readable. |
| [Reolink protocol table](https://support.reolink.com/articles/900000617826-Which-Reolink-Products-Support-CGI-RTSP-ONVIF/) / [ONVIF database](https://www.onvif.org/conformant-products/) | Public model/type/hardware conditions; ONVIF profile and firmware records. | Tables require curation. [ONVIF conformance](https://www.onvif.org/conformance-faq/) belongs to a particular firmware/software version. Public access supplies no blanket redistribution right. |

Manufacturer stores, subscription pages, and user-pasted dated quotes can seed offers without accounts. The [Reolink kit page](https://reolink.com/us/product/rlk8-800b4/) exposed specifications and a finished bundle, but no dependable current price in the retrieved text. Leave its offer price unknown. Manufacturer pages are practical small-sample inputs; no general authorized product-feed API was established for Ring, Nest, UniFi, or Reolink. Refresh offers at comparison time and compatibility facts on documented revisions; these are proposed policies, not provider guarantees.

## Interoperability is a feature matrix

[Home Assistant Matter](https://www.home-assistant.io/integrations/matter/) describes local control and warns that native integrations can expose features absent through Matter. [Thread](https://www.home-assistant.io/integrations/thread/) supplies the network transport; a border router joins that mesh to IP, while Matter/HomeKit supplies device control. Represent the border router, controller, vendor bridge, and automation host as separate roles, even when one box performs several.

[Matter 1.5 introduced camera support](https://csa-iot.org/newsroom/matter-1-5-introduces-cameras-closures-and-enhanced-energy-management-capabilities/) in November 2025. That is specification availability for implementation/certification, not evidence that every platform, camera, stream, event, storage target, or two-way-audio feature interoperates. The retrieved [Alexa](https://developer.amazon.com/docs/alexaplus/smarthome/supported-matter-device-categories.html), [Google](https://developers.home.google.com/matter/supported-devices), and [Apple](https://support.apple.com/en-us/102135) supported-type lists do not establish general Matter camera support. Preserve “unverified” separately from “unsupported”; a native camera integration is a different path. Apple also documents local pairing/control without a home hub on qualifying recent iPhones, so “all Apple Matter use requires buying a hub” is too broad.

[Eve Energy](https://www.evehome.com/en-us/eve-energy) provides a useful manufacturer feature matrix: device schedules and energy features have app/platform conditions. A logo is not a sufficient capability record.

| Camera path | Recording and outage consequence | Purchase consequence |
|---|---|---|
| Reolink + local recorder/HA | [HA documents local operation](https://www.home-assistant.io/integrations/reolink/). Reolink's protocol table distinguishes standalone PoE/plug-in models from battery models requiring Home Hub and kit cameras requiring NVR. | Include the correct bridge/recorder and storage; never apply one model's protocol support to the brand. |
| UniFi Protect | [Videos stay on the console](https://help.ui.com/hc/en-us/articles/31234972188951-How-UniFi-Protect-Protects-Your-Data); ordinary remote access involves Site Manager. [Third-party ONVIF](https://help.ui.com/hc/en-us/articles/26301104828439-Third-Party-Cameras-in-UniFi-Protect) now supports motion, PTZ, and audio, with other advanced features excluded. | Include console, drives, PoE, and any required AI accessory. Local storage does not imply an off-site backup. |
| Ring | [Continuous recording](https://ring.com/support/articles/wtr7r/24-7-recording-security-cams) needs eligible powered devices, connectivity, and per-camera add-ons; up to 14 days, incompatible with Ring Edge. [Edge](https://ring.com/support/articles/t6xbc/Store-and-Process-Videos-Locally-with-Ring-Edge-and-Ring-Alarm-Pro) requires Alarm Pro, microSD, subscription and network/account prerequisites; currently 1080p, excluding 2K/4K devices. | Treat Edge as a distinct topology; do not claim subscription-free or universally offline Ring. |
| Nest | [Selected models buffer up to an hour of events](https://support.google.com/googlehome/answer/16589367?hl=en) while powered offline; internal memory is inaccessible, then uploads after reconnecting. | A buffer is not a local NVR. Price the applicable [Google Home Premium](https://store.google.com/product/google_home_premium?hl=en-us) plan and model-specific continuous-recording eligibility. |

## Reusable worked examples and calculations

The Reolink RLK8-800B4 page supplies a completed four-B800/RLN8-410/2TB topology and connection steps. Under an explicit decimal-unit, constant-bitrate assumption, four streams at its declared default 6.144 Mb/s consume **265.42 GB/day**, yielding **7.54 ideal days** on 2TB before overhead. This is arithmetic from configured bitrate, not measured retention; vary bitrate, usable capacity, schedule, and event duty cycle.

[Frigate camera configuration](https://docs.frigate.video/configuration/cameras/) supplies separate detection/recording stream examples. Its [retention examples](https://docs.frigate.video/configuration/record/) retain continuous, motion, and selected-event footage for different periods. These provide runnable configuration patterns and deterministic timeline fixtures; they are not completed household benchmarks.

Installed cost should sum cameras, hubs/bridges, recorder, usable drives, PoE ports/injectors, cables, mounts, power/UPS, quoted labor, shipping/tax, and subscriptions. Add electricity from an editable measured-wattage input. Never silently treat an unknown installation charge as zero. For a narrow recurring-cost example, four eligible non-Elite Ring cameras on [Multi](https://ring.com/plans) cost $99.99/year plus four $3/month continuous-recording add-ons: **$731.97 over three years**. Google Home Premium Advanced at $200/year gives **$600** over three years, with 10-day continuous and 60-day event history. These exclude equipment/tax and are not equivalent service bundles or future-price guarantees.

## Three conversations to test

| User opener and editable inputs | Visual result | What changes the choice |
|---|---|---|
| “We use iPhones and Alexa; make six lamps and two sensors work locally.” Existing hub generations, feature needs, device versions, budget. | Controller/bridge graph and app-by-feature matrix; toggle WAN loss. | Reusing a border router versus buying one; basic switching versus vendor schedules/energy detail. Wireless reach remains unmeasured. |
| “I need four outdoor cameras and two weeks of footage through internet outages.” Wiring permission, event/continuous target, bitrate, available storage, labor quotes, power continuity. | Storage timeline, recording-path animation, installed-cost bars. | Local PoE/NVR versus cloud; larger drive versus event-only retention. WAN loss and total power loss are separate scenarios; recognition quality needs field testing. |
| “Keep my existing cameras, but show them in one app without surprise fees.” Exact model/firmware, desired live view/PTZ/events, existing NVR, current subscriptions. | Feature-by-path comparison and three-year incremental cost. | Direct protocol support versus required hub; supported ONVIF features versus native integrations; account entitlements and migration effort. No assumption that Matter replaces camera integrations. |

## RAG, competition, and spike

Organize evidence by model/version, transport, controller, feature, setup prerequisite, outage behavior, and subscription region/date. Keep short paraphrases with URLs and contradictions; retrieve a feature's conditions together. [HA documentation is CC BY-NC-SA 4.0](https://github.com/home-assistant/home-assistant.io/blob/current/LICENSE.md), unlike [Apache-2.0 Core source](https://www.home-assistant.io/developers/license/). Commercial corpus reuse needs separate consideration. [Frigate's MIT license](https://github.com/blakeblackshear/frigate/blob/dev/LICENSE) and [Google developer notices](https://developers.google.com/terms/site-policies) offer clearer reusable starting points; vendor facts/pages still need source-specific access and reuse checks. No training is proposed.

[UniFi Design Center](https://blog.ui.com/article/all-new-unifi-design-center) already offers camera/floor-plan planning; its [capacity calculator](https://www.ui.com/cloud-gateways/resource-calculator) estimates recorder load and retention. HA and Frigate already configure/operate systems. BuildMate's unproven hypothesis is value from a cross-brand pre-purchase dependency and offer comparison, rather than another single-vendor floor planner.

A bounded spike: 12 curated models, three recorder paths, current manually entered offers, and the three scenarios above. The language model fills editable typed inputs; a separate versioned engine evaluates documented feature prerequisites, graph reachability, retention arithmetic and line-item costs. Validate against manufacturer examples plus one supplied configuration; do not claim measured reliability, Wi-Fi coverage, night vision, or AI accuracy. First blocker: consistently mapping retail bundles and hardware revisions to evidence-backed capabilities.

| Readiness | Judgment |
|---|---|
| Catalog: **conditional** | Good public schemas/tables; live offers need keys or manual capture, identity joins and usable retention rights. |
| Simulation: **ready** | Dependency, storage, and cost arithmetic have obtainable inputs and clear limits. |
| RAG: **conditional** | Strong official explanations; fragmented revisions and HA's noncommercial documentation license matter. |
| Overall: **conditional** | Proceed with the curated spike; do not promise a complete automated smart-home shopping catalog. |

Source inventory: `smart-home.json` records each cited publisher, exact URL, retrieval date, access status, supported claim, and reuse/access limits. No accounts, paid endpoints, device connections, or bulk downloads were used.

