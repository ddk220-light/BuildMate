# Manufacturing: decisions before materials, capacity or cash are committed

Research date: September 9, 2026. U.S.-first; direct operational B2B opportunities. All product proposals and rankings below are analyst judgments, not validated demand or willingness to pay.

The best first wedge is **supplier quote, pack-size and MOQ comparison**, followed by **shared-component shortage allocation** and **rush-order acceptance**. Each starts with a live commitment and a named budget owner. Each can use a small customer-supplied dataset. A conversational assistant earns its place by translating quote language, item aliases and shop-floor restrictions into the same editable scenario that powers direct controls. The engine supplies the consequences.

This is a crowded category. MRPeasy documents supplier terms, inventory, BOMs and routings; Katana offers production priorities and material availability. That establishes usable workflow precedent, while also raising the differentiation bar. BuildMate should prove a faster, clearer purchase or allocation decision before considering a full operating system. [MRPeasy getting started](https://www.mrpeasy.com/resources/user-manual/getting-started/), [Katana scheduling](https://support.katanamrp.com/en/articles/5914378-how-to-use-the-make-screen-schedule)

## Comparative assessment

Scores use the shared weighted rubric, out of 100. “Pass” means suitable for a bounded prototype, not established commercial viability.

| ID | Opportunity | Score | Gate |
|---|---|---:|---|
| MFG-01 | Supplier quote / pack size / MOQ | 92 | Pass |
| MFG-03 | Shared-component shortage allocation | 91 | Pass |
| MFG-06 | Rush order / overtime | 87 | Pass |
| MFG-10 | Subcontract the bottleneck | 83 | Pass |
| MFG-09 | Expiry-aware ingredient buying | 81 | Conditional |
| MFG-04 | Replenishment policy sandbox | 80 | Pass |
| MFG-02 | Purchase release / cash calendar | 79 | Conditional |
| MFG-05 | Campaign / changeover tradeoff | 78 | Conditional |
| MFG-08 | Dual-source delay stress test | 78 | Conditional |
| MFG-07 | Machine / automation investment | 75 | Conditional |

The strongest visual need belongs to allocations and schedules: moving one decision displaces another. Supplier comparison scores higher overall because its data and calculations are simpler, even though its visual advantage over a good table is smaller.

## Ten concrete opportunities

### 1. Supplier quote, pack-size and MOQ comparison

A small assembler's purchasing lead has three approved suppliers and must choose before releasing a materials order. The owner pays. Quotes may mix boxes, pieces, minimum quantities, tiers and delivery promises. The assistant normalizes them into a source-linked scenario; the buyer confirms item equivalence and units.

The engine enumerates valid order quantities and calculates actual cash, excess stock and coverage against entered consumption. Moving across a discount threshold visibly jumps the inventory runway. The decision is whether a lower unit price warrants extra stock. MRPeasy already supports vendor units, MOQs and tiers; convenience and explanatory value must therefore be demonstrated. Setup is low: one component and a few documents. MVP: three suppliers and one required date. Validate totals against original quotes and measure decision time. [Purchase terms](https://www.mrpeasy.com/resources/user-manual/stock/items/details/purchase-terms/)

### 2. Cash-constrained purchase release calendar

The purchasing manager and bookkeeper need to release ten POs without crossing an owner-approved cash floor. A large deposit or weekly approval round creates the trigger. The assistant turns “deposit now, balance before dispatch” into editable payment events. A dated ledger connects those events to material arrivals and production coverage.

Dragging an order to next week moves both the cash trough and the shortage window. The choice is release, stagger, negotiate or accept delay. MRPeasy records prepayments and PO payment status; this proposal adds a forward comparison, not unique payment accounting. Setup is medium because finance must supply a complete purchasing envelope. MVP: eight weeks, deposits and single balances. Validate against finance's payment calendar. Receipts remain assumptions, and this is not a complete business cash forecast. [Purchase order details](https://www.mrpeasy.com/resources/user-manual/procurement/purchase-orders/details/)

### 3. Shared-component shortage allocation

A small assembly business receives fewer components than expected. Its planner must decide which customer jobs get the stock, with operations funding any expedite. The assistant reconciles part aliases in orders and BOMs, then proposes an inspectable priority list. The engine allocates integer quantities while respecting reservations and complete-kit requirements.

A component-to-job diagram shows that rescuing one order may block two others. An extra-purchase control reveals the next binding component, preventing an expedite that still leaves every kit incomplete. Existing MRPeasy reservations and Katana priorities are direct competition. Setup is medium: approved BOMs and accurate available stock are essential. MVP: five SKUs, twenty components and ten jobs. Validate material conservation and complete-kit counts against a planner's manual solution. Buildability does not promise a production finish date. [Stock lots](https://www.mrpeasy.com/resources/user-manual/stock/lots/), [Katana scheduling](https://support.katanamrp.com/en/articles/5914378-how-to-use-the-make-screen-schedule)

### 4. Reorder-point and order-up-to policy sandbox

An inventory controller is asked to fund a larger buffer after recurring shortages. The operations manager owns inventory cash. The assistant translates “review every Friday, full boxes only” and a usage export into a replenishment policy. A deterministic replay applies dated consumption and receipts, then triggers pack-rounded simulated orders.

Overlaid stock paths expose the tradeoff among shortage units, average inventory and order frequency. The output concerns the selected traces; a clean historical replay is not a future service-level guarantee. MRPeasy already offers reorder-point alerts and grouped purchasing. Setup is medium because consumption history differs from sales history. MVP: ten nonperishable parts, one location and three explicit traces. Validate a manual replay and test whether the funded buffer changes. [Critical on-hand](https://www.mrpeasy.com/resources/user-manual/stock/critical-on-hand/)

### 5. Production campaign and changeover tradeoff

A small labeling or coating shop must group next week's short jobs. The scheduler buys machine time through an allocation decision; the plant manager pays for overtime and inventory. Supervisor notes become an approved setup matrix and sequence restrictions. A deterministic scheduler compares job families, limited batch splits, due dates and early inventory.

Colored Gantt blocks show saved changeovers alongside displaced deadlines. PlanetTogether already markets setup-matrix grouping and interactive planning, making this a difficult competitive wedge. Setup is medium to high because critical knowledge is often tacit. MVP: one label press, eight jobs and three families. Validate every transition and machine-minute total with the supervisor. The engine follows approved cleaning restrictions; it does not infer safe process sequences or contamination outcomes. [PlanetTogether printing and packaging](https://www.planettogether.com/aps/industries/printing-packaging/all)

### 6. Rush-order acceptance and overtime simulator

A job-shop owner receives an urgent RFQ and must commit a price and date. The assistant converts the RFQ, queue and shop notes into operations, material-ready dates and protected jobs. A finite-capacity engine compares the baseline, inserted order and one overtime option. The same job blocks remain directly draggable.

The visual must highlight exactly which existing commitments move and when overtime makes the requested date feasible. MRPeasy already schedules finite resources; Google provides an implementable job-shop formulation with precedence and machine exclusivity. Setup is medium and requires credible operation estimates. MVP: ten existing jobs, three machines and five days. Validate calendar and overlap arithmetic, then compare the owner's decision time and displaced-job understanding. Any completion date remains conditional on supplied times, materials and uptime. [MRPeasy manufacturing orders](https://www.mrpeasy.com/resources/user-manual/production-planning/manufacturing-orders/add/), [Google job-shop formulation](https://developers.google.com/optimization/scheduling/job_shop?hl=en)

### 7. Machine or automation investment under capped demand

An owner evaluating a paint-cell quote wants to compare buying equipment, retaining the current process and subcontracting. The assistant separates quoted equipment scope, measured capability and unverified sales claims. The engine caps output by demand and downstream capacity, then compares incremental cash and break-even volume.

A demand slider can reveal that more speed creates unused capacity rather than revenue. Graco already offers a detailed paint-automation ROI calculator, so a generic calculator is weak differentiation. Setup is high: all-in investment, avoidable costs and cycle-time evidence are needed. MVP: one quote and three demand cases. Validate costs with finance and process assumptions with a trial. Freed labor hours do not automatically become payroll savings, and forecast yield improvements are not guarantees. [Graco automation ROI](https://www.graco.com/us/en/in-plant-manufacturing/support/tools/automation-roi.html)

### 8. Approved dual-source allocation and delay stress test

A purchasing lead receives an alarming lead-time quote for a critical part. The owner must decide whether to pay a backup supplier's premium. Both suppliers must already be technically approved. The assistant turns caveats and “two weeks late” questions into explicit delay scenarios.

A split slider updates stock runways for on-time, one-late and both-late cases. The engine calculates shortages and cash for valid MOQ combinations without assigning disruption probabilities. MRPeasy's multiple purchase terms are adjacent competition. Setup is low to medium for one component. MVP: two suppliers, eight weeks and three named cases. Validate quantities and coverage dates manually. The premium's value depends on chosen cases; the product cannot establish supplier reliability, independence or qualification. [Multiple supplier terms](https://www.mrpeasy.com/resources/user-manual/stock/items/details/purchase-terms/)

### 9. Expiry-aware ingredient purchase sizing

An ingredient buyer receives a bulk discount or short-dated offer. The plant owner controls the purchase and write-off budget. The assistant extracts actual lot dates, pack sizes and production needs into editable records. A FEFO ledger computes consumption, remaining units and units the plan cannot use before expiry.

Lot bars shrink across the calendar; changing receipt quantity shows whether the discount survives waste. MRPeasy already tracks expiry and FEFO bookings. Setup is medium because total item stock is insufficient: accurate lots and dates are necessary. MVP: one ingredient, three offers and four weeks of consumption. Validate the ledger manually. Dates must come from approved sources; the engine cannot certify stability, freshness or food safety, or suggest extending expiry. [MRPeasy expiry workflow](https://www.mrpeasy.com/demo-videos/expiry-date/)

### 10. Bottleneck operation subcontract split

A machine outage or overloaded finishing process creates an immediate service-purchase decision. The production manager must choose which lots to send to an approved subcontractor; operations authorizes the spend. The assistant normalizes the quote's minimum charge, material responsibility, turnaround and inspection scope.

Dragging lots between internal and external lanes reveals due dates, freed internal hours and added cash. The engine compares a small set of assignments, including downstream readiness. MRPeasy already supports outsourced operations and free-issued materials. Setup is medium: one queue and one verified external offer. MVP: eight lots, one operation and one subcontractor. Validate charges against the quote and dates against a manual schedule. Supplied transfer times are inputs; parcel-carrier choice is outside scope. [Subcontracting](https://www.mrpeasy.com/demo-videos/subcontracting/)

## First-market recommendation and evidence gaps

Recruit small assemblers or job shops around an actual pending purchase or order commitment. Begin with MFG-01; use MFG-03 where customers can already export reliable BOM and stock data. MFG-06 is the stronger subsequent visual demonstration when operation-time estimates are credible. These are proposed customer segments, not claims that such buyers will pay.

The first pilot should compare the customer's existing decision with a source-linked scenario, measuring arithmetic agreement, setup effort, decision time and changed commitments. A successful session should end with a defensible choice and identified remaining assumptions. Willingness to provide data and pay for repeated use remains the commercial test. Documentation and free tools cannot establish that.

Use customer-owned documents and manual/CSV input first. The opened vendor pages establish workflows, not catalog redistribution rights or API entitlement. No private ERP connection, public supplier feed or training dataset is needed for the bounded MVP. Google explicitly labels its example code Apache 2.0 and page content CC BY 4.0; any chosen dependency still needs its own license check. [Google licensing footer](https://developers.google.com/optimization/scheduling/job_shop?hl=en)

Maintain one versioned scenario with source references and explicit units. Demand, arrival dates, yield, availability and cycle times are assumptions unless supplied as established facts for the scenario. Identical inputs should reproduce identical results; optimization, if later added, needs a pinned implementation and tie-breaking strategy. The initial scheduler can use stable priorities. Do not turn conditional feasibility into a forecast guarantee. This boundary preserves the value of seeing consequences without pretending the engine knows what suppliers, customers or machines will actually do.

