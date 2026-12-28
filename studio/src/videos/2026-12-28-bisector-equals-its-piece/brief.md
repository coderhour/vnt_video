# Builder brief: 2026-12-28-bisector-equals-its-piece

Question `amc_practice_amc10_geometry_template:c1-346` (AMC 10, level 4). App-only repeat. Badge "AMC 10-style · Level 4".
Prompt (verbatim): "In \(\triangle ABC\), \(AB = 6\) and \(BC = 9\). The bisector of \(\angle A\) meets \(\overline{BC}\) at \(D\), and \(AD = DC\). What is \(AC\)?"
Choices: A 24/5, B 27/4, C 15/2, D 17/2, E 27/2. Answer **15/2, choice C** (index 2).
Core trick: AD = DC makes angle C equal half of angle A, so triangle ABD is a 2/3-size copy of triangle CBA.
Variant (twist: the two pieces of BC are given, the unknown is AB): BD = 9, DC = 7 → **AB = 12**. `verify.py` asserts every number below.
Sign-off: `<SignOff text="You have got this!" />`. `narration.json` and `verify.py` are the contract.

## Parent: `2026-12-25-one-angle-twice-another`. What differs
- Same shape, 3/2 as big, with **the letters A and B swapped** (parent A → B here, parent B → A here; C, D, F keep their roles).
  The double angle is at **A**, D lies on **BC**, F lies on ray **BA past A**. Check every copied label, arc and arrow for this swap.
- The bisector and D are GIVEN here, so they are on screen from frame 0. What is found out is angle C = half of angle A.
- Parent numbers that must not survive: AB 4, AC 6, AD 8/3, DB and DC 10/3, AF 9, answer 5, 36, variant 9 / 16 / 25 / 225 / 15.
- Traps, variant, hook (does the cut hit the middle?) and sign-off are new. No right-triangle sketches.

## Figure (maths coordinates, y up, true to scale; BC flat, A on top, as in the bank figure; same orientation in every scene)
- B(0, 0), C(9, 0), A(3.375, 4.961), D(4, 0), F(7.594, 11.162) on ray BA past A. AB 6, BC 9, AC 7.5, BD 4, DC 5, AD 5, AF 7.5, BF 13.5.
- Angles: A 82.8°, B 55.8°, C 41.4°. **Angle A, angle ADB and angle BCF (all 82.8°) look nearly square but aren't: no right-angle mark
  anywhere, no degree value of the figure's angles, and never call AD a height.** D is near the middle of BC but isn't it (BD : DC = 4 : 5): draw it exactly.
- Up to `sol1-scale`: about 95 px per unit (855 × 471 px), left half. From `sol2-build` line 1 ease to about 62 px per unit so that F fits
  (558 × 692 px, top of the figure at y ≈ 130); equation panel from x ≈ 1000.
- Label slots: B left-below, C right-below, D below, A left-above, F above. 6 left of AB. 9 on a dimension bracket under BC; the 4 and 5 go between
  BC and the bracket, either side of the letter D. AD's 5 on its right side (inside triangle ADC), clear of the green arcs. AC's "?" right-above AC.
  In solution 2, AF's 15/2 left of AF, and BF's 27/2 on a slanted bracket further left, outside the 6.
- Variant: B(0, 0), C(16, 0), A(9.778, 6.957), D(9, 0). AB 12, AC 28/3 (never shown or said), AD 7. Angles A 96.4°, B 35.4°, C 48.2°. About 52 px per unit.

Colours: green `#0cc281` = half of angle A = angle C (one arc each); angle A = two green wedges. Angle B purple `#7b61ff`. AC orange.
Traps red `#ef4343`, correct `#21c45d`.

