# Builder brief: 2026-12-25-diagonal-cut-in-half

Question `amc_practice_amc10_geometry_template:c1-618` (AMC 10, level 4).
Prompt: In the figure, quadrilateral \(ABCD\) is inscribed in a circle with \(AB = 6\), \(BC = 4\) and \(CD = 3\). Diagonal \(AC\) cuts diagonal \(BD\) into two equal parts. What is \(DA\)?
Core trick: BE = DE, so the crossing similar triangles chain 6:3 into DA:4; or AC makes two equal areas, so AB·BC = CD·DA.

Choices A 2, B 4, C 6, **D 8 (correct)**, E 12. Variant: AB = 10, BC = 8, CD = 5, and the OTHER diagonal does the cutting (BD cuts AC in half) → **DA = 4**.
58 lines, line refs `L0` = first line of a scene. `verify.py` asserts every number and prints the pixels below. App-first (`"mp4": "pending"`): scenes + Thumb, do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the lines from tts.py.
Captions are in narration.json; if a line is reworded, change its caption key too.
Hook pattern: **trap-first** (as assigned): the kite trap, 6. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

Title: "This Diagonal Is Cut in Half: Find DA | AMC 10 Geometry" (55). **Thumb hook: "6, 4, 3… What?"**
Pairs considered:
1. "This Diagonal Is Cut in Half: Find DA" → "6, 4, 3… What?" (chosen)
2. "6, 4, 3 on a Circle: Find the Fourth Side" → "Is It a Kite?"
3. "One Diagonal Halves the Other. Now What?" → "Missing side?"
4. "Is This Shape a Kite? Find Side DA" → "Look closer"
5. "The Diagonal Trick for Four Points on a Circle" → "Side = ?"
1 beats 2: it leads with the one unusual fact of the problem, and the thumb adds the numbers without repeating a word.

## Figure (screen px, y down, true to scale; same orientation as the bank figure)
*Main view*: circle center (470, 450), r 320 (78.99 px/unit).
A (169,559), B (608,739), C (789,479), D (722,252), E (665,495) = where AC and BD cross.
True lengths: BE = DE = 2·CE, AE = 4·CE.
Heights for sol2-equal: from B to H1 (578,507); from D to H2 (751,484), both on AC.
Heights for sol2-heights: from C to F (672,765), on line AB **past B** (dashed extension B→F, pokes just outside the circle); from C to G (676,277), on side DA.
*Variant view*: same circle center and r (62.31 px/unit). A (169,340), B (690,682), C (650,185), D (339,158), E (410,263).
Side labels sit outside the quadrilateral: 6 near (374,690), 4 near (748,648), 3 near (818,335), DA's "?" near (432,366). Letters A–D outside the circle; E below-left of its dot.
Equation panel x 880–1880. Everything above y = 860. White halos on labels, text ≥ 48 px, KaTeX fractions `\dfrac`.

Colours: AB (6) green #0cc281; BC (4) amber; CD (3) blue; DA purple #7b61ff, the same in equations. Diagonals dark ink; circle grey. Traps #ef4343, correct #21c45d.

## Global rules: never show X before line Y
- No 8 as a value of DA before sol1-second L5 (the choice chip is fine). DA shows "?" until then. In the solutions, DA goes back to "?" from sol2-equal L0 to sol2-solve L4.
- E's label not before asked L0. Equal ticks on BE and DE: allowed from question L4 (they are given). Never put ticks on AE and CE in the main figure.
- "1 part / 2 parts" labels not before sol1-first L5. Never print AE's length in parts (4), it isn't used.
- Never draw or mark the circle's center or a diameter. DA looks almost like a diameter but is not (8 vs 8.10): don't say or hint it.
- The diagonals do not cross at a right angle (69.5°). No right-angle mark at E or at any corner; only at H1, H2, F, G.
- No degree values except 360° and 180° in sol2-heights.
- The product rule 6 × 4 = DA × 3 not before sol2-solve L2. The recap card is the only place for the letters rule.
- Variant: no 40 and no 4 for DA before variant-a L3; 16 not before L4.
- "Parts" in solution 1 (CE = 1 part) and in solution 2 (heights 4 and 3 parts) are different units: clear the solution 1 labels before sol2-equal.

## Scenes
**intro** Frame 0: main figure with labels 6, 4, 3, "?" and both diagonals. L0: "6?" in red beside DA. L1: a faint red dashed kite outline over the figure: mirror triangle ABC over line AC (B lands at B′, computed by reflection), so B′ visibly misses D; then it fades and "6?" gets a red strike.
**question** Full prompt card + five choice chips from L0, figure left. L1: quadrilateral outline pulses. L2: four corner dots pulse on the circle. L3: 6, 4, 3 pop with their sides. L4: BD glows, equal ticks on its two halves, then DA glows with "?". L5: chips pulse in turn.
**asked** L0: dot E + label; panel "BE = DE". L1: AC glows, its two pieces get a grey "?"; panel "AE = CE" with a grey question mark, "not given". L2: AB, BC, CD pulse, then DA "?".
**try1** `<Countdown seconds={5}>`, figure, prompt and choices visible.

