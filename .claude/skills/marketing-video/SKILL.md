---
name: marketing-video
description: Produce a "Set up <Carrier> shipping on Shopify" marketing video for the PH MultiCarrier Shipping Label app, end to end, from a demo store. Use when the user asks to generate / make / create a marketing video (or its script) "using the store <URL>", or to continue one after script approval ("script approved", "make the video"). Stage 1 writes the script and stops for approval; stage 2 captures the app and renders the draft.
---

# Marketing video from a store

The user's prompt looks like: **"Generate marketing video using the store <URL>"**.
The user has already pointed the QA repo's `.env` (`~/Documents/Pluginhive/qa_automation/mcsl-test-automation/.env`)
at that store. Do not ask for credentials, do not read or print that `.env`, and do not check the URL against it:
the capture code reads it. Get the store and carrier only from the `info` flow below.

Two stages with a hard stop between them: **script → marketing approval → video**.
Rules that always apply: [CLAUDE.md](../../../CLAUDE.md), [docs/SCRIPT_STANDARD.md](../../../docs/SCRIPT_STANDARD.md),
[docs/SHOT_SPEC.md](../../../docs/SHOT_SPEC.md), [docs/STYLE_GUIDE.md](../../../docs/STYLE_GUIDE.md),
[docs/QA_CHECKLIST.md](../../../docs/QA_CHECKLIST.md), [capture/README.md](../../../capture/README.md).
Follow `carriers/postnord/` as the worked example of every file.
**Read [docs/REVIEW_LESSONS.md](../../../docs/REVIEW_LESSONS.md) first**: 40 review notes from PostNord turned into
rules. Most are automatic (logos, hard cuts, no hook, Sidekick); the rest are rules for the script, the shot list
and the capture. Breaking one means another review round.

## Where commands run
- `capture/` flows open a browser and may need the user to type a Shopify code: run them in the
  **Terminal panel** (`run_in_terminal`, cwd = `capture/`), and tell the user a sign-in window may open.
- Renders (`npm run stills/draft/final`) also run in the Terminal panel (they fail in the sandbox).
- `npm run props`, `tools/tts.py`, `tools/qa_check.py`, `npx playwright test info|--list`, `tsc` run in Bash.
- **Which store env**: always the test repo's `.env`. Don't pick or build another env file yourself.
  Only when the user's prompt says so (one-off, e.g. fixing an older carrier's video while `.env` points at the
  current store), run with `CAPTURE_ENV=<what the prompt gives>`: a name like `amazon` = the test repo's
  `carrier-envs/amazon.env`, anything else is a path. If the prompt gives the env values instead of a file, write
  them to a file in the scratchpad (never in this repo), use that path, and delete the file when the capture is done.

## Stage 0 — setup (seconds)
1. If `capture/.mcsl` is missing: `bash capture/setup.sh`.
2. `cd capture && npx playwright test info` → read the `STORE_INFO` line: store, app, carrier label,
   carrier folder.
   - `app` must be `production`. If it says QA app, stop: the store's `APPURL` must be the production
     app (`/apps/multi-carrier-shipping-label`). Tell the user; never capture from the QA app.
   - `carrierFolder: null` = new carrier: `cp -R carriers/_template carriers/<code>` (lower-case code,
     e.g. `dhl`, `fedex`), then run `info` again. If the label is ambiguous (e.g. "Multi Carrier Store"),
     ask which carrier the video is for and run flows with `VIDEO_CARRIER=<code>`.

## Stage 1 — script (ends with a STOP)
1. **Brief** (`carriers/<c>/brief.md`): support matrix ✅/❌ with evidence, per SCRIPT_STANDARD "Scope rule".
   Sources: `~/Documents/Pluginhive/DomainExperts/MCSLDomainExpert/docs/` (MCSL_CARRIER_CAPABILITY_MATRIX.md,
   MCSL_CARRIER_SUPPORT_REGISTRY.md, kb_snapshots/), `~/Documents/Pluginhive/MCSL/mcsl-wiki`, and the
   app code when available. Only what **our app** supports for this carrier, never what the carrier offers.
   List open questions for product at the end.
2. **Explore the store** for exact on-screen names (Terminal panel, from `capture/`):
   `npx playwright test explore` (app home), then
   `EXPLORE="Carriers;Carriers><Carrier>;Products;Settings;..." npx playwright test explore`.
   Read `carriers/<c>/review/explore/*.aria.yaml` (and the pngs) — button, tab, field and service
   names in the script must match these exactly (Title Case as on screen).
