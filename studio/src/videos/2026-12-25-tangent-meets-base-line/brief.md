# Builder brief: 2026-12-25-tangent-meets-base-line

Question `amc_practice_amc10_geometry_template:c1-570` (AMC 10, level 4)
Prompt: Triangle \(ABC\) has \(AB=6\), \(BC=7\) and \(CA=8\). The line tangent to its circumcircle at \(A\) meets line \(BC\) at \(P\). What is \(PA\)?
Choices: A 9, B 10, **C 12 (correct)**, D 14, E 16. Variant: AB 5, BC 9, CA 10 → **PA = 6** (PB 3, PC 12).
Core trick: tangent-chord angle makes triangle PAB similar to PCA (ratio 6:8), so PB = 3/4 PA, PA = 3/4 PC, and PC − PB = 7.

`verify.py` asserts every number and coordinate below. `L0` = first line of a scene. Hook pattern: **trap-first** (assigned): the 6-8-10 reflex gives choice B.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
App-first: keep `"mp4": "pending"`, do not render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.

Closest existing video: `2026-12-15-tangent-chord-match` (two tangents, four chords, find a chord). Not a duplicate: here one tangent, a triangle's three sides, and the tangent length is wanted.

Title + thumb pairs considered:
1. **"Triangle 6, 7, 8: How Long Is the Tangent? | AMC 10 Geometry" + "One touch: PA = ?"** (chosen)
2. "Can You Find PA From 6, 7 and 8? | AMC 10 Geometry" + "Just one touch"
3. "The Line That Kisses a Corner | AMC 10 Tangent Line" + "How far to P?"
4. "One Triangle, One Circle, One Tangent | AMC 10 Geometry" + "Find PA!"
5. "It Looks Easy: 6, 7, 8 and a Circle | AMC 10 Geometry" + "Where's P?"
#1 beats #2: it holds the words people search ("triangle", "tangent") as well as the numbers, and the thumb adds the picture's own puzzle.

## Figure (maths units, y up, P at the origin, line BC on the x-axis; same px per unit on both axes)
- **Main**: P (0, 0), B (9, 0), C (16, 0), A (10.5, 5.809 = √33.75), circle center O (12.5, 2.195), R 4.131. D (12, 0) = where the angle cut meets BC. O is NOT on BC, and D is NOT below A or O.
- Main on screen: 52 px/unit, P (60, 560), B (528, 560), D (684, 560), C (892, 560), A (606, 258), O (710, 446), circle r 215 (y 231–661, x 495–925). Panel x 980–1880.
- **Variant**: P (0, 0), B (3, 0), C (12, 0), A (3.333, 4.989), O (7.5, 2.205), R 5.011. 56 px/unit, P (100, 560): B (268, 560), C (772, 560), A (287, 281), O (520, 437), r 281. Side AB is almost upright but not exactly: no right-angle mark at B.
- The tangent runs a little past A (to about x = 12.3 in the main view) so it reads as a line touching the circle, not a segment that stops.
- Compute points from the formulas in verify.py `build()`, not from the rounded values.

Colours: tangent PA purple #7b61ff; the BLUE angle #3b82f6 (at C, and between PA and AB); the ORANGE half angles #f59e0b (sol2 only); shared angle at P green #0cc281; small triangle PAB pale green fill, big triangle PCA pale blue outline fill; circle grey ink; traps #ef4343; correct #21c45d. Labels ≥ 48 px with white halos. Letters A, B, C, P always shown; O is never named aloud, draw it as a plain dot without a letter. `\dfrac` in KaTeX. The narration says "blue" and "orange" by name, so keep these two colours exact and give each arc its own style too (blue single arc, orange double arc).

## Global rules: never show X before line Y
- Lengths 9, 12, 16 on the figure: not before sol1-parts (parts at L5, lengths at L7). Before that they appear only in the choice chips. Never a ruler or a running length readout on PA.
- No equal-angle mark at A before sol1-angle L4; the ratio 3/4 not before sol1-similar L3.
- D, the orange angles and 3 / 4 on BC: not before sol2-cut L1 / L4.
- No degree values except the 90° ones named in sol1-angle. No decimals on screen. Captions own y > 860.
- Lit choice C: not before sol1-parts L7.

## Scenes
**intro** main view from frame 0 (triangle, circle, tangent, line PC; letters; 6, 7, 8 on the sides). L0: 6 and 8 pulse, a chip "10?" pops in the panel. L1: the chip gets a red cross; the angle at A gets a dashed square corner that visibly doesn't fit, then fades.
**question** L0: prompt card and all five choice chips on the right from the first frame (up by ~8 s); sides 6, 7, 8 glow as read. L1: circle glows, tangent glows at A, line BC extends to P, P pulses. L2: PA glows with "?". L3: chips light as read. L4: name line, nothing new.
**asked** L0: circle traces, dots A, B, C pulse. L1: point A pulses, tangent glows. L2: BC extends as a dashed line past B to P; goal chip "PA = ?".
**try1** `<Countdown seconds={5}>`, figure, prompt and choices visible.

