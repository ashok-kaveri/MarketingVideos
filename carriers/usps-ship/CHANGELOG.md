# USPS Ship — changelog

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
