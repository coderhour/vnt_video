# Builder brief: 2026-12-25-one-angle-twice-another

Question `amc_practice_amc10_geometry_template:c5-073` (AMC 10, level 4).
Prompt: In triangle ABC, angle ABC is twice angle ACB, AB = 4 and AC = 6. What is BC?
Choices: A 2√5, B 9/2, C 5, D 2√13, E 9. Answer **5, choice C** (index 2).
Core trick: bisect the double angle -> isosceles triangle DBC + triangle ABD similar to ACB (B = 2C, so AC² = AB(AB + BC)).
Variant (twist: the unknown moves to AC): AB = 9, BC = 16 → **AC = 15**. `verify.py` asserts every number below.
Hook pattern: **guess first** (as assigned; resolved in `asked` lines 0 and 1).
Sign-off: `<SignOff text="Now go try the variant again without me!" />`.

Title: "Twice the Angle, Twice the Side? | AMC 10 Geometry" (50). **Thumb hook: "Think It's 9?"**
Pairs considered (title hook → thumb hook):
1. "Twice the Angle, Twice the Side?" → "Think It's 9?" (chosen)
2. "Angle B Is Double Angle C: Find BC" → "Not a Right Triangle!"
3. "Sides 4 and 6: How Long Is the Third?" → "One Clue Left"
4. "One Angle Is Double Another: Now What?" → "Cut or Stretch?"
5. "A Small Copy Hides in This Triangle" → "Find BC!"
Why 1 beats 2: the title is a question everyone can guess at, and the thumb names the trap of choice E without repeating a title word ("Angle").

**Related videos, don't copy their scenes:** `2026-11-18-double-angle-perimeter` (same clue, other problem), `2026-12-25-bisector-to-the-circle`.

## Figure (maths coordinates, y up, true to scale; same orientation in every scene)
- A(0, 0), B(4, 0), C(3.375, 4.961), D(1.5, 2.205) on AC, F(9, 0) on line AB. AB lies flat, C is on top.
- Angles: A 55.8°, B 82.8°, C 41.4°. **B looks nearly square but isn't, and so does angle ACF (82.8°). Never draw a right-angle mark anywhere
  on this figure, and never print a degree value on it.**
- D is NOT the middle of AC (AD : DC = 4 : 5). No height, no "D is above the middle" remark.
- Up to `sol1-scale`: about 130 px per unit (triangle 520 × 645 px), left half. From `sol2-build` line 1: ease to about 90 px per unit so that
  F fits (810 px wide), left half; equation panel from x ≈ 1000.
- Label slots: A left, B right-below, C above, D left-above (outside AC), F right-below. 4 below AB. 6 left of AC, at its middle: while D is on
  screen put 6 on a slanted dimension bracket outside AC, and keep the 8/3 and 10/3 between the bracket and AC. BC's "?" right of BC.
  DB's 10/3 on the triangle DBC side (above-right of DB), clear of the green arcs. AF's 9 on a bracket below the 4 and BF labels.
- Variant: A(0, 0), B(9, 0), C(2.778, 14.741), F(25, 0). Angles A 79.3°, B 67.1°, C 33.6°. About 40 px per unit before the stretch, 32 after it.

Colours: green `#0cc281` = the size of angle C (one arc each time); angle B = two green arcs side by side (two wedges of one green each, split only
when the cut is drawn; before that one wedge with the chip "2 ×" green). Angle A purple `#7b61ff`. BC orange. Traps red `#ef4343`, correct `#21c45d`.

## Global rules
- 5 never appears as a length of BC, BF or as a badge before `sol1-scale` line 9. The choice row is the only earlier place it appears; no highlight on C.
- `intro` shows no numbers. The numbers 4 and 6 appear first in `question` line 2.
- No D before `sol1-cut` line 1, no equal ticks on DB, DC before line 3. No 8/3 before `sol1-scale` line 4, no 10/3 before line 5.
- In `sol2-*` BC goes back to "?": remove the 5 and everything of solution 1 (D, the thirds). No F before `sol2-build` line 1, no 9 before `sol2-match` line 4.
- In the variant show none of 25, 225, 15 before their `variant-a` line.
- Every spoken number is on screen at that moment, KaTeX with `\dfrac`, ≥ 48 px. Rows end before x ≈ 1880; stage above y ≈ 860.
- Line indices below count from 0.

## Scenes
1. **intro**. Triangle with letters from frame 0; angle C one green arc, angle B "2 ×" green. Line 0: B's wedge pulses, then C's. Line 1: AC (across
   from B) glows, then AB (across from C) glows; `AC = 2 \times AB\ ?` beside the figure.
2. **question**. Full question card up from line 0 with the figure. Line 2: angles pulse in turn, then 4 and 6 pop on their words.
   Line 3: BC orange with "?"; choice row A `2\sqrt5`, B `\dfrac92`, C `5`, D `2\sqrt{13}`, E `9` pops on the words.
