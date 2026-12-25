# Builder brief: 2026-12-24-crossed-chords-8-22-48

Question `amc_practice_amc10_geometry_template:c3-005` (AMC 10, level 4). Perpendicular chords, AE = 8, CE = 22, BD = 48.
Answer **25, choice A** (index 0). Variant: AE = 5, CE = 9, BD = 18 → **√85**. `verify.py` asserts every number below.
Hook pattern: **which is bigger / guess first** (chord AC vs the radius; resolved in sol1-radius: 30 > 25).
Sign-off: `<SignOff text="Now go try the variant again without me!" />`.

Title: "Two Chords at 90°: Is the Radius 30? | AMC 10 Geometry". **Thumb hook: "Where's the Center?"**
Pairs considered (title hook → thumb hook):
1. "Two Chords at 90°: Is the Radius 30?" → "Where's the Center?" (chosen)
2. "Chords 30 and 48 Cross: How Big Is the Circle?" → "Find the Radius"
3. "8, 22, 48: Find the Circle's Radius" → "Think It's 30?"
4. "The Rectangle Hiding in This Circle" → "Radius = ?"
5. "Circle Radius: Not 30, Not 35!" → "Skip a Step?"
Why 1 beats 3: it names the picture and the trap in under 40 characters, and the thumb asks the question that unlocks the problem.

**Overlap to respect:** the formula video `2026-11-19-power-of-a-point` works this same bank question as its Example 3 (solution 1 only).
This is the question's own explainer, so do not copy that video's scenes, layout or wording. New here: the hook, the hidden
rectangle, solution 2, and the variant. `2026-12-15-chords-cross-at-60` is a related question (60°, no rectangle); don't copy it either.

## Figure (maths coordinates, y up, E = origin, true to scale)
- A(-8, 0), C(22, 0), B(0, 4), D(0, -44). AC horizontal, BD vertical. Quadrilateral order A → B → C → D is convex.
- Center O(7, -20), R = 25. Circle spans x from -18 to 32 and y from -45 to 5. About 14 px per unit (circle 700 px tall),
  figure on the left, equation panel on the right.
- M(7, 0) = middle of AC. N(0, -20) = middle of BD. Rectangle E-M-O-N: width 7, height 20.
- Solution 1 triangle: O, M, C (right angle at M, legs MC = 15 and OM = 20, long side OC = 25).
- Solution 2 triangle: O, N, D (right angle at N, legs ON = 7 and ND = 24, long side OD = 25).
- O is **below** AC and **right of** BD; it is on neither chord. Draw O clearly off BD (7 units = 98 px).
- Label slots: A left of its point, B above, C right, D below (all outside the circle). E goes below-left of the crossing.
  M goes below-right of its point (outside the rectangle); N goes left of its point; O goes right or below-right.
  B is only 56 px above E: put the "4" beside BE on the left, with a small leader if needed. Length labels ≥ 48 px.
- Variant (E = origin): A(-5, 0), C(9, 0), B(0, 3), D(0, -15), O(2, -6), M(2, 0), N(0, -6), R = √85 ≈ 9.22. About 36 px per unit
  (circle ≈ 664 px). Triangle O, N, D: legs 2 and 9.

Colours: AC (and its parts) green `#0cc281`; BD (and its parts) purple `#7b61ff`; rectangle light orange fill; radius /
long side orange; traps red `#ef4343`; correct answer `#21c45d`.

## Global rules
- Do not draw the center O, a center dot, any radius, M or N before sol1-center. In particular not in intro, question, asked, try1.
- Do not show 4 or 44 before sol1-pieces line 5. The pair list appears on line 4 un-highlighted.
- Do not show 7 (EM or ON) or any "shortcut" hint before sol2 line 2. Do not show 20 before sol1-center line 5.
- 25 appears un-highlighted in the choice row (question, try1). No other 25 and no badge before sol1-radius line 2.
- In the variant, show none of 14, 7, 2, 85, √85 (nor O, M, N) before their variant-a line.
- Chord AC gets the label 30 from asked line 0 on, not in the intro.
- Every spoken number is on screen at that moment, KaTeX with `\dfrac`, ≥ 48 px. Rows end before x ≈ 1880; stage above y ≈ 860.
- Line indices below count from 0.

## Scenes
1. **intro**. Circle + both chords from frame 0 with a right-angle mark at E, letters A, B, C, D, E, no numbers.
   Line 0: pulse the right-angle mark. Line 1: AC glows green with "?"; beside the figure, a pill "chord AC  or  radius?".
   Show the word only: no radius segment on the circle (it would reveal the center).
2. **question**. Full question card on screen from line 0 (by about 8 s), including the word "Convex" and "inscribed in a circle ω". Line 1: draw
   the quadrilateral's four sides A-B-C-D. Line 2: highlight AC, then BD, then the right-angle mark and E. Line 3: labels 8 on AE,
   22 on CE, and a purple outside bracket "BD = 48" left of the circle. Line 4: goal pill "radius = ?".
   Line 5: choice row A 25, B 26, C 27, D 30, E 35, each popping on its word.
