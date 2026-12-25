# Builder brief: 2026-12-25-four-docks-round-pond

Question `amc_practice_amc10_geometry_template:c1-599` (AMC 10, level 4).
Prompt: In the figure, quadrilateral \(ABCD\) is inscribed in a circle with \(AB = BC = CD = 3\) and \(DA = 5\). What is \(AC\)?
Core trick: three equal sides on a circle make an isosceles trapezoid (BC parallel to DA): drop heights, or use Ptolemy with equal diagonals, AC² = 3·3 + 3·5.

Choices A √15, B 3√2, **C 2√6 (correct)**, D √34, E 2√10. Variant: AB = CD = 5, BC = 4, DA = 6 → **AC = 7** (twist: only two opposite sides are equal).
58 lines. `verify.py` asserts every number and prints the pixels below. App-first (`"mp4": "pending"`): scenes + Thumb, do NOT render video.mp4.
Hook pattern: **real-world setup** (four docks on a round pond; paid off in `traps` line 5).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

Title: "3, 3, 3, 5 in a Circle: Find the Diagonal | AMC 10 Geometry" (59). Thumb hook: **"Think it's √34?"**
Pairs considered (title hook → thumb hook):
1. "3, 3, 3, 5 in a Circle: Find the Diagonal" → "Think it's √34?" (chosen)
2. "Four Docks, One Round Pond: How Far Across?" → "Row A to C?"
3. "Three Equal Sides in a Circle: Find AC" → "Turn it first!"
4. "This Diagonal Isn't √34! Find It" → "No square corner!"
5. "Quadrilateral in a Circle: How Long Is AC?" → "3, 3, 3, 5, ?"
Why 1 beats 2: it shows the real problem and carries "circle" and "diagonal", which people search; the pond hides that it is a geometry question.

**Related videos, don't copy their scenes:** `2026-12-25-fold-the-circle-quad` (fold + similar triangles), `2026-12-24-half-circle-window-bars` and
`2026-12-25-square-rim-two-sums` (Ptolemy). "Ptolemy" is said TOL-uh-mee: add a `PRONOUNCE` hint in tts.py only if `--check` or a listen shows a bad take.

## Figure (true to scale)
Maths, flat view (y up): D(0, 0), A(5, 0), B(4, √8), C(1, √8), F(4, 0) under B, G(1, 0) under C. Circle center (2.5, 0.7071), R = 2.598.
A is bottom RIGHT and D bottom LEFT: that is the bank figure turned, not mirrored. Keep it.

