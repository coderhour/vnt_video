# Builder brief: 2026-12-15-feet-of-the-heights

Question `amc_practice_amc10_mock_test_template:c2-154` (AMC 10, level 5). Answer **B, 198/845** (bank correct_index 1 is right;
`verify.py` computes the three feet with exact fractions, shoelace area of DEF / 84 = 198/845, checks it on random rotated copies,
and asserts every number in the script, the traps and the variant 126/625). 59 narration lines. mp4 is NOT rendered (`"mp4": "pending"`,
app-first for Vantee).

Not a duplicate: `2026-12-01-cevian-feet-triangle` also cuts off corners (cevians through a point, area ratios); this one is the
altitude-feet triangle with the similar-copies trick. Its corner-shading visuals are a good reference.

Hook pattern: **surprise** ("each corner is a tiny copy of the whole triangle"). Sign-off: "Happy solving!".
Title: "13-14-15 Triangle: Join the Altitude Feet | AMC 10 Geometry". **Thumb hook: "3 Tiny Copies?"**
(pairs considered: "Not 1/4! Join the Altitude Feet" / "Midpoints? Nope"; "Join 3 Altitude Feet: What Share?" / "Inside or Out?";
"13-14-15, Cut Off 3 Corners: What Is Left?" / "Tiny Copies?"; chosen pair keeps 13-14-15 + "altitude feet" search words and the thumb
matches the surprise intro; runner-up "Not 1/4!" drops the 13-14-15 search hook and fights the intro.)

## Figure (one frame for the whole video)

