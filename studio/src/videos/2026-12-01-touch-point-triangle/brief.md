# Builder brief: 2026-12-01-touch-point-triangle

Question: amc_practice_amc10_geometry_template:c1-298. Answer **C = 1344/65** (verify.py asserts everything below).
Hook pattern: trap-first (the trap is 21 = the midpoint triangle's area = the semiperimeter). Sign-off: "Now go try the variant again without me!"
60 narration lines. Title: "13-14-15 Triangle: Join the Touch Points | AMC 10 Geometry". **Thumb hook: "Think It's 21?"** (21 in red).

## Figure (maths coordinates, y up; scale ~40 px/unit, e.g. screen = (200 + 40x, 800 - 40y))
- B (0,0), C (14,0), A (5,12). AB = 13, BC = 14, CA = 15. Area 84.
- Incenter I (6,4), r = 4 (do NOT show r or I's coords as a step; only draw the circle and, optionally, the centre dot).
- Touch points: D (6,0) on BC, E (46/5, 32/5) = (9.2, 6.4) on CA, F (30/13, 72/13) ≈ (2.31, 5.54) on AB.
- Height foot H (5,0); midpoint of BC M (7,0). H, D, M are 1 unit apart each: label H only in sol1-area, M only in traps, never all at once.
- Triangle DEF is scalene, not right (checked), so nothing misleads. Corner triangles: AFE (top, 7/7), BFD (left, 6/6), CDE (right, 8/8).
- Colours: big triangle outline text colour; circle secondary #7b61ff; DEF filled primary #0cc281 (light); corner triangles three soft distinct tints; traps red #ef4343.

## Scenes
- **intro** (L1–2): figure from frame 0: triangle + incircle + DEF shaded. L1: big red "21?" chip with a strike when "wrong" is said. L2: put midpoint ticks on the sides vs the touch-point dots, show they don't coincide (e.g. on BC: D at 6 vs midpoint at 7). Don't reveal 1344/65.
- **question** (L1–4): full question card by ~8 s with the figure: side labels 13 (AB), 14 (BC), 15 (CA) on L1; pulse the three touch points D, E, F on L2; draw DEF + "Area = ?" on L3. Choices row A–E (Tex: 336/65, 672/65, 1344/65, 21, 2688/65) can sit on the card.
- **asked** (L1–2): highlight "13, 14, 15", "touches", goal "Area of DEF = ?".
- **try1**: PauseCard, Countdown seconds 5, question + figure still visible.
- **sol1-area** (L1–5): L2 draw dashed height from A to H (5,0) with right-angle mark. L3 label BH = 5, height 12, AB = 13 (green 5-12-13). L4 HC = 9, CA = 15 (9-12-15), and "5 + 9 = 14" under BC. L5 row "½ · 14 · 12 = 84".
- **sol1-tangents** (L1–6): L1 colour the two tangent pieces at each corner the same (AF = AE, BF = BD, CD = CE) with equal tick marks. L2 label x at A pieces, y at B, z at C. L3 rows "x + y = 13", "y + z = 14"; L4 "z + x = 15"; L5 "2(x+y+z) = 42 ⇒ x+y+z = 21"; L6 "x = 21 − 14 = 7", then "y = 6", "z = 8" (y = 21 − 15, z = 21 − 13 can be shown small). Then relabel pieces 7,7 / 6,6 / 8,8 on the figure.
- **sol1-corners** (L1–7): L1 shade the three corner triangles AFE, BFD, CDE; "DEF = 84 − 3 corners". L2 zoom/highlight corner A with its angle arc at A (same arc on the big triangle). L3 show AF = 7 of AB = 13 and AE = 7 of AC = 15. L4 rule card: "same angle: area × (7/13) × (7/15)". L5 row "A: 7/13 · 7/15 · 84 = 1372/65". L6 "B: 6/13 · 6/14 · 84 = 1080/65" (may show = 216/13). L7 "C: 8/14 · 8/15 · 84 = 1664/65" (= 128/5). Keep results over 65 so the sum is visible.
- **sol1-answer** (L1–4): L1 "1372 + 1080 + 1664 = 4116" (over 65). L2 "84 = 5460/65". L3 "5460 − 4116 = 1344" -> **1344/65** answer reveal (Answer component, chime at END of L3). L4 choice C chip green; "≈ 20.7, just under 21" note (≈20.7 on screen only, not spoken).
- **sol2-points** (L1–7): grid/axes with y up. L2 plot B (0,0), C (14,0), A (5,12). L3 D (6,0). L4 arrow from B toward A, fraction "6/13 of the way". L5 F = (30/13, 72/13) (show as 6/13·(5,12)). L6 arrow from C toward A "8/15 of the way". L7 E = (46/5, 32/5) (C + 8/15·(−9, 12) = (14 − 72/15, 96/15)).
- **sol2-shoelace** (L1–4): L1 shoelace layout of D, E, F. L2 three terms: 6·(32/5 − 72/13) = 336/65, 46/5·72/13 = 3312/65, 30/13·(0 − 32/5) = −960/65; total **2688/65**. L3 "÷ 2 = 1344/65" green check. L4 small "pick when: corners on easy grid points".
- **traps** (L1–7): trap cards, red. L1 D = 21. L2 midpoint triangle drawn on the figure (midpoints of the sides), "84 ÷ 4 = 21". L3 on BC: D at 6 vs midpoint M at 7 — the gap shown. L4 "s = (13+14+15)/2 = 21". L5 E = 2688/65 = 2 × 1344/65 ("forgot ÷2"). L6 B = 672/65 = 1344/65 ÷ 2. L7 A = 336/65 = 1344/65 ÷ 4.
- **variant** (L1–2): right triangle, right angle C (0,0), B (6,0), A (0,8) (scale bigger), incircle centre (2,2) r = 2, touch points on CB at (2,0), on CA at (0,2), on AB at (18/5, 16/5). Labels 6, 8, 10. "Area = ?" No answer.
- **try2**: PauseCard, Countdown 5.
- **variant-sol** (L1–5): L1 "½·6·8 = 24", "s = 12". L2 pieces: C 12 − 10 = 2, A 12 − 6 = 6, B 12 − 8 = 4 (equal ticks on the figure). L3 "C: 2/6 · 2/8 · 24 = 2". L4 "A: 6/8 · 6/10 · 24 = 54/5", "B: 4/6 · 4/10 · 24 = 32/5". L5 "24 − 2 − 54/5 − 32/5 = 24/5" answer reveal, chime at end of L5.
- **recap** (L1–3): one card: "Touch-point triangle = whole − 3 corners", "corner = area × (t/side) × (t/side)", "t = s − opposite side". L3: `<SignOff text="Now go try the variant again without me!">`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's 21?" (96 px, "21" red); figure: the 13-14-15 triangle big with side labels 13/14/15, incircle, the three touch points as dots and DEF shaded with a "?". No answer, no choices.
