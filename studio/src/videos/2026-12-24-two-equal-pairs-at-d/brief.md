# Build brief: 2026-12-24-two-equal-pairs-at-d

Question `amc_practice_amc8_mixed_template:c1-635`, AMC 8-style geometry, Level 4. Answer **58 (C, index 2)**. Variant answer **65**.
Parent: none (new figure; NEAR 2026-11-19-angle-chase-44: also tick marks, other idea).
Prompt (verbatim): In triangle \(ABC\), \(\angle A = 64^\circ\). Point \(D\) is on \(BC\), \(E\) is on \(AB\), and \(F\) is on \(AC\), with \(BD = BE\) and \(CD = CF\). What is the value of \(x\)?
Choices: A \(32\) · B \(52\) · C \(58\) · D \(64\) · E \(116\)
`narration.json` and `verify.py` are the contract.

## Figures
- **F1 off-scale (drawn A 80, x 50)**: A (465, 257), B (160, 693), C (900, 693), D (530, 693), E (372, 390), F (638, 431)
- **F2 true, B 60, C 56**: A (501, 179), B (160, 771), C (900, 771), D (508, 771), E (334, 469), F (681, 445)
- **F2b true, B 70, C 46 (sol1-again only)**: A (363, 197), B (160, 753), C (900, 753), D (508, 753), E (279, 426), F (628, 471)
- **F3 variant off-scale (drawn A 76, x 52)**: A (351, 261), B (160, 689), C (900, 689), D (508, 689), E (301, 372), F (591, 448)
- **F4 variant true, B 70, C 60**: A (465, 170), B (243, 780), C (817, 780), D (513, 780), E (335, 526), F (665, 516)
Triangle ABC plus segments DE and DF. One tick on BD and BE, two ticks on CD and CF. Arc 64° at A, x° at D between DE and DF. Nothing at B or C before the pause.
verify.py measures these coordinates.

## Global rules
- Line numbers are 1-based within a scene. Coordinates are stage px on 1920x1080 (y down), figure box x 160-900, y 170-780; the right half (x >= 1000)
  is for the question card, choices and equation rows. Point labels sit outside the figure, >= 48 px. Badge "AMC 8-style · Level 4".
- Before the pause use F1 only (OFF-scale, small "not drawn to scale" note). From Solution 1 on use F2 (true scale). F3 = variant, off-scale; F4 = variant answer.
- Labels show the GIVEN values, never the drawn ones. Marked x stays "x" until the reveal line, then turns into the value (one strong motion beat + chime).
- Purple #7b61ff = unknown / x, green #0cc281 = given and found, red #ef4343 = trap cards, #21c45d = correct choice.
- One equation per row; write each angle on the figure when it is said and keep it there. Choice chips are not figure points: highlight the chip for "Choice B".
- NOT on screen: 58 before sol1-line L3. No value at B or C before sol1-pick L4 (60 and 56 are PICKED: show them in dashed amber boxes, "we chose"). 65 before variant-answer L3.

## Scenes (pause cards try1 / try2: Countdown 5 s, figure and question stay visible)
- **intro**: F1; B and C get small padlocks, "x" at D.
- **question**: L2 triangle, 64°. L3 D, E, F pop on their sides. L4 single ticks, then double ticks. L5 x° pulses, choice row A 32, B 52, C 58, D 64, E 116.
- **asked**: L1 the pairs BD/BE and CD/CF light up from their corner. L2 goal box "x = ?".
- **sol1-pick** (F2): L1-2 row B + C = 180 − 64 = 116. L3 a bar of length 116 split by a sliding divider. L4 it stops at 60 | 56. L5 triangle BDE tinted, equal arcs at D and E. L6 row (180 − 60) ÷ 2 = 60. L7 triangle CDF tinted, row (180 − 56) ÷ 2 = 62.
- **sol1-line**: L1 straight side BC thick at D, three angles fanned. L2 60 + 62 = 122, x = 180 − 122. L3 reveal.
- **sol1-again**: the divider slides to 70 | 46, the figure becomes F2b; 55° and 67° at D, sum 122, x = 58. Move E, F and A together as a true triangle at each frame (A stays 64°), or cut; no broken in-betweens.
- **sol2** (F2, letters only at B, C): L1 two small triangles, 2 × 180 = 360. L2 360 − 116 = 244. L3 the four angles colored in two equal pairs. L4 244 ÷ 2 = 122 at D. L5 180 − 122 = 58, divider slides freely. L6 116 ÷ 2 = 58. L7 plain.
- **traps**: red cards in the spoken order E, D, A, B; L4 row 180 − 64 − 64 = 52; L5 122 vs 128.
- **variant / try2**: F3, 50° at A, "?" at D. **variant-answer** (F4): L1 180 − 50 = 130; L2 130 ÷ 2; L3 reveal; L4 picked 70 | 60, 55° and 60° at D.
- **recap**: F2; L3 sign-off card.

## Traps
A 32 = half of angle A. B 52 = 180 − 64 − 64. D 64 = angle A. E 116 = B + C, not halved.

## Thumb
Chip "AMC 8 Practice". Hook "B and C Are Secret" with F1, 64° at A, ticks, red "x" at D; no numbers at B or C.
