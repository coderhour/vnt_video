# Builder brief: 2026-12-15-two-triangles-same-radius

Question `amc_practice_amc10_geometry_template:c5-112` (AMC 10, level 5). Answer **8√5** (choice E, correct_index 4).
AB = 10, AC = 12, circumradius 15/2. Height AH = 8, BH = 6, CH = 4√5. BC = 4√5 + 6 (H between B and C) or 4√5 − 6 (H outside, B between H and C).
`verify.py` checks everything (brute-force scan of BC by circumradius, exact steps, figure coordinates, the angle-in-semicircle and same-arc facts for BOTH triangles, traps, variant). 60 lines. Hook pattern: surprise (as assigned).
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4.
Sign-off: `<SignOff text="Keep that pencil moving!" />` on recap L3.

## Packaging
- Title: "Sides 10 and 12, Radius 7.5: Find BC | AMC 10 Geometry" (54 chars).
- **Thumb hook: "Two Triangles?!"** (shares no word with the title).
- Pairs considered: (1) "Two Triangles, One Radius: Find BC" / "Only One?"; (2) **chosen** above / "Two Triangles?!";
  (3) "The Hidden Second Triangle | AMC 10 Geometry" / "10, 12, r = 7.5"; (4) "One Circle Fits TWO Triangles" (rejected: false, they are two different circles of equal radius);
  (5) "Radius 7.5 Fits Two Triangles | AMC 10 Geometry" / "Find Every BC". (2) beat (5): the concrete numbers lead, and the "two triangles" surprise stays in the thumb instead of being spent in the title.

## Global rules
- Lines are numbered 1–60 across the whole video (scene-local numbers in brackets).
- Never show **AH = 8** before L23 (sol1-similar [3]); before that the height is just "AH" / "?".
- Never show BH = 6 before L25, CH = 4√5 before L27, BC = 4√5 + 6 as a result before L28, 4√5 − 6 as a result before L32.
- Never show **8√5** as a result before L37 (two [9]); the choice row in `question` is the only exception (all 5 choices neutral, no highlight).
- Never show the second triangle (B′) before L29, except the intro hook (L2) ghost described below (no lengths on it).
- Angle A of triangle 1 is ≈ 85° — it LOOKS like a right angle. Never draw a right-angle mark at A. Right-angle marks only at H (altitude), at B in triangle ABD (L17) and at B′ in triangle 2's diameter picture (L33).
- Variant: never show AH = 12 before L54, the values 25 / 7 before L56, **32** before L57.
- Spoken "root" = √ on screen; "fifteen over two" = \dfrac{15}{2}; "seven and a half" = 7.5 (or \dfrac{15}{2}) as said. "about nine" (L35) = 4√5 ≈ 8.9 on screen.
- Stage above y ≈ 860; math labels ≥ 48 px; use \dfrac.

## Figures (math coords, y up; all to scale, checked by verify.py)
Shared frame: H = (0, 0) on a horizontal line BC, A = (0, 8) straight above H.
- Triangle 1 (inside case): B = (−6, 0), C = (4√5, 0) ≈ (8.944, 0). Circumcenter O₁ ≈ (1.472, 0.646), R = 7.5. D₁ = 2·O₁ − A ≈ (2.944, −6.708) (below line BC).
  Angles: A ≈ 85.1°, B ≈ 53.1°, C ≈ 41.8°.
- Triangle 2 (outside case): B′ = (6, 0) (mirror of B across the altitude AH), same A, H, C. Circumcenter O₂ ≈ (7.472, 7.354), R = 7.5. D₂ ≈ (14.944, 6.708).
  Angles: A ≈ 11.3°, B′ ≈ 126.9° (obtuse), C ≈ 41.8°.
- **Scale 40 (main figure, scenes intro–sol1-legs, thumb)**: px = (540 + 40x, 530 − 40y) → A (540, 210), H (540, 530), B (300, 530), C (898, 530),
  O₁ (599, 504), D₁ (658, 798), circle r 300 px (spans y 204–804, x 299–899). Draw line BC extended a bit both ways (x 240–960). Equation rows at x > 1000.
- **Scale 30 (scene `two`)**: px = (520 + 30x, 600 − 30y) → A (520, 360), H (520, 600), B (340, 600), B′ (700, 600), C (788, 600).
  Circle radius 10 about A: r 300 px, draw only the lower arc (it crosses the line at B and B′). O₁ (564, 581) r 225; O₂ (744, 379) r 225; D₂ (968, 399).
  Line y = 600 from x 250 to 1000. Rows at x > 1060.
- Label sides: "10" on AB, "12" on AC, radius as a segment O₁→ a point on the upper-right of the circle labelled "7.5" (not along AD until L14).

## Scenes
- **intro** (0:00, "The question"): triangle 1 + its circle on screen from frame 0, labels 10, 12, r = 7.5. L1: the three labels pulse in turn.
  L2: a second triangle AB′C (dashed purple, same A and C, B′ on the right of H) fades in over the first; big "TWO triangles" pill. No BC lengths. Fade the ghost out at scene end.
- **question**: full question card on the right (KaTeX), figure 1 left. L3 highlight AB = 10, AC = 12; L4 the radius \dfrac{15}{2}; L5 "sum of all possible values of BC" (Mark sweep);
  L6–L7 choice row A–E: 4√5 − 6, 4√5, 12, 4√5 + 6, 8√5 (neutral). L8 name line, nothing new.
