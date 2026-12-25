# Builder brief: 2026-12-25-two-centers-level

Question `amc_practice_amc10_geometry_template:c1-432` (AMC 10, level 4).
Prompt: Triangle ABC has AB = 10 and AC = 16. The segment joining its centroid and its incenter is parallel to BC. What is BC?
Choices: A 6, B 8, C 10, D 13, E 26. Answer **13, choice D** (index 3).
Core trick: G and I are level above BC, so triangles GBC and IBC have equal areas, one third of the whole. So BC is one third of the perimeter, the average of the other two sides.
Variant: AB = 9, BC = 12, centers level again, AC = ? → **15** (reversed on purpose: averaging 9 and 12 fails). `verify.py` asserts every number and coordinate below.
Hook pattern: **which is bigger / guess first** (as assigned): "Which one sits higher?"; paid off in `asked` L3 (neither). `L0` = first line of a scene.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

Title: "Centroid Level With Incenter: Find BC | AMC 10 Geometry" (55). **Thumb hook: "Third Side?"**
Pairs considered (title hook + thumb hook):
1. "Centroid Level With Incenter: Find BC" + "Third Side?" (chosen)
2. "Two Centers, One Level Line: Find BC" + "10, 16, and…?" (runner-up)
3. "Which Triangle Center Sits Higher?" + "Orange or Purple?"
4. "Sides 10 and 16: Can You Find BC?" + "Level Centers!"
5. "One Parallel Line Unlocks a Triangle" + "Third Side?"
1 beats 2 because both search words, "centroid" and "incenter", are in the title.

**Related videos, don't copy their scenes:** `2026-12-25-center-one-third-up` (13-14-15, area shares), `2026-10-30-centroid-parallel` (why G is two thirds down).

## Figures (maths coordinates, y up, true to scale)
- **Main**: B(0, 0), C(13, 0), A(0.5, 9.987). About 62 px per unit (806 × 619 px), left side; working panel right. G(4.5, 3.329), I(3.5, 3.329), M(6.5, 0) middle of BC, N(6.75, 4.994) middle of AC, D(5, 0).
  Incircle: center I, radius 3.329; touch points (3.5, 0), (0.175, 3.496), (5.578, 5.930).
- **Angle B is 87.1°, NOT a right angle.** Never put a square mark there and don't "straighten" AB.
- G and I are only 1 unit (62 px) apart: dots radius 8 px, label I up-left of its dot, G up-right. M and D are never drawn in the same scene.
- **Variant sketch** (`variant-q`, `try2`): B(0, 0), C(12, 0), A(-2, 7.746), G(3.333, 2.582), I(2, 2.582), circle radius 2.582, labels 9, 12, "?" and a visible tag "not to scale". Don't draw the true shape here: its right angle would give 15 away.
- **Variant, true** (`variant-a` from L3): B(0, 0), C(12, 0), A(0, 9), G(4, 3), I(3, 3), circle radius 3. About 62 px per unit.
- Labels: A above, B left, C right, D and M below BC; 10 outside AB, 16 outside CA, BC's length on a bracket below the letters.

Colours: G and its pieces purple `#7b61ff`; I, its circle and pieces orange; the bottom piece in green tint `#0cc281`; traps `#ef4343`; correct answer `#21c45d`.

## Global rules
- No segment GI, dashed level line or "level" before `asked` L3 (the intro asks which is higher).
- 13 appears only in the choice row until `sol1-level` L4. BC is "?" until `sol1-i` L2, then "x". Don't print the triangle's height or the radius (9.987, 3.329) anywhere.
- No 1/3 before `sol1-g` L4. No 26 outside the choice row before `sol1-level` L3.
- At the start of `sol2-split`, BC goes back to "?". Show no 5 or 8 as lengths before `sol2-halves` L3 and L4.
- In the variant, show no 36, 24, 15, or right-angle mark before their `variant-a` line.
- At most three filled areas at once; G pieces and I pieces are never drawn on top of each other, except the one sliding bottom piece in `sol1-level`.
- Every spoken number is on screen at that moment; KaTeX with `\dfrac`, ≥ 48 px. Rows end before x ≈ 1880, stage above y ≈ 860.

