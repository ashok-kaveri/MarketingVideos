# Amazon Shipping — changelog

## final v3 — 2026-12-04 (sidebar alignment)
- Sidebar app name: the "PH MultiCarrier Sh…" patch now matches Shopify's app pill (12 px higher, rounded, pill
  grey #2a2a2a; black on Shopify pages where the app is not open). Before, the QA pill's top edge and "…" dot showed
  around a square patch that hung below it. Engine (generic): patch `inset` takes [left, top, right, bottom], `radius`.

## final v2 — 2026-12-04 (marketing review of final_4k_v1)
- 0:01–0:06 logo: official Amazon Shipping logo (from marketing, background made transparent) on the title,
  connect and closing cards: brand/logos/amazon-shipping.png.
- 0:30 phone: demo phone shows 20 7946 0958 (no +44), as the field label asks.
- 0:51 transition: the Add Account clip starts on the loaded carrier list (trim 2.9 s), not the loading page.
- 0:54 Add Account: the click is synced to "Choose your", so Add Account is boxed while the voice names it; the
  setup page follows.
- 1:00–1:10 sign-in / whole integration: NOT shown, statement card kept (user decision). Recording Amazon's sign-in
  and Authorize means connecting the store again, which registers a second Amazon account; the store's account is
  already connected.
- 3:37 checkout: one wide steady view (address, shipping method and order summary), no second tight zoom.
- 3:49–3:58 single label: the whole Single Label Generation Page, still: no zoom, the scroll cut; recipient, package
  fields, service and Generate Label boxed in turn.
- 4:17–4:24 edit before label: 20 re-captured. The Recipient pencil opens the Shipping Address form and the Packing
  Summary pencil opens Packages (box, weight, price, dimensions), both closed unsaved. New narration (script v6):
  "Click the pencil icon in the Recipient section to edit the shipping address. To change the box, weight or
  dimensions, click the pencil icon in Packing Summary and update the package. Then generate the label the same way."
- App name: QA app name/icon painted as PH MultiCarrier Shipping Label on every app screen; OCR check now runs
  (tesseract installed).