**sol1-first** L0: the four small triangles tint for a moment, then only AEB (green) and DEC (blue) stay filled. L1: angle BAC at A and angle BDC at D in the same orange; soft beams from each to arc BC, which thickens. Panel: "same arc → equal angles". L2: angles AEB and DEC in the same teal (vertical angles). L3: pull both triangles out onto the panel, turned the same way: A–E–B matches D–E–C (A↔D, B↔C). Caption pill "same shape = similar". L4: labels 6 on AB, 3 on DC; "6 = 2 × 3", then pill "×2 on every side". L5: BE and CE highlighted in the pulled-out pair, then on the figure: CE "1 part", BE "2 parts".
**sol1-second** The main aha. L0: the "2 parts" label slides (one strong motion beat) through E from BE onto DE; the equal ticks flash. L1: AED (purple) and BEC (amber) fill, the first pair fades. L2: angles AED and BEC teal; angle ADB at D and angle ACB at C orange, beams to arc AB. L3: pull the pair out: A–E–D matches B–E–C (A↔B, D↔C); DE "2 parts" beside CE "1 part". L4: pill "×2 on every side". L5: DA beside BC = 4, then "DA = 2 × 4 = 8"; "8" lands on the figure, chip D green, chime at the end of the line.

**sol2-equal** L0: clean figure; AC thick; triangles ABC (green tint) and ADC (purple tint). L1: heights B→H1 and D→H2 with right-angle marks at H1 and H2 (H1 lies on the A side of E, H2 on the C side). L2: little triangles BH1E and DH2E fill in one colour, teal angles at E, equal ticks on BE and DE. L3: both heights get the same tick; "same base AC" bar glows; panel "area ABC = area ADC".
**sol2-heights** L0: heights from L1 fade; C pulses. L1: C→G to DA with a right-angle mark at G; then AB extends dashed past B to F, and C→F with a right-angle mark at F. L2: arc ADC (seen from B) and arc ABC (seen from D) sweep in two colours and together close the circle; panel "angle on the circle = ½ × its arc". L3: "∠B + ∠D = ½ × 360° = 180°". L4: straight line A–B–F: "∠B + ∠CBF = 180°", then ∠CBF and ∠D (= ∠CDG) turn the same orange, "∠CBF = ∠D".
**sol2-solve** L0: right triangles CBF and CDG fill; pull out side by side, long sides 4 (CB) and 3 (CD), equal orange angles. L1: heights CF "4 parts", CG "3 parts". L2: ABC with base AB = 6 and height CF; ADC with base DA and height CG; panel "6 × 4 parts = DA × 3 parts". L3: strike "parts" on BOTH sides at once: "6 × 4 = 24 = 3 × DA". L4: "24 = 3 × 8, DA = 8", chip D, chime at the end. L5: rule card "AB × BC = CD × DA", small note "when AC cuts BD in half", the two outer sides of each big triangle glow in pairs.

**traps** One red card per choice, small figure beside it.
L0: "C: 6", kite sketch with DA = AB = 6. L1: in the sketch "BC = CD", then 4 ≠ 3, cross.
L2: "B: 4", parallelogram sketch with DA = BC = 4. L3: "AB = CD", then 6 ≠ 3, cross.
L4: "A: 2", "6 × DA = 4 × 3 = 12, DA = 2". L5: small figure: BD thick cutting AC with ticks on AC, "wrong diagonal"; next to it the real ticks on BD.
L6: "E: 12", "4 × 3 = 12", side AB = 6 blinks as unused.
**variant-q** Variant view + card: "ABCD is inscribed in a circle. AB = 10, BC = 8, CD = 5. Diagonal BD cuts AC in half. DA = ?" Labels as spoken; L2: BD thick, equal ticks on AE and CE, DA "?".
**try2** `<Countdown seconds={5}>`, card and figure.
**variant-a** L0: BD thick and glowing. L1: triangle ABD tints, sides AB and DA glow. L2: triangle CBD tints, BC and CD glow; corners A and C pulse, "∠A + ∠C = 180°"; "AB × DA = BC × CD". L3: "10 × DA = 8 × 5 = 40", then "DA = 4", chime at the end. L4: red card "10 × 8 = 5 × 16", "DA = 16", AC dashed red.
**recap** Main figure. L0: AC thick, ticks on BD. L1: the two big triangles tint, "6 × 4 = 3 × 8", card "Inscribed + one diagonal cut in half: multiply the outer sides of each triangle". L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"6, 4, 3… What?"** at 96 px, "What?" in red. Main figure big on the right: circle, quadrilateral, both diagonals, equal ticks on BD, side labels 6, 4, 3 and a big "?" on DA. No tinted triangles, no 8.
