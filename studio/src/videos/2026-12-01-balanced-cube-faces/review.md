# Review: 2026-12-01-balanced-cube-faces

Verdict: FIXES 1 MUST + 3 NICE. The math is correct.

Checked:
- **Math.** Solved blind: C(8,4) = 70. The top and bottom layers each need 2 whites. Side by side gives 4 good ways (one per top edge, then the bottom gets the opposite pair). The diagonal case gives 2 × 2 = 4. That is 8 good ways, and 8/70 = 4/35 (C). The 8 split into 2 checkerboards and 6 opposite-edge pairs. Variant: 4 space-diagonal corner pairs out of C(8,2) = 28, so 1/7. `verify.py` passes. Each trap story is true as spoken: 2/70, 4/70, 8/35 = 8 over half of 70, and 24/70 = 8 × 3.
- **Spoken vs shown.** Every reveal comes from `wf()` on the new whisper `words.json`. All 48 lines have the right word count, and every word time increases and falls inside its line. Nothing shows before it is spoken:
  - 70 first appears at sol1-total L3.
  - 4/35 and the ✓ on C appear on "four" in sol1-answer L3, with the chime at the line's end.
  - 28, "4 corner pairs" and 1/7 appear on their own words.
  - The question figure is the bad arrangement. No good arrangement or layer split shows before try1.
  - In the end-of-line still of sol1-total L2, "× 1" is missing only because the still lands on frame 197 and "one" is spoken at 200. That is fine.
- **Packaging.**
  - Intro 7.87 s. The question card and choices are up at 7.87 s.
  - Title is 60 chars, starts with the hook, ends "| AMC 8 Probability" and gives no answer.
  - Thumb "All Six Balanced?" shares no word with the title, reads at phone size and shows the bad arrangement.
  - The description has "(Level 5 of 5)", and its chapters match timeline.json. The shortest chapter is 23 s.
  - pinned_comment is present. Duration is 5:30.
- **Layout.** Nothing goes below y ≈ 860, captions are at most 2 lines, and no text overlaps.

## Fixes

1. **MUST: name clash in this batch.** intro L1, hooks.txt row, any caption. "Bea" is also the runner in
   `2026-12-01-rest-stop-catch-up`. There the name comes from its bank prompt (c1-447), so this video changes, not that one.
   Our bank prompt has no name. Rename to **Greta** everywhere:
   - New intro line: "Greta snaps eight blocks into a cube, at random. Is every face half white?"
   - Re-run `tts.py --check` for that one line and regenerate its `words.json` entry. `wf()` only looks up "eight", "half" and so on, which don't change.
   - Re-check that the intro is still ≤ 8 s and the chapter times still match the description.
   - Update the hooks.txt row.

2. **NICE: the "x-ray" mark for the hidden cube (0,1,0) reads as a grey smudge.** `CubeFig` `hidden` (Composition.tsx ~l.186).
   It is never explained, and it sits on top of the visible front-bottom-left square:
   - sol1-side L3–L4: the small cube, right after the voice says "the front cubes below are black";
   - sol1-diag L4;
   - the second checkerboard in sol2;
   - edge-pair slots 3, 5 and 6;
   - the trap A minis.

   A kid can read it as "that front square is partly white". Fix: drop the `hidden` overlay. Nothing is lost, because the 4 whites
   are already fixed by the 3 visible faces plus the layer maps. Or keep it and add a 48 px "hidden" label beside it the first
   time it shows (sol1-side L3).

3. **NICE: trap D gives no reason for the 35.** traps L4. A kid can't see why anyone would divide by 35. Add the tempting
   story, worded as "what you'd get if…". New L4: "Eight over thirty-five is what you'd get if you thought swapping the colors
   gives the same cube, and counted only half of seventy." Keep L5 as it is. Add a small red tag "swap colors = same? ✗" next
   to "35 = half of 70" at (1360, 330).

4. **NICE: the space diagonal is hard to see in variant-answer L3.** The dashed line through the center is thin, and in the later
   pairs it is mostly hidden behind the cube, so only a dot shows at the end of the line. Two fixes:
   - Draw the `dashes` stroke at 6 px in VIO, above the faces.
   - Add a counter chip "1, 2, 3, 4" that steps with `pairAt(k)`. Then "four such corner pairs" is counted on screen, not
     just stated by the "4 corner pairs" chip.

## Fixed
1. done: Bea -> Greta (narration.json, brief.md, script.md, hooks.txt row); tts check + name_check + words.py rerun; intro still under 8 s.
2. done: dropped the `hidden` x-ray overlay in CubeFig.
3. done: traps L4 reworded ("thought swapping the colors gives the same cube, and counted only half of seventy"); red tag "swap colors = same? ✗" at (1200, 330) (x moved left from 1360 so it does not run off the card); meta.json chapters updated (3:27 / 4:17 / 4:40 / 5:10).
4. done: space-diagonal stroke min 6 px; counter chips 1-4 step with pairAt(k). (Diagonal still partly behind the cube in the first pair.)
