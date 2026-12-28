# Builder brief: 2026-12-28-double-angle-sides-9-and-7

Question `amc_practice_amc10_geometry_template:c5-014` (AMC 10, level 4). App-only repeat.
Prompt (verbatim): "In triangle \(ABC\), \(AB=9\), \(BC=7\) and \(\angle ABC=2\angle ACB\). What is \(AC\)?"
Choices: A 8, B 11, C 12, D 14, E 16. Answer **12, choice C** (index 2).
Core trick: bisect the double angle -> isosceles DBC + triangle ABD similar to ACB, or stretch AB by BC (B = 2C, so AC² = AB(AB + BC)).
Variant (twist: the unknown moves to BC): AB = 16, AC = 20 → **BC = 9**. `verify.py` asserts every number below.
Hook pattern: guess first (the guess "AC = 2 × AB?" is settled in the last line of `sol1-scale`, not in `asked`).
Sign-off: `<SignOff text="Keep that pencil moving!" />`. Badge "AMC 10-style · Level 4".

## Parent: 2026-12-25-one-angle-twice-another (copy its Composition.tsx and change it)
Same scene ids, orientation and colours. What differs:
- Given AB = 9 and BC = 7, unknown **AC** (parent: AB 4, AC 6, unknown BC). The orange "?" is on AC, never on BC.
- `asked` has 2 lines and does NOT settle the guess. No "6 ≠ 2 × 4".
- `sol1-scale` is new: AC = x, scale 9/x, AD = 81/x, DB = DC = 63/x, 144/x = x. No thirds.
- `sol2-match`: AF = 9 + 7 = 16 comes from the picture, then AC² = 9 · 16 = 144. No "take away".
- All trap cards are new. The variant is now the parent's kind of question (find BC) with new numbers: here you do take away at the end.
- Parent's `geo()` hard-codes D at 4/9 of AC: here D is at **9/16** of AC.

## Figure (maths coordinates, y up; same orientation in every scene)
- **Before the two pauses (and in the Thumb) the figure is NOT to scale**: angle B = 2 × angle C stays true, but the lengths don't fit a ruler
  (`MP`: 9 as the ruler reads AC 11.2, 7 reads 16.1; `VP`: BC reads 11.9 / 11.3; asserted in `verify.py`). It moves to the true shape below at the
  start of `sol1-cut` and `variant-a`. As built: main figure 76 px per unit, solution 2 at 52.
- A(0, 0), B(9, 0), C(9.778, 6.957), D(5.5, 3.913) on AC, F(16, 0) on line AB. AB lies flat; C is above and slightly right of B.
- Angles: A 35.4°, B 96.4°, C 48.2°. **B looks nearly square but isn't, and so does angle ACF (96.4°). Never draw a right-angle mark on this
  figure and never print a degree value on it.** Leave the lean of BC visible.
- D is NOT the middle of AC (AD : DC = 9 : 7).
- The bank's own SVG shows the same triangle with BC flat. Use the orientation above in every scene, the question card included.
- Solution 1: about 80 px per unit (782 × 557 px), left half. From `sol2-build` line 1: about 55 px per unit so F fits (880 px wide), left half;
  equation panel from x ≈ 1060.
- Label slots: A left, B below, C above, D above-left (outside AC), F right-below. 9 below AB. 7 right of BC. AC's "?" / x above-left of AC, at its middle;
  while D is on screen put x on a slanted bracket outside AC, with 81/x and 63/x between the bracket and AC. DB's 63/x beside DB on the triangle DBC side,
  clear of the green arcs. AF's 16 on a bracket below the 9 and BF labels.
- Variant: A(0, 0), B(16, 0), C(17.969, 8.782), F(25, 0). Angles A 26.0°, B 102.6°, C 51.3°. About 44 px per unit before the stretch, 35 after it.

Colours: green `#0cc281` = the size of angle C (one arc each time); angle B = two greens (one wedge with a "2 ×" chip until the cut is drawn, then two
single arcs). Angle A purple `#7b61ff`. The unknown side orange (AC in the main question, BC in the variant). Traps red `#ef4343`, correct `#21c45d`.