**sol1-angle** main view, the figure may zoom to the circle (keep A, B, C, O and part of the tangent; P may leave the frame). L0: blue arc at C. L1: radii to A and B draw; arc AB of the circle lights; the center angle fills with two blue wedges ("2 × blue"). L2: equal ticks on the two radii; panel "180° − 2 × blue", "÷ 2 = 90° − blue"; the angles at A and B in that thin triangle get the tag "90° − blue". L3: right-angle mark between the tangent and the radius at A, "90°". L4: panel "90° − (90° − blue) = blue"; the angle between PA and AB fills blue, pulsing together with the one at C (the first strong beat).
**sol1-similar** L0: PAB fills pale green, then the outline of PCA traces. L1: both blue arcs pulse, then the green arc at P. A copy of PAB flips over the line that halves the angle at P and grows by 4/3; it lands exactly on PCA (A → C, B → A). L2: AB "6" and CA "8" glow, each across from P. L3: panel "6/8 = 3/4", "small side = 3/4 × big partner".
**sol1-parts** L0: PA (small) and PC (big) glow, both ending in a blue corner. L1: "PA = 3/4 × PC". L2: PB (small) and PA (big) glow. L3: "PB = 3/4 × PA"; PA pulses in both rows. L4: panel: a bar of 16 equal blocks labelled PC; "16 = 4 × 4". L5: a PA bar of 12 blocks ("3/4 of 16"), a PB bar of 9 blocks ("3/4 of 12"), left-aligned. L6: the last 7 blocks of the PC bar light, "16 − 9 = 7 parts = BC = 7". L7: "1 part = 1", "PA = 12", Answer badge "C · 12", chime at the END of the line. L8: "PA² = PB × PC". L9: "12² = 144 = 9 × 16 ✓". Clear the bars before L8 if space is short.

**sol2-cut** main view cleared of solution 1 marks; keep the chip "PB = 3/4 × PA". L0: title chip "Cut the angle in half". L1: line from A to D draws, two orange arcs at A, D pops. L2: from D two equal short perpendiculars to AB and AC (dashed, equal ticks); compute their feet; panel "½ × 6 × h : ½ × 8 × h = 6 : 8". L3: dashed height from A to line BC (foot at x = 10.5, right-angle mark, between B and D), "BD : DC = 6 : 8 = 3 : 4". L4: "BD + DC = 7": 3 and 4 land on BD and DC; the 7 fades.
**sol2-equal** L0: triangle PAD fills; its angle at A = blue + orange, both arcs drawn. L1: triangle ADC flashes; its blue arc at C and orange arc at A travel to D and fill the angle PDA (on the P side of AD). Panel "outside angle = blue + orange". L2: equal ticks on PA and PD, "PA = PD". L3: PD bar = PB + 3; "PB = PA − 3". L4: a PA bar in four equal pieces: three tagged PB, the last tagged "3". L5: "PA = 4 × 3 = 12 ✓", chime. L6: small compare card "Way 1: parts" / "Way 2: angle cut".

**traps** main view with 9 on PB, 12 on PA, 16 on PC (put 16 on a bracket under the line). One red card at a time.
- L0, A: PB glows red, "PB = 9". L1, E: PC bracket glows red, "PC = 16".
- L2, B: side sketch of a right triangle with legs 6, 8 and slanted side 10, "6² + 8² = 10²". L3: same card, "BC = 10? BC = 7" with a cross.
- L4, D: "6 + 8 = 14", "adding sides finds nothing here".
- L5: "PB = 3/4 × PA and PA − PB = 3, so PA ÷ 4 = 3". L6: "10 ÷ 4 = 2½ ✗", "14 ÷ 4 = 3½ ✗", then a quiet "12 ÷ 4 = 3 ✓".

**variant** variant view. L0: 5, 9, 10 land on the sides as read. L1: tangent and P glow, "PA = ?".
**try2** `<Countdown seconds={5}>`, figure and question visible, hint chip "5 : 10".
**variant-answer** L0: "5/10 = 1/2", "PA = ½ PC", "PB = ½ PA". L1: bars of 4, 2 and 1 blocks. L2: last 3 blocks light, "4 − 1 = 3 parts = 9", "1 part = 3". L3: "PA = 2 × 3 = 6", Answer badge "6", chime at the end. L4: "3 × 12 = 36 = 6² ✓".
**recap** main view. L0: PAB fills, then PCA. L1: "PB → PA → PC" with "× 4/3" on each arrow and PA highlighted in the middle. L2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", lines "One touch:" and "PA = ?" ("PA = ?" in red #ef4343). Figure: main view, circle, triangle filled pale green, thick purple tangent from P through A, line from P to C, letters A and P, sides 6, 7, 8. No angle marks, no radii, no D, no 9 / 12 / 16.
