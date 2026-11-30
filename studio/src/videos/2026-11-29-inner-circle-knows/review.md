# Review: 2026-11-29-inner-circle-knows (independent, fresh context)

Verdict: **FIXES: 4 MUST + 10 NICE.** No math error.

Math, re-solved blind: the tangent pieces give a + b = c + 2r, so c = 23 − 6 = 17. Thales says the circle through the corners has diameter c = 17 (B).
The 8-15-17 triangle checks: r = (8 + 15 − 17)/2 = 3. For the variant, 47 − 10 = 37, which is the real triangle 12-35-37. The sol2 identity
(a+b)² = c² + 4·(r·P/2) = c² + 6P gives c² + 6c − 391 = 0, so c = 17 is the only answer (20 → 658 > 529, 14 → 418 < 529). `verify.py` re-run: ALL OK, and the
off-scale rulers land on 29 / 20 / 29, never 17. Every trap story is either the bank's own note (C, E) or worded as "what you'd get if…" (D, A). "Both
are impossible" is true because c < a + b = 23. Recap rules are exactly true.
Packaging: the intro is 6.5 s, and the question card + A–E row are up at 6.5 s. The try1 pause shows the full question, all 5 choices and the figure. The title is 57 chars, starts with the hook and ends
"| AMC 8 Geometry" with no answer. The thumb "How Wide Around?" shares no key word with the title and shows no answer. The chapter times match timeline.json and the shortest chapter is 16 s.
"(Level 5 of 5)" and pinned_comment are present. Duration is 5:39. The hook doesn't leak and isn't in hooks.txt for any other video. No rotated-copy rectangle.

## Fix list

1. **MUST: sol1-diameter L2–L3, the "half the circle" arc can't be seen.** `Base outerFrom={wf(scene,0,'big')}` thickens the whole
   outer circle to 11 px violet, then `ARC_UP` is drawn in the same violet at 16 px. In the stills, the whole circle looks highlighted, so "the long side
   cuts off exactly half the circle" has no visual. Fix: draw the arc in amber: `<Pa d={ARC_UP} col={AMB} w={16} …/>`. Make the
   `180°` / `half the circle` Tx labels `AMB`, and set the EqSplit `lastColor={AMB}` so the 180° matches. Optionally pass `outerW={4}` and no `outerFrom`
   in this scene so that the rest of the circle stays thin.

2. **MUST: sol2, the tilted square's area is never explained (kid jump).** L4 "So the long side squared, plus six times the perimeter…" is the first time
   "long side squared" appears. Nothing says that the hole's side IS the long side, or that big square = hole + 4 triangles. Fix: insert a new
   line after sol2 L2 (after "…five hundred twenty-nine."):
   `"Each side of the tilted square is a long side of a triangle. So its area is the long side squared."`
   On screen: a Tx "long side" along the PW[0]→PW[1] edge (outside the edge, VIO, 48 px), "(long side)²" centred in the hole at SQC (VIO, 52 px), and
   at L4 a row "529 = (long side)² + 4 triangles" before the existing equation (or put it in the chip slot at y = 320 and move the perimeter chip to y = 410).
   Don't word it as "The hole in the middle is a tilted square, N on each side": that is the near-relative's line.

