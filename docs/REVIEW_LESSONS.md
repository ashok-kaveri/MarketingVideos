# Review lessons

Every change marketing and product asked for on the PostNord video (5 review rounds, 40 items),
turned into rules so the next carrier passes review the first time. Read this before writing a script
(stage 1) and before capturing (stage 2); `marketing-video` skill and `docs/QA_CHECKLIST.md` point here.

Each rule says **how it is enforced**:
- **auto**: the engine or capture code does it by default; nothing to remember.
- **script / shots / capture**: a rule for whoever writes `script.md`, `shots.yaml` or a capture flow.
- **QA**: a check on the draft before it goes to review (`docs/QA_CHECKLIST.md`).

`#n` = item number in the original PostNord feedback list (rounds: 1 = #1–11, 2 = #12–18, 3 = #19–28,
4 = #29–36, 5 = #37–40). `A#n` = Amazon Shipping review, 2026-12-02 (applies to every carrier unless it says Amazon).

## 1. The screen matches the words, when they are spoken
The most repeated note (#2, #3, #6, #17, #24, #26, #27, #29, #31).

| Rule | How |
|---|---|
| A clip that shows actions moves with the voice: each click lands on the word that names it. | shots: `video.sync` anchors from the `⏱` marks capture prints (#2) |
| Name UI blocks **in the order they appear on screen**, and highlight each one as it is named. | script + shots: one `highlights` entry per named block, `on:` its words (#24) |
| Say what the clip actually clicks ("select **All**", not "select Label" when the clip picks All). | script: write narration from the capture, not from memory (#26) |
| Describe what is on that screen, not the feature in general. | script (#17) |
| If the screen and the sentence disagree, reorder the sentence or re-cut the clip. | script/shots (#6) |
| Two actions in one line ("Export CSV, then Import CSV"): highlight both, in that order. | shots (#27) |
| A UI element appears only after the words that introduce it (no box before its field is shown). | shots: `on:` / `sync` (#31) |
| Confirmation messages ("account connected", "label created") stay on screen long enough to read, and are highlighted when the voice mentions them. | capture: wait for the toast before `clip.stop()`; shots: highlight it (#29) |

## 2. Make the click path obvious
| Rule | How |
|---|---|
| Zoom in and highlight the thing being talked about when it is small (a menu item, a number, a field). | shots: `zoom` + `highlights` (#3, #7, #9, #28) |
| Show how you got there: if a box opens from a menu, show the menu click (#30). | capture + shots |
| Search boxes are empty unless the voice says what is typed. Type only what the narration says. | capture (#4 → reversed by #25: empty) |
| Cut dead time (cursor wandering, loading, retries); speed up long waits (badge shows). | shots: `video.cut` / `speed`; auto badge (#3, #20, #22) |
| Spots that feel rushed get more time: sync slows a clip (≥ 0.75×) and holds; add `hold:`. | shots (#23) |
| Install clip ends on the **Install** click; no plan/pricing page. | shots: `trim`/`cut` (#22) |

## 3. Only what the app supports, only what is true
| Rule | How |
|---|---|
| Claim only features in `brief.md` with evidence (KB article or working merchant flow). | script; `docs/SCRIPT_STANDARD.md` scope rule |
| Cut a clip whose information turned out invalid instead of explaining around it. | shots (#20) |
| Intro lists the **main** features only (labels, fulfilment, tracking), not every add-on. | script (#15) |
| Keep the first label flow simple; extras (special services) get their own short. | script/shots (#39) |
| Show a real **Delivered** status on the tracking dashboard: use an order that was delivered, never paint a status. | capture: tracking step selects the page's own "Delivered" filter and warns when the store has none (#19) |
| Show the flow the merchant actually uses after a label, e.g. **Generate Label & Fulfil** on the order summary (label + fulfilled in one step) where the app offers it. | script/capture (#40) |

## 4. No personal data, no QA app, no clutter
| Rule | How |
|---|---|
| Demo data, not blur: orders from the test repo uploader ("Test User", demo addresses). | auto (uploader) (#5) |
| Account identifiers (Party ID, account numbers) are blurred or demo values; blurs follow text that scrolls (time-bound boxes). | capture: `clip.box` per position; shots: `blur` (#13) |
| Never the QA app name or icon. Capture in the production app; on a QA store paint the production name over it. | auto: QA app refused unless `CAPTURE_ALLOW_QA=1`; shots `patches` (#16) |
| Only the live app under **Apps** in the Shopify sidebar. | capture on a store with only the production app installed (#16) |
| No browser chrome: no tabs, address bar, bookmarks bar. | auto: capture records the page only (#10, #32). Hand recordings: crop. |
| No dev-store banners or broken buttons in emails; fix or crop them. | capture/shots (#9) |
| Shopify's "Work with Sidekick" bar is **not** hidden (asked in round 2, reversed in round 4). | auto: the tour no longer hides it (#12, #35) |

## 5. The carrier's market
| Rule | How |
|---|---|
| Currency, weight/dimension units and origin address match the carrier's market (PostNord: Nordic kr, kg/cm, Nordic origin). | `carrier.yaml market:`; set the demo store up that way before capture (#18, #34) |
| Painting a currency symbol over another is a last resort a reviewer signs off (PostNord final: "kr" over "$"). | shots `patches` + reviewer OK (#36) |
| Brand names are spoken the way the carrier says them ("PostNord" as one word). | `carrier.yaml say:` → `tools/tts.py` (#1) |
| A sentence that runs over two screens is spoken in one take, with no gap. | auto: `tools/tts.py` + build-props (section without final punctuation) (#1) |

## 6. Branding
| Rule | How |
|---|---|
| PluginHive logo top-right on every scene, **all white** on navy. | auto (#14) |
| Shopify logo (bag + white "Shopify", not green text) on the title card and the closing cards; elsewhere only with `shopify_logo: true`. | auto (#11, #14, #38) |
| Carrier logo at the start, on the closing cards, and at suitable points between (`carrier_logo: true` on a scene, e.g. the connect-account screen). | auto on title + closing cards from `carrier.yaml logo:`; props warns when the file is missing (#33, #38) |
| Sharp app icon (`brand/icons/ph_app_icon.png`). | auto (#11) |
| No opening hook: the video starts on "In this video". | template has no hook scene (#21) |

## 7. Technical polish
| Rule | How |
|---|---|
| No flicker between screens: consecutive app screens hard-cut inside the same frame, no dip to the background. | auto: build-props sets `fadeIn: false` between framed scenes (#37) |
| No bookmarks bar, Chrome tabs or OS UI in any hand recording. | QA (#10, #32) |
| Final check of the 4K render for glitches before sending. | QA |

## 8. Common content: same words in every video (Amazon review, 2026-12-02)
Topics that work the same for every carrier come from **one library**, carriers/_common/script_blocks.md, pulled
into each script with a `<!-- common: <block> -->` marker and filled by `python3 tools/script_common.py <code>`.
Never paraphrase them per carrier.

| Rule | How |
|---|---|
| **Product weight is set in Shopify, never in the app** ("You can not make any changes to the weight within the app"). Say so; show the Shopify product's Shipping section. Only dimensions are added in the app. | common blocks `product-weight`, `product-dimensions` (A#1) |
| **HS code and country of origin are set in Shopify** (product > Shipping > Add customs information), for every carrier that ships internationally. | common block `customs-info` (A#1) |
| **Two rule sets, always explained:** Rate Automation (under Shipping Rates) = which services buyers see at checkout; Automation (under Setup) = the service used for labels. Both are created when the carrier is connected. | common blocks `rules-two-sets` + `rules-labels` (each with its screen: the menu, then the label rule's Edit > Action Details) (A#4, A#7) |
| **Shipping profile, always explained** when live rates are supported: add the app to the Shopify shipping profile (Settings > Shipping and delivery > profile > zone > Add shipping option > Rate type: Carrier or app calculated). | common block `shipping-profile` (A#5) |
| **Labels-only merchants:** say how to keep their own checkout rates (turn off the carrier's rate rule, or leave the app out of the shipping profile). Required where most merchants don't use live rates (e.g. Amazon Shipping in India). | common block `labels-only` (A#4) |
| **Services depend on the country.** Name the country difference instead of implying a choice that doesn't exist (Amazon India has one service, Amazon Shipping Standard). Don't add "so there's nothing to choose". | script, per carrier (A#3) |
| **Carrier settings that change what happens after a label** (e.g. Amazon's pickup slot: the pickup is booked automatically when a label is created, at the preference chosen there) are shown on screen and named. | script + capture, per carrier (A#2) |

## 9. Amazon draft v3 review (2026-12-02)
| Rule | How |
|---|---|
| A box never stays on a screen that changed under it: once a button is clicked and turns into something else (Edit → edit form, Generate Label → Print Documents), the box ends. | shots: highlight `for: <s>` (A#6) |
| A block the voice names is shown **in full**: scroll so the whole block (e.g. Packing Summary) is in the frame before naming it. | capture: scroll first; shots: zoom on the scrolled part (A#7) |
| A clip ends on the result of its action as the merchant sees it (after Generate Label & Fulfil: the order with FULFILLED and Print Documents, reloaded if the page keeps old buttons). | capture: reload/reopen, `video.cut` the reload (A#8) |
| Menu stills are taken after the menu has settled (a still taken mid-animation puts the box off its item). | capture: menuTo waits; re-take if the box is off (A#9) |
| Label automation (Automation > Setup) gets its own screen, not just a mention. | common block `rules-labels` (A#10) |

## 10. Amazon draft v4 self-review (video-reviewer agent, 2026-12-02)
Found before marketing saw the draft; same kinds of notes as §9, so they are rules now too.
| Rule | How |
|---|---|
| A zoom rect is never larger than the minimum zoom shows (theme `zoomMin` 1.3 = 2954x1662 of a 4K capture); a wider rect is centred and its left/right edges are cut ("utomation Rules"). | auto: build-props warns on the zoom, and on any highlight partly outside the zoomed view (A#11) |
| A button the voice tells the merchant to click is enabled on screen (Update Rule greys out until something changes: make an unsaved edit before hovering it). | capture: `enableUpdate()` (A#12) |
| A clip whose action finishes in the background (Mark as Fulfilled → PROCESSING) waits until the final status shows, then `video.cut` the wait. | capture: wait for the status; shots: cut (A#8) |
| The UI control the voice names is the one boxed: "turn off the rule" boxes the rule's Activate checkbox, not a ✓ in a list. | capture + shots (A#13) |
| The step that opens a dialog is named on the screen before it ("click Add shipping option" on the zone, not in the open dialog). | common block wording (A#6) |
| Narration names on-screen messages exactly as shown ("Connected To Your Amazon Shipping Account", not "Registration successful"). | script; video-reviewer checks (A#14) |
| Hover the element the box is on (the Recipient pencil, not the first pencil below it); pick a clip's selection after the value is on screen (Country of Origin = UK when the mark is taken). | capture (A#15) |
| A list wider than the minimum zoom (rule list with Edit at the far right) is shown unzoomed; zoom only on a part that fits. A batch is named only once its header reads "N of N Successful". | shots; capture waits (A#11, A#8) |
| A capture shows only the demo data the voice is about: zoom to the product row named, cover store names (sidebar store switcher, Store column). | shots patches; capture boxes `demo.order_store` on order pages (A#16) |
| A capture with a carrier API error on screen (QuotaExceeded, rates missing) is never used: check the clip's frames before building, re-take after the quota resets. | QA (A#17) |

## 11. USPS Ship draft v2 self-review (2026-12-03)
| Rule | How |
|---|---|
| The account the store's active rules use is the one the video shows. Read the Rate Automation and Setup rule **lists** (one rule may hold the carrier) before capturing; a QA store's account nickname ("USPS Ship Manual") is painted with the carrier's name everywhere it shows (order page, grids, batch, pickup, manifest, tracking). | `capture/flows/rules-switch.flow.ts` (report only by default); shots patches (A#18) |
| A patch over a clip follows the page: one colour per phase (normal / dimmed while saving / greyed once disabled / hovered row). Generate the lines with `tools/auto_patch.py` instead of guessing a colour; check the stills at each phase. | `tools/auto_patch.py`; patch `from`/`to` (A#19) |
| A patch never slides: a scroll in a patched clip is `video.cut` (the jump is shorter than the slide), and patches are split at the cut. | shots (A#19) |
| Test-mode carrier results that read as failures (USPS pickup FAILURE + RETRY) are covered, and the cover is listed in the report so marketing knows the Status column is blank on purpose. | shots patches; report (A#17) |
| Shopify's own pages name the app too (timeline "QA-MultiCarrier Shipping Label sent…", the dialog's "Not delivered" badge): patch them with the PH name and icon. | shots patches (hard rule: app name) |
| Clip tails after the last spoken step are trimmed (a pickup clip ran 12 s on a static table). | shots `video.trim`; build-props scene length vs voice |

## 12. Amazon draft v5 marketing review (2026-12-03)
| Rule | How |
|---|---|
| When the voice names a menu path ("Automation, under Setup"), the clip starts in the app menu with that item boxed, then clicks it. Never open straight on the resulting page and box something else (Automation Rules was boxed instead of the menu item). | capture: rule clips start with `menuTo()` + `clip.box('menu.*')`; shots highlight `menu.*` (A#20) |
| Each menu screen appears once. When a later scene names the same menu item again (Rate Automation for the India line), show the page it opens, not the menu a second time. | shots: second mention uses the page (A#21) |
| No placeholder cards in a draft for marketing: if a screen the script names does not exist on the store, drop the section (and its narration) and list it in the report, instead of a text card (Pickup Slot). | script + shots; report (A#22) |

## Not automated yet (do by hand, or build when it repeats)
- Carrier logo files: `brand/logos/<carrier>.png` must be added per carrier (none in the repo yet).
- Choosing an order that really reached Delivered depends on the store's history; the capture only finds it.
- Confirmation-toast highlights need a box per toast (`clip.box('toast.*', …)` in the flow).
