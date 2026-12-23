# Review: 2026-12-21-couples-round-table (independent, Opus)

Verdict: **FIXES 2 MUST + 6 NICE**. Math correct.

Checked: verify.py passes. I re-solved it blind: Ivy fixed, Ian across gives 2·2·2·2 = 16, Ian two away gives 4·2 = 8, the mirror gives 8, total 32.
Inclusion-exclusion 120 − 144 + 72 − 16 = 32. Variant: Hazel fixed, chairs 1–4 form a path, only the alternating patterns XYXY and YXYX work, 2·2·2 = 8.
Every trap story (E 48, A 16, B 24, D 40) is true as spoken. No answer leaks: 32 appears only as a choice chip before sol1-end L3, and "= ?" holds until then.
Variant answer: nothing appears before variant-answer. The seatings shown in asked and in variant-answer L1 are valid ones, which reveals no count.
Packaging: intro 6.2 s, question card and choices on screen at 6.2 s. Chapters 0:00 / 0:58 / 2:52 / 3:53 / 4:20 / 5:08, all ≥ 10 s.
Duration 5:20. Title 57 chars. The thumb hook "No Partners Touching?" shares no word with the title and reads at phone size, with no answer on it.
Description has "(Level 5 of 5)" and a pinned_comment, meta.json is valid, and the hook name Hazel is unique in hooks.txt.
Captions are ≤ 2 lines, and nothing sits below y 860 except the captions.

## Fixes

1. **MUST: sol1-three L2, the "other two go in 2 ways" block swap (Composition.tsx `Three`, `sw = w(1,'ways')`).**
   All four tokens jump along straight chords at the same moment: Nora k2→k4 and Tess k4→k2 travel the same horizontal line in opposite
   directions, and Ned k3→k5 and Tom k5→k3 cross the same way. At frame ~4211 they pile up in one heap over the lower-left table edge
   (Nora hidden, Ned/Tom/Tess stacked, "2 ways" label overlapped), while both bands redraw from zero.
   This motion is the whole explanation of "2 ways", and a kid can't see two blocks trading places in it.
   Fix: move each couple as a BLOCK along the ring, not along chords.
   Add an angle-tween option to `Tok`, a stop `{k, r}` interpolated in angle and radius, not x/y.
   The violet pair (Nora, Ned) travels clockwise from chairs 2–3 to 4–5 on an outer radius r = 400.
   The orange pair (Tess, Tom) travels counter-clockwise from 4–5 to 2–3 on r = 290. Each token goes out to its radius and back in at the end.
   Spread the move over ~24 frames, not 14, so the two blocks visibly pass each other.
   Keep each band attached to its block: draw the violet/orange Arc at the moving block's current angle, or fade the bands out at
   `sw - 4` and back in at the new chairs at `sw + 24`. Don't redraw them from zero mid-move.
   Optional: a small "⇄" between the two blocks during the move.
   Also the scene start (frame 4 of `Three`): Tess k2→k4 cuts straight across under the table while Nora/Ned shift. Route Tess along the
   outer radius (r = 400, counter-clockwise via k3) with the same helper.

2. **MUST: traps L4 (Choice D, 40): no "where from".** The screen shows only "3 glued blocks / only 1 way around", so a kid can't see how
   that gives 40. Change narration traps L4 to:
   "Choice D, forty, is what you'd get if the glued blocks had one way around: eight, not sixteen."
   (≤ 100 chars, regenerate this line with tts.py).
   On screen, keep "3 glued blocks" (y 340) and "only 1 way around" (y 440). Add `EqSplit` at x 100, y 540, red: `8` at "eight",
   `\text{, not } 16` at "sixteen".
   Then add, at x 100, y 640, size 56: `120 - 144 + 72 - 8 = 40` at "sixteen" + 10 (supporting row, ends well before x 1880 and clear of the
   mini table at x ≥ 1340).