*Flat view*, 105 px/unit, circle center (450, 450), radius 272.8:
A (712.5, 524.2), B (607.5, 227.3), C (292.5, 227.3), D (187.5, 524.2), F (607.5, 524.2), G (292.5, 524.2).
*Start view* (the bank's own orientation) = flat view turned **144.2° clockwise** on screen about (450, 450); the circle stays put:
A (193.6, 543.2), B (452.3, 722.8), C (708.0, 538.7), D (619.6, 236.4).
Start view in `intro`, `question`, `asked`, `try1`. `sol1-parallel` line 0 turns it 144.2° counterclockwise as one rigid piece; letters and numbers stay upright.
Flat view from then on (choice of view for `Thumb`: start view).
*Variant view*, 76 px/unit, circle center (450, 450), radius 271.5 (D(0,0), A(6,0), B(5,√24), C(1,√24)):
A (678, 597.4), B (602, 225.1), C (298, 225.1), D (222, 597.4), F (602, 597.4), G (298, 597.4). Use this view from `variant-q` on: it is already flat.

Label slots, flat view: corner letters on radius 320 from the center: A (758, 537), D (142, 537), B (635, 189), C (265, 189).
The 3s outside the circle beside their sides: AB (740, 347), BC (450, 142), CD (160, 347). DA's 5 below the side at (450, 580).
From `sol1-heights` on: F (607, 566), G (292, 566); the pieces 1, 3, 1 below DA at (240, 575), (450, 575), (660, 575); the 5 moves to the panel at that moment.
Start view: letters at radius 320, side numbers at the matching turned slots. Keep AC's "?" on its own white halo near the middle of AC.
Equation panel x ≈ 860–1880. Labels ≥ 48 px. Everything above y ≈ 860.

Colours: AB, BC, CD green #0cc281; DA purple #7b61ff; AC orange, thick; BD blue (only in solution 2); heights dashed dark ink; circle grey. Same colours for these
numbers in equations. Traps #ef4343, correct #21c45d.

## Global rules
- Corners: D and A are 70.5°, B and C 109.5° (variant 78.5° and 101.5°). Never draw a right-angle mark at A, B, C or D, except the red struck ones in `traps`.
  Right-angle marks belong only at F and G. Never print these degrees.
- Never draw or mark the circle's center or a radius.
- No parallel arrows, and no word "parallel" or "trapezoid", before `sol1-parallel` line 1 (there with a "?"; confirmed on line 6).
- No BD before `sol2-rule` line 2. No F, G or heights before `sol1-heights` line 0.
- AC is "?" until `sol1-finish` line 4. 24 not before `sol1-finish` line 2; 2√6 only in the choice row before line 4. No choice highlighted before line 4.
- Show no decimals (AC ≈ 4.9 is close to 5: don't let the picture suggest AC = DA, and never say so).
- "choice C" lights the choice chip, never corner C.
- In the variant show none of 1, 24, 49, 7 before their `variant-a` line. Heights and F, G are not drawn before `variant-a` line 1.
- Every spoken number is on screen at that moment, KaTeX with `\dfrac`.

## Scenes (lines from 0)
1. **intro**. Start view from frame 0: circle filled pale blue as a pond, green rim outside, four small wooden docks at A, B, C, D with letters. No numbers.
   Line 0: docks pulse in turn. Line 1: dashed orange line A to C with a tiny boat sliding part of the way, then "?".
2. **question**. Pond fades to a plain circle. The full prompt card (KaTeX) and choice chips A–E are up from line 0. Line 0: the four corners pulse.
   Line 1: AB, BC, CD light with a 3 each, then DA with 5. Line 2: AC glows with "?". Line 3: name line, nothing new.
3. **asked**. Line 0: the four sides glow, then AC "?". Line 1: the three 3-sides get equal ticks and pulse.
4. **try1**. `<Countdown seconds={5}>`, figure, prompt and choices visible.
5. **sol1-parallel** ("Solution 1: turn it and drop heights"). Line 0: the rigid turn (strong motion beat), DA lands flat. Line 1: arrows on BC and DA, each with "?".
   Line 2: arcs AB and CD thicken green (the short arcs, no other corner on them), panel `AB = CD = 3`, "equal arcs". Line 3: panel "angle on the circle = ½ × its arc".
   Line 4: at C draw the angle between CB and CA; a soft beam goes to arc AB. Line 5: at A the angle between AC and AD; beam to arc CD; then both angles turn
   the same orange with one matching tick, panel `∠BCA = ∠CAD`. Line 6: the zigzag B → C → A → D is traced thick; the "?" vanish, arrows stay, panel `BC ∥ DA`.
6. **sol1-heights**. Dim AC. Line 0: word "trapezoid"; BF drops, then CG, right-angle marks at F and G. Line 1: rectangle B C G F fills pale green; GF = 3 label.
   Line 2: panel `5 - 3 = 2`; the two ends of DA (DG and FA) glow. Line 3: triangles CDG and BAF fill in the same colour, slanted sides 3 and 3, heights with equal ticks;
   small note "same slanted side + same height → same base (Pythagoras)". One flips over the middle onto the other, exact fit, and back.
   Line 4: `2 \div 2 = 1`, labels 1 and 1. Line 5: triangle CDG only: `h^2 = 3^2 - 1^2 = 9 - 1 = 8`, h beside CG at (325, 400).
7. **sol1-finish**. Line 0: triangle AGC fills, AC at full strength, "?" on it. Line 1: brace under G to A: `AG = 1 + 3 = 4` (1 is FA, 3 is GF).
   Line 2: `AC^2 = 4^2 + h^2 = 16 + 8 = 24`. Line 3: `AC = \sqrt{24} = \sqrt{4 \cdot 6}`, with `\sqrt4 = 2`. Line 4: `= 2\sqrt6` after the pause, label on AC,
   chip C green. Chime at the END of the line.
8. **sol2-rule** ("Solution 2: Ptolemy's theorem"). Clean flat figure with 3, 3, 3, 5; heights gone; the 2√6 on AC goes back to "?". Line 0: title "Ptolemy's theorem", four corners pulse.
   Line 1: AB with CD, then BC with DA glow in pairs, then AC and BD in the formula row `AC \cdot BD = AB \cdot CD + BC \cdot DA`, small note "corners in order around a circle".
   Line 2: BD draws in blue with "?". Line 3: arcs AB + BC light, then arcs BC + CD. Line 4: BD turns orange like AC, equal ticks on both, `BD = AC`.
9. **sol2-apply**. Line 0: `AC \cdot AC = AB \cdot CD + BC \cdot DA`. Line 1: `AC^2 = 3 \cdot 3 + 3 \cdot 5 = 9 + 15 = 24`. Line 2: `AC = \sqrt{24} = 2\sqrt6` ✓, chime.
10. **sol2-why**. Line 0: solution 1's figure (F, G, heights, 1, 3, 1) returns small on the left; note "The rule is true for ANY four points on a circle. Here we check our trapezoid."
    Line 1: `AC^2 = 4^2 + (3^2 - 1^2)`, then `= 4^2 + 3^2 - 1^2`. Line 2: reorder to `3^2 + (4^2 - 1^2)`; `4^2 - 1^2 = (4-1)(4+1) = 3 \cdot 5`.
    4 − 1 = 3 glows with BC and 4 + 1 = 5 glows with DA. Line 3: `AC^2 = 3 \cdot 3 + 3 \cdot 5`, lined up under Ptolemy's row, equal parts matched by colour.
    Line 4: two pills: "Ptolemy: 4 points on a circle, sides known" and "Heights: 2 parallel sides".
11. **traps** ("Common traps"). Flat figure, trap cards in the panel. Line 0: B `3^2 + 3^2 = 18`, `\sqrt{18} = 3\sqrt2`, red square mark at corner B with "?".
    Line 1: D `3^2 + 5^2 = 9 + 25 = 34`, `\sqrt{34}`, red square mark at corner D with "?". Line 2: AB and CD glow, dashed heights show the lean, both red marks struck out.
    Line 3: A `3 \cdot 5 = 15`, `\sqrt{15}`; a missing `+ 3 \cdot 3` in red. Line 4: E `5 \cdot 5 + 3 \cdot 5 = 40`, `\sqrt{40} = 2\sqrt{10}`; beside it the right row `3 \cdot 3 + 3 \cdot 5 = 24`.
    Line 5: the pond tint and the boat return: A → B → C, `3 + 3 = 6 = \sqrt{36} < \sqrt{40}`; card E struck out.
12. **variant-q** ("Your turn: a variant"). Variant view, card "ABCD is inscribed in a circle. AB = CD = 5, BC = 4, DA = 6. AC = ?". Labels on their words.
13. **try2**. `<Countdown seconds={5}>`, card and figure visible.
14. **variant-a**. Line 0: equal ticks on AB and CD, parallel arrows on BC and DA. Line 1: heights, F, G, `6 - 4 = 2`, `2 \div 2 = 1`, labels 1, 4, 1.
    Line 2: `h^2 = 5^2 - 1^2 = 25 - 1 = 24`. Line 3: `AG = 1 + 4 = 5`. Line 4: `AC^2 = 5^2 + 24 = 25 + 24 = 49`, after the pause `AC = 7`, chime.
    Line 5: `5 \cdot 5 + 4 \cdot 6 = 25 + 24 = 49` ✓, both diagonals drawn with equal ticks.
15. **recap** ("Recap"). Main flat figure. Line 0: AB and CD tick, then arrows on BC and DA. Line 1: heights flash, then the two diagonals with equal ticks;
    row `AC^2 = 3 \cdot 3 + 3 \cdot 5 = 24`. Line 2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Think it's √34?"** at 96 px, √34 in red. Figure big, start view: circle, quadrilateral with 3, 3, 3, 5, thick orange AC with a large "?".
No heights, no BD, no 2√6, no choices.

## Description
Replace the line "CHAPTERS" in `videos/2026-12-25-four-docks-round-pond/meta.json` with the chapter lines from tts.py.
