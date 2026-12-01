# Builder brief: 2026-11-30-orthocenter-corner-sum

Question `amc_practice_amc10_mock_test_template:c2-085`. Answer **179/3 (choice C)**. Variant (13-14-15): **97/4**.
59 narration lines. Hook pattern: trap-first (the round-number trap 60). Sign-off: `<SignOff text="Keep exploring!" />` on the last recap line.
Do not change maths or meaning; `verify.py` asserts every number below.

## The figure (one shared figure, reuse in every scene)
Math coordinates (y up), foot of the altitude from B at the origin:
- D (0,0), A (-7,0), C (32,0), B (0,24)  (CA horizontal at the bottom, B on top; AB = 25, BC = 40, CA = 39)
- H (0, 28/3 ≈ 9.33) on BD
- O (12.5, 22/3 ≈ 7.33) circumcenter; R = 125/6 ≈ 20.83
- Midpoints: M = mid BC = (16, 12), N = mid CA = (12.5, 0), P = mid AB = (-3.5, 12)
- Feet of the other altitudes: from A onto BC = (7.04, 18.72); from C onto AB = (-3.94, 10.48). Both lines pass through H (0, 9.33).
- Scale ≈ 22 px/unit → triangle ≈ 860 × 530 px. Triangle is wide and flat: fine for 16:9, put it on the left ~60%, equation rows on the right panel.
- Misleading-figure check: H and O are only ~12.6 units apart horizontally and 2 units vertically — label O to the lower-right of its dot and H to the left of BD so labels never collide. BD is vertical by construction (it IS the altitude), so the right-angle mark at D is honest. No other accidental perpendiculars: AB and BC are not perpendicular (angle B ≈ 64°).
- Side labels: AB 25, BC 40, CA 39 at 48 px+. Always label all lines through H with their right-angle marks only where they meet the side.

## Scenes
**intro** (L0): figure on screen from frame 0 (triangle, three dashed altitudes meeting at H, no numbers for distances). Big red trap chip "60?" with a cross on "It's wrong". No answer anywhere.

**question** (L0–5): L0 name line. L1 side labels pop in turn (25, 40, 39). L2 the three altitudes draw (from A, B, C) with right-angle marks, H dot pulses; then segments AH, BH, CH highlight in three colours, with "AH + BH + CH = ?" on the right. L3–5 choice row (KaTeX, `\dfrac`): A 179/6, B 59, C 179/3, D 60, E 179/2 — highlight each as read.

**asked** (L0–1): L0 isolate one altitude (from B to CA) with its right-angle mark. L1 all three altitudes meet at H; the three corner-to-H segments glow; goal row "AH + BH + CH".

**try1**: pause card, `<Countdown seconds={5}>`, question + figure visible.

**sol1-split** (chapter "Solution 1: famous right triangles"): L0 draw BD dashed→solid, label foot D, right-angle mark. L1 shade triangle ABD (light green) and BDC (light purple), BD shared highlighted. L2 show two separate right triangles as cards: 7-24-25 and 24-32-40 (with small note "= 3-4-5 × 8"). L3 slide them back to back so the 24 legs coincide; base reads 7 + 32 = 39. L4 lock labels onto the main figure: BD 24, AD 7, DC 32 (and keep 25, 40 on the hypotenuses). Note "3 sides fix a triangle".

**sol1-h**: L0 fade in a light coordinate grid with D at origin; tick labels -7, 32 on x-axis, 24 on y-axis; points A(-7,0), C(32,0), B(0,24). L1 H dot on BD with "?" height. L2 draw the altitude from A to BC with right-angle mark at BC. L3 a run/rise triangle on BC: "32 across", "24 down", slope row `-\dfrac{24}{32} = -\dfrac{3}{4}`. L4 row: perpendicular slope `\dfrac{4}{3}`. L5 step triangle from A: 7 across to BD, climb `7 \times \dfrac{4}{3} = \dfrac{28}{3}`; H lands at height 28/3. L6 the altitude from C draws and passes through the same H (green check); label "H = (0, 28/3)" on the right panel (not on the figure, keep figure clean).

**sol1-dist**: L0 highlight BH on BD; row `BH = 24 - \dfrac{28}{3} = \dfrac{44}{3}`. L1 highlight right triangle A-D-H (legs AD 7, DH 28/3); row "in thirds: 21, 28". L2 row `(21, 28, 35) = (3,4,5) \times 7` → `AH = \dfrac{35}{3}`. L3 highlight triangle C-D-H (legs 32, 28/3); row "in thirds: 96, 28". L4 row `(28, 96, 100) = (7, 24, 25) \times 4` → `CH = \dfrac{100}{3}`. L5 sum row `\dfrac{35 + 44 + 100}{3} = \dfrac{179}{3}`. L6 Answer reveal: choice C green, chime at end of line.