3. **asked**. Line 0: row `AC = 8 + 22 = 30`. Line 1: BE and DE each get a "?" (bracket 48 stays). Line 2: "center = ?" pill;
   a search ring wanders inside the circle and must NOT stop at O.
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`, figure with 8, 22, 48 and the choices still visible.
5. **sol1-pieces** ("Solution 1: find the pieces"). Line 0: BE and DE pulse. Line 1: rule row `AE \cdot CE = BE \cdot DE`.
   Line 2: draw AB and CD, shade triangles AEB and DEC. Matching angle marks: right angles at E; one arc at A (angle BAC)
   and one at D (angle BDC), both standing on arc BC (glow it); ratio row `\dfrac{AE}{DE} = \dfrac{BE}{CE}`. Then fade the shading.
   Line 3: `8 \cdot 22 = 176`, then `BE \cdot DE = 176`. Line 4: table of pairs 1·176, 2·88, 4·44, 8·22, 11·16, popping one by one.
   Line 5: a sum column fills 177, 90, 48, 30, 27; the 4·44 row lights up. Line 6: labels BE = 4, DE = 44 on the figure;
   small side note showing the mirrored picture (B and D swapped).
6. **sol1-center**. Line 0: "O = ?" pill. Line 1: O appears; draw OA and OC (equal tick marks), then M and the dashed vertical M→O with a
   right-angle mark at M. OA crosses BD, so fade OA after this line. Line 2: MC = 15 with `\dfrac{30}{2} = 15`.
   Line 3: N and dashed horizontal N→O with a right-angle mark at N; `\dfrac{48}{2} = 24` on BN (bracket on the left side).
   Line 4: right-angle marks at E, M, N flash in turn, then the rectangle E-M-O-N fills orange. Line 5: `EN = 24 - 4 = 20`, label
   20 on EN. Line 6: the 20 slides across the rectangle to OM (opposite sides equal).
7. **sol1-radius**. Line 0: shade triangle OMC, legs 15 and 20, long side OC labelled "r". Line 1: rows `r^2 = 15^2 + 20^2`,
   `= 225 + 400 = 625`. Line 2: `r = \sqrt{625} = 25`; Answer badge 25, choice A turns green; chime at the END of line 2.
   Line 3: two horizontal bars to scale: chord AC 30 vs radius 25; the chord bar wins (resolves the hook).
8. **sol2** ("Solution 2: the shortcut"). Line 0: clean figure with 8, 22, 48, M, N, O, rectangle; the 4 and 44 labels cross out and
   fade. Line 1: long side (20) dims, short side EM pulses with "?". Line 2: `EM = 22 - 15 = 7`, label 7 on EM.
   Line 3: 7 slides down to ON. Line 4: ND = 24 with `\dfrac{48}{2} = 24`. Line 5: shade triangle OND, right-angle mark at N, OD orange
   "r". Line 6: `r^2 = 7^2 + 24^2 = 49 + 576`. Line 7: `= 625`, `r = 25` ✓ (chime at the end). Line 8: "Pick this when you know: both pieces of
   one chord + all of the other", with small icons.
9. **traps** ("Common traps"). One red card per choice, with the path drawn in red on the figure:
   - B 26: `CE + BE = 22 + 4 = 26`; path C → E → B; line 1: corner mark at E, O shown off the path.
   - C 27: `ON + NE = 7 + 20 = 27`; path O → N → E; line 3: E dot flashes, "inside, not on the circle".
   - D 30: `AE + CE = 8 + 22 = 30`; AC in red, O shown below it.
   - E 35: `MC + OM = 15 + 20 = 35`; path O → M → C in red; line 6: straight OC in green, `15^2 + 20^2 = 25^2` ✓.
10. **variant-q** ("Your turn: a variant"). Variant figure with letters and right-angle mark. Line 1: labels 5, 9, 18 on their words, "radius = ?".
11. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.
12. **variant-a**. Line 0: `AC = 5 + 9 = 14`, M, O appear, `MC = 7`. Line 1: `EM = 9 - 7 = 2`, rectangle, 2 slides to ON.
    Line 2: `ND = \dfrac{18}{2} = 9`, shade triangle OND. Line 3: `r^2 = 2^2 + 9^2 = 4 + 81 = 85`. Line 4: Answer `r = \sqrt{85}`
    (chime at the end). Afterwards, silent side note allowed: "Check: BE = 3, OM = 6, `7^2 + 6^2 = 85`".
13. **recap** ("Recap"). Main figure. Line 0: M and its dashed perpendicular draw in, then N and its own; they meet at O.
    Line 1: rectangle fills, then triangle OMC with "15, 20, 25". Line 2: `<SignOff start={at(scene, 2, 0.1)} … />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Where's the Center?"** at 96 px ("Center?" in red or orange). Big circle with the two chords, right-angle
mark at E, labels 8 and 22 on AC, and one large "?" inside the circle, placed around (13, -28), NOT at O (7, -20). No center dot,
no 25, no choices, no captions.

## Description
Replace the line "CHAPTERS" in `videos/<slug>/meta.json` with the chapter lines from tts.py.
