# Review: 2026-12-14-incircle-missing-leg (Opus, independent)

**Verdict: FIXES 2 MUST + 8 NICE.** The math is correct. Re-solved blind: the tangent pieces are 3 / 5 / x, and (x+3)² + 64 = (x+5)²
gives x = 12 and AC = 15 (8-15-17, r = (8+15−17)/2 = 3). Variant: 7-24-25, r = (7+24−25)/2 = 3, so AC = 24. `verify.py` passes. Every trap
story is true as spoken: 13 → AB 15, 233 ≠ 225; 11 → AB 13, 185 ≠ 169. There is no answer leak before either pause.
Pre-pause measuring: AC measured with BC as the ruler ≈ 9.6, with r ≈ 11.3, with BC+r ≈ 10.0, so none lands nearest 15. The variant
measures ≈ 8.4 / 11.3 (no choices are shown).
Packaging checks pass:
- the question card and the 5 chips are up at 5.8 s, and the intro is 5.8 s;
- the title is 59 chars and has no shared key word with the thumb ("12 Is a Trap");
- the thumb reads at phone size and shows no 15 or 17;
- the chapters match `timeline.json` (shortest is 4:24–4:46 = 22 s), "(Level 5 of 5)" and `pinned_comment` are present, and the duration is 5:35.
In the 13-trap, the ghost 5-12-13 triangle (the frame the builder had not re-viewed) is drawn in the right 5 : 12 shape, and its labels are clear.

1. **MUST: sol2 L4, kid jump.** "Each slice has height three, the radius. So together they make three over two, times the perimeter."
   This skips why: each slice is ½ × its side × 3, and the three sides add up to the perimeter. Split L4 into two lines:
   - L4a: "Each slice is a triangle. Its base is one side, and its height is the radius, three."
     On screen: row `\text{slice} = \dfrac{1}{2} \times \text{side} \times 3` at (880, 330), 56 px.
   - L4b: "Add up all three slices: three over two, times the whole perimeter."
     On screen: the three sides flash one after another (BC, AC, AB in the slice tints), then the row
     `\text{Area} = \dfrac{3}{2} \times \text{perimeter}`.
   (Optional, which also solves item 9: on L4b, slide the three slices apart and lay their bases end to end on one line labelled "perimeter",
   each with its dashed height 3. That is a different picture from the twin's static tinted slices.)
2. **MUST: the to-scale figure is too small, and the labels at C collide** (sol1-square L3 → sol1-pieces, sol1-check, sol2 L4, traps).
   At 30 px/unit, the left "3" sits on the orange ring and touches the "C" label. The bottom "3" is half under the second ring, and the
   three "3"s inside the sol2 slices overlap the dashed radii. Enlarge it to 40 px/unit:
   `const GS = mkG(p_(300, 780), p_(620, 780), p_(300, 180), p_(420, 660), 120);`
   Then re-check that the AC bracket / "15" label at C.x − 175, the "AB"/"17" label, and the trap cards (x ≥ 720) stay clear of B's label (≈ x 650).
   In the same way, enlarge the variant-answer figure to 24 px/unit:
   `const GV = mkG(p_(300, 780), p_(468, 780), p_(300, 204), p_(372, 708), 72);`
   Move the variant border square right by 60 px so it clears the "B" and "4" labels.
3. **NICE: sol1-pieces L1 rule card.** The card says "From one corner", but the voice and the recap say "from any corner". Change the
   card's first line to "From any corner,".
   The rule also has no reason. Optionally add one line after L1: "The line from that corner to the center is a mirror line, so the two pieces match."
   On screen, a dashed line from C to O and the two 3-pieces blinking.
4. **NICE: sol1-border L4, why the border is 64.** Reword it to: "So the border is four times A C, plus four. Pythagoras says it's eight squared, sixty-four."
   The numbers are the same (4, 4, 8, 64), and the row stays `border = 8^2 = 64`.
5. **NICE: traps L5 and L7, the floating red "≠".** It sits alone at x ≈ 1740, next to no number. Replace it with a 4th red row at the
   rows' x, y ≈ 680 (inside the card): `233 \ne 225` (L5) and `185 \ne 169` (L7).
6. **NICE: traps L2 (12-trap).** Both of C's pieces glow orange, including the 3 along BC, which is not part of AC. Keep only the C→T_A piece
   (on AC) orange, and dim the BC piece, so the kid sees exactly 12 + 3 stacked along AC.
7. **NICE: sol1-border L6 reveal.** The confetti is drawn on top of "AC = 15" and the "60", and at the end of the line the 15 is partly
   hidden. Render the confetti behind the equation rows (earlier in the z-order), or start it from the 15 chip.
8. **NICE: variant-answer L2, invisible border strips.** The "AC × 1" strips are 1–2 px hairlines. Draw the band schematic, as in
   sol1 (≈ 16 px thick), so the two strips and the 1 × 1 corner can be seen.
9. **NICE: near-twin `2026-11-29-inner-circle-knows` (same 8-15-17, r = 3).** Its sol2 uses the same picture: three slices from the
   center in green / amber / purple, with amber radii labelled 3. Its sol1-corner wording is close to ours too ("A radius always meets
   the side it touches at a right angle", "box in a three-by-three square"). Use item 1's unfolded-slices visual. Reword sol1-square L3 to
   "The two radii and the legs fence off a tiny square. So both pieces from C are three." (same number: 3).
10. **NICE: recap L3 sign-off.** "Spot a right triangle this week…" echoes this batch's trapezoid-diagonal-corner ("Spot a right angle
    hiding in a shape…"). Use: "Find a right triangle at home this week, and picture the circle tucked inside. Happy puzzling!"

## Fixed
1. done: sol2 L4 split into two lines (slice row 1/2 x side x 3; sides flash BC/AC/AB in slice tints, then Area = 3/2 x perimeter); not the optional unfolded slices.
2. done: GS now 40 px/unit, GV 24 px/unit (variant square moved right, band 30 px); all hardcoded labels re-placed, AB bracket offset 80; mini figure in sol1-border scaled 0.3; trap cards 630 tall.
3. done: card says "From any corner,"; optional mirror-line reason line skipped.
4. done: sol1-border L4 reworded (Pythagoras says it's eight squared, sixty-four).
5. done: floating "!=" replaced by a red 4th row (233 != 225, 185 != 169).
6. done: 12-trap L2 keeps only the C-to-T_A piece orange.
7. done: confetti drawn behind the rows.
8. done: variant-answer strips are now 30 px bands.
9. done: sol1-square L3 reworded (fence off a tiny square).
10. done: recap sign-off reworded.
New duration 10185 frames (5:39); chapters re-copied into meta.json; verify.py unchanged (pre-pause figure not touched).
