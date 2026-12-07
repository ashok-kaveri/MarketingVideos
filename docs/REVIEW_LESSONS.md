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

## 13. Amazon final v1 marketing review (2026-12-04)
| Rule | How |
|---|---|
| Carrier name on the title and closing cards is the carrier's official logo (from marketing's brand pack), never a text wordmark. | `brand/logos/<carrier>.png`; build-props warns while it is missing (A#23) |
| Demo values follow the field's own instruction: a field labelled "without Country Code" shows the number without `+44`. Read the label before writing a `demo.*` patch. | shots patches (A#24) |
| A clip never opens on a loading page or spinner: `video.trim` starts on the loaded screen, so the cut from the previous scene is screen to screen. | shots `video.trim`; check frame 0 of every clip (A#25) |
| A click lands after its words are said, never before: sync the click's source moment to the **next** phrase (the Add Account click on "Choose your"), so the box shows on the button while the voice names it. | shots `video.sync` (A#26, extends A#6) |
| A page the voice describes (Amazon sign-in) is shown when it can be captured without changing the store; when showing it would change the store (register a second account), keep the statement card and tell marketing why in the report. User decision 2026-12-04, overrides A#22 for this case. | report (A#27) |
| Checkout: one wide, steady view (address, shipping method and order summary together); no second tight zoom on the rates. | shots: one zoom at the minimum scale (A#28) |
| The order page is the **Single Label Generation Page (SLGP)**: show it whole and still while the voice walks through it (recipient, package, service, Generate Label as boxes), no scroll and no zoom chain. | shots: no zoom, `video.cut` the scroll (A#29) |
| "Edit before label" opens the edit forms on screen (Recipient pencil → Shipping Address form, Packing Summary pencil → packaging form, both closed unsaved), and the voice names what each form changes. A hovered pencil is not enough. | capture `20 edit before label`; script (A#30) |
| A patch covers the element's visible shape, not its DOM box: Shopify's sidebar app pill sits 12 px above its box. Match position, corner radius and colour (selected pill vs plain sidebar), Any patch: the covered thing must not peek out, the patch must not stick past it, its colour must follow the page (dimmed, scrolled away). | **auto**: `tools/patch_check.py` (in qa_check) lays every patch over its real frames and flags it; shots: patch `inset: [-16, -12, -11, 25], radius: 16` (A#31) |

## 14. Amazon final v3 marketing review (2026-12-04)
| Rule | How |
|---|---|
| After a hard cut to a new screen, the whole page holds still for at least 1 s before the camera moves; don't zoom on a list the viewer has just landed on, box the item full screen instead. | **auto**: build-props starts the first zoom at ≥ 1.0 s (was 0.4); shots (A#32) |
| Checkout shows address, Shipping method **with the rate fully in view**, and the order summary in one frame. If the page is taller than the viewport, scale the page in the capture (`zoom: 0.8`), never crop the rate at the bottom edge. | capture `17 checkout rates` (A#33, extends A#28) |
| A 4K final never uses a 1080p draft copy of a clip (`<name>.4k.mp4` swapped out for drafts). | **auto**: `npm run final` refuses while a clip is smaller than its capture size (A#34) |
| A patch timed to a moment inside a `cut` ends at the cut; it must never run on over the next screen (Amazon sign-in: the email cover stayed over the Authorize dialog). Hand recordings: replace a real login with demo text, blur account names, and time each cover to the source frame the text appears and goes (measure dark pixels in the rect per frame: autofill lists and page loads change within 1–2 frames; the v5 first render showed the email for 2 frames). | **auto**: build-props maps cut times to the cut point, starts round down (A#35) |

## 15. Amazon final v5 marketing review (2026-12-07)
| Rule | How |
|---|---|
| A verb in the narration needs its action on screen: "Open an order" starts on the order list, boxes the order row and clicks it; never a clip that opens on the already-open page. Setup the action needs (e.g. typing dimensions) is done inside the clip after the click and cut. | **capture** + script check: every "open / select / go to" sentence maps to a clip that shows the click (A#36) |
| A selection ("select multiple orders") is shown in a close view: zoom on the checkboxes while they tick, sync each tick to the voice, and only then move to the action button. A grid that re-renders (tick, untick, re-tick) is cut to the clean ticks. | **shots** (A#37) |

## 16. USPS Ship final v2 marketing review (2026-12-07)
| Rule | How |
|---|---|
| The carrier setup (Add Account → carrier login → connected page) is shown full screen: after the Add Account click the camera zooms back out (`until:` on that zoom) and the login and connected screens get no zoom, only highlights. | **shots** (A#38) |
| Say what happens after the carrier login: for OAuth carriers the app connects the account by itself as soon as the user signs in. Show the connected page right after the login page and say so; never a "fill in / click Connect" step the user does not do. | **script** (A#39) |
| A rules list (Automation / Rate Automation) shows ONE rule. Test stores carry many test rules: the capture hides the other rows in the page (`onlyRule()` in the flow, display:none, nothing saved). | **capture** (A#38b) |
| Steps follow the real order: request pickup → mark as fulfilled (+ the customer's email) → manifest (a manifest needs fulfilled orders) → tracking. Chapters follow the steps, not the other way round. | **script** (A#40) |
| Tracking is shown with a Delivered shipment and its full list of events (Tracking tab → open the row → click the tracking number → side panel). If the store's carrier runs in test mode (never delivers), the app's real Tracking page and panel are filled with demo data while recording (MutationObserver in the flow; layout from the app's own Delivered view), and the CHANGELOG says so. | **capture** (A#41) |
| The customer's tracking email gets its own sentence ("This is the email your customer receives…") and a zoom on the email itself, long enough to read, with the tracking number highlighted. | **script** + **shots** (A#42) |

## 17. Marketing suggestion for every new video (2026-12-07, audio)
| Rule | How |
|---|---|
| After the single label (and print), tell viewers they can move straight to the next order: the right arrow at the top right of the order page (Next Order, next to Generate Label) opens the next order to label it there; or go back to the orders list and select the next one. Same words in every video. | **script**: common block `next-order` (required, after print); **capture**: `nextOrderClip()` in capture/flows/common/labels-tour.ts → 19b_next_order.mp4; template shots entry (A#43) |

## 18. USPS Ship final v3 marketing review (2026-12-07)
| Rule | How |
|---|---|
| A product list shows the demo product as the first row under the header, never mid-page between blanked rows: the capture hides the other rows in the page (nothing saved). Blank patches over whole blocks of rows are not used for lists. | **capture** (A#44) |
| No Shopify shipping-profile / labels-only steps: once the automation rules are set, live rates show at checkout by themselves. After the rules, go straight to checkout ("That's all it takes…"). The blocks stay in the library but are no longer required. | **script** (A#45) |

## 19. USPS Ship v4 round: what cost extra loops on our side (2026-12-07)
No marketing note; these are the retakes and re-renders of the round itself, made rules so the next one is shorter.
| Rule | How |
|---|---|
| Demo orders must be ready for the step BEFORE recording: matched by the automation rule (carrier + service filled, no red "There is no matching Automation rules"), labelled or unlabelled as the step needs. Look at the orders grid first and pick existing orders by status; create new ones with the env's default address (the "domestic" address came out as London on USPS). | **auto**: `nextOrderClip()` throws before/while recording if an order isn't ready; **capture** (A#46) |
| An order page keeps the order number in frame. Its controls sit at the far right (arrows, Generate Label) and the number at the far left, so a 1.3 zoom can't hold both: order pages stay full screen, highlights only. | **shots** (A#47) |
| A grid row is wider than the screen (the table scrolls): highlight it with an inline rect from the order number to the Total column, not the `tr` box. build-props warns when a highlight runs out of the zoom. | **auto** warning + **shots** (A#48) |
| Lists recorded for a step are tidied in the page while recording (DOM only): the account nickname ("USPS Ship Manual" → "USPS Ship"), test rows with rule warnings hidden. Cheaper and cleaner than dozens of per-row patches. | **capture**: `tidyGrid` argument of `nextOrderClip()`, `onlyRule()`, product-row hide (A#49) |
| Patches on a clip that changes page (loading overlay, disabled → enabled fields) come from `tools/auto_patch.py --from --to` (one patch per background phase), never one colour for the whole clip. | **shots** (A#50) |
| Review the changed scenes of a draft (`review_frames.py --highlights --scenes <ids>`) BEFORE starting the 4K render. A 4K started on an unchecked draft was stopped and restarted (35 min lost). A discarded draft is deleted before the next render, so the sent draft keeps the round's number. | **process** (A#51) |

## Not automated yet (do by hand, or build when it repeats)
- Carrier logo files: `brand/logos/<carrier>.png` from marketing's brand pack, per carrier (only amazon-shipping.png so far).
- Choosing an order that really reached Delivered depends on the store's history; the capture only finds it.
- Confirmation-toast highlights need a box per toast (`clip.box('toast.*', …)` in the flow).