3. **asked**. Line 0: arrow from angle C across to AB = 4, then from angle B across to AC = 6. Line 1: `6 \neq 2 \times 4` in red, the intro's
   question struck out. Line 2: C green, B two greens, BC pulses.
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`; figure with 4, 6, "?" and the choices stay visible.
5. **sol1-cut** ("Solution 1: cut the big angle"). Line 0: the cut draws from B, its wedge splits into two single green arcs. Line 1: dot and letter D.
   Line 2: shade DBC, pulse the green arcs at B (upper half) and C. Line 3: arrows from C across to DB and from the half angle at B across to DC;
   equal ticks; row `DB = DC`. Line 4: shade ABD instead; pulse its green half at B and purple A. Line 5: outline the whole triangle; pulse green C and
   the same purple A. Line 6: lift a copy of ABD to the right panel, flip and turn it so it stands like the whole triangle:
   A ↔ A, **B ↔ C, D ↔ B** (keep its letters; it must land as an exact 2/3-size picture).
6. **sol1-scale**. Small copy and whole triangle side by side, same pose. Line 0: glow AB in the copy and AC in the whole one (purple to green).
   Line 1: labels 4 and 6. Line 2: `\dfrac46 = \dfrac23`, chip "copy = 2/3 of the whole". Line 3: AD in the copy ↔ AB = 4 in the whole one.
   Line 4: `AD = \dfrac23 \cdot 4 = \dfrac83`. Line 5: `DC = 6 - \dfrac83 = \dfrac{18}{3} - \dfrac83 = \dfrac{10}{3}`, on the main figure. Line 6: same ticks,
   `DB = \dfrac{10}{3}`. Line 7: DB in the copy ↔ BC in the whole one. Line 8: `\dfrac23 \cdot BC = \dfrac{10}{3}`, then "× 3" on both sides.
   Line 9: `2 \cdot BC = 10`, `BC = 5`; label 5, Answer badge, choice C green. Chime at the END of the line.
7. **sol2-build** ("Solution 2: stretch a side"). Clean figure: 4, 6, BC "?". Line 1: BC swings around B down onto the line past B (arc trail) and becomes
   BF; dot and letter F; equal ticks on BC and BF. Line 2: draw CF, shade CBF, two equal grey arcs at F and at C (angle BCF), not green yet; a
   "?" on each. Line 3: `\angle F + \angle BCF + \angle CBF = 180^\circ`. Line 4: `\angle ABC + \angle CBF = 180^\circ` directly below, straight line A-B-F glows.
   Line 5: the shared `\angle CBF` fades in both rows; `\angle F + \angle BCF = \angle ABC` = two greens; both grey arcs turn green.
8. **sol2-match**. Line 0: outline ACF, then ABC. Line 1: purple A, green F, green C (angle ACB). Pull both triangles to the panel in the same pose
   (**A ↔ A, B ↔ C, C ↔ F**; ACF is flipped and shrunk). Line 2: `\dfrac{AC}{AB} = \dfrac{AF}{AC}`. Line 3: `AC \cdot AC = AB \cdot AF`,
   `36 = 4 \cdot AF`. Line 4: `AF = 9` on the bracket under A-F; red "not yet!" tag. Line 5: `9 - 4 = 5`, label 5 on BF.
   Line 6: the 5 travels back along the swing to BC; Answer badge 5 (chime at the end). Line 7: side note `AC^2 = AB\,(AB + BC)` with "only when ∠B = 2∠C".
9. **traps** ("Common traps"). One red card per choice; each right-triangle card has its OWN small sketch, not the main figure.
   Line 0: card A `6^2 - 4^2 = 20`, `2\sqrt5`. Line 1: a 45-45-90 sketch (B 90°, C 45°) with BC = AB = 4; `2\sqrt5 \neq 4`.
   Line 2: card D `6^2 + 4^2 = 52`, `2\sqrt{13}`. Line 3: a 30-60-90 sketch (A 90°, B 60°, C 30°), `BC = 2 \cdot 4 = 8`, `2\sqrt{13} \neq 8`.
   Line 4: card E, the stretched figure with AF = 9, `9 - 4`. Line 5: card B `AF = 4 + \dfrac92 = 8\tfrac12`, `4 \times 8\tfrac12 = 34 \neq 36`.
10. **variant-q** ("Your turn: a variant"). Variant figure, green arcs as in the main one. Line 0: 9 on AB, 16 on BC on their words. Line 1: AC orange "?".
11. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.
12. **variant-a**. Line 0: BC swings to BF, `9 + 16 = 25` on the bracket. Line 1: draw CF, green at F and at C; `AC \cdot AC = AB \cdot AF`.
    Line 2: `AC^2 = 9 \cdot 25 = 225`. Line 3: `15 \cdot 15 = 225`, `AC = 15`; Answer badge (chime at the end).
13. **recap** ("Recap"). Two small copies of the main figure: left with the cut BD, right with the stretch BF. Line 0: each lights on its words.
    Line 1: equal ticks light in both, then the pair of same-shape triangles in both. Line 2: `<SignOff start={at(scene, 2, 0.1)} … />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Think It's 9?"** at 96 px ("9?" in red). Main triangle, big, labels 4 and 6, one large orange "?" on BC,
one green arc at C and two at B. No D, no F, no 5, no choices, no captions, no right-angle mark.

## Description
Replace the line "CHAPTERS" in `videos/<slug>/meta.json` with the chapter lines from tts.py.