## Not on screen too early
- 15/2 as a length or badge: not before `sol1-scale` line 9. The choice row is the only earlier place; no highlight on C.
- `intro` shows no numbers. 6 and 9 appear first in `question` line 2, the equal ticks on AD and DC in `question` line 3.
- Angle C stays uncoloured until `sol1-cut` line 1. No 4 before `sol1-scale` line 4, no 5 before line 5, no "not the middle" before line 5.
- In `sol2-*` AC goes back to "?": remove D, AD, 4, 5 and 15/2; keep the green arcs (two wedges at A, one at C). No F before `sol2-build` line 1,
  no 27/2 before `sol2-match` line 4, no 15/2 before line 5.
- Variant: none of 16, 144, 12 before their `variant-a` line.
- Every spoken number is on screen at that moment, KaTeX with `\dfrac`, ≥ 48 px. Rows end before x ≈ 1880; stage above y ≈ 860.
- Line indices below count from 0. Chimes at the END of each reveal line.

## Scenes
1. **intro**. Triangle with A, B, C, D and the cut AD from frame 0, no numbers. Line 0: the two halves of angle A pulse. Line 1: BD, then DC glows, a "?" over D.
2. **question**. Full question card with the figure from line 0. Line 2: 6 and 9 pop on their words. Line 3: the halves of A pulse, D pulses, equal ticks
   on AD and DC. Line 4: AC orange with "?"; choice row A `\dfrac{24}{5}`, B `\dfrac{27}{4}`, C `\dfrac{15}{2}`, D `\dfrac{17}{2}`, E `\dfrac{27}{2}` pops on the words.
