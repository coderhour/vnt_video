# Review: 2026-12-14-three-arcs-leaves (Opus, independent)

Math: re-solved blind. Leaf = 2 × (quarter disk − right triangle) = 2(9π − 18) = 18π − 36; two leaves = 36π − 72 ≈ 41.1 (D).
Square-cover route: 9π + 9π = 36 + leaf ✓. Variant (side 8): 16π + 16π − 64 = 32π − 64 ≈ 36.5 ✓. verify.py: ALL CHECKS PASS.
Traps true as spoken: A = one of four segment pieces ✓, C = one leaf ✓, B = 72 − 18π = rectangle minus half disk ✓,
E = 4 × 9π − 36 ≈ 77.1 > 72 ✓.
Off-scale: accepted (cannot be drawn off-scale). Pre-pause (intro, question, asked, try1) shows only the figure, labels 12 / 6,
the centre dot + corner dots in asked (named by the question). No grid, ticks, radii, split line, chord or area labels. ✓
Leaks: none. "= 36π − 72" only on the reveal line (own caption), chime at line end; D ✓ / ≈ 41 after it. Variant answer only on
variant-answer L4. Packaging: intro 6.3 s, card + choices by ~6.8 s; title 58 chars, hook first, no answer; thumb "Two Leaves,
How Big?" shares no word with the title, readable at phone size, no answer; description per §7 with "(Level 5 of 5)", chapters
0:00 / 1:09 / 2:18 / 3:22 / 3:56 / 4:47 match timeline (all ≥ 10 s); pinned_comment present; duration 5:07. Hook + name (Nina)
distinct in hooks.txt. Near-twins (half-circle-petals, obtuse-lens): no copied scenes or lines; order, figure, palette and
"leaf" naming differ. Builder's un-rendered leaf-overlay edit: irrelevant for app-first (stills are from source and look right).

## Fixes

1. **MUST — sol2-pieces L6 ("The upper piece belongs to the half circle… straight left and straight up.") + L7.**
   The half-circle proof for the upper piece is invisible: the amber right-angle mark and amber "90°" start at `wf(scene,5,'up')+10`
   (frame 879) and end at `L(6)` (frame 897), so they show for ~0.3 s; the amber slice tint, amber radii and red triangle at H
   also vanish exactly when L7 says "Same slice, same triangle!". Fix in `Composition.tsx` (sol2-pieces): change `end={L(6)}`
   to `end={L(7)}` on the `m.lq` AMB fill, the `m.triH` RED fill, both amber `Seg`s from (6,0), the H `RightAngle` and the amber
   `90°` `Label` (line ~509); start the H `RightAngle` and amber `90°` at `wf(scene, 5, 'left')` instead of `'up') + 12`.
   While the amber slice shows (L6–L7), drop the upper piece's VIO fill to `op={0.12}` so it doesn't mix into grey-brown mud.

2. **MUST — sol2-tips L1/L2 ("…six from both centers…", "The top middle point is six from both centers too").**
   The zoomed square shows no centres: the 6-long dashed segments lie on the square's own sides (invisible), and nothing marks
   the top-left corner or the bottom-right corner (= the half circle's centre) as centres. Fix in `Tips`: add
   `<Dot v={v} x={0} y={6} start={t1} color={VIO} r={12} />` and `<Dot v={v} x={6} y={0} start={t1} color={AMB} r={12} />`;
   draw the four `Seg`s solid and coloured (`dash="none" sw={6}`): (0,0)→(0,6) and (6,6)→(0,6) in VIO, (0,0)→(6,0) and
   (6,6)→(6,0) in AMB; add `<Label x={840} y={200} center={false} start={t1} end={cut} color={INK}>dots = centers</Label>`
   (48 px). Also keep the dimmed right half of the rectangle (the `Dim`/ghost used in sol1-square) so "bottom left corner" and
   "top middle" read in context (in this zoom the top middle looks like a top-right corner).

3. **MUST — recap L1 + card: rule not exactly true.** "A piece of a circle cut off by a straight line is a slice minus a
   triangle" is false for the bigger piece (that one is slice PLUS triangle). New line: "The big idea: the smaller piece a
   straight line cuts off a circle is a slice minus a triangle." Card title "A piece cut off by a chord" → "The small piece cut
   off by a straight line". Re-run `tts.py --check` (one line), re-copy chapter times (Recap may shift).

4. **NICE — split-coloured results.** `EqSplit` colours only the last part, so reveals read "= 36π −72" (black 36π, green −72,
   odd gap): sol1-total L2, sol2-pieces L5 "9π −18", variant-answer L3/L4 "16π +16π −64", "= 32π −64". Once the last part is
   in, render the whole row as one KaTeX string (`= 36\pi - 72`) in the result colour (or apply `lastColor` to all parts).

5. **NICE — traps L3 (choice B).** The story says what it is but not why it's wrong. Reword: "Choice B: seventy-two minus
   eighteen pi. That's the two corners outside the half circle, not the leaves." (true fact; corners already shaded red).
   Add label "the corners, not the leaves" (56 px, y = 420) in the B card. Re-voice one line.

6. **NICE — variant-answer L1.** "Each quarter circle … sixteen pi" but only the purple 16π chip shows during L1; the amber one
   appears in L2. Start both chips at `wf(scene, 0, 'sixteen')`.

7. **NICE — sol1-cover L1.** Only one direction is animated (purple alone → "empty corner" bottom-right, then orange fills).
   The line says EACH quarter circle misses a corner: also show orange alone with an "empty corner" label at the top-left
   (above the square, y ≈ Y(v,6) − 70, 48 px) before both tints return and "No gaps!" pops.

## Fixed
1. sol2-pieces amber half-circle proof (slice, triangle, radii, 90°) now stays through L7; upper VIO fill dimmed while shown: done
2. sol2-tips centres: coloured dots, solid VIO/AMB 6-segments, "dots = centers", faint right half kept: done
3. recap rule reworded ("the smaller piece a straight line cuts off a circle…") + card title; voice re-checked, chapters 3:57 / 4:48 in meta: done
4. split-coloured results: EqSplit joins the row into one KaTeX string in the result colour once the last part is in: done
5. traps B reworded ("the corners outside the half circle, not the leaves") + label "the corners, not the leaves": done
6. variant-answer both 16π chips start together: done
7. sol1-cover: orange alone with "empty corner" top-left before both tints return: done
