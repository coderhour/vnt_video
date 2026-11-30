# Review: 2026-11-29-tilted-dot-triangle

Verdict: **FIXES: 1 MUST + 6 NICE**. The math is correct. I re-solved it blind: the max legal area is 4 at (0,0),(1,3),(3,1).
The pieces in every case (2½, 3½, 4, sliver 1½) check out, as do 2·area = 9 − g₁g₂, the 5×5 variant (15/2) and all four
trap stories. `verify.py` passes. Duration 5:27; the question card and choices are up at 7.0 s; intro 7 s; chapters all
≥ 10 s; the title is 55 chars with no answer; the thumb hook "No Level Sides?" shares no word with the title; the
pinned_comment is present.

Builder notes checked:
- sol2 split (L5 "…upright or level side." / L6 "Not allowed!" / L7 "The smallest legal gaps…" / L8 "9 minus one is 8…
  Same answer!"): the flow is fine. The answer was already revealed in sol1-list L6, so no answer lands after a pause.
  The "Not allowed!" chip lands on its own line.
- Choice row in sol1-list: nothing hints early. The cases show 2½ (not a choice) and 3½ (B, a wrong choice), and C turns
  green only on the spoken "four". The area-4 triangle is drawn as the L4 case with its pieces 1½ + 1½ + 2 = 5. That is
  part of the case list and shows no area, so it's OK.
- Thumb ✗: in the render it sits between the 2nd and 3rd dots of the bottom row with about 15 px clear on each side. It
  doesn't overlap them (see NICE 6 for the real weakness).

## Fixes

1. **MUST: sol2 L3, kid jump (the formula comes from nowhere).** The rectangles appear and the voice jumps straight to
   "twice the area is 9, minus the 2 gaps multiplied". The two in-between steps (doubled pieces = 9 + gap₁×gap₂, then
   18 minus that) are neither said nor shown (SKILL §6: "never skip a step the voice skips over"). Split L3 into two lines:
   - L3a: "Double each cut-off piece into a rectangle. They cover the box, plus this corner patch twice."
     Show the three rectangles (as now); on "twice", flash the gap₁ × gap₂ patch (as now). New row at (1000, 330):
     `2 \times \text{pieces} = 9 + \text{gap}_1 \times \text{gap}_2`. Numbers: 2 (as "double"), 9.
   - L3b: "The box is nine, so twice the triangle is eighteen, minus all that: nine, minus the two gaps multiplied."
     Row at (1000, 430): `2 \times \text{area} = 18 - (9 + \text{gap}_1\times\text{gap}_2)`, then the existing
     `2 \times \text{area} = 9 - \text{gap}_1 \times \text{gap}_2` row at (1000, 530). Numbers: 18, 9.
   - Move the L4 rows (`gap = 0`, `2 × area = 9`, `area = 4½`) down, or clear the two new rows at L4 so that the result
     row stays at y = 330 (cheapest: at L4 fade out the 2×pieces and 18 rows and slide the final formula row up to 330).
     The cost is about 8 s (5:27 → about 5:35).

2. **NICE: sol1-corner L2, the rule needs its reason.** "Every wall needs a corner touching it" is only true because the
   box hugs the triangle. Reword L2: "The box hugs the triangle, so every wall touches a corner. So one corner touches 2
   walls: a box corner!" The visuals stay the same.

3. **NICE: sol1-box L4, crowded rows.** `triangle ≤ ½ × box` (y = 500) and `½ × 6 = 3` (y = 620) touch: the `\dfrac`
   numerator of the lower row meets the upper row's denominator. Move the rows to y = 330 / 410 / 500 / 640, and put the
   "3 at most" chip at y = 770 (it stays above 860).

4. **NICE: sol1-list right column, tight stacking.** Each case label ("top 1, right 2" at y = 408, "top 1, right 1" at
   y = 606) touches the `\dfrac` denominator of the row above, and "top 2, right 2" (y = 212) touches the choice row's
   bottom (about y = 200). Shift each label 12 px down (224 / 420 / 618) and each EqSplit row 8 px down. Alternatively,
   set the case rows at size 52 (digits stay ≥ 48).

5. **NICE: captions mix "one" with digits.** These captions show a spelled "one" next to digits:
   - sol1-list L1: "one or 2 dots … one or 2 up"
   - sol2 L7: "one and one"
   - sol2 L8: "9 minus one is 8"
   - variant-answer L2: "still one and one"

   Add `captions` overrides that use "1" ("1 or 2 dots", "1 and 1", "9 minus 1 is 8").

6. **NICE: thumbnail, the ✗ crosses a lone dashed line.** The dashed grey bottom-row segment isn't a triangle side, so
   "No Level Sides?" reads weakly at phone size. Draw a dashed grey ghost triangle (0,0),(3,0),(2,1) under the green one
   (area 1½, not a choice-adjacent hint, and not area 4), its bottom side dashed red, with the ✗ kept on that side's
   midpoint (x = 330, y = 505 in the svg; it already clears the dots by about 15 px each side). The green example stays.

7. **NICE: sign-off phrase repeats.** "go hunting for …" is already the sign-off of `2026-11-29-whole-distance-odds` and
   `2026-11-29-skipped-zero-counts`. Change L3 to "Stretch a rubber band over a peg board, and see how big a tilted
   triangle you can make!" with `SignOff text="Make yours tilt!"`.
   Also, `videos/<slug>/script.md`'s heading still says the old title ("Biggest Tilted Triangle on 16 Dots | AMC 8-Style
   Level 5"). Update it to the meta.json title.

Checked and fine: the hook (real-world setup, no size claim, no method, distinct from hooks.txt); question chips pulse
as read; no box, "half", 9 or 4½ before the pause; the intro example (area 1½) isn't a ruler for 4; every wrong choice
(A, B, D twice, E) is explained, with the D misread worded "what you'd get if"; the variant shows no 15 / 7½ before
variant-answer L2 / L4; the chimes are at line end; captions are ≤ 2 lines; nothing is below y ≈ 860 except the captions;
the description has "(Level 5 of 5)" and 7 chapters; no video.mp4 (app-first, `"mp4": "pending"`).

## Fixed
1. MUST sol2 L3: done. Split into two lines (double the pieces; box 9, twice triangle 18 minus all that), rows `2×pieces = 9 + gap₁×gap₂` and `2×area = 18 − (9 + gap₁×gap₂)` (size 48, so it fits) keyed to words; final formula row moves up to y = 330 at the next line. All later Sol2 line indices shifted.
2. sol1-corner L2 reword: done.
3. sol1-box row spacing (330 / 410 / 500 / 640, chip 770): done.
4. sol1-list labels +12 px and rows +8 px: done.
5. Captions with "1": done (4 lines).
6. Thumb ghost triangle with dashed red bottom side and the ✗: done.
7. Sign-off line and `SignOff text="Make yours tilt!"`, script.md heading: done.
Duration 5:36; meta description chapters re-timed (0:56 / 2:41 / 3:41 / 4:32 / 4:55 / 5:17). TTS check, name_check, verify.py, words.py pass.
