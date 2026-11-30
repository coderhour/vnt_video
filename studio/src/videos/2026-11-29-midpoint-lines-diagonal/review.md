# Review: 2026-11-29-midpoint-lines-diagonal (independent, SKILL §8)

Verdict: **FIXES 3 MUST + 5 NICE**. The math is correct.

## Checked and clean
- **Math**: I solved it blind with A(0,0), B(w,0), C(w,h), D(0,h). That gives P = (2w/3, h/3), Q = (w/3, 2h/3) and APQ = wh/6 = 12 (choice index 2).
  `verify.py` passes. The variant is also right: F = (w/3, h), so DQ = 1/4 BD, PQ = 5/12 BD, and 5/12 × 48 = 20.
  The grid method holds: P = (2,1) and Q = (1,2) in box units, block 32, corners 8 + 4 + 8 = 20.
  Every trap story is true as spoken: 18 = 36/2, 16 = 32/2, 9 = 36/4, 8 = one box, and APQ = 1½ boxes.
- **No leaks**: the "12!" and "20!" reveal captions are separate lines after the short pause. The choice row turns green only on the reveal.
  Before the pause the figure has only "Area = 72", so there is no ruler to measure from.
- **Packaging**: the intro is 7.0 s, and the full question card and choices are up at 7 s. The hook is distinct and doesn't leak.
  The title is 60 chars and ends "| AMC 8 Geometry". The thumb "How Much Is Shaded?" shares no word with the title and reads at phone size, with no answer on it.
  The chapters match timeline.json and each is ≥ 10 s. The description has "(Level 5 of 5)", and pinned_comment is present. Duration is 6:07.
- **Text sizes**: I grepped for anything under 48 px and found none. QCard/VCard `sz` defaults to 48, ChoiceRow and Chip are clamped by `Math.max(48, …)`, Tx defaults to 52, and FigSvg `fs` is 52 (not scaled by `s`).
  Captions are ≤ 2 lines everywhere, and nothing on the stage goes below y ≈ 860.
- **Builder notes**:
  - sol2 line 7: I rendered frames 6548–6620. The flying corner triangles never cover the D or A letters, mid-flight or at rest.
  - try1/try2: the countdown ring and digits render correctly at 5, 2 and 1.
  - "32 − 20 = 12" is evenly spaced.

## Fixes

1. **MUST: sol1-p, lines 4–6 (`SolP`, `Win from={L4}`): the stacked equations overlap.**
   Each `\dfrac` row is about 146 px tall at size 60. At y = 150 the "2" under the first row runs into "BC = AD" (y = 275), the third row's "2" runs into the "BC = AD" row, and the "1" of "BP = ½ PD" (y = 495) runs into the "2" above it.
   Fix: use y = 120 for `BE = ½ BC`, 290 for `BC = AD`, 375 for `BE = ½ AD` and 540 for `BP = ½ PD`.
   Move the `Label` "BD: 3 equal parts" to y = 700. Move both chips to y = 770, with "PD = 2 parts" at x = PX + 350; right now the two chips touch.
   Re-check that the chips end above y ≈ 860.

2. **MUST: sol1-area, line 3 (`Chip "same height h"` at y = 330): the chip covers the "2" of `72/2 = 36`.**
   The EqSplit at y = 190 reaches about y = 336.
   Fix: move "same height h" to y = 380 and "shorter base PQ" to y = 470. Both end at L4, before the `area APQ` row at y = 340 appears, so nothing new collides.

3. **MUST: try1 and try2 (`Pause` / `Pause2`): the countdown's "Pause & try it!" header (centred at x = 1665, about x 1444–1890) runs over the right edge of the question card.**
   The QCard and VCard sit at x = 700 with w = 790, so they end at x = 1490.
   Fix: `<QCard x={700} y={140} w={720} />` and `<VCard x={700} y={140} w={720} />`. That ends the cards at 1420. The QCard still clears the ChoiceRow at y = 700, which is about 7 lines.

4. **NICE: packaging, title.** "Midpoints and a Diagonal: Find Triangle APQ" isn't a hook, and "APQ" means nothing in a feed or a search.
   SKILL §7 asks for a number or name from the problem. Suggested: **"Area 72, Two Midpoints: Find the Triangle | AMC 8 Geometry"** (58 chars). It shares no word with the thumb "How Much Is Shaded?", gives no answer, and passes the query test: rectangle, diagonal and midpoint are in the title or description line 1.

5. **NICE: sol2, line 5 ("Same for Q: from A, one across and two up").** Line 3 justified AE's slope with "E = (3, 1½)", but AF's slope (2 up per 1 across) is never shown where it comes from.
   Fix (visual only, no new narration): add a chip `<Chip x={g(1.5, 3)[0] + 60} y={g(1.5, 3)[1] - 90} start={fa5 - 10} end={L(5)} color={VIO} soft size={52}>F = (1½, 3)</Chip>`. Check that it clears the F label and the "72/9 = 8" row.

6. **NICE: sol2, line 7 (`corner()` offsets).** After flying out, the "8" on the left triangle sits on the green block's left edge, and the "4" sits on the block's top edge and the PQ line.
   Fix: cut the offsets to about half (`[25, 40]`, `[45, -30]`, `[-40, -40]`), or nudge each number 20 px further into its triangle, away from the green outline.

7. **NICE: variant, line 1.** "Area = 96" shows twice, once in the figure and once as the right-panel EqSplit at y = 250.
   Fix: drop the right-panel `EqSplit` "Area = 96" and move "E = midpoint of BC" up to y = 250, `DF = ⅓ DC` to y = 360 and "Area of APQ = ?" to y = 540.

8. **NICE: sol1-area, line 5, and variant-answer, line 5 (`Confetti`).** In sol1-area the confetti at (1700, 520) covers the "× 36" and the "18" choice chip.
   Fix: move it to (1600, 180), or start it 10 frames after the green ✓ pop. In variant-answer the confetti only sprays around the "20" badge, which is fine.

## Fixed
1. done: sol1-p equations respaced (120/290/375/540), label 690, chips 750 (PD chip at PX+350); chips clear the caption.
2. done: sol1-area chips moved to y 380 / 470.
3. done: QCard/VCard in try1/try2 now w=720.
4. done: title is "Area 72, Two Midpoints: Find the Triangle | AMC 8 Geometry" (58 chars).
5. done: F = (1½, 3) chip added in sol2 line 5.
6. done: corner() offsets halved.
7. done: variant right-panel "Area = 96" EqSplit removed, rows moved up.
8. done: sol1-area confetti moved to (1600, 180).