**sol2-copy** (chapter "Solution 2: the half-size copy"): new clean figure (same coordinates, no grid). L0 O dot appears with three equal radii OA, OB, OC (same colour, "equal" ticks). L1 midpoints M (BC), N (CA), P (AB) appear; join them into the upside-down medial triangle (purple). L2 draw the three perpendicular bisectors through M, N, P (with right-angle marks at the big sides) meeting at O. L3 show parallel arrows: NP ∥ BC, MP ∥ CA, MN ∥ AB (one pair at a time is fine); the perpendicular bisectors now carry right-angle marks against the small triangle's sides too. L4 label "O = orthocenter of the copy"; pair A ↔ M with a curved arrow (A's copy is M). L5 highlight AH (on the big triangle) and OM (on the copy) in the same colour; row `AH = 2 \cdot OM`.

**sol2-calc**: L0 draw circumcircle (radius R through A, B, C). L1 row `\text{Area} = \tfrac12 \cdot 39 \cdot 24 = 468` (show BD = 24 faintly). L2 row `R = \dfrac{25 \cdot 40 \cdot 39}{4 \cdot 468} = \dfrac{125}{6}` (use `\dfrac`, ≥48 px). L3 highlight right triangle O-M-B: right angle at M, MB = 20 = 120/6, OB = R = 125/6. L4 row `125^2 - 120^2 = 35^2` → `OM = \dfrac{35}{6}`. L5 row `AH = 2 \cdot \dfrac{35}{6} = \dfrac{35}{3}` with green check "matches". L6 rows: `OM_{CA} = \dfrac{44}{6}`, `OM_{AB} = \dfrac{100}{6}` (optional small working: 125²−117²=44², 125²−75²=100²), then `2 \cdot \dfrac{35+44+100}{6} = \dfrac{179}{3}`. L7 "when would you pick this?" pill: "no nice grid → circumcenter shortcut".

**traps** (chapter "Common traps"): choice chips row; each wrong chip turns red with its working:
- L0 A: `\dfrac{35+44+100}{6} = \dfrac{179}{6}` (forgot ×2).
- L1 E: `3 \cdot \dfrac{179}{6} = \dfrac{179}{2}` (×3 instead of ×2).
- L2 B: `\dfrac{35+42+100}{3} = \dfrac{177}{3} = 59` with 42 in red under BH's 44.
- L3 D: `\dfrac{179}{3} = 59\tfrac{2}{3} \neq 60`. C chip stays green at the end.

**variant** (chapter "Your turn: sides 13, 14, 15"): new triangle, same layout: D (0,0), A (-5,0), C (9,0), B (0,12); AB 13, BC 15, CA 14. H at (0, 15/4) — don't show H's height yet. L1 "AH + BH + CH = ?".

**try2**: pause card, `<Countdown seconds={5}>`.

**variant-answer** (chapter "Sides 13, 14, 15: the answer"): L0 altitude BD = 12; cards 5-12-13 and 9-12-15 back to back (5 + 9 = 14). L1 run/rise on BC: 9 across, 12 down → altitude slope `\dfrac{3}{4}`. L2 step from A: `5 \times \dfrac{3}{4} = \dfrac{15}{4}`, H appears. L3 `BH = 12 - \dfrac{15}{4} = \dfrac{33}{4}`. L4 AH: quarters 20, 15 → `(15,20,25) = (3,4,5)\times5` → `\dfrac{25}{4}`; CH: quarters 36, 15 → `(15,36,39) = (5,12,13)\times3` → `\dfrac{39}{4}` (both rows visible during this line). L5 `\dfrac{25+33+39}{4} = \dfrac{97}{4}` green, chime at line end.

**recap** (chapter "Recap"): L0 mini figure: altitude foot at origin, H's height arrow. L1 rule card `AH = 2 \cdot OM` with the mini copy picture. L2 SignOff `text="Keep exploring!"` at `at(scene, 2, 0.1)`.

## Thumb (`Thumb` export, `ThumbFrame`)
- Chip "AMC 10 Practice".
- Hook (96 px, red): **"Think It's 60?"** (shares no word with the title "Sides 25, 39, 40: Find AH + BH + CH | AMC 10 Orthocenter").
- Figure big on the right: the 25-39-40 triangle (coordinates above), side labels 25 / 40 / 39, the three altitudes dashed meeting at a bold H dot, AH / BH / CH drawn in three colours with a "?" — no 28/3, no 179/3, no choice row.

## Title choice (5 pairs considered)
1. "Sides 25, 39, 40: Find AH + BH + CH | AMC 10 Orthocenter" / "Think It's 60?"  ← chosen
2. "Three Altitudes, One Point: How Far? | AMC 10 Geometry" / "Not 60!"
3. "Think It's 60? Orthocenter Distances | AMC 10 Geometry" / "Where Is H?"
4. "The Orthocenter Hiding a 7-24-25 Triangle | AMC 10" / "Add 3 Lengths"
5. "AH + BH + CH in a 25-39-40 Triangle | AMC 10 Geometry" / "Spot the Trap"
#1 beat #3: the problem's own numbers and the exact AH + BH + CH ask are the hook; the trap lives on the thumb, and "Orthocenter" passes the query test ("AMC 10 orthocenter problem", "distance from vertex to orthocenter").