## Not on screen too early
- 12 appears only in the choice row before `sol1-scale` line 10 (0-based); no highlight on C. 144 not before line 8.
- `intro` shows no numbers. 9 and 7 first appear in `question` line 2.
- 18 (double 9) not before `sol1-scale` line 11.
- No D before `sol1-cut` line 1; no equal ticks before line 3. No x before `sol1-scale` line 1, no 81/x before line 4, no 63/x before line 6.
- The copy is exactly 3/4 of the whole triangle. Never print 3/4 (it gives 12 away).
- In `sol2-*` AC goes back to "?" and everything of solution 1 disappears (D, x, the fractions). No F before `sol2-build` line 1; no 16 before `sol2-match` line 4.
- In the variant: no 400 before `variant-a` line 2, no 25 before line 3, no 9 before line 4.
- Every spoken number is on screen at that moment, KaTeX with `\dfrac`, ≥ 48 px. Rows end before x ≈ 1880; stage above y ≈ 860.

## Scenes (line indices count from 0)
1. **intro**. Triangle with letters from frame 0; angle C one green arc, angle B "2 ×" green. Line 0: B's wedge pulses, then C's. Line 1: AC (across
   from B) glows, then AB (across from C); `AC = 2 \times AB\ ?` beside the figure.
2. **question**. Full question card from line 0 with the figure. Line 2: angles pulse in turn, then 9 and 7 pop on their words.
   (Built: the choice row shows from the start of the scene so card and choices are visible by frame 240; it does not pop on the words.)
   Line 3: AC orange with "?"; choice row 8, 11, 12, 14, 16 pops on the words.