- Rules: REVIEW_LESSONS §13 (A#23–A#30). Engine: marketing's general rules (STYLE_GUIDE).

## draft v6 — 2026-12-03 (marketing review of v5, 5:42)
- 2:21 Label Automation: 15c re-captured to start in the app menu; Settings > Automation > Setup is highlighted while
  the voice says "Automation, under Setup", then the clip opens the rule (the store's menu has Automation > Setup; it
  has no item literally named "Label Automation").
- 2:20 / 2:56 Rate Automation twice: the India line (rates-menu) now shows the Rates Automation page (16b, first frame
  of the rate-rule clip) instead of the menu again.
- 1:25 Pickup Slot: the "Other Details → Pickup Slot" card and its narration are removed.
- Rules: REVIEW_LESSONS §12 (A#20–A#22).

## draft v5 — 2026-12-02 (script v4, 5:53)
- Self-review of v4 (video-reviewer agent, REVIEW_LESSONS §10) fixed before marketing sees it:
  Mark as Fulfilled clip now waits until both rows show FULFILLED (wait cut); Connect clip picks United Kingdom
  before the Country of Origin box; edit-before-label hovers the Recipient and Packing Summary pencils (whole
  card in frame); Update Rule is enabled (unsaved edit) when the voice says to click it; labels-only boxes the
  rule's Activate checkbox; Generate labels / Edit / Mark as Fulfilled boxes end at the click; wide zooms fit the
  minimum zoom (no cut-off "utomation Rules"); taller checkout zoom; store name hidden in the Shopify sidebar
  and the Products Store column; product-dimensions zooms to the BLAZER row and holds 2 s.
- Script v4: "The app shows Connected To Your Amazon Shipping Account" (the on-screen banner); common block
  shipping-profile now ends "Under your shipping zone, click Add shipping option." (on the zone screen), and
  shipping-profile-rate starts "Set the Rate type…".
  single-label: "Open an order to review the shipping address and the packaging details. Then check the shipping
  service, and click Generate Label." (two sentences, so the Packing Summary stays on screen while it is named).
- Own highlight check of v5 (review_frames --highlights): bulk batch now named after "2 of 2 Successful"; Packing
  Summary zoom no longer shows the Shopify sidebar; rule lists unzoomed so Edit is in frame; Country box ends before
  the Connect zoom; Add Account / Country / tracking boxes fit their zooms.
- Second reviewer pass (on the first v5 render): single-label re-captured with the whole Packing Summary in view;
  QA store name covered on order pages ("<date> from <store>", boxed by the capture after each scroll), the
  Tracking tab Store column and the Products list (test products below BLAZER hidden); "Review address issues"
  banner covered on the tracking email; Add shipping option dialog title in frame. One capture run hit Amazon's
  sandbox "QuotaExceeded" (no rates on the order): re-taken, and that clip was not used.
- Tools: build-props warns when a zoom is larger than the minimum zoom shows, or a highlight is partly outside the
  zoomed view (A#11); tts.py re-voices a section
  whose text changed (it used to keep any cached audio).
- Still open: checkout rate row touches the bottom of the storefront capture (re-capture needs the store password);
  Pickup Slot and Amazon sign-in cards; UK shipping zone/location and kg/cm units need store setup;
  tracking Delivered (#19); carrier logo file.

## draft v4 — 2026-12-02 (script v3)
- Amazon review of script v1/v3 video (REVIEW_LESSONS §8, §9): weight now shown in Shopify (product > Shipping),
  app Products section for dimensions only; two rule sets on the menu, then a new label-rule clip (Automation >
  Setup > Edit > Action Details > Update Rule); Shopify shipping profile (General profile > zone > Add shipping
  option > Rate type: Carrier or app calculated; Shopify renamed "Add rate"); labels-only on Rate Automation.
- Pickup Slot line in the user's wording; shown as a card: the QA store's Other Details has no Pickup Slot
  (Delivery Instructions, Default Package Dimensions, Preparation Time only).
- v3 notes fixed: Rate Automation box (1:57) from a settled menu still; Edit and Generate Label boxes end once
  clicked (new engine option `for:`); edit-before-label uses the scrolled clip so Packing Summary is whole;
  Generate Label & Fulfil re-captured to end on the FULFILLED order with Print Documents (reload cut).
- Shopify staff name/email and organization hidden on Shopify Settings screens.

## script v2 — 2026-12-02
- Amazon review (REVIEW_LESSONS §8, A#1–A#5): product weight now set in Shopify (app adds dimensions only);
  Pickup Slot under Other Details, pickup booked automatically when a label is created; services depend on the
  country (India: Amazon Shipping Standard only); the two rule sets explained; Shopify shipping profile and
  labels-only option added. Weight, rules, shipping profile and labels-only use the common blocks
  (carriers/_common/script_blocks.md).
- Script for review: review/Amazon_Shipping_script_v2.{txt,pdf} (about 5:00 of narration).
- Video not re-rendered yet: new screens needed (Shopify product Shipping section, Automation > Setup,
  Shopify shipping zone > Add rate, Rate Automation Active switch, Amazon Other Details > Pickup Slot).

## script v1 — 2026-11-26
- Brief (KB-backed support matrix), script v1 and shot plan for the full video: 5 chapters, no hook, UK market.
- Waiting for marketing review; open questions in brief.md.
- Voice preview: renders/script_preview_v1.mp4 (Kokoro af_heart, grey placeholder screens, 4:13).
- Script PDF for review: review/Amazon_Shipping_script_v1.pdf.

## draft v1 — 2026-11-30
- Script v1 approved ("Generate the Marketing video now"). Captured by capture/flows/amazon.flow.ts on the QA store
  mcsl-automation-amazon (QA app: production name painted over; staff address details replaced by demo values).
  Nothing saved on the store: Connect, Update Rule and the packing method are hovered/shown, not clicked.
- Demo orders #3935–#3939 (UK, Amazon Shipping Two Day); package dimensions filled before the label (the store's
  demo product has none). Labels, Generate Label & Fulfil, bulk batch with Pickup Time, Mark as Fulfilled, Shopify
  order with tracking number + shipping-confirmation email (timeline QA names replaced).
- Stand-ins / gaps: amazon-signin and checkout are text cards (Amazon-hosted sign-in = hand recording; storefront
  checkout not captured yet); the default-dimensions line is left out (screen not found under Settings); the
  tracking scene shows All Orders (no recent Delivered parcels on this store, REVIEW_LESSONS #19); Box Packing shows
  Pounds & Inches; Country Of Origin on the add-account form shows United States (left unchanged).
- Rendered from 1080p proxies of the 4K clips (originals kept as *.4k.mp4).

## draft v2 — 2026-11-30 (parity pass against the accepted PostNord final)
- Close-ups: 22 zooms (was 2) on every scene that names a field, block, menu item or dialog.
- Branding as on the PostNord final: title lockup [app icon + carrier + Shopify bag], "Shopify | carrier" strip on
  recap and support cards, only PluginHive top-right (engine change, all carriers). Amazon logo file still missing:
  a text wordmark stands in.
- Add-account clip re-recorded with Country Of Origin = United Kingdom (UK) (not saved).
- Tracking email scene is now the customer's shipping-confirmation email ("Your order is on the way", Amazon
  Logistics UK tracking number), with "Your Store" over the QA store name and the "Not delivered" badge covered.
- Still open: checkout capture (opt-in step, needs the user to run it: storefront password), Amazon sign-in hand
  recording, Delivered view (date filter not applied on this store), Amazon logo, 4K final.

## draft v3 — 2026-11-30
- Checkout is now real: storefront checkout (UK demo address) showing live "Amazon Shipping Two Day £2.42, 6 to 7
  business days", zoomed and highlighted on "live Amazon Shipping rates"; "Your Store" over the QA store name.
  Captured by the opt-in step `17 checkout rates` (run by the user: it types the storefront password).
  capture falls back to https://<store>.myshopify.com/ when the env file has no STOREURL.
- Still open: Amazon sign-in hand recording (text card), Delivered view, Amazon logo file, 4K final.

## patch fixes after final v3 — 2026-12-04 (in final v4)
New `tools/patch_check.py` found patch misalignments v3 still has; fixed in shots.yaml:
- shipping-profile / shipping-profile-rate: store-name patch stuck out 12 px past the black Settings sidebar onto the white page (width 470 → 456).
- tracking-email: square patch over the rounded "Review address issues" banner (fitted, `radius: 40`); "Tracking info updated" patch cut into the email card's rounded corner (moved below the card).
- single-label: order-line patch stayed bright while the page dims during Generate (phases #f1f1f1 / #c2c2c2 / #eeeeee).
- edit-before-label: order-line patch showed over the Shipping Address form after the page scrolled (ends at 9.0 s).
- all sidebar pills: 2 px rim on the left (inset left −14 → −16).

## final v4 — 2026-12-04 (v3 marketing review; posted to #qa_members_internal)
- 0:51 transition still not smooth: the carrier list now holds full screen (Amazon Shipping card boxed) instead of zooming in 0.5 s after the cut; engine: first zoom ≥ 1.0 s in every scene (A#32).
- 3:37 wider checkout: v1–v3 used the 1080p draft copy of the checkout clip (and of the install clip), and the rate row was cut by the bottom edge. Install clip swapped back to 4K; checkout flow now scales the page to 80% so everything fits; needs a re-capture (storefront password, run by the user). `npm run final` now refuses draft copies (A#34).
- 1:00 / 1:00–1:10 sign-in + integration: still the text card, waiting for the user's recording (`review/production_recording_list.md`).
- Checkout re-captured (4K, page at 80%): all three rates boxed; "LondonLondon" (autocomplete + typing) covered with London; test-gateway "Testing instruction" covered. QA: all pass except the e-mail/phone OCR hits, which are the address form's demo values.

## final v5 — 2026-12-04 (sign-in recording; posted to #qa_members_internal)
- 1:00–1:10 sign-in + whole integration (v3 notes): the text card is replaced by the user's recording
  (`capture/raw/06_amazon_signin.mov`, production app, 2930x1366 → centre 16:9 crop, upscaled to 4K as
  `capture/06_amazon_signin.mp4`). Shows Amazon's sign-in page, email, password, Authorize dialog (box ticked,
  Authorize boxed), Registration successful; then the existing Connected screen. Synced to the narration; the
  signing-in wait, blank portal, a reading pause and the authorizing spinner are cut (no fast-forward badge).
- The Amazon test login (autofill list, email field, "<email> Change") is painted as orders@yourstore.com, each cover
  timed to the exact source frames (the first v5 render showed the real email for 2 frames at 1:04; re-rendered);
  the portal's account id/name and "Welcome, <user>" are blurred.
- Engine (generic): a patch/box time inside a `cut` now ends at the cut instead of running to the clip's end, and
  start times round down a frame (A#35). Only effect elsewhere: single-label / label-fulfil patches start 1 frame earlier.

## final v6 — 2026-12-07 (v5 marketing review; posted to #qa_members_internal)
- 3:54 "Open an order" but the order was already open: 18_single_label re-captured from the order list (order #4087,
  new demo order): the row is boxed and clicked as the voice says "Open an order"; the dimensions the demo product
  lacks are typed after the order opens and cut. Store line patched with inline rects (the recorded box lags the
  scroll back). A#36.
- Bulk labels, selection not shown: close view of the checkboxes while #3958 and #3959 tick ("2 order(s) selected"),
  each tick on the voice; the grid's tick/untick flicker is cut; then the camera moves to Generate labels. A#37.
- The capture run also created 3 extra demo orders (#4084–#4086) through the common labels-tour "demo orders" test
  (its title matched `-g "demo orders"`); harmless on the QA store.