3. **MUST: sol2 L4 (caption "Each slice is 1/2 × 3 × its base. 4 triangles make 6 times the perimeter."), jump from one slice to 6 × perimeter.**
   It never says that the three bases make the perimeter, or that one triangle = 3/2 × perimeter. Split it into two lines:
   `"Each slice is one over two, times three, times its base. The three bases make the whole perimeter."`
   `"So one triangle is three over two times the perimeter. Four triangles make six times the perimeter."`
   (update the `captions` overrides to "Each slice is 1/2 × 3 × its base. The 3 bases make the whole perimeter." / "So 1 triangle is 3/2 × the
   perimeter. 4 triangles make 6 times the perimeter."). On screen: slice row at y = 170, a new row `1 \text{ triangle} = \dfrac{3}{2} \times \text{perimeter}`
   at y = 290 (on "three over two"), and the "4 triangles" row moved to y = 410. The single triangle's top is at y = 480, so it still clears.

4. **MUST: sol2 L3–L4, the three "3" height labels collide.** The label for the radius to the hypotenuse, `[1086,572]` anchor end, sits on top of the
   label for the radius to the left leg, `[1045,612]`. In the stills they read as a stacked "3/3" over the slice lines. Fix: move the hypotenuse-radius label to the
   other side of its radius: `<Tx p={[1150, 618]} t="3" anchor="start" …/>`. That spot sits between the f3 radius and the i2→b2 slice line, clear of the hypotenuse
   (y ≈ 565 at x = 1150). Re-check it with a still at sol2 L3 end.

5. **NICE: sol2 L2, "23² = 529" is on screen for only ~1 s.** "529" is spoken at frame 203 of the 223-frame line, and the row ends at L2 (`end={L2}`).
   529 is the target the whole method tests against. Keep it in a corner for the rest of the scene: e.g. a small `Tx` "area 529" under the big square at
   (396, 830), from `wf(scene,1,'five')`.

6. **NICE: sol2 L6, the "40" has no "where from" on screen.** The chip "perimeter = 23 + long side" ends at L5, just as "six times forty" is said. Keep the
   chip through L6 (`end={L6}`), moved to y = 560, and add "= 23 + 17 = 40" to it on "forty". Also, in L7, put the checks behind "goes over / falls short"
   under the tags as small rows: `20² + 6 × 43 = 658` and `14² + 6 × 37 = 418` (≥ 48 px), so the kid can see it instead of taking it on trust.

7. **NICE: try1 / try2 pause, the figure is tiny and has lost its givens.** At `P_TRY` (scale 0.52) the figure has no "3", no "a + b = 23", no
   "diameter = ?" and no "not to scale" tag. The question card carries the data, so this isn't blocking. Add the three Tx labels (as in `Question`) inside
   the `Fig pos={P_TRY}`, and a `Label` "not to scale" at (260, 790), 48 px, MUT. Do the same in Pause2 with 5 / 47.

8. **NICE: question L3 / variant L1, the "3" (and "5") radius label sits on the left leg and the corner mark** (`[236,608]`). Move it into the open
   triangle area right of the circle: draw the radius `Ip → [331.6, 554.2]` (horizontal, to the right) and put `Tx p={[362, 600]} t="r = 3" anchor="start"`.
   The hypotenuse is at y ≈ 515 there, so it fits.

9. **NICE: thumbnail, the green "3" overlaps the triangle's left leg and right-angle mark.** Move the `<text>` to x = 266, y = 580 (circle centre)
   or put "r = 3" just right of the inner circle (x = 340, y = 600, anchor start) so it reads cleanly at phone size.

10. **NICE: double gaps in split rows** ("23−  3", "3+  x", "47−  10", "8+  15−  17"). These come from EqSplit's `gap: 12` plus a trailing `\;`. Drop the `\;` from
    the parts (sol1-pieces L4 rows, the reveal rows, the trap cards and the variant answer), or set `gap: 0` and keep the `\;`.

11. **NICE: near-relative wording overlap (2026-11-19-two-circles-right-triangle).** The visual routes differ (inscribed angle, test the choices), but two lines echo it:
    sol2 L1 "Fit four copies of the triangle around a tilted square" (twin: "Fit four copies of the triangle inside it") and sol1-corner L3
    "make a little square, three by three" (twin: "make a little square, four by four"). Reword them: L1 → "Here's another way: test the choices. Arrange four
    copies of the triangle in a big square, with a tilted square left in the middle." L3 → "So at the square corner, two radii and the legs box in a
    three-by-three square." The four-copies picture itself is shared with the twin's Solution 2. That is acceptable because it's used differently here.
    The swing-in animation (triangles rotating about the centre cross the square and each other mid-turn, as seen at the end of L1) could become a fade-in
    at each final spot, which would also look less like the twin's spin beat.

12. **NICE: recap L1 card reads "legs = long side + small circle's diameter".** "legs" alone isn't an amount. Change the first Label to "leg + leg".

13. **NICE: query test, "hypotenuse" is missing.** A parent may type "right triangle incircle circumcircle hypotenuse". Add it to description line 4:
    "…solved with equal tangent pieces, the inscribed angle rule (the hypotenuse is a diameter) and testing the choices with areas (Level 5 of 5)."
    The description stays answer-free, and the method belongs on that line. Also add the missing final period.

14. **NICE: sol1-corner, the corner square is small** (~72 px at P_BIG), so the three right-angle marks and the shaded 3×3 square crowd together. Optionally, zoom
    the figure on L2–L4 (e.g. `{s: 1.6, tx: -120, ty: -380}` keeps C at about (200, 612)) and then return to P_BIG for sol1-pieces.

## Fixed
1. done: sol1-diameter arc, 180° and "half the circle" in amber, EqSplit lastColor AMB, outer circle thin (outerW 1).
2. done: new sol2 L2 "Each side of the tilted square is a long side of a triangle. So its area is the long side squared." with "long side" tag + highlighted edge, "(long side)²" in the hole; the equation row "529 = (long side)² + 4 triangles" added before the existing one.
3. done: split into two lines (bases make the perimeter; 1 triangle = 3/2 × perimeter, 4 triangles = 6 × perimeter), captions overridden, rows at y 150/280/415, single triangle shifted down 70.
4. done: hypotenuse-radius "3" moved to [1150,618] anchor start.
5. done: "area 529" kept beside the big square through the scene (from "five").
6. done: perimeter chip repeated at y 560 through L7 with "= 23 + 17 = 40"; check rows 20² + 6×43 = 658 and 14² + 6×37 = 418 under the tags.
7. done: try1/try2 figures carry a + b, r, diameter = ? and "not to scale" (the r label sits under a + b to avoid the thin triangle).
8. done: radius drawn to the right, "r = 3" / "r = 5" label in the open triangle (question, variant, pauses).
9. done: thumb "3" moved to the circle centre.
10. done: trailing `\;` removed from the split rows.
11. done: both near-twin lines reworded (sol2 L0 "Four triangle copies in a big square leave a tilted square."; corner L2 "…two radii and the legs box in a three-by-three square.", caption "3-by-3"); the triangles now fade in at their final spot, no swing-in; twin untouched.
12. done: recap label "leg + leg".
13. done: "(the hypotenuse is a diameter)" and the final period in the description.
14. skipped: zooming the corner figure would put the big circle behind the right-hand chips.
Duration 356.0 s (5:56); chapters re-copied into meta.json. tts --check: all lines match; name_check ok; words.json regenerated (51 lines); no text size < 48.