Maths coords (y up): B(0,0), C(14,0), A(5,12). Feet: D(5,0); E(224/25, 168/25) = (8.96, 6.72) on CA; F(350/169, 840/169) ≈ (2.071, 4.970) on AB.
Orthocenter H(5, 3.75) (only if you draw all three heights; don't label it, never say "orthocenter").
Screen, 40 px per unit: X = 200 + 40x, Y = 780 − 40y → A(400,300), B(200,780), C(760,780), D(400,780), E(558.4,511.2), F(282.8,581.2),
H(400,630). Figure lives in the left ~0–800 px; equations on a right panel (x ≈ 880–1880). Keep everything above y ≈ 860.
Side labels: AB = 13 (left side), BC = 14 (bottom), CA = 15 (right side). Right-angle marks at D (on BC), E (on CA), F (on AB).
Heights: AD (from A down to D, vertical), BE (from B to E), CF (from C to F), thin dashed.
Checked not to mislead: angles A ≈ 59.5°, B ≈ 67.4°, C ≈ 53.1°; DEF angles ≈ 61.0°, 45.2°, 73.7° (no fake right angle); E and F are
visibly NOT midpoints (AE = 6.6 of 15, AF ≈ 7.6 of 13), D is at 5 of 14 (midpoint at 7). Nothing is parallel to BC.
Colours: corner A triangle AFE = purple #7b61ff (light fill), corner B triangle BFD = primary #0cc281 (light fill),
corner C triangle CDE = amber/orange, DEF = white with a bold dark outline. Same colours all video long.

Corner-copy animation (used in intro and sol2-b; valid states only: scale, then flip): ghost of ABC scales about B by 5/13
(A → (25/13, 60/13), C → (70/13, 0)), then flips across the bisector of angle B (direction (3,2), i.e. 33.69° above BC; render as
scaleX → −1 about that axis), landing exactly on BFD (A-image on D, C-image on F). Corner C: scale 3/5 about C, flip across C's bisector
→ lands on CDE. Corner A: scale 33/65 about A, flip across A's bisector → lands on AFE.

## Global rules
- Never show 198/845, 990/4225, 0.234 or a "DEF = …" value before sol1-total line 4 (index 3). Never show 647/845 before traps.
- Never show cos, trig, "orthic", "orthocenter", or the product 2·(33/65)(5/13)(3/5).
- Never show 3235 before sol1-total line 3 (index 2).
- Choices row (in question scene): A 5774/38025, B 198/845, C 1/4, D 1/2, E 647/845 (\dfrac, ≥ 48 px).
- Spoken "A B" = segment AB on screen; fractions as \dfrac.

## Scenes (line index from 0)

**intro** (≤ 8 s, figure from frame 0): ABC with the three heights and DEF drawn. L0: the three corners shade in their colours one by one;
then the B-corner copy animation (ghost ABC scales + flips onto BFD). L1: small "flipped!" tag next to corner B; a tiny ghost ABC
icon next to each corner (A and C corners just pulse, no full animation needed).

**question**: question card (right panel) with the prompt text + choices row; figure stays. L0 side labels 13/14/15 pop. L1 feet D, E, F
pop with right-angle marks as each is named. L2 DEF fills light grey with a "?" in the middle. L3 name line.

**asked**: L0 zoom-ish highlight on foot D with its right-angle mark, caption-free label "foot = right angle". L1 DEF outline bold; the three
corners flash, then a "whole − 3 corners" row: `[DEF] = [ABC] − (corner A + corner B + corner C)`.

**try1**: pause card, `<Countdown seconds={5}>`, question + figure visible.

**sol1-rule**: show only corner A (purple). L0 highlight angle A arc in both triangles. L1 row:
`\dfrac{[AFE]}{[ABC]} = \dfrac{AF}{AB}\cdot\dfrac{AE}{AC}`. L2 two mini steps: ABC → ABE (base AC → AE, height from B shown dashed),
then ABE → AFE (base AB → AF, height from E dashed). Draw BE as the shared height in step 1, and the perpendicular from E onto AB in step 2.

**sol1-d**: L0 height AD highlighted, two right triangles ABD (left) and ADC (right) tinted. L1 rows: `BD^2 = 13^2 - h^2`, `DC^2 = 15^2 - h^2`.
L2 `BD^2 - DC^2 = 13^2 - 15^2 = -56`. L3 `BD + DC = 14`, `DC - BD = 56 \div 14 = 4`, then `BD = 5,\; DC = 9` (labels 5 and 9 appear under BC).

**sol1-ef**: L0 height BE highlighted; row `AE^2 - EC^2 = 13^2 - 14^2 = -27`. L1 rows `AE + EC = 15`, `EC - AE = \dfrac{27}{15} = \dfrac95`,
`AE = \dfrac{33}{5},\; EC = \dfrac{42}{5}` (labels on CA). L2 height CF; row `AF^2 - FB^2 = 15^2 - 14^2 = 29`. L3 `AF + FB = 13`,
`AF - FB = \dfrac{29}{13}`, `AF = \dfrac{99}{13},\; FB = \dfrac{70}{13}` (labels on AB). Clear old rows between D / E / F (one foot per panel).

**sol1-corners**: corner shading one at a time. L0 purple corner A: `\dfrac{AF}{AB}\cdot\dfrac{AE}{AC} = \dfrac{99}{169}\cdot\dfrac{11}{25}`
(small note: 33/5 ÷ 15 = 11/25). L1 `= \dfrac{1089}{4225}`. L2 green corner B: `\dfrac{70}{169}\cdot\dfrac{5}{14}`. L3 `= \dfrac{25}{169}`.
L4 amber corner C: `\dfrac{9}{14}\cdot\dfrac{14}{25} = \dfrac{9}{25}` (14 cancel shown with \cancel on both 14s).
Keep three result chips (one per corner, its colour) for sol1-total.

**sol1-total**: L0 chips convert: 25/169 → 625/4225, 9/25 → 1521/4225 (show ×25/×25 and ×169/×169). L1 sum row 1089 + 625 + 1521.
L2 `= 3235`, then `4225 - 3235 = 990`, DEF fills with `\dfrac{990}{4225}`. L3 `\div 5` on top and bottom → `\dfrac{198}{845}`; Answer badge
(chime at END of L3); choice B highlights green.

**sol2-b**: L0 three tiny ghost icons. L1 right triangles ABD and CBF outlined (both have the right angle mark, share angle B arc).
L2 row `\dfrac{BD}{BA} = \dfrac{BF}{BC} = \dfrac{5}{13}` (BD = 5 from solution 1). L3 run the B-corner copy animation (scale 5/13 then flip),
landing on BFD; tag "flipped copy, scale 5/13".

**sol2-ac**: L0 triangle CDA highlighted, row `\dfrac{CD}{CA} = \dfrac{9}{15} = \dfrac35`; C-corner copy animation lands on CDE.
L1 `EC = 14 \cdot \dfrac35 = \dfrac{42}{5}` (same 42/5 as before). L2 `AE = 15 - \dfrac{42}{5} = \dfrac{33}{5}`, `\dfrac{AE}{AB} = \dfrac{33}{65}`;
A-corner copy animation lands on AFE.

**sol2-sum**: L0 rule card "area × scale²". L1 three scale chips in corner colours: 33/65, 25/65 (= 5/13), 39/65 (= 3/5).
L2 squares: 1089/4225, 625/4225, 1521/4225. L3 flash "same numbers!" next to the solution-1 chips, then `\dfrac{198}{845}`, choice B green.
L4 two-row compare card: "Cut corners: any points on the sides" / "Shrunk copies: feet of heights → faster".

**traps** (trap cards, red #ef4343 for the wrong value):
- L0–L1 Choice C 1/4: dashed ghost midpoint triangle, midpoints (7,0), (9.5,6), (2.5,6) → screen (480,780), (580,540), (300,540);
  L1 marker at 7 (midpoint) vs D at 5 on BC. Card: "midpoints → 1/4; feet ≠ midpoints".
- L2 Choice E 647/845: the three corners shaded, card `\dfrac{1089 + 625 + 1521}{4225} = \dfrac{3235}{4225} = \dfrac{647}{845}` labelled "outside DEF".
- L3 Choice D 1/2: card `\dfrac{3235}{4225} > \dfrac12` ("corners alone > half").
- L4–L5 Choice A 5774/38025: swapped labels 9 | 5 under BC in red. L5 card: scales `\dfrac{33}{65},\ \dfrac{9}{13},\ \dfrac{5}{15} = \dfrac13`,
  `1 - \left(\dfrac{33}{65}\right)^2 - \left(\dfrac{9}{13}\right)^2 - \left(\dfrac13\right)^2 = \dfrac{5774}{38025}`.

**variant**: new figure: B(0,0), C(6,0), A(3,4); screen at 80 px/unit: X = 200 + 80x, Y = 780 − 80y → A(440,460), B(200,780), C(680,780).
Labels AB = 5, AC = 5, BC = 6; feet D(3,0) → (440,780), E (foot from B on CA) = (96/25, 72/25) = (3.84, 2.88) → (507.2,549.6),
F (foot from C on AB) = (2.16, 2.88) → (372.8,549.6) (AE = AF = 7/5; E and F mirror each other). Draw the heights and DEF.
L1 "?" in DEF. Show the question text + nothing else (no choices).
**try2**: pause card, `<Countdown seconds={5}>`.
**variant-sol**: L0 `3,4,5` right triangle ABD highlighted, BD = 3, DC = 3. L1 scales 3/5 at B and C. L2 `EC = 6\cdot\dfrac35 = \dfrac{18}{5}`,
`AE = 5 - \dfrac{18}{5} = \dfrac75`. L3 `\dfrac{7}{25}`, chips 7/25, 15/25, 15/25. L4 `49 + 225 + 225 = 499`. L5 `\dfrac{625-499}{625} = \dfrac{126}{625}`
(answer badge, chime at END of L5).

**recap**: L0 main figure with three corners + their tiny copy icons. L1 row `[DEF] = [ABC]\,(1 - k_A^2 - k_B^2 - k_C^2)` with k labelled "scale"
(or in words: "whole − (scale)² × 3 corners"). L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"3 Tiny Copies?"**. Figure big on the right: ABC (labels 13, 14, 15), three heights dashed,
right-angle marks, three corners shaded purple/green/amber, DEF white with a bold outline and a "?" inside. Optionally a small flipped
ghost ABC beside corner B. No answer, no fractions, no choices, no captions.
