# Build brief: 2026-12-24-staircase-net-point-p
Question `amc_practice_amc8_mock_test_template:c2-619`. Answer **D** (index 3). Variant answer **L**.
Prompt: "The net shown is folded to make a cube. Which lettered point meets point \(P\)?" Choices: A, B, C, D, E.
Parent: `2026-10-31-five-rectangles` (unrelated, NEAR). Everything is new.

## Global
Line numbers are 1-based within a scene (`sol1-x L2`). `caption_digits` is on, with `captions` overrides. Math at 48 px or more.
Right answers green #21c45d, traps red #ef4343, main accent #0cc281, second accent #7b61ff. Full question + A-E chips on screen by about 8 s;
each chip pulses as it is read. try1 / try2: PauseCard + 5 s countdown (hold 5) with the question still visible; try2 has no choices.
Recap last line: SignOff card. The chosen chip turns green only on the reveal line.

## Figure (grid units, y down; draw at about 130 px per unit)
Squares (top left corner): 1 (0,0), 2 (1,0), 3 (1,1), 4 (2,1), 5 (2,2), 6 (3,2). It is the bank's net exactly.
Points: P (0,0), A (2,0), B (4,2), C (2,3), D (3,3), E (4,3). Numbers 1-6 appear only from sol1-zip L1.
Which spots land together (from verify.py): {P, D}, {(1,0), E}, {(0,1), (1,2), C}, {A, (3,1), B}, and the inside turns (1,1), (2,1), (2,2), (3,2) alone.

## Scenes
- intro: the net with P glowing; it starts to fold (a 3D hint) and opens again. Do not show where P lands.
- question: L2 net, L3 P then the letters, L4 chips.
- asked: L1 a plain cube, one corner lit. L2-3 14 dots on the net, 8 on the cube.
- sol1-zip: L1 numbers 1-6. L2 cube corner with three coloured faces. L3 dot at (1,1), squares 1, 2, 3 tinted. L4 edges (0,1)-(1,1) and (1,1)-(1,2) swing
  together like a zipper. L5 the same at (2,1), (2,2), (3,2).
- sol1-teams: L1 green team (0,1), (1,2), (2,3). L2 C labelled, tag "3 squares: full". L3 violet team A (2,0), (3,1), B (4,2), "full". L4 tally 4 + 2 = 6 full, 2 left.
  L5 light P, (1,0), D, E. L6 edge P-(1,0) lit, red cross. L7 tags: P 1 square, E 1 square. L8 D green, line P-D. L9 squares 1, 5, 6 tinted, `1 + 2 = 3`.
- sol2: L1 a lone pair of squares with its long diagonal jump. L2 the pair folds; three coloured edges: across, back, down. L3 opposite corners of the cube lit.
  L4 net: arc P (0,0) → (2,1). L5 arc (2,1) → D (3,3). L6 cube: there and back. L7 pill.
- traps: L1 line P-A bent once over the cube's edge. L2 violet team. L3 green team, (0,1) one edge below P. L4 (1,0) and E joined.
- variant: L1-2 net 2: squares (0,0), (1,0), (2,0), (2,1), (3,1), (4,1). L3 P (0,0); J (2,2), K (3,2), L (4,2), M (5,2). L4 "Which one meets P?".
- variant-answer: L1 numbers, arc (0,0) → (2,1). L2 (2,1) = top left of square 4; the next arc starts. L3 the arc ends on (4,2). L4 L green.
- recap: L1 three faces at a corner. L2 the jump. L3 paper net, sign-off.

## Not on screen early
Any fold, zip or link that shows P with D before sol1-teams L8; P with L before variant-answer L3-4. The intro's hint fold must stop well short of closing.

## Traps
A two edges along a straight line, a face diagonal away. B lands on A. C lands one edge below P. E lands one edge right of P.

## Thumb
Chip "AMC 8 Practice". Hook: "Where Does **P Go?**". Figure: the flat net with only P marked. No numbers, no arcs.