3. **asked**. Line 0: arrow from angle B across to AC ("?"), then from angle C across to AB = 9. Line 1: C green, B two greens, AC pulses.
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`; figure with 9, 7, "?" and the choices stay visible.
5. **sol1-cut** ("Solution 1: cut the big angle"). As the parent. Line 0: the cut draws from B, its wedge splits into two single green arcs.
   Line 1: dot and letter D. Line 2: shade DBC, pulse green at B (the half next to BC) and at C. Line 3: arrows from C across to DB and from the half angle
   at B across to DC; equal ticks; row `DB = DC`. Line 4: shade ABD instead; pulse its green half at B and purple A. Line 5: outline the whole triangle;
   pulse green C and the same purple A. Line 6: lift a copy of ABD to the right panel, flip and turn it so it stands like the whole triangle:
   A ↔ A, **B ↔ C, D ↔ B** (keep its letters).
6. **sol1-scale**. Small copy and whole triangle side by side, same pose. Line 0: glow AB in the copy and AC in the whole one (purple to green).
   Line 1: 9 on the copy's AB, orange x on the whole AC (x replaces "?"). Line 2: chip `copy = \dfrac{9}{x} \times whole`.
   Line 3: AD in the copy ↔ AB = 9 in the whole one. Line 4: `AD = \dfrac9x \cdot 9 = \dfrac{81}{x}`. Line 5: DB in the copy ↔ BC = 7 in the whole one.
   Line 6: `DB = \dfrac9x \cdot 7 = \dfrac{63}{x}`; on "D C" the equal ticks light and DC gets `\dfrac{63}{x}` too. Line 7: the panel pair fades out, main figure alone, AD and DC glow in
   turn, then the x bracket; `\dfrac{81}{x} + \dfrac{63}{x} = x`. Line 8: `81 + 63 = 144`, `\dfrac{144}{x} = x`. Line 9: "× x" on both sides, `144 = x \cdot x`.
   Line 10: `12 \cdot 12 = 144`, `AC = 12`; label 12, Answer badge, choice C green (chime at the END of the line).
   Line 11: the intro's `AC = 2 \times AB\ ?` returns, `2 \times 9 = 18 \neq 12`, struck out in red.
7. **sol2-build** ("Solution 2: stretch a side"). Clean figure: 9, 7, AC "?". Line 1: BC swings around B down onto the line past B (arc trail) and becomes BF;
   dot and letter F; equal ticks on BC and BF, 7 on both. Line 2: draw CF, shade CBF, two equal grey arcs at F and at C (angle BCF), not green yet, a "?" on
   each. Line 3: `\angle F + \angle BCF + \angle CBF = 180^\circ`. Line 4: `\angle ABC + \angle CBF = 180^\circ` directly below, straight line A-B-F glows.
   Line 5: the shared `\angle CBF` fades in both rows; `\angle F + \angle BCF = \angle ABC` = two greens; both grey arcs turn green.
8. **sol2-match**. Line 0: outline ACF, then ABC. Line 1: purple A, green F, green C (angle ACB). Pull both triangles to the panel in the same pose
   (**A ↔ A, B ↔ C, C ↔ F**; ACF is flipped and shrunk). Line 2: `\dfrac{AC}{AB} = \dfrac{AF}{AC}`. Line 3: `AC \cdot AC = AB \cdot AF`.
   Line 4: `AF = 9 + 7 = 16` on the bracket under A-F; red "not yet!" tag. Line 5: `AC \cdot AC = 9 \cdot 16 = 144`, then `AC = 12`; Answer badge (chime at the end).
   Line 6: side note `AC^2 = AB\,(AB + BC)` with "only when ∠B = 2∠C".
9. **traps** ("Common traps"). One red card per choice; cards B and E have their OWN small sketch, not the main figure.
   Line 0: card A, a 7-8-9 number line, 8 in the middle. Line 1: main figure, angle B > angle C, arrows to AC and AB = 9; `AC > 9`, `8 < 9`.
   Line 2: card B, a right-angle-at-B sketch, `9^2 + 7^2 = 130`, `\sqrt{130} \approx 11.4`. Line 3: a 45-45-90 sketch (B 90°, C 45°), BC = AB needed, `7 \neq 9`.
   Line 4: card D `14 = 2 \cdot 7`, `14 \cdot 14 = 196 \neq 144`. Line 5: card E `9 + 7 = 16` (= AF in solution 2), then a flat "triangle": A, B, C on one line, 9 and 7 end to end.
10. **variant-q** ("Your turn: a variant"). Variant figure, green arcs as in the main one. Line 0: 16 on AB, 20 on AC on their words. Line 1: BC orange "?".
11. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.
12. **variant-a**. Line 0: BC swings to BF; letter F; ticks and "?" on BC and BF. Line 1: draw CF, green at F and at C; `AC \cdot AC = AB \cdot AF`.
    Line 2: `20 \cdot 20 = 400`, `400 = 16 \cdot AF`. Line 3: `16 \cdot 25 = 400`, `AF = 25` on the bracket. Line 4: `25 - 16 = 9`, 9 on BF, then swinging back to BC;
    Answer badge `BC = 9` (chime at the end).
13. **recap** ("Recap"). Two small copies of the main figure: left with the cut BD, right with the stretch BF. Line 0: each lights on its words.
    Line 1: equal ticks light in both, then the pair of same-shape triangles in both. Line 2: `<SignOff start={at(scene, 2, 0.1)} … />`.

## Traps in one line each
A 8: halfway between 7 and 9, but AC faces the bigger angle, so AC > 9 · B 11: about √130, the right-angle-at-B length · D 14: double BC, 196 ≠ 144 ·
E 16: AB + BC (also AF), which makes a flat triangle.

## Thumb (`<slug>-thumb`, ThumbFrame)
Title: "Sides 9 and 7. How Long Is Side AC? | AMC 10 Geometry". Hook **"Double Angle Puzzle"** ("Puzzle" red), chip "AMC 10 Practice".
Main triangle, big, labels 9 and 7, one large orange "?" on AC, one green arc at C and two at B. No D, no F, no 12, no choices, no captions, no right-angle mark.

## Description
Replace the line "CHAPTERS" in `videos/<slug>/meta.json` with the chapter lines from tts.py.
