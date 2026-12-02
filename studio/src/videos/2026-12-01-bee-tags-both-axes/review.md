# Review: 2026-12-01-bee-tags-both-axes

Verdict: **FIXES 0 MUST + 4 NICE** (math correct, no leaks, packaging OK).

## Checks passed
- **Math**: re-solved blind (reflect A to (−4, 7), B to (5, −5), so 9 across and 12 down, which gives 15; the line crosses the y-axis at 5/3 and the x-axis at 5/4,
  in the right order). `verify.py` passes (brute-force minimum 15.000, variant 13). Solution 2 (A″(−4, −7) → B: 9, 12, 15) is correct. Each trap story is true
  as spoken: 7 − (−5) = 12; (0, 7)→B′ is 5 across and 12 down, so 13, and the lost leg is 4; 4+7+5+5 = 21 = the grid walk; 16 > 15; corner √65 + √50 ≈ 15.13.
  Variant (−2, 7)→(3, −5) is 5 and 12, so 13. Every wrong choice (12, 13, 16, 21) is explained.
- **No leaks**: the intro, question, asked and try1 scenes show only the grey sample path (≈ 20.1, nearest choice 21), with no lengths and no reflected points.
  `√225 = ?` holds until "Fifteen!". The 15 chip goes green and the ✓ appears on that line, with the chime at the end of the line. The main choice row is hidden from the variant on. `√169 = ?` holds until "Thirteen!".
- **Word timing** (whisper words.json): the labels −4, 5, 9, 7, −5, 12, the KaTeX parts and the trap chips all land on their spoken words in the current stills.
  Nothing shows up before it is said, apart from the question card itself.
- **Packaging**: intro 6.5 s; the card and the 5 choices are up at about 7 s. The hook is a real-world setup that names no method or size and is distinct in hooks.txt. Title is 54 chars,
  hook first, ends "| AMC 8 Geometry", no answer. Thumb "How Far to Fly?" shares no word with the title, reads at phone size and shows no answer or mirror points.
  The description follows §7 with "(Level 5 of 5)". 7 chapters, each ≥ 10 s (shortest: variant 23 s). pinned_comment present; length 5:35.
- Captions are at most 2 lines everywhere; no text sits below y ≈ 860 on the stage.

## Fixes
1. **NICE**: the **"y" axis label collides** with horizontal things on the y = 7 row in the wide view: the A↔A′ dashed connector (sol1-mirror L2–L6),
   the (−4, 7) connector (sol2 L2–L5), the (−2, 7) connector (variant-answer) and the red "slid A" arrow plus the (0, 7) dot (traps L3–L4).
   In the WIDE view, `Y(7.3)` is about 118 and the y = 7 row is at 132, so the label (48 px, centred at ye + 4) sits on the row. Fix: give `Plane` an optional label
   offset and, in WIDE scenes, draw the "y" at `x = x0 + 40, y = ye − 26` (above the arrow tip; it clears the chapter pill, which ends near x 524).
2. **NICE**: the **horizontal-leg labels sit right on the purple y-axis**, because the leg's midpoint is at x = 0.5:
   - sol1-length "9" (line ~616, `(C0[0] + Bp[0]) / 2`)
   - sol2 "9" (line ~689)
   - traps L2 grey "9" (line ~757)
   - variant-answer "5" (line ~900)

   Fix: move each to `x = g(2, 0)[0]` (for the variant, `g(1.8, 0)[0]`), keeping the same y.
3. **NICE**: traps L4 (13): the voice says "five across and twelve down", but the 12 leg is never drawn. It would lie on the y-axis, so only a floating blue
   "12" shows. Add `<Path pts={[[C13[0] - 14, C13[1]], [C13[0] - 14, g(0, -5)[1]]]} prog={ease(f, wd(scene, 3, 'twelve'), 16)} color={BLU} w={6} dash="10 8" />`
   next to the existing blue "5" leg (line ~768), and keep the "12" label to its left.
4. **NICE**: `EqSplit` rows show a doubled gap before "+" (`9²  + 12² = 81  + 144`, and the same in `5²  + 12² = 25  + 144`). Tighten the joint spacing
   between the parts, e.g. drop the leading space or give the "+ …" parts a negative left margin of about 12 px. This is cosmetic only.

(Optional, not counted: the title ending "…: Shortest Path? | AMC 8 Geometry" is the same as 2026-11-29-ant-box-far-corner's. That is fine for search, but
"Bee Must Tag Both Axes: Shortest Flight? | AMC 8 Geometry" (57) would vary it, and the description line 3 already carries "shortest path touching both axes".)

## Fixed
1. done: `Plane` got a `hi` prop; the "y" label sits above the arrow tip in the WIDE scenes.
2. done: the horizontal-leg labels (sol1 9, sol2 9, traps 9 and 5, variant 5) moved off the purple y-axis to x = g(2, 0) / g(1.8, 0).
3. done: traps L4 now draws the dashed blue 12 leg, keyed to 'twelve'.
4. done: EqSplit gap tightened (gap 2, plus 12 px after a part that ends in "=").
Title tweak (optional): skipped.