- **asked**: L9 chips "AB = 10", "AC = 12", "R = \dfrac{15}{2}"; L10 goal chip "BC = ?" + "all possible → add them" with "+" icon.
- **try1**: pause card, `<Countdown seconds={5}>`, figure + question still visible.
- **sol1-height** ("Solution 1: the diameter trick"): L12 dashed altitude from A to H, right-angle mark at H. L13 label H, "AH = ?". L14 draw diameter A→O₁→D₁ (purple, self-drawing).
  L15 label "AD = 15" (= 2 × 7.5 row). L16 point D₁ labelled D, segment BD drawn.
- **sol1-angles**: L17 shade triangle ABD (light purple), right-angle mark at B, row "∠ABD = 90°" (half-circle = semicircle; optionally tint the half circle behind AD).
  L18 highlight minor arc AB (the arc on the left, NOT containing C or D) in orange; angle arcs at D (∠ADB) and C (∠ACB) both orange, with faint lines from D and C to the arc ends.
  L19 row "∠D = ∠C". L20 shade triangle AHC (light green) with right-angle mark at H and the orange arc at C; the two triangles get matching outlines; row "△ABD ∼ △AHC".
- **sol1-similar**: L21 row \dfrac{AB}{AD} = \dfrac{AH}{AC}; colour-match the pairs A–B–D ↔ A–H–C: AB ↔ AH (one colour), AD ↔ AC (the hypotenuses, another colour). L22 row \dfrac{10}{15} = \dfrac{AH}{12}.
  L23 row AH = \dfrac{10 \cdot 12}{15} = 8, label "8" on the altitude, chime at line end.
- **sol1-legs**: L24 highlight triangle ABH, row 10² − 8² = 36. L25 BH = 6, label "6" under BH; "6-8-10" tag. L26 highlight triangle ACH, row 12² − 8² = 80.
  L27 CH = √80 = 4√5, label under HC. L28 bracket under BC: "BC = 4√5 + 6" (≈ 14.9).
- **two** ("The second triangle", switch to scale 30 figure): L29 "?" pulsing on H between B and C. L30 keep A, H, C; draw circle radius 10 around A (lower arc, dashed) with radius label 10.
  L31 the arc hits the line at B (left, 6 from H) and B′ (right, 6 from H): "6" labels both sides of H. L32 triangle AB′C drawn (purple), bracket "BC = 4√5 − 6" under B′C (≈ 2.9).
  L33 its circle (O₂, r 7.5) draws, diameter A→D₂, right-angle mark at B′, label "R = 7.5" ✓. L34 ghost C pushed left of H (dashed, faint), row "BC = 6 − 4√5".
  L35 row "4√5 ≈ 8.9 > 6 → below 0" with red ✗. L36 row (4√5 + 6) + (4√5 − 6). L37 the two 6s strike out (\cancel on both), = 8√5, `Answer` badge 8√5, choice E lit green, chime at line end.
- **sol2** ("Solution 2: the area formula"): back to triangle 1 at scale 40 (no diameter). Rows on the right, one per line:
  L39 R = \dfrac{abc}{4K} with a key "a = BC, b = AC, c = AB, K = area". L40 K = \dfrac12 · BC · AH (shade the triangle, highlight base BC + height AH).
  L41 R = \dfrac{AB·AC·BC}{4·\dfrac12·BC·AH}, BC struck in numerator AND denominator. L42 R = \dfrac{AB·AC}{2·AH}.
  L43 \dfrac{15}{2} = \dfrac{120}{2·AH} → AH = 8 (chime). L44 ghost triangle 2 appears dashed, "works for both" tick on each. L45 pill "know R = abc/4K? → fastest".
- **traps** ("Common traps"): five choice cards, wrong ones red ✗ with a one-line note:
  L46 D 4√5 + 6 "triangle 1 only". L47 A 4√5 − 6 "triangle 2 only". L48 B 4√5 = \dfrac{(4√5+6)+(4√5−6)}{2} "average, not sum".
  L49 row (CH + BH) + (CH − BH) = 2·CH = 2·4√5 = 8√5. L50 C 12 = 2·BH = 2·6 "doubled the wrong piece". E 8√5 stays green.
- **variant** ("Your turn: a variant"): new small figure, NOT to the original's numbers: AB = 15, AC = 20, R = 12.5 (\dfrac{25}{2}); BC = "?". Math coords H = (0,0), A = (0,12), B = (−9,0), B′ = (9,0), C = (16,0)
  — but on L51–L53 show only one triangle with labels 15, 20, R = 12.5, BC = ?, and NO H/12/9/16 labels. (Triangle with B = (−9,0) is a right angle at A: don't mark it.)
  L52 the question line.
- **try2**: pause card `<Countdown seconds={5}>`.
- **variant-sol**: L54 rows AD = 25, AH = \dfrac{15·20}{25} = 12. L55 BH = √(15² − 12²) = 9, CH = √(20² − 12²) = 16 (labels). L56 BC = 16 + 9 = 25 or 16 − 9 = 7 (B and B′ both shown).
  L57 25 + 7 = 32 = 2·16, `Answer` 32, chime at end.
- **recap** ("Recap"): L58 card: AB · AC = 2R · AH (figure 1 small: diameter + height highlighted). L59 card "foot of the height on either side → count BOTH triangles" with the two-triangle mini (B, B′).
  L60 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Two Triangles?!" at 96 px. Figure: triangle 1 (scale ~40–45) with its circle, labels 10, 12 and r = 7.5 (radius segment), BC marked with a big red "?" ;
triangle 2 (A, B′, C) as a dashed purple overlay sharing A and C. No altitude numbers, no 8, no 4√5, no 8√5, no choice row.