3. **Write** `carrier.yaml` (with `say:` for brand words and `market:`; add `brand/logos/<code>.png`), `script.md` (one `## <scene-id>` per scene, SCRIPT_STANDARD voice, chapters the
   app does not support for this carrier are dropped), and `shots.yaml` (one scene per script section;
   `source:` file names you will capture in stage 2, `zoom`/`highlights` box names you will record).
   **Common topics use the shared wording** (REVIEW_LESSONS §8): add `<!-- common: <block> -->` sections for
   product-weight, product-dimensions, rules-two-sets, rules-labels, next-order (after the single label + print), plus customs-info when the carrier ships internationally (no
   shipping-profile / labels-only sections: checkout rates show once the rules are set, A#45) (list: `python3 tools/script_common.py --list`;
   order: docs/SCRIPT_STANDARD.md "Common blocks"), then run `python3 tools/script_common.py <c>`. Also say
   how the carrier's services depend on the country, and show any carrier setting that acts after a label
   (e.g. Amazon's Pickup Slot). Before the STOP, `python3 tools/script_common.py <c> --check` must pass.
4. **Preview**: `~/.cache/mcsl-tts/venv/bin/python tools/tts.py <c>`, then
   `cd engine && npm run props -- <c> --placeholders`, and a draft render in the Terminal panel
   (`npm run draft -- <c>`) — real voice and timing, grey frames for the screens.
5. Bump `carriers/<c>/CHANGELOG.md` ("script v1"), update the status table in README.md.
6. **STOP.** Give the user the script **in marketing's format**: flowing paragraphs, one per topic
   (intro; install + address; connect account; packaging + products; services/rates; checkout; single label;
   edit; bulk; returns/international if supported; pickup/fulfil/track; recap + trial; support), exactly the
   words of `script.md` with no scene ids, headings or tables, laid out like marketing's reference/ups/script.txt
   ("<CARRIER> SHIPPING SETUP ON SHOPIFY:" title, one paragraph per line, curly apostrophes; example: carriers/amazon/review/
   Amazon_Shipping_script_v1.txt). Make both files with `python3 tools/script_export.py <c> <N>`
   (`review/<Carrier>_script_vN.txt` + `.pdf`), and paste the .txt text in the reply. Then list the ❌ features left out and why, the open questions, and the preview path. Ask for marketing approval. Do not start stage 2 until the user
   says the script is approved (changes requested → edit, re-run step 4, stop again).

## Stage 2 — video (after approval)
1. **Demo data**: orders via the `uploader` fixture (`uploader.uploadOrder()` etc.), never real customers.
   Anything personal still on screen → `mask()` or a `patches:` entry, never shipped unblurred.
   Before recording an order step, make sure the order is ready (A#46): matched by the automation rule (carrier +
   service filled, no red "There is no matching Automation rules"), labelled or not as the step needs. Read the orders
   grid first (status column) and reuse orders by status; new orders use the env's default address
   (`uploadOrder()`), not "domestic"/"international" unless the step is about that destination.
2. **Flows**: write `capture/flows/<c>.flow.ts` — one `test()` per capture file in `shots.yaml`, in
   order. The next-order section is captured with `nextOrderClip(cap, [labelled order, next order], name, tidyGrid)` from
   `common/labels-tour.ts`: the arrow opens the next OLDER order, so pass a "Label Created" order and the "Processing"
   order right below it in the grid (it throws if either isn't ready, A#46); `tidyGrid` tidies the list in the page
   (account nickname, test rows with warnings) instead of patching every row (A#49). Navigate with the test repo's page objects (`@pages/...`, iframe via `app(page)`); use
   `cap.shot()` for stills and `cap.clip()` + `clip.box()` / `clip.mark()` for clips; box names exactly
   as in `shots.yaml`. A screen without a page object: add one **in the test repo** under
   `support/pages/` (don't commit there; tell the user, so QA can review it). Shared steps (address,
   packaging, products) go in a helper both carriers can use, not copy-paste.
3. **Capture** (Terminal panel, from `capture/`): `npx playwright test <c>`. Check every output:
   open the pngs / a few clip frames (`ffmpeg -ss <t> -i x.mp4 -frames:v 1`), confirm the app name is
   **PH MultiCarrier Shipping Label**, no real customer data, boxes on the right elements. Fix the flow
   and re-run only the failing test (`-g "<title>"`).
4. Carrier-hosted pages (carrier login/registration outside the app) can't be scripted past the first page:
   capture the page the app's Login opens without typing anything (USPS: `05b usps signin page` in
   usps-ship.flow.ts), and list anything after it for the user to record by hand (QuickTime, 4K), with the file
   name `shots.yaml` expects.
   **Storefront checkout** (password-protected dev store): the flow types the storefront password from
   `STORE_PASSWORD` in the test repo `.env` (the user runs it; `CAPTURE_STORE_PASSWORD=<pw>` on the command line wins
   over `.env`). It prints `STORE_PASSWORD loaded: yes, N characters`: if N is not the password's length, the `.env`
   has quotes around it or a later `STORE_PASSWORD=` line overrides it (the last one wins). Stop after two failed
   runs: Shopify locks the password page for 10 minutes, then Cloudflare asks "Verify you are human", which no
   capture may answer. Fallback: in the user's Chrome (Claude in Chrome, after the user enters the storefront
   password in that tab), open `/cart/<variant>:1`, fill the demo buyer, select a non-Media Mail rate, save a
   screenshot (`zoom` of the whole viewport, ~1570 px wide), crop it to 16:9 and scale to 3840x2160, and use it as a
   still `source:` with an inline `checkout.rates` box. Never place the order.
   **Carrier account registration by the user** (Connect → carrier sign-in → Authorize → Connected): the capture
   never completes it (it would register another account on the store). The user screen-records it, only that step;
   every other screen stays captured. Give a one-clip brief (e.g. carriers/amazon/review/production_recording_list.md):
   the steps with the words said over each, Chrome in full screen (no tabs, address or bookmarks bar), Do Not Disturb
   on, hover 1–2 s before each click, pause 2 s after each page loads, file `<NN>_<carrier>_signin.mov` in
   `carriers/<c>/capture/`. Then: convert to H.264 at 3840x2160 (crop to 16:9 if needed), `video.trim`/`cut` waits
   and mistakes, `video.sync` the clicks to the voice (source moments from frames: `ffmpeg -ss <t>`), blur the typed
   email, and give zooms and highlights as inline `[x, y, w, h]` rects measured on a frame (no boxes.json).
5. **Sync clips to the voice**: fill `video.sync` anchors in `shots.yaml` from the `⏱` marks the
   capture printed (SHOT_SPEC "Video sources").
6. **Self-review against REVIEW_LESSONS** before anyone else sees it: words vs screen at every highlight,
   confirmation toasts readable, no error text, no browser chrome, Delivered status, market currency.
   Fix in `shots.yaml` (cut, sync, highlights, patches) or re-capture. QA app names, account nicknames or the
   store name repeated across many captures: `python3 tools/auto_patch.py <c>` writes the `patches:` boxes
   (colour per page phase) instead of placing them by hand. In flows, label a `clip.mark()` that
   clicks something which changes the screen `click …`; build-props then warns if a box stays on after it.
7. **Build**: `cd engine && npm run props -- <c>` (strict — fix every missing file/box, and every warning except
   a missing carrier logo), then `python3 tools/patch_check.py <c>` (every patch laid over its real frames: an edge of
   the covered element peeking out, a block sticking past it, a two-tone colour or a patch left on after the page
   scrolls/dims; open the flagged crops in `review/patch_check/`, fix in shots.yaml with `inset`/`radius`/`bg`/`from`/`to`;
   `check: false` only for a deliberate blank over a whole block), stills (`npm run stills -- <c> <frames…>`) and look at `review/stills/sheet.jpg`,
   then `npm run draft -- <c>`.
   Order pages stay full screen (a zoom cuts the order number off, A#47); a grid row is highlighted with an inline
   rect up to the Total column (the `tr` is wider than the screen, A#48); a clip that changes page gets its patches
   from `tools/auto_patch.py --from --to` (A#50).
   Then `python3 tools/review_frames.py <c> --highlights` and open every sheet (`--render renders/draft_vN.mp4`,
   path relative to the carrier folder; `--scenes <ids>` for just the changed scenes): the box is on the named element,
   the screen is not already changed by a click, the named block is fully in frame, and there's no error text or personal data.
   Then run the **video-reviewer** agent (`.claude/agents/video-reviewer.md`, carrier code) and fix what it finds.
8. **QA**: `python3 tools/qa_check.py <c>` + docs/QA_CHECKLIST.md. Fix in the yaml / flows, never by
   hand-tuning engine code for one carrier (a new need → a generic engine option).
Review notes from marketing on a draft → the **video-review** skill (timestamps → scenes → fixes → new rules).
9. **Delivery pattern: draft → review rounds → 4K final** (the user's rule for new videos, 2026-12-07):
   1. **Draft (1080p)**: the first versions go to marketing in Full HD (`npm run draft -- <c>`), so they can be
      reviewed quickly. Drafts are for checking content, flow, narration, highlights and on-screen text.
      Self-review (steps 6–8) every draft before sending it.
   2. **Review rounds**: marketing gives feedback with timestamps (→ the **video-review** skill). Each round of
      fixes produces a new draft (`draft_v2`, `draft_v3`, …) until everything is signed off.
   3. **Final (4K)**: only once all feedback is closed, render the same video in 4K (`npm run final -- <c>`,
      Terminal panel). This is the version that gets published. Nothing changes between the approved draft and
      the final except the resolution: no yaml, script or capture edits after sign-off (a late change = a new
      draft round first).
   4. **When the user asks for the draft AND the 4K in one go** ("send the draft while you generate the 4K"):
      render the draft, review its changed scenes (`review_frames.py --highlights --scenes …`, ~5 min), then start
      `npm run final` and post the draft while the 4K renders; post the 4K when it's done. Never start the 4K
      before that review (A#51). A discarded draft is deleted before re-rendering, so the sent one keeps its number.
   5. **Timings to tell the user up front** (they ask): draft ~20–25 min, 4K ~35 min, `qa_check.py` on a 4K
      ~3 min (run it in the background). Render output only appears at the end (`| tail`); check progress with
      `ps … remotion render` (which file) instead of waiting on the terminal.
10. Bump `CHANGELOG.md` (every render), update README status. Report: the draft path (during review rounds) or the
   4K path (after sign-off), what was captured, anything still manual, QA results. When posting a draft, say it is
   a 1080p draft for review and the 4K final follows sign-off.