## Scenes
1. **intro**. Main triangle, circle, dots G and I from frame 0, no side numbers. L0: G pulses, I pulses. L1: a "?" with an up arrow beside each dot.
2. **question**. Full question card up from L0, with the figure. L1: 10 and 16 pop on their words. L2: G and I named "centroid" and "incenter" in the card, BC glows with "?". L3: choice row A 6, B 8, C 10, D 13, E 26 on the words.
3. **asked**. L0: median A to M draws, equal ticks on BM and MC. L1: the other two medians draw (thin), all cross at G. L2: medians fade; circle draws, three touch points pulse, I glows. L3: dashed line through I and G across the triangle, parallel marks on it and BC, two equal vertical arrows down to BC; tag "same height".
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`; figure with 10, 16, "?" and the choices stay visible.
5. **sol1-g** ("Solution 1: compare the pieces"). Dashed line, circle and I hidden. L0: GA, GB, GC draw. L1: median AM draws; the halves ABM and ACM flash, then GBM and GCM flash. L2: GBM and GCM fade out, leaving GAB and GAC in the same tint, "=" between them. L3: AM fades, median BN draws; GBC and GAB get the same tint. L4: all three pieces filled; `GBC = \dfrac13` of the area on the bottom piece.
6. **sol1-i**. G's pieces fade out. L0: IA, IB, IC draw. L1: circle, three radii to the touch points with right-angle marks, each "r". L2: `area = \tfrac12 \cdot base \cdot r`; sides 10, 16 glow, BC's "?" becomes "x". L3: 10, 16 and x written inside pieces IAB, IAC, IBC, and a bar of three blocks 10 | 16 | x on the panel.
7. **sol1-level**. L0: dashed level line returns; triangle GBC (purple outline, green tint) has its tip slide along the line from G to I. L1: BC and the height arrow glow; `IBC = GBC = \dfrac13`. L2: bar: x block tagged 1/3, blocks 10 and 16 together tagged 2/3; `10 + 16 = 2 \cdot x`. L3: `26 = 2x`. L4: `x = 13`; 13 on BC, Answer badge, choice D green, chime at the END of the line.
   The x block of the bar is drawn to scale from L2 only; before that give it a wavy right edge.
8. **sol1-check**. L0: `10 + 16 + 13 = 39`, `\dfrac{13}{39} = \dfrac13`. L1: live triangle, AB = 10 and AC = 16 fixed, B fixed, BC slides 13 → 18; recompute A, G, I, circle each frame from verify.py's formulas; short horizontal ticks at both heights, I above G. L2: BC slides 18 → 9 (I below G), then back to 13, both ticks meet. BC readout with whole numbers; fit the frame for BC = 18.
9. **sol2-split** ("Solution 2: split the base"). Main figure, pieces faded, G hidden after L1. L0: line A to D through I, equal arcs at A. L1: IBC tinted, `\dfrac13` of the height marked by the dashed line. L2: a dot walks from D up to I; three equal ticks on AD. L3: AI labelled "2 parts", ID "1 part".
10. **sol2-halves**. L0: triangle ABD bright, the rest faded; BI splits it. L1: bases AI and ID glow; "×2" on piece ABI, "×1" on piece DBI. L2: AB and BD glow; two radii "r" with right-angle marks to AB and to BD (foot (3.5, 0) is between B and D). L3: `AB = 2 \cdot BD`, `10 = 2 \cdot 5`; 5 on BD. L4: triangle ACD bright with IC; `AC = 2 \cdot DC`, `16 = 2 \cdot 8`; 8 on DC. L5: `BC = 5 + 8 = 13`, Answer badge (chime at the end). L6: side note "Need D? Use this one."
11. **traps** ("Common traps"). One red card per line, figure left. L0 (E): `10 + 16 = 26 = 2 \cdot BC`. L1 (A): `16 - 10 = 6`. L2: two flat pictures: 6 and 10 laid along 16; 10 and 16 laid along 26. L3 (B): `16 \div 2 = 8`, DC glows on the figure. L4 (C): `10 + 16 + 10 = 36`. L5: `10 < \dfrac{36}{3} = 12`; small live triangle with BC = 10, I below G.
12. **variant-q** ("Your turn: a variant"). Variant sketch with its tag. L0: 9 on AB, 12 on BC. L1: dots G and I with the dashed level line; AC glows "?".
13. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, sketch still visible.
14. **variant-a**. L0: BC glows, `12 = \dfrac13` of the perimeter. L1: `3 \cdot 12 = 36`. L2: `36 - 12 = 24`, `24 - 9 = 15`; Answer badge (chime at the end). L3: swap to the true figure, right-angle mark at B, `9^2 + 12^2 = 15^2`. L4: height 9 on AB, `9 \div 3 = 3` at G; circle radius 3 draws around I; `\dfrac{9 \cdot 12}{2} = 54 = \dfrac{36 \cdot 3}{2}`.
15. **recap** ("Recap"). Main figure with the level line. L0: `BC = \dfrac{AB + BC + CA}{3}`, `13 = \dfrac{39}{3}`. L1: `13 = \dfrac{10 + 16}{2}`. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Third Side?"** at 96 px ("Side?" in red). Figure, big: main triangle with 10 and 16, the orange circle, dots G and I on a dashed level line, a large "?" under BC. No 13, no pieces, no bisector, no choices, no captions.

## Description
Replace the line "CHAPTERS" in `videos/2026-12-25-two-centers-level/meta.json` with the chapter lines from tts.py.
