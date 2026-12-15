# Review: 2026-12-14-drop-any-number (independent, Opus)

Verdict: FIXES, 1 MUST + 5 NICE. The math is right. I re-solved it without looking: 150 is a multiple of 5, so every x is a multiple of 5, and the largest is 150 − 75 = 75.
For the variant, 102 leaves remainder 2 when divided by 4, so the four smallest are 2, 6, 10, 14 and the largest is 70. `verify.py` passes.
Every trap story is true as spoken, and 135 is worded "what you'd get if". No answer leaks: 75 and 70 first appear on their reveal lines, and there is no figure, so no scale problem.
Intro 6.0 s, question card + choices at 6 s, duration 5:29, chapters 0:58 / 2:41 / 3:17 / 4:08 / 4:30 / 5:08 all ≥ 10 s.
meta.json is valid, the title is 53 chars and the hook "Lucan" is unique in hooks.txt.
I checked the transient frames too (sol1-all L1, traps L1/L3, sol2 L3 bracket). Each one completes within a few frames after its word, so nothing there needs fixing.

1. **MUST: Thumb / title share a key word.** The title says "Drop Any **One**" and the thumb hook says "Biggest **One?**".
   Fix: change the `Thumb` hook to **"Largest = ?"**. "Largest" is not in the title, and it is 2 words. Keep "= ?" in the red accent.
2. **NICE: Thumb's 6th tile is drawn larger** (about 110×145 vs 97×128). The brief says to use the same box with glow only. A bigger tile hints at size.
   Fix: give the 6th tile the same w/h as the others and keep only the glow.
3. **NICE: traps L2: dashed "5" box (x bx−170..bx+170, y 470–680) cuts through tiles 2–4.** The "?" marks are sliced by the dashed lines, so it reads as a tangle.
   Fix: draw the dashed box around the whole 5-tile row: left `bx − 330`, width 660, top 480, height 180.
   Then move the "5" chip to y 400 at its right end, labelled "total 5". Tiles stay inside and look crammed, with no line crossing a glyph.
4. **NICE: sol1-all L2 red card.** "✗ not a multiple of 5" (y = CY+TH+104 = 744) sits tight against the `150 − 7 = 143` row and the card's bottom edge (810).
   Fix: Card `h={370}` → `h={400}`, and Label y → `CY + TH + 114`.
5. **NICE: variant-answer L2.** The voice says "every number must leave a remainder of two", but the "rem 2" tag only goes on the four kept tiles.
   Fix: tag the lifted *x* tile too (i === 0 branch: add `tag: ff >= rem2 ? 'rem 2' : undefined, tagTone: 'amb'`).
6. **NICE: near-twin wording.** Same batch: `drop-lowest-quiz` has the title "Drop One Quiz Score…" and the hook "…only dropped one quiz score!".
   Ours repeats "Drop Any One" in the title and "drops any one" in the hook. There are no copied scenes; the visuals differ (tiles vs slots) and so do the lines.
   To separate them, retitle to `Sum 150, Remove Any One: Mean Still Whole? | AMC 8 Mean` (55 chars). The hook can stay, because it is already voiced.

## Fixed
1. done: Thumb hook now "Largest = ?" (= ? in red).
2. done: 6th thumb tile same size, glow only.
3. done: traps L2 dashed box now surrounds the whole 5-tile row (920 wide, row is wider than the review assumed); chip reads "total 5" at its top right.
4. done: sol1-all red card h 400, label y CY+TH+114.
5. done: lifted x tile in variant-answer now tagged "rem 2".
6. done: title now "Sum 150, Remove Any One: Mean Still Whole? | AMC 8 Mean" (meta, narration.json, script.md). Narration lines unchanged, no TTS rerun.
