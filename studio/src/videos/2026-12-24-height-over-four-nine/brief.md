# Build brief: 2026-12-24-height-over-four-nine

AMC 8-style, Level 4, question `amc_practice_amc8_geometry_template:c1-597`. Answer **6** (choice A, index 0). Variant answer **15**.
NEAR (new script); no parent scenes needed; nearest by wording `2026-11-19-triangle-45-60-side` is a different problem.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "In triangle \(ABC\), angle \(C\) is a right angle and \(CD\) is perpendicular to \(AB\). What is \(CD\)? [the figure adds: D on AB, AD = 4, DB = 9]"
Choices: A 6, B 9, C 13, D 18, E 36.

## Not on screen before its line
- 6 and ✓ on A: sol1-ratio L6–L7. 36 as a product: sol1-ratio L4. Blue and orange angles: sol1-match L3. 13 for AB: sol2 L4.
- 15: variant-answer L3.

## Figure
A left, B right on the bottom, C above, D the foot of the height. Marks: right angle at C and at D. Labels 4 (AD), 9 (DB), "?" (CD).
- BEFORE the pause, OFF-scale: 60 px per unit across, height 7.6 units: A (240, 740), D (480, 740), B (1020, 740), C (480, 284).
  Every labelled ruler reads CD as 7.6, nearest 9. The angle at C is drawn about 78°; keep its mark small and square to one side. Tag "not drawn to scale".
- AFTER the pause, exact: the same A, D, B and C (480, 380) (6 units); the angle at C is a true 90°.
- Variant question: the exact 4-9-6 figure with labels 5 and 45 and the tag (rulers read 7.5 and 30). Variant answer, exact, 18 px per unit: AD 90, DB 810, CD 270.
Angle A blue, angle B orange everywhere; left triangle light violet, right triangle light teal.

## Scenes
- intro: triangle draws on, the bottom side splits at D, "?" on the height. question: L2 both right angles, L3 the labels 4 and 9, L4 "?",
  L5 choice row. asked: L1 height glows, L2 the pieces, then the tag. try1 / try2: PauseCard.
- sol1-match: L1 the two small triangles tint and slide apart; L3 A blue, B orange, `blue + orange = 90°`; L4 left triangle's angle at C
  turns orange; L5 right triangle's angle at C turns blue; L6 turn the left one so both sit the same way round, stamp "similar".
- sol1-ratio: L1 left: AD (4) opposite orange, CD opposite blue; L2 right: CD opposite orange, DB (9) opposite blue; L3 `4/CD = CD/9`;
  L4 `CD × CD = 4 × 9 = 36`; L5 `? × ? = 36`; L6 `CD = 6`, chime; L7 ✓ A.
- sol2: L1 h on the height; L2 `AC² = 16 + h²`; L3 `BC² = 81 + h²`; L4 `AC² + BC² = 13² = 169`; L5 `97 + 2h² = 169`;
  L6 `2h² = 72`, `h² = 36`, `h = 6`; L7 pill "no matching triangles needed".
- traps: a card per choice; L5 a triangle with both base angles 45° and AD = DB, 9 and 9, against the real 4.
- variant-answer: L1 `5/CD = CD/45`; L2 `CD × CD = 225`; L3 `CD = 15`; L4 `AC² = 25 + 225 = 250`, `BC² = 2025 + 225 = 2250`; L5 `2500 = 50²`, `5 + 45 = 50`.
- recap: L1 card, the two matching triangles; L2 `height × height = piece × piece`, then SignOff "Stand tall!".

## Traps
- 36 (E): CD × CD, the square root forgotten. 18 (D): half of 36 in place of its square root. 13 (C): AB = 4 + 9.
- 9 (B): CD = DB; that would make angles A and B 45° and AD = 9.

## Thumb
Hook "Find The Height" (chip "AMC 8 Practice"). Figure: the off-scale triangle with 4, 9 and a red "?" on CD. No colored angles, no 36.
