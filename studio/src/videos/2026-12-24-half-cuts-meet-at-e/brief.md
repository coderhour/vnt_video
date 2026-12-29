# Build brief: 2026-12-24-half-cuts-meet-at-e

Question `amc_practice_amc8_geometry_template:c1-041`, AMC 8-style geometry, Level 4. Answer **87 (C, index 2)**. Variant answer **100**.
Parent: none (new figure; NEAR 2026-11-18-trapezoid-equal-sides-angle: another trapezoid, other idea).
Prompt (verbatim): In trapezoid \(ABCD\), \(AB \parallel DC\). Point \(E\) is on \(AB\), segment \(DE\) cuts \(\angle ADC\) in half, and segment \(CE\) cuts \(\angle BCD\) in half. What is the value of \(x\)?
Choices: A \(64\) · B \(70\) · C \(87\) · D \(90\) · E \(93\)
`narration.json` and `verify.py` are the contract.

## Figures
- **F1 off-scale (drawn A 98, B 54, x 76)**: A (204, 630), B (900, 630), C (675, 320), D (160, 320), E (517, 630)
- **F2 true**: A (266, 621), B (900, 621), C (758, 329), D (160, 329), E (576, 621)
- **F3 variant off-scale (drawn A 104, B 66, x 85)**: A (238, 631), B (900, 631), C (761, 319), D (160, 319), E (559, 631)
- **F4 variant true**: A (331, 602), B (900, 602), C (837, 348), D (160, 348), E (638, 602)
AB at the bottom, DC on top, segments DE and CE. Arcs: 110° at A, 64° at B, x° at E between ED and EC. At D and at C a pair of equal small arcs (single at D, double at C) marks the two halves.
verify.py measures these coordinates.

## Global rules
- Line numbers are 1-based within a scene. Coordinates are stage px on 1920x1080 (y down), figure box x 160-900, y 170-780; the right half (x >= 1000)
  is for the question card, choices and equation rows. Point labels sit outside the figure, >= 48 px. Badge "AMC 8-style · Level 4".
- Before the pause use F1 only (OFF-scale, small "not drawn to scale" note). From Solution 1 on use F2 (true scale). F3 = variant, off-scale; F4 = variant answer.
- Labels show the GIVEN values, never the drawn ones. Marked x stays "x" until the reveal line, then turns into the value (one strong motion beat + chime).
- Purple #7b61ff = unknown / x, green #0cc281 = given and found, red #ef4343 = trap cards, #21c45d = correct choice.
- One equation per row; write each angle on the figure when it is said and keep it there. Choice chips are not figure points: highlight the chip for "Choice B".
- NOT on screen: 87 before sol1-halves L5. 70, 116 on the figure before sol1-corners L4-5; 35, 58 before sol1-halves L1; 55, 32 before sol2 L6. 100 before variant-answer L3; 28, 52 before variant-answer L4.

## Scenes (pause cards try1 / try2: Countdown 5 s, figure and question stay visible)
- **intro**: F1; the cut DE draws from D, the cut CE from C, they meet at E on the bottom side.
- **question**: L2 AB and DC light up (arrow marks). L3 DE, then CE, with the equal-half arcs. L4 110°, 64°. L5 x° pulses, choice row A 64, B 70, C 87, D 90, E 93.
- **asked**: L1 half arcs at D and C blink. L2 goal box "x = ?".
- **sol1-corners**: L1 triangle DEC tinted. L2 AB, DC lines extended a little, AD thick. L3 the two inside angles at A and D lit, "A + D = 180". L4 row 180 − 110 = 70, 70° at D (whole angle ADC). L5 side BC thick, row 180 − 64 = 116 at C.
- **sol1-halves**: L1 70 splits into 35 | 35 along DE, 116 into 58 | 58 along CE. L2 triangle DEC keeps 35° and 58°. L3 row 35 + 58 = 93. L4 row 180 − 93. L5 reveal.
- **sol2**: rows A + D = 180, B + C = 180, A + B + C + D = 360; the half wedges at A and B stay up, with 55° and 32° written in them in L6 (110° and 64° move up above the wedges meanwhile); halves as A/2, column-aligned in spoken order: A/2 + B/2 + D/2 + C/2 = 180 over x + D/2 + C/2 = 180; the D and C columns fade, box around A/2 + B/2 and x, x = A/2 + B/2; 110 ÷ 2 = 55, 64 ÷ 2 = 32; x = 55 + 32 = 87. Whole angles are written ∠D, ∠C, with a pill on the figure (cuts dimmed).
- **traps**: red cards in the spoken order B, E, A, D; L4 card D: "x = 90°" on "ninety", then C + D = 180; L5 rows 180 ÷ 2 = 90, 180 − 90 = 90; L6 D amber, C blue, row 116 + 70 = 186 beside the two slanted-side pairs.
- **variant / try2**: F3, 124° at A, 76° at B, "?" at E. **variant-answer**: F4; L1 62 and 38, also in the half wedges; L2 row; L3 reveal; L4 halves 28° at D (of 56), 52° at C (of 104), row 28 + 52 + 100 = 180.
- **recap**: F2; L1 both whole-angle pills, then the halves; L2 D keeps its whole-angle pill, C its two halves; L3 sign-off card.

## Traps
A 64 = angle B copied. B 70 = whole angle ADC. D 90 = treating C + D as 180. E 93 = 35 + 58, not taken from 180.

## Thumb
Chip "AMC 8 Practice". Hook "Where the Cuts Meet" with F1, 110° and 64° labelled, red "x" at E; no numbers at C or D.
