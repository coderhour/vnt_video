# Brief: 2026-12-24-pac-from-two-areas (script only; Composition not built yet)
Question `amc_practice_amc8_geometry_template:c1-868` (Level 4). Answer **10** (choice C, index 2). Variant (10 by 6, areas 10 and 9) answer **11**.
Prompt (verbatim): "Rectangle \(ABCD\) has \(A = (0, 0)\), \(B = (12, 0)\), \(C = (12, 8)\) and \(D = (0, 8)\). Point \(P\) is inside it. Triangle \(PAB\) has area \(18\) and triangle \(PBC\) has area \(20\). What is the area of triangle \(PAC\)?"
Choices A–E, in order: 2, 8, 10, 28, 30.
Parent: `2026-11-18-point-in-square-areas` (NEAR: same style of figure, but a rectangle, the other diagonal, and here both given triangles DO lie in the half that holds P).
`narration.json` + `verify.py` are the contract. Lines are 1-based per scene. Text ≥ 48 px, KaTeX ≥ 56 px, stage above y 860, equation panel x 980–1880, one idea per row.

**Letter collision:** the corners are A–D, so choices are NEVER lettered: chips with values only. Reveals highlight a chip by value.

## Colours
PAB blue #3c83f6; PBC amber #f59f0a; PAC green #0cc281 (target); PDA violet #7b61ff; PCD grey; traps red #ef4343.

## Figures (A bottom-left, B bottom-right, C top-right, D top-left)
- **Q, OFF-scale** (intro, question, asked, try1): rectangle 900 × 640 px, P at 48% across and 33% up. PAC measures 7.2, nearest 8 (verify.py).
  Corner labels with coordinates, no grid, no ticks.
- **S, true scale** (from sol1-find L1): 70 px per unit, 840 × 560, P = (7, 3).
- **V, OFF-scale** (variant, try2): 900 × 640 px, sides labelled 10 and 6, P at 55% across and 30% up. **V true** (variant-answer): 84 px per unit, 840 × 504, P = (7, 2).

## Never before it is spoken
P's coordinates or heights, the areas 28, 30, 48 (28 and 30 only as chips) before the solutions; 10 only as a chip before sol1-cut L6.
Variant: 30, 19 and P = (7, 2) not before variant-answer; 11 not before L4. P's position is never labelled in the variant.

## Scenes
- **intro**: figure Q, PAB and PBC tinted, PAC outlined with "?".
- **question** L1 rectangle draws. L2 corner coordinates in turn. L3 P, "18" and "20" in their triangles. L4 PAC outlined, chips pulse as read. L5 name line.
- **asked** L1 "12 wide", "8 tall". L2 diagonal AC thickens, a dashed height from P with "?".
- **try1** pause card, countdown 5.
- **sol1-find** L1 morph to S, PAB alone, base 12. L2 "6 × height = 18", "height = 3". L3 PBC, base 8, "4". L4 "4 × height = 20", "5". L5 "12 − 5 = 7", P "(7, 3)".
- **sol1-cut** L1 diagonal with steps 3 across, 2 up. L2 mark (6, 4) on the line; P at (7, 3) below it. L3 triangle ABC tinted, "½ × 12 × 8 = 48".
  L4 three pieces separate a little. L5 "18 + 20 = 38", "48 − 38". L6 "= 10", chip 10 ✓, chime.
- **sol2** L1 heading. L2 ghost P on D's side: PAB and PBC together cover ABC and spill over. L3 "≥ 48" crossed, "38 < 48", ghost P returns to B's side.
  L4 PBC and PDA with widths 5 and 7 adding to 12 (labels 5 and 7 not spoken: show one bar "12"). L5 "½ × 8 × 12 = 48", "48 − 20 = 28" in PDA.
  L6 two bars of 48: [PBC | PDA] over [PBC | PAB + PAC], so PDA lines up with PAB + PAC. L7 "28 − 18 = 10". L8 when-to-use pill.
- **traps** one card each, headed by value: 2 (L1; bank note) "20 − 18", PAB and PBC side by side, no overlap. 8 (L2; bank note) "28 − 20", PBC red, PAB is right. 28 (L3; bank note) PDA violet.
  30 (L4) PCD, "height 8 − 3 = 5", "6 × 5 = 30". L5 habit pill, with "28 = PAB + PAC".
- **variant** figure V + card. **try2** countdown 5.
- **variant-answer** L1 "½ × 10 × 6 = 30". L2 "10 + 9 = 19 < 30". L3 the three pieces, "30 − 19". L4 11, chime.
- **recap** L1 PAC as what's left of ABC. L2 the two sides of the diagonal. L3 SignOff "See you next time!".

## Thumb
Hook "The Slanted Triangle" + figure Q with 18 and 20 in their triangles and "?" in PAC. No P coordinates, no 48, no 10.

## As built (Composition.tsx)
Right panel starts at x 1000. Off-scale figures (Q, V) carry a "not to scale" note between the top corner labels; it fades out as sol1-find morphs Q → S.
Drawn sizes: Q 768 x 544, V 760 x 492 (same fractions as above), V true 80 px per unit. The intro figure starts centred and slides left at the end.
Corner labels show coordinates (A (0, 0) …) on the rectangle scenes. sol1-cut pieces separate 14 px; sol2 L6 uses two 48-unit bars (15 px per unit); trap cards use a 46 px/unit true-scale mini figure.
Thumb hook "The Slanted Triangle", figure Q with 18, 20 and "?".
