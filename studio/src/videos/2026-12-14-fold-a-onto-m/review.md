# Review: 2026-12-14-fold-a-onto-m (independent, Opus)

Verdict: **FIXES 3 MUST + 3 NICE**. The math is right. I solved it blind: P (0,10), Q (18,4), K (20.4, 7.2), R (18,9),
trapezoid 126, stayed 198, overhang 3·4/2 = 6, total 204. Variant: P (0,15), Q (24,3), 216 / 360, MCR 12-16-20, RK 4,
KQ 3, total 366. `verify.py` passes (ALL OK, brute force 203.94).

The off-scale figure is fine. Intro, question, asked, try1 and the Thumb all draw DM = 4 of 18 (measured from the
stills: 68/310 and 109/487 of the side, so about 4.0 units). With side 18 as the ruler, the shape measures 196.9, nearest 198
(204 is 7.1 away). With the "6" as the ruler it measures ≈ 443. Nothing measures nearest 204. At sol1-crease the
figure morphs to the exact coordinates.

No answer leaks: 204 shows only on sol1-answer L2, with the chime at the line end, and 366 only on variant-answer L6. No
P/Q/R/K label or length appears before the pause. The variant and try2 cards show no fold.

Packaging passes: intro 7.1 s, card and chips up by 7.7 s, length 5:58, chapters ≥ 10 s and matching the description,
"(Level 5 of 5)", pinned comment, title 53 chars, and the thumb hook shares no word with the title. Captions are ≤ 2
lines. Line-end stills at 0.93 looked like late reveals, but at the true line end every result is on screen with its
word.

## Fixes

1. **MUST: sol1-overhang L3, an unexplained step (kid test).** L2 shows teal + orange = 90, then L3 jumps to "same
   shape". The step "in triangle P D M, angle P + teal = 90 too, so angle P = orange" is never said or shown. The
   near-twin corner-on-pencil-dot says it out loud (sol1-angles L3).
   New L3 text (re-voice this line only): `"Triangle P D M's sharp angles also add to ninety. So M C R has the same shape, just bigger."`
   (it still contains "triangle" and "same", so `w(2,'triangle')` / `w(2,'same')` still resolve).
   On screen at "sharp angles": draw a teal arc at P (`<Arc c={pP} a={pD} b={pM} r={48} color={TEAL} />`, from that word to L3),
   and replace the RX chip "same shape" with two chips: `angle P + teal = 90` (y=200, at "sharp") → `so angle P = orange` (y=310,
   at "same"). The existing slide/scale of the P D M copy then lands its P arc on the orange arc. That is the proof.

2. **MUST: sol1-overhang L4, the scale chip and rows collide.** The `× 1½` chip (`Chip x={RX} y={200}` wrapping a 56 px
   `\dfrac`) is shorter than the fraction: the "1" and "2" break through the pill's border. The row
   `6 × 1½ = 9` (y=400) has its denominator "2" touching the numerator "1" of `10 × 1½ = 15` (y=540).
   Fix: drop the Chip wrapper and draw the Tex alone, in orange, at (RX, 170), with an orange rounded rect behind it
   (rx 40, padding 24 px all round, so it is ≥ 160 px tall). Move the rows to y=400 and **y=600**. All rows stay above
   y 860.

3. **MUST: variant-answer L5, two "3"s side by side.** The green BQ "3" (at B.x+24, ≈ (784,758)) and the amber KQ "3"
   (≈ (827,736)) sit next to each other near Q/K/B and read as "33". Fix: give the green BQ label `end={L3}` (from L3 on the
   flap is folded up and BQ is just the dotted old outline). The amber "3" then stands alone.

4. **NICE: sol1-crease L6, the QM segment.** It is drawn solid purple (`<Seg a={m(g.Q)} b={m(g.M)} color={PUR} w={6} …>`),
   so inside the purple flap it looks like another folded edge. Draw it like QA: `color={GRY} w={5} dash="10 9"`. QA and QM then
   read as the two distances being compared.

5. **NICE: recap L1, the "stayed" chip.** At `x={300} y={420}` it sits on the purple flap, not on the blue-grey part that
   stayed. Move it to `x={548} y={276}` (the blue-grey wedge right of M, above edge MK), and check a still.

6. **NICE: sign-off wording.** "Keep creasing!" is nearly the same as 2026-12-01-diagonal-fold-overlap's "Happy creasing!"
   (same paper-folding family). Change recap L2 to "…and spot the overhang. Keep folding!" and set
   `SignOff text="Keep folding!"` (re-voice recap L2).

Near-twins checked (corner-on-pencil-dot, folded-square-corner, diagonal-fold-overlap): no scene or line is copied. The
look is distinct: blue-grey sheet, purple flap, amber overhang, no circles. The only shared idea is the "angles beside a
folded square corner" similarity argument, which the math needs (see item 1).

## Fixed
1. done: overhang L3 re-voiced ("Triangle P D M's sharp angles also add to ninety. So M C R has the same shape, just bigger."), teal arc at P, two chips.
2. done: scale Tex in an orange rounded box (no chip), rows at y=400 / 600.
3. done: green BQ "3" ends at L3; amber "3" stands alone.
4. done: QM drawn grey dashed like QA.
5. done: "stayed" chip moved into the blue-grey wedge (x=500, y=276; 548 touched the sheet's edge).
6. done: recap L2 and SignOff say "Keep folding!".
Voice check all match, words.json rebuilt, chapters in meta description updated, verify.py ALL OK, all 11 sheets read, no FAILED.