3. **NICE: variant-answer L2, "Two couples: twenty-four."** It sounds like "both couples glued", which is the NEXT line, so the kid hears the
   same thing twice with different numbers. Reword to: "One couple glued: four things, six ways, times two flips is twelve. Two couples
   to pick, so subtract twenty-four." (caption ≤ 2 lines: check; or split into two lines). Screen unchanged (`2 × 12 = 24`, "−24").

4. **NICE: sol1-one, start of L5 (`Tom [2]→[5]`, `Tess [5]→[2]` at `L4 + 4`).** The two orange tokens swap straight through the table centre
   and meet at (560,470) mid-move. The swap does nothing: the two-couple example (Ivy–Ian k0–k1, Nora–Ned k3–k4) is valid without it.
   It also pulls the eye away from the violet band appearing on "two couples".
   Fix: drop both extra stops. Then make `Two`'s `Seat` list start from Tom k2 / Tess k5, so scene `Two` doesn't jump.
   Or keep the swap but do it at the `Two` scene start along the outer radius.

5. **NICE: sol2-cases L7 ("in 2 orders": `Tess [3]→[5]`, `Tom [5]→[3]`).** The two orange tokens cut across the lower-left table on the same
   chord and overlap each other (frame ~6465), passing close over Nora at k4.
   Fix: with the item-1 helper, Tess goes counter-clockwise 3→4→5 on r = 400 and Tom goes clockwise 5→4→3 on r = 290. Duration ~20 frames.
   The other one-token moves are fine as they are: the Ian/Nora trade in sol1-one L1, Ian's jump to the mirror chair in sol2 L8 (a straight
   horizontal slide reads as a reflection), and the adjacent-chair steps in asked and variant-answer.

6. **NICE: variant-answer L5, `Badge x={1700} y={740}`.** Its top (y 620) overlaps the ledger `Card` bottom (y 650) by ~30 px.
   Fix: shrink the ledger card `h={520}` to `h={480}` (the "= 8" row ends at ~y 610, check), or drop the Badge: the 84 px green "= 8" in the
   ledger is already the answer beat.

7. **NICE: sol2-cases L9 takeaway.** "small table: cases on" and "one partner's chair" are two separate pills (y 650 / 740), so they read as two
   claims. Make it one soft chip with two lines (`whiteSpace: normal`, width ~760, 50 px), or one chip "small table → cases on one chair".

8. **NICE: near-twin wording (2026-11-30-four-couples-apart).** sol1-one L1 "Glue them into one block." is word-for-word that video's line.
   sol1-three L3 "...got subtracted three times, then added back three times" is nearly the same as its sol1-three line.
   Suggested: sol1-one L1 "...Say Ivy and Ian sit together. Glue them, so they move as one block."
   sol1-three L3 "Those sixteen all-glued cases: minus one three times, then plus one three times." (the screen already shows −1 −1 −1 / +1 +1 +1).
   The visuals are clearly different (round table vs row): fine.

## Fixed
1. done: sol1-three swap now moves each couple as a block along the ring (new `{k, bump}` Tok places + `ArcM` bands that ride with the blocks; violet outside, orange inside, 24 frames); Tess's start move routed on the outer ring too. Checked on mid frames.
2. done: traps D line reworded ("eight, not sixteen"), on-screen `8, not 16` + `120 - 144 + 72 - 8 = 40`; verify.py updated and passes.
3. done: variant-answer L2 reworded ("Two couples to pick, so subtract twenty-four").
4. done: sol1-one Tom/Tess swap dropped; `Two` seats start from Tom k2 / Tess k5.
5. done: sol2 L7 Tess outer / Tom inner ring paths, 22 frames.
6. done: Badge dropped (ledger "= 8" is the answer beat).
7. done: one two-line soft chip for "small table: cases on one partner's chair".
8. done: sol1-one L1 and sol1-three L3 reworded; word cues updated (minus/plus).
Voice check all lines match, name_check ok, words.json regenerated, meta chapter "5:10 Recap" updated, duration 5:22.
