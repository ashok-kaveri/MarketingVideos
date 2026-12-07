# USPS Ship — changelog

## final v4 (4K) — 2026-12-07 (marketing review of final_4k_v3 + next-order suggestion)
- Cut 3:47–4:22: shipping-profile, shipping-profile-rate and labels-only scenes removed. Checkout now follows the rules
  directly: "That's all it takes. When buyers enter their shipping address at checkout, they'll automatically see live
  USPS rates…" (A#45; also dropped from the template and SCRIPT_STANDARD for every carrier).
- Product page: "Simple 1" is the first row under the header (13 re-captured: other rows hidden in the page, store cell
  "Your Store"); the blank-row patches and the zoom moved up to [560, 220, 2954, 520] (A#44).
- Next order (marketing's audio suggestion, common block next-order, A#43): new scene after Print Documents on
  19b_next_order.mp4. #1705 (label created) → right arrow → #1704 (Generate Label) → back to the orders grid, #1704's
  row. The grid is tidied in the page while recording ("USPS Ship Manual" → "USPS Ship", unlabelled test rows with
  rule warnings hidden); nothing saved on the store. Helper `nextOrderClip()` in capture/flows/common/labels-tour.ts
  for every carrier.
- Demo orders left on the QA store by this round (unused): #1720/#1721 (no rule match), #1722–#1726 (London address,
  USPS labels failed / processing). Safe to cancel or archive.
- tracking-email timeline patch: top inset moved off the email card's corner (patch_check).
- Self-review on the first draft: a 1.3 zoom on the order page cut the order numbers off -> next-order stays full screen
  on the order pages (zoom only on the grid). That draft was discarded; the fixed one is draft_v4.
- renders/draft_v4.mp4 (1080p, 6:34): posted to #qa_members_internal (F0CQ4CGBJ9G); renders/final_4k_v4.mp4 (4K, 6:34): posted (F0CPZH1GTNH).
- qa_check: 2 expected flags (demo e-mail/phone on the address form + test-account IDs, as in v3; tracking-email patch edge in the card shadow, checked by eye).

## final v3 (4K) — 2026-12-07 (marketing review of final_4k_v2)
- 0:50 carrier setup full screen: zoom out after Add Account; Login, USPS sign-in and connected pages without zoom (A#38).
- 0:59 connects automatically: usps-details + usps-connected merged into one scene on 06 ("As soon as you sign in, the app
  connects your USPS Ship account automatically…", connected heading, then the IDs filled in from USPS) (A#39).
- 2:51 one automation rule: 15c and 16 re-captured with the other test rules hidden in the page (`onlyRule()`, nothing saved).
- 5:36/5:53 order: pickup → fulfil → customer email → manifest ("Once the orders are fulfilled, open the Manifest tab…")
  → tracking. Chapters 5/6 renamed "Pickup & fulfil orders" / "Manifest & track orders" (A#40).
- 5:59 Delivered + full events: new clip 27_tracking_delivered.mp4 (capture 27b). The QA store's USPS account is in test
  mode (Tracking filtered to Delivered, 2020→today: no orders), so the app's real Tracking tab and side panel show DEMO
  data written into the page while recording: Delivered statuses, "Your Store", "USPS Ship - Priority Mail", and a demo
  USPS route Newark NJ → Kearny NJ → New York NY (7 events). Layout from the app's Delivered view (user's reference
  screenshot); no merchant data from that screenshot is used (A#41).
- Tracking email: own sentence + zoom on the email, tracking number highlighted (A#42); timeline patch widened.
- Shopify session: scripted login blocked by Shopify's bot check; the user signed in, capture reused the test repo session.
- Rule lookup accepts the account nickname "USPS Ship Manual" (painted "USPS Ship" as before).
- Self-review on draft_v3: the sidebar app-name patch sat low and left a dot (also in v2) -> the documented pill inset
  `[-16, -12, -11, 25]`, radius 16, bg #2a2a2a in the app / #0a0a0a on Shopify pages / #050505 under a dialog.
- renders/draft_v3.mp4 (self-review), renders/final_4k_v3.mp4 (4K, 6:54): posted to #qa_members_internal (F0CPY47BHTP).

## draft v2 + 4K final — 2026-12-03 (stage 2: real captures)
- Script approved (v1) and posted to #qa_members_internal. Line for packaging-usps-box changed to what the store shows (no "Add USPS Ship Box" option).
- Captures 01–27 from the QA store mcsl-automation-usps-ship (CAPTURE_ALLOW_QA=1, QA app name painted over everywhere).
- Store: the only rate and label rule ("Auto Rule For USPS Ship") uses the account nicknamed "USPS Ship Manual", the only
  USPS account the rule offers. Chapters 4–6 keep that account; every cell that shows it is painted "USPS Ship", the staff
  address "Ashok_US" -> Us Warehouse, the store name -> Your Store (tools/auto_patch.py, colour per page phase).
- Cuts: scroll jumps (18, 20), page reload (21), loading + grid (23), wait for FULFILLED (25); tails trimmed.
- Pickup Status + RETRY cells covered (USPS test mode: every pickup is FAILURE). Tracking shows "Initial" (test parcels never reach Delivered).
- renders/draft_v2.mp4 (1080p, 6:32), renders/final (4K) at the user's request before marketing review.
- Still stand-ins: checkout (storefront capture by the user), usps-signin card (USPS-hosted login, record by hand), USPS logo (brand/logos/usps.png).
- Engine (generic): patch `from`/`to` on time-bound boxes, `inset`; boxes recorded in a clip's first 0.5 s count from 0.
- Self-review (video-reviewer) before the 4K: QA names and "USPS Ship Manual" leaked on held last frames (manifest,
  edit, bulk) -> patches now run to the clip end (engine `toEnd`, generic); store switcher "Your Store" on every
  sidebar; label-fulfil disabled-phase patches start after the cut (16.2); "Connected in test mode" covered on 07a.
  4K final re-rendered after these fixes.
- 4K v2: no placeholders left. checkout = 17_checkout_rates.png, the storefront checkout with the demo buyer
  (buyer@example.com, Emma Clarke, 350 5th Avenue, New York 10118) and the live USPS rates, taken in Chrome: the
  automated storefront capture was stopped by a Cloudflare "verify you are human" check after repeated password
  failures (the test repo .env loaded a stale STORE_PASSWORD). No order placed. 17 checkout flow now stops clearly on
  a wrong password, a lockout or a Cloudflare check, and takes CAPTURE_STORE_PASSWORD from the command line.
- usps-signin: real screen (05b_usps_signin.png, verified.usps.com opened by Login; nothing typed) replaces the card.
- Posted final_4k_v1.mp4 to #qa_members_internal.
- Open from the review (need re-capture or a store decision): Media Mail shown although brief.md leaves it out; the
  rule edited in ch. 3 is the store's only rule on the "Manual" account; fulfil clip opens with print/manifest toasts;
  no zoom in ch. 4–6; Add USPS Ship Box menu never opens; label/manifest PDFs not shown; tracking rows stay "Initial".

## script v1 — 2026-12-02 (awaiting marketing approval)
- Store explored (mcsl-automation-usps-ship, QA app): Add Account page, "Set Up USPS Ship Account" → Login,
  connected account fields (CRID, Account Type, Account Number, MID, Return MID, Manifest MID), Packaging
  ("Add USPS Ship Box", Flat Rate boxes), Rate Automation / Setup rules, Pickup and Manifest tabs.
- brief.md: support matrix (USPS Ship = OAuth Login variant; returns, insurance, Adult Signature left out of v1).
- script.md v1: 6 chapters incl. pickup + manifest; 8 common blocks; services by destination (domestic / international).
- shots.yaml v1 (placeholders), voiceover (Kokoro af_heart), preview renders/draft_v1.mp4 (6:10, grey frames).
- explore flow: "+Name" step clicks the "+" inside a menu item (Carriers / Address).
