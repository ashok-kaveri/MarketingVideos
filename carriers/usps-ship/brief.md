# USPS Ship — feature brief (v1)

**Rule:** the video shows only what **our app** supports for USPS Ship, with evidence.
Sources: app code (`mcsl-wiki/raw/storepep-react/storepepSAAS`, `client/src/components/form/settings/carriers/uspsOAuth.js`,
backend `/carriers/usps-v2`), KB `shopify-usps-shipping.md` (generic USPS guide: pickup, manifest, rates rule),
KB `create-usps-account-for-shopify.md` (USPS Ship account), and the app itself (explore runs on
`mcsl-automation-usps-ship`, 2026-12-02, `capture/_qa_test/review/explore_usps/`).
The domain-expert capability matrix / registry are not reliable for USPS Ship (they mix it with Stamps / EasyPost / legacy USPS).

## Which USPS in the app
The Add Account page lists **USPS Ship**, **USPS Ship (Manual Configuration)**, USPS via Stamps and USPS via EasyPost.
This video is **USPS Ship** (code `usps-oauth`): Login on a USPS page, then the app lists your CRID, account number
and MIDs to choose from. The Manual Configuration variant (paste CRID, Consumer Key/Secret, MIDs) is not shown.

## Support matrix
| Capability | In video? | Evidence |
|---|---|---|
| Connect: Settings → Carriers (+) → USPS Ship → Add Account → "Set Up USPS Ship Account" → Login → USPS sign-in → choose CRID, Account Number, MID, Manifest MID, Return MID → Connect → "Connected To Your USPS Ship Account" | ✅ (ch. 2) | explore 01/02 (Add Account page, Login button), connected account page; uspsOAuth.js (Login, Connect). USPS sign-in page is USPS-hosted: **record by hand** |
| Other Details: Price Type (Contract / Retail / Commercial), Pickup Location (Reception, Office, Mailbox, Front Door …) | ✅ (ch. 2) | uspsOAuth.js `priceTypes`, `pickupLocations`; KB "select your preferred Package Pickup Point under Other Details" |
| Shipper address in the US | ✅ (ch. 1) | backend: US shipper only; store has "Us Warehouse" |
| Packaging methods; **Add USPS Ship Box** (Flat Rate boxes, domestic + international) | ✅ (ch. 3) | explore Packaging: Boxes → "Add USPS Ship Box", rows "Small Flat Rate Box DOMESTIC/INTERNATIONAL" |
| Product weight in Shopify, dimensions in the app, HS code + COO in Shopify | ✅ (ch. 3) | common blocks; international supported (customs, `harmonizationCode`) |
| Live USPS rates at checkout; choose services in Rate Automation | ✅ (ch. 3) | KB "Display the preferred USPS shipping services…"; explore Rate Automation ("Auto Rule For USPS Ship") |
| Label rule (Automation → Setup) | ✅ (ch. 3) | explore Setup ("Auto Rule For USPS Ship") |
| Services: USPS Ground Advantage, Priority Mail, Priority Mail Express (domestic); Priority Mail International, Priority Mail Express International, First-Class Package International | ✅ (ch. 3) | backend service list (usps-v2) |
| Single + bulk labels, Print Documents, edit before label, Generate Label & Fulfil | ✅ (ch. 4) | generic app flow (as Amazon) |
| Request pickup from the Orders tab; status in the Pickup tab | ✅ (ch. 5) ⚠ button name | KB › "Request USPS pickup from your Shopify dashboard"; app tooltip "get rates, generate labels, request pickup, generate manifest & track shipments"; Pickup tab seen |
| Manifest (Manifest tab → Print) | ✅ (ch. 5) | KB › "Print USPS manifest"; Manifest tab seen; same tooltip |
| Mark as Fulfilled + Shopify email + Tracking tab | ✅ (ch. 6) | generic app flow |
| Return labels (domestic) | ❌ not in v1 | supported in code; keeps the video short. Candidate for a short |
| Insurance, Adult Signature | ❌ not in v1 | supported in code; not main features |
| Media Mail, Cubic | ❌ never claim | gated / conflicting records |
| SCAN form | ❌ | behind a toggle; unclear if on in production |
| USPS Ship (Manual Configuration) | ❌ | the other connect variant; one flow per video |

## Market (carrier.yaml `market:`)
US store, origin "Us Warehouse", $ USD, Pounds & Inches. Demo orders: one domestic (US → US) and, for customs, one international.

## Open questions for product
1. USPS sign-in page: what does the merchant see after Login (USPS business account sign-in + consent)? We record it by hand.
2. After Login, are CRID / Account Number / MIDs pre-selected, or does the merchant choose each from the list? Script says "choose".
3. Pickup: exact button on the Orders tab ("Request Pickup"?) and does USPS Ship book a real pickup in production?
4. Is the production-approval step from the KB (contact USPS Web Tools) still needed for USPS Ship (Login flow)? If yes, mention it?
5. Production store for capture: the QA store is `mcsl-qa` (QA app name painted over, as for Amazon). OK?
6. USPS logo file for `brand/logos/usps.png` (title + closing cards); USPS trademark note on the Add Account page.
7. `.env` warning during capture: "Invalid PRODUCTS_JSON format" (demo orders need it in stage 2).
