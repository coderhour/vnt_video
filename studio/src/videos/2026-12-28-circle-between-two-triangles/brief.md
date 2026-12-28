# Build brief: 2026-12-28-circle-between-two-triangles

Question `amc_practice_amc10_mock_test_template:c2-053` (level 5). Answer **A = 1344/65** (index 0). Variant (5-12-13) answer **60/13**.
Parent (TWIN): `2026-12-01-touch-point-triangle`. `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question visible,
chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Triangle \(ABC\) has \(AB=13\), \(BC=14\) and \(CA=15\). Its inscribed circle touches \(BC\), \(CA\) and \(AB\) at \(D\), \(E\) and \(F\). What is the area of triangle \(DEF\)?"
Choices: A \(\dfrac{1344}{65}\), B \(21\), C \(28\), D \(\dfrac{2688}{65}\), E \(42\).

## What differs from the parent (leftovers to avoid)
- Choices: the answer is **A** (parent C); 21 is **B** (parent D); 2688/65 is **D** (parent E). 28 and 42 are new. The parent's 336/65 and 672/65 are NOT choices here
  (336/65 still appears as one shoelace term).
- Intro: guess-first ("a quarter?"), no red "21?" chip and no midpoint ticks. The question names D, E, F.
- sol1-area has one line fewer (parent L0 + L1 are merged). sol1-answer ends with 16/65 against 16/64. Traps, variant and sign-off are new.
- Same as parent: figure, sol1-tangents, sol1-corners, sol2-points, sol2-shoelace.

## Figure (maths coordinates, y up; e.g. screen = (200 + 40x, 800 - 40y))
- B (0,0), C (14,0), A (5,12). Incircle centre (6,4), radius 4: draw the circle only, never label the centre or radius.
- D (6,0) on BC, E (46/5, 32/5) = (9.2, 6.4) on CA, F (30/13, 72/13) = (2.31, 5.54) on AB.
- Height foot (5,0), D (6,0) and midpoint (7,0) are 1 unit apart: foot only in sol1-area, midpoint only in traps.
- DEF is scalene, not right. Corner triangles: AFE (pieces 7, 7), BFD (6, 6), CDE (8, 8).
- Colours: circle #7b61ff, DEF #0cc281 light fill, three soft tints for the corners, traps #ef4343.

## Not on screen too early
- 84: not before sol1-area L3. Pieces 7, 6, 8: not before sol1-tangents L5.
- 1344/65 (except in the choices), a tick on A, 16/65, "about 20.7": not before sol1-answer L2 (tick and 16/65 at L3).
- "a quarter" in the intro is only a question: no tick, no cross.
- 60/13: not before variant-sol L4. Variant pieces not before variant-sol L1.

## Scenes
- **intro**: figure from frame 0, no numbers. L0 pulse the three touch points, then draw DEF. L1 chip "1/4 of the big triangle?".
- **question**: full question card with figure. L0 labels 13 on AB, 14 on BC, 15 on CA. L1 pulse D, E, F as named. L2 shade DEF, "Area = ?", choices row.
- **asked**: L0 trace the triangle, then the circle. L1 shade DEF, goal "Area of DEF = ?". **try1**: PauseCard with question, figure and choices.
- **sol1-area**: L0 dashed height from A to (5,0), right-angle mark. L1 5, 12, 13 on the left piece. L2 9, 12, 15 on the right piece, "5 + 9 = 14". L3 "1/2 · 14 · 12 = 84".
- **sol1-tangents**: L0 equal ticks on AF = AE, BF = BD, CD = CE. L1 labels x (at A), y (at B), z (at C). L2 "x + y = 13", "y + z = 14". L3 "z + x = 15".
  L4 "2(x + y + z) = 42", "x + y + z = 21". L5 "x = 21 − 14 = 7", "y = 21 − 15 = 6", "z = 21 − 13 = 8"; figure relabelled 7,7 / 6,6 / 8,8.
- **sol1-corners**: L0 shade AFE, BFD, CDE; "DEF = 84 − 3 corners". L1 corner A with one angle arc shared by both triangles. L2 "AF = 7 of 13", "AE = 7 of 15".
  L3 shrink in two steps: first side AB to 7/13 (area × 7/13), then side AC to 7/15 (area × 7/15).
  L4 "A: 7/13 · 7/15 · 84 = 1372/65". L5 "B: 6/13 · 6/14 · 84 = 1080/65". L6 "C: 8/14 · 8/15 · 84 = 1664/65".
- **sol1-answer**: L0 "(1372 + 1080 + 1664)/65 = 4116/65". L1 "84 = 5460/65". L2 "(5460 − 4116)/65 = 1344/65", answer reveal.
  L3 choice A green; "1344/5460 = 16/65". L4 "1/4 = 16/64", "16/65 < 16/64".
- **sol2-points**: L0 grid and axes. L1 B (0,0), C (14,0), A (5,12). L2 D (6,0). L3 arrow from B, "6/13 of the way to A". L4 F = 6/13 · (5, 12) = (30/13, 72/13).
  L5 arrow from C, "8/15 of the way to A". L6 E = (14, 0) + 8/15 · (−9, 12) = (46/5, 32/5).
- **sol2-shoelace**: L0 the points D, E, F in a column. L1 6(32/5 − 72/13) = 336/65; 46/5 · (72/13 − 0) = 3312/65; 30/13 · (0 − 32/5) = −960/65; total 2688/65.
  L2 "÷ 2 = 1344/65", green check. L3 "pick this when the corners land on easy grid points".
- **traps**: L0 card B = 21, side midpoints and their triangle drawn on the figure. L1 "84 ÷ 4 = 21"; on BC, D at 6 against the midpoint at 7.
  L2 cards C "84 ÷ 3 = 28" and E "84 ÷ 2 = 42". L3 the three corners shaded, "4116/5460 > 3/4". L4 card D "2688/65 = 2 × 1344/65", "forgot ÷ 2".
- **variant**: right angle C (0,0), A (12,0), B (0,5); circle centre (2,2), radius 2 (not labelled); touch points (2,0), (0,2), (36/13, 50/13). Labels CB = 5, CA = 12, AB = 13. "Area = ?". **try2**: PauseCard.
- **variant-sol**: L0 "1/2 · 5 · 12 = 30", "(5 + 12 + 13)/2 = 15". L1 "C: 15 − 13 = 2", "A: 15 − 5 = 10", "B: 15 − 12 = 3", equal ticks on the figure.
  L2 "C: 2/5 · 2/12 · 30 = 2". L3 "A: 10/12 · 10/13 · 30 = 250/13", "B: 3/5 · 3/13 · 30 = 54/13". L4 "30 − 2 − 250/13 − 54/13 = (390 − 26 − 250 − 54)/13 = 60/13", reveal.
- **recap**: L0 "touch-point triangle = whole − 3 corners". L1 "corner = area × t/side × t/side". L2 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
B 21: midpoint triangle, a quarter of 84 · C 28: a third of 84 · D 2688/65: shoelace total not halved · E 42: half of 84.

## Thumb
Chip "AMC 10 Practice", hook **"Find the Shaded Part"** ("Part" red). Figure: the 13-14-15 triangle, big, with side labels, circle, three dots and DEF shaded with "?".
No answer, no choices, no height, no tangent pieces.

## As built (differences from the plan above)
- Composition keys every reveal to `words.json` (`wf`, throws if a phrase is missing); no duration assertions.
- `asked` and both pause cards show the question card and the figure (try1 also the choices; try2 no choices). The countdown is drawn at 0.7 size (`SmallCountdown`).
- sol1-corners L3 shows the two shrink steps (AB to AF, then AC to AE) as rows plus a dashed triangle AFC, then AFE; results 1372/65 etc. appear on "eighty-four".
- sol2-shoelace: points in one row, the three terms in a grid that stays, total and half on the last row; the rule is a note ("each x × (next y − previous y)").
- traps: rows B 84/4, C 84/3 and E 84/2 side by side, then 4116/5460 > 3/4; D card replaces them.
