# Amazon Shipping — feature brief (v1)

**Rule:** the video shows only what **our app** supports for Amazon Shipping, with evidence.
Sources: KB `amazon-shipping-guide-for-shopify.md` (main), KB `setting-up-shopify-multi-carrier-shipping-label-app.md`,
KB `shopify-order-fulfilment-with-touchless-label-printing.md`, capability matrix (`C43`), and the app itself
(explore run on `mcsl-automation-amazon`, 2026-11-26).

## Support matrix
| Capability | In video? | Evidence |
|---|---|---|
| Connect account: Settings → Carriers → Amazon Shipping → Add Account → Country of Origin → Connect → Amazon sign-in → Authorize → "Registration successful", account number added automatically | ✅ (ch. 2) | KB › "Add your Amazon Shipping Account". Amazon's sign-in/authorize pages are Amazon-hosted: **record by hand** |
| Shipper address = Shopify store address; must be in the shipping country; add Company Name (Amazon shows it on tracking and emails) | ✅ (ch. 1) | KB › "Verify the Shipper or Warehouse Address" (both notes) |
| Packaging methods (weight-based, box-based, more) | ✅ (ch. 3) | KB setup › "Set Up Packaging Methods"; app menu Settings → Shipping → Packaging |
| Product weight & dimensions; default weight/dimensions fallback | ✅ (ch. 3) | KB setup › "Managing your Products", "Default Package Details"; app menu Products → All Products |
| Live Amazon Shipping rates at checkout | ✅ (ch. 3) | KB › "Display Amazon Shipping rates on the Shopify checkout" |
| Choose services shown at checkout: Rate Automation → Edit → Action Details → services + conditions → Update Rule | ✅ (ch. 3) | KB › "Opt for the Preferred Amazon Shipping Services…"; app menu Shipping Rates → Rate Automation |
| Generate + print a label (Print Documents → Label); tax invoice from the same menu | ✅ (ch. 4) | KB › "Print the Amazon Shipping Labels" ("along with other documents like the tax invoice"); app: Print Settings → Tax Invoice |
| Edit address / package before the label | ✅ (ch. 4) | generic app flow (order summary Recipient + Packing blocks) |
| Generate Label & Fulfil in one click (order summary) | ✅ (ch. 4) | button on the order summary (seen 2026-11-25); REVIEW_LESSONS #40 |
| Bulk labels → Label Batch → print all | ✅ (ch. 4) | KB › "select the order(s)… Generate Labels"; captured in amazon-sample |
| Pickup time shown in the Label Batch (from the pickup window scheduled in Amazon Shipping) | ✅ (ch. 4) ⚠ wording | Label Batch "Pickup Time" column (captured); KB note: pickup window is pre-scheduled in Amazon Shipping Shipper Central |
| Mark as Fulfilled → Shopify order fulfilled + tracking added + Shopify shipped email | ✅ (ch. 5) | KB › "Mark Orders as Fulfilled and Automatically Send … Tracking Details" |
| Tracking tab with live status (Delivered shown) | ✅ (ch. 5) | KB › "Track your Amazon Shipping Orders"; store has 181 Delivered |
| Pickup **booking** in the app (Request Pickup) | ❌ | KB: pickup window is set up in Amazon Shipping Shipper Central, not the app |
| International / cross-border labels, customs | ❌ never claim | KB: "Amazon Shipping currently doesn't support cross-border shipments" |
| Touchless label printing (QZ Tray) | ❌ not in v1 | KB lists Amazon Shipping, but needs QZ Tray + printer: candidate for a short |
| Tax IDs (EORI etc.) | ❌ not in v1 | KB setup: "available only for PostNord, Sendle, and Amazon Shipping"; cross-border topic, skip |

## Market (carrier.yaml `market:`)
UK store: origin "uk warehouse", London; £ GBP; kg / cm; services Amazon Shipping One Day / Two Day (KB service
table, UK). Demo orders ship UK → UK (domestic only).

## Open questions for product
1. Pickup line (ch. 4): OK to say "Amazon collects in the pickup window you've scheduled with Amazon Shipping, and
   the batch shows each parcel's pickup time"?
2. Which countries to name, if any (KB service table lists US, UK, ES, IT, FR, IN)? Script v1 names none.
3. Production store for capture: needs the production app, Amazon Shipping connected (UK), products **with
   dimensions** (the QA store's demo product has none → red "Package Dimensions cannot be empty").
4. Amazon Shipping logo file for `brand/logos/amazon-shipping.png` (title + closing cards).
