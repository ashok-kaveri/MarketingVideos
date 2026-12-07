---
name: video-review
description: Apply marketing/product review notes to a carrier marketing video or script (timestamps like "2:37 packaging detail not fully visible", "label automation not covered", new wording to use), and turn every note into a rule so the next video does not get it. Use when the user pastes feedback on a draft video or script, says "some more feedback", or asks to fix review comments; also before sending any draft (self-review).
---

# Review notes → fixed draft → rule

Goal: one review round per note, ever. Each note gets (1) fixed in this carrier's draft and (2) written down as a rule
or an automatic check, so no later carrier repeats it. Context: [CLAUDE.md](../../../CLAUDE.md),
[docs/REVIEW_LESSONS.md](../../../docs/REVIEW_LESSONS.md) (all past notes as rules),
[marketing-video skill](../marketing-video/SKILL.md) (how drafts are made). Renders run in the Terminal panel.

## 1. Find out what the reviewer saw (never guess from the timestamp)
- Timestamps refer to the draft that was **sent**, which may not be the newest one. Check which draft the
  thread or message is about. For an older draft, `--at` gives frames only. Its scene lookup is right only
  for the props that draft was rendered from.
- `python3 tools/review_frames.py <c> --render renders/draft_vN.mp4 --at 2:00 2:37 3:19`
  → per timestamp: scene id, its narration, source capture, the zoom/highlight showing, and a 5-frame sheet
  (−2 s … +2 s) in `carriers/<c>/review/frames/`. Open every sheet before deciding the cause.
- A note can point at the frames just before or after the timestamp: read the whole sheet.

## 2. Classify each note, fix it at the right level
| Note looks like | Usual cause | Fix |
|---|---|---|
| "box in the wrong position" | box recorded before a click, still shown after the screen changed; or a menu still taken mid-animation | sync the click to a later word + `until:` that word; re-take the still. build-props warns (A#6) when marks say `click …` |
| "X not fully visible" | block runs off the viewport / zoom crops it | capture: scroll the block into view first; shots: zoom/box only the part in frame (A#7) |
| "order number cut off" / "row box runs off screen" | 1.3 zoom on an order page; `tr` box wider than the screen | order pages full screen (A#47); inline row rect up to Total (A#48) |
| red "no matching Automation rules" / no Generate Label | demo order not matched by the rule | pick ready orders from the grid; `nextOrderClip()` now throws (A#46) |
| "shows button A instead of B" | clip stopped before the result appeared (page needs reload) | capture: wait/reload/reopen until the result shows, `video.cut` the wait (A#8) |
| "section not covered" / "show option Y" | missing scene | add a section + capture; if it applies to every carrier, add a **common block** (carriers/_common/script_blocks.md) |
| new wording from the reviewer | | use it **verbatim** in script.md (except where they also asked to drop words); if it is a common topic, change the block and re-run `tools/script_common.py` for every carrier |
| fact is wrong ("weight can't be set in the app") | | check the KB (`~/Documents/Pluginhive/DomainExperts/MCSLDomainExpert/docs/kb_snapshots/`), fix script + brief.md; common topic → common block |

Never fix by hand-tuning engine code for one carrier. If the engine lacks something, add a generic option, document
it in docs/SHOT_SPEC.md, and use it from shots.yaml.

When a screen the note asks for does not exist on the store, do not paint it. Keep a placeholder card, say so in the
CHANGELOG, and ask the user where it is (e.g. Amazon's Pickup Slot, not under Other Details on a UK account).

## 3. Rebuild and self-check before sending
1. `python3 tools/script_common.py <c> --check`, then `~/.cache/mcsl-tts/venv/bin/python tools/tts.py <c>`.
2. `cd engine && npm run props -- <c>`: **zero warnings** apart from a missing carrier logo. Then
   `python3 tools/patch_check.py <c>`: zero flags (patch alignment; it costs seconds, a missed one costs another review round).
3. `npm run draft -- <c>` (Terminal panel). Re-captures first check the orders are ready (rule matched, label state,
   A#46): read the orders grid, don't guess order numbers. A discarded draft is deleted before the next render.
4. `python3 tools/review_frames.py <c> --highlights` and open every sheet. Each frame must have:
   - the box on the element the voice names
   - a screen not already changed by a click
   - the named block fully in frame
   - no validation/error text, no other carrier's name, nothing personal
5. Re-check every original timestamp's scene with `--at` (times shift; use the scene id it now maps to).
6. Run the **video-reviewer** agent (`.claude/agents/video-reviewer.md`) on the draft. Fix what it finds that is real.
7. `python3 tools/qa_check.py <c>`.
8. Never start the 4K before steps 4–5 passed on this draft (A#51). If the user asks for draft + 4K together, post the
   draft once it passed and start the 4K right after (marketing-video skill, step 9.4).
9. Send the new draft (`draft_vN`, 1080p) for the next review round. Each round of notes → a new draft, until
   marketing signs everything off. Only then render the 4K final (`npm run final -- <c>`, Terminal panel): the
   same video as the approved draft, only at 4K, and that is the version that gets published (marketing-video skill, step 9).

## 4. Make it stick
- Add each note to docs/REVIEW_LESSONS.md as a rule (table row with **How**: auto / script / shots / capture / QA and
  the note id, e.g. `A#6`). Prefer an automatic check or a capture default over a written rule.
- Changed script → `python3 tools/script_export.py <c> <N> --note "<round>"` (marketing format .txt + PDF).
- Bump `carriers/<c>/CHANGELOG.md` and the README status row.
- Report to the user: a table "note → what changed", plus anything left as a placeholder and why.
  Post to Slack or commit only when the user asks (confirm the channel; reply in the draft's thread).