3. **asked**. Line 0: both halves of A turn green, then AC pulses. Line 1: D pulses, chip "D = middle?" with a grey "not given" tag.
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`; figure with 6, 9, ticks, "?" and the choices stay visible.
5. **sol1-cut** ("Solution 1: spot the small copy"). Line 0: shade ADC, pulse the ticks on AD and DC. Line 1: arrow from AD across to angle C, then from
   DC across to the half angle DAC; the arc at C turns green. Line 2: `\angle A = 2 \times` green arc, `\angle C =` green arc. Line 3: shade ABD instead; pulse its green
   half at A and purple B. Line 4: outline ABC; pulse green C and the same purple B. Line 5: lift a copy of ABD to the right panel, flip and turn it so it
   stands like the whole triangle: **B ↔ B, A ↔ C, D ↔ A** (it keeps its own letters and lands as an exact 2/3-size picture).
6. **sol1-scale**. Copy and whole triangle side by side, same pose. Line 0: glow AB in the copy and BC in the whole one (purple to green). Line 1: 6 and 9.
   Line 2: `\dfrac69 = \dfrac23`, chip "copy = 2/3 of the whole". Line 3: BD in the copy ↔ AB = 6 in the whole one. Line 4: `BD = \dfrac23 \cdot 6 = 4`.
   Line 5: `DC = 9 - 4 = 5` on the main figure; the intro's question gets "4 and 5: not the middle". Line 6: same ticks, `AD = 5`.
   Line 7: AD in the copy ↔ AC in the whole one. Line 8: `\dfrac23 \cdot AC = 5`, then "× 3" on both sides. Line 9: `2 \cdot AC = 15`,
   `AC = \dfrac{15}{2}`; Answer badge, choice C green, chime.
7. **sol2-build** ("Solution 2: stretch a side"). Clean figure without D: 6, 9, AC "?". Line 0: chip `\angle A` = two greens. Line 1: AC swings around A up onto the
   line past A (arc trail) and becomes AF; dot and letter F; equal ticks on AC and AF. Line 2: draw CF, shade ACF, two equal grey arcs at F and at C
   (angle ACF), a "?" on each. Line 3: `\angle F + \angle ACF + \angle CAF = 180^\circ`. Line 4: `\angle BAC + \angle CAF = 180^\circ` directly below; line B-A-F glows.
   Line 5: the shared `\angle CAF` fades in both rows; `\angle F + \angle ACF = \angle BAC` = two greens; both grey arcs turn green.
8. **sol2-match**. Line 0: outline BCF, then ABC. Line 1: purple B, green F, green C (angle ACB). Pull both to the panel in the same pose
   (ours → big: **B ↔ B, A ↔ C, C ↔ F**; BCF is flipped and shrunk). Line 2: `\dfrac{BC}{AB} = \dfrac{BF}{BC}`. Line 3: `BC \cdot BC = AB \cdot BF`, `81 = 6 \cdot BF`.
   Line 4: `BF = \dfrac{81}{6} = \dfrac{27}{2}` on the bracket; red "not yet!" tag. Line 5: `AF = \dfrac{27}{2} - \dfrac{12}{2} = \dfrac{15}{2}`, label on AF.
   Line 6: the 15/2 travels back along the swing to AC; Answer badge, chime. Line 7: side note `BC^2 = AB\,(AB + AC)` with "only when ∠A = 2∠C".
9. **traps** ("Common traps"). One red card per choice. Line 0: card E, stretched figure, BF = 27/2, `\dfrac{27}{2} - 6`. Line 1: card B, `\dfrac{27}{2} \div 2 = \dfrac{27}{4}`,
   a plain bar B-A-F with A drawn at the middle, tagged "what if?". Line 2: `AB = \dfrac{27}{4} \neq 6`. Line 3: card A. Line 4: copy and whole triangle, `\dfrac{AD}{BD} = \dfrac54`,
   `\dfrac{AC}{AB} = \dfrac54` (AD ↔ AC, BD ↔ AB). Line 5: `6 \cdot \dfrac45 = \dfrac{24}{5}` red, "less than 6, but AC is longer than AB". Line 6: card D
   `BF = 6 + \dfrac{17}{2} = 14\tfrac12`, `6 \times 14\tfrac12 = 87 \neq 81`.
10. **variant-q** ("Your turn: a variant"). Variant figure, halves of A green, ticks on AD and DC. Line 1: 9 on BD, 7 on DC, AB orange "?" on their words.
11. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.
12. **variant-a**. Line 0: C turns green; copy ABD and whole triangle in the same pose (B ↔ B, A ↔ C, D ↔ A); AB ↔ BC, then BD ↔ AB glow.
    Line 1: `\dfrac{AB}{BC} = \dfrac{BD}{AB}`, `AB \cdot AB = BD \cdot BC`. Line 2: `BC = 9 + 7 = 16`, `9 \cdot 16 = 144`. Line 3: `12 \cdot 12 = 144`, `AB = 12`; badge, chime.
13. **recap** ("Recap"). Two small main figures: left with the cut AD, right with the stretch AF. Line 0: each lights on its words. Line 1: equal ticks
    (AD = DC left, AC = AF right), then the same-shape pair in each. Line 2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 24/5: ratio flipped, 6 × 4/5 · B 27/4: half of BF, as if AF = AB · D 17/2: no natural slip, fails the check (87, not 81) · E 27/2: BF, forgot to take away 6.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"How Long Is AC?"** ("AC?" in red). Title: "Does the Bisector Hit the Middle? | AMC 10 Geometry" (no shared key word).
Main triangle, big, with the cut AD, labels 6 and 9, equal ticks on AD and DC, a large orange "?" on AC. No green arc at C, no F, no 4, 5 or 15/2, no choices.

## Description
Replace the line "CHAPTERS" in `videos/<slug>/meta.json` with the chapter lines from tts.py.

## As built (differences from the plan above)
- Main figure 90 px/unit (origin 100, 700); solution 2 at 52 px/unit; panel pair (copy 2/3 size + whole) at x 1085 / 1480, 40 px/unit; variant 52 px/unit, panel 21 px/unit.
- Choices fade in at scene frame 120 in `question` (each lights up on its word); `asked` and `try1` show card + choices + figure (`try1` choices in 2 columns beside the countdown).
- `sol1-cut`: `∠C =` and `∠A = 2 ×` rows use a small green-arc icon. Traps: E and B cards carry a small sketch (stretched figure, bar B-A-F "what if?"); A and D cards are text only.
- Thumb hook "How Long Is AC?" with the cut, ticks, 6, 9 and an orange "?" (no D label).
