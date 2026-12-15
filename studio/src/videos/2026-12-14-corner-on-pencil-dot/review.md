# Review: 2026-12-14-corner-on-pencil-dot (Opus, independent)

Verdict: **FIXES 3 MUST + 2 NICE**. The maths is correct. Re-solved blind: BE = 21/8, EM = 75/8, the perimeter of BEM is 21, the scale is 8/7, so the answer is 24. The tangent-length route also gives 24. Variant: BE = 9/2, EM = 15/2, scale 4/3, MG = 10, AG = 8. verify.py passes.

Off-scale check after the baseline move to y = 780: the move shifts every point by the same amount, so the proportions don't change. Measured on the stills:
- Pre-pause figure: AG = 8.24, MG = 8.77, AMG perimeter 20.0 (nearest choice 21, not 24).
- Variant pre-pause: MG = 8.97 (nearest 9, not 10).
- Thumb: uses MAIN_PRE, so the same numbers.
- `U()`, ARC and `fixPx(…, 780)` are all consistent with the new baseline. Nothing sits below y ≈ 860.

Other checks that pass:
- The intro lasts 6.6 s, and the full question card and its chips are up at 6.6 s.
- Total length is 5:49. Every chapter lasts at least 10 s.
- The title is 57 characters, and the thumb hook shares no word with it.
- Captions stay within 2 lines, and the pause cards show the figure.

## Fix list

1. **MUST: question / asked / try1, variant / try2 and Thumb. The side "12" labels sit on the wrong segments before the pause.**
   - `Composition.tsx` l.437 puts AB's "12" at x = 700 (main) or 820 (variant). That is the middle of **MB**, so it reads "MB = 12", but MB is 9 (main) or 6 (variant).
   - l.438 puts AD's "12" at (205, 600). That is beside segment **AG**: G is at y = 319 in the main figure and 407 in the variant, and A is at 780. So it reads "AG = 12", and AG is a side of the triangle being asked about.
   - The Thumb has the same problem: l.1128 puts "12" at `X([0, 5])`, next to the green AG edge.
   - Fix: remove both side labels from the pre-pause and variant figures. Put a single "12" (≥ 56 px, `#333`) centred above the dashed top edge DC at (596, 66), the way the bank figure labels it. It stays clear of the chapter chip and of the "C" label at x ≈ 970. In `Thumb`, move the "12" text to `X([6, 12])` with y − 26 (above the dashed top edge).
   - Leave the "3" under AM as it is. Re-check the question-L1 highlight "side 12", which still matches.

2. **MUST: sol1-angles L4. The rule as spoken is false.**
   - Now: "Both triangles have a square corner, so they're the same shape." Any two right triangles have a square corner. It is the matching angle from L3 that makes them the same shape.
   - New line (re-voice): "Each has a square corner, plus that matching angle. So they're the same shape, and A M matches B E."
   - If that line runs too long, split it into two lines: "Each has a square corner, plus that matching angle." / "So they're the same shape, and A M matches B E." Visuals are unchanged.

3. **MUST: variant-answer L6. AG = 8 appears with no "where from".**
   - The scene only ever derives MG = 10. "Its sides come out six, eight and ten" then puts 8 on AG with no reason given.
   - Replace L6 with two lines (re-voice):
     - "And A G is six times four over three, which is eight." Screen: row `AG = 6 \times \dfrac{4}{3} = 8` at (550, 300), and the "8" label on AG at this line.
     - "Six, eight and ten add to twenty-four, twice the side again!" Screen: the existing row `6 + 8 + 10 = 24` and the "= 2 × 12" pill, moved down one row (y + 60). Check that they stay above y ≈ 860.

4. **NICE: near-twin `2026-12-14-fold-a-onto-m`. Copied wording.**
   - sol1-crease L1 ("Welcome back! Every point on the crease stays put, so it's just as far from C as from M.") nearly repeats the twin's sol1-crease L1 ("Welcome back! Every point on the crease is just as far from A as from M."). Reword to: "Welcome back! The crease is a mirror, so each crease point is equally far from C and M."
   - The sign-off has the same shape as the twin's ("Fold a scrap of paper tonight…" vs "Fold a sticky note's corner … tonight"). Reword to: "Grab any paper square, and go hunting for the hidden circle. Until the next fold!" The SignOff text stays the same.
   - Visuals are already distinct: the twin is about area and overhang, with grid steps.

5. **NICE: sol2 L3. The purple radius "12" right of BC, at about (994, 442), sits beside EC only.**
   - E is at y = 633, so the label can read as "EC = 12".
   - Fix: draw a thin purple bracket at x = 985 from y = 108 to y = 780 (ticks at both ends, i.e. all of CB) and keep the "12" at its middle. Or drop this label, since CT already carries "12" on the dashed radius.

## Fixed
1. done: side labels removed; single "12" above the dashed top edge DC (question/asked/try1/variant/try2); Thumb "12" moved above the top edge (frame shifted down 16 px so it is not clipped).
2. done: sol1-angles L4 re-voiced ("Each has a square corner, plus that matching angle. So they're the same shape, and A M matches B E.").
3. done: variant-answer L6 split into AG = 6 x 4/3 = 8 and the 6+8+10 = 24 line; rows respaced, pill at y 805.
4. done: sol1-crease L1 and the recap sign-off line reworded.
5. done: thin purple bracket at x 1045-1060 from C to B in sol2 L3, "12" kept at its middle.
