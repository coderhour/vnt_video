# Build brief: 2026-12-24-four-sticks-two-rays

Question `amc_practice_amc8_mixed_template:c1-620`, AMC 8-style geometry, Level 4. Answer **72 (C, index 2)**. Variant answer **30**.
Parent: 2026-11-18-rays-18-zigzag (TWIN: the bank repeats the question with the SAME numbers and choices, only the angle is now called x).
Prompt (verbatim): The two rays from \(O\) form an \(18^\circ\) angle, and \(OA = AB = BC = CD\). What is the value of \(x\)?
Choices: A \(36\) · B \(54\) · C \(72\) · D \(90\) · E \(108\)
`narration.json` and `verify.py` are the contract.

## Figures
- **F1 off-scale (drawn wedge 16, BCD 84)**: O (160, 581), A (396, 581), B (596, 456), C (797, 581), D (900, 369)
- **F2 true**: O (160, 595), A (413, 595), B (617, 447), C (822, 595), D (900, 355)
- **F3 variant off-scale (drawn wedge 20, BCD 60)**: O (160, 610), A (433, 610), B (643, 434), C (853, 610), D (900, 340)
- **F4 variant true**: O (160, 634), A (484, 634), B (692, 386), C (900, 634), D (844, 316)
Lower ray from O through A and C to x = 960; upper ray from O through B and D, 60 px past D. One tick on each of OA, AB, BC, CD. Arc 18° at O, arc x° at C between CB and CD.
verify.py measures these coordinates.

## Global rules
- Line numbers are 1-based within a scene. Coordinates are stage px on 1920x1080 (y down), figure box x 160-900, y 170-780; the right half (x >= 1000)
  is for the question card, choices and equation rows. Point labels sit outside the figure, >= 48 px. Badge "AMC 8-style · Level 4".
- Before the pause use F1 only (OFF-scale, small "not drawn to scale" note). From Solution 1 on use F2 (true scale). F3 = variant, off-scale; F4 = variant answer.
- Labels show the GIVEN values, never the drawn ones. Marked x stays "x" until the reveal line, then turns into the value (one strong motion beat + chime).
- Purple #7b61ff = unknown / x, green #0cc281 = given and found, red #ef4343 = trap cards, #21c45d = correct choice.
- One equation per row; write each angle on the figure when it is said and keep it there. Choice chips are not figure points: highlight the chip for "Choice B".
- NOT on screen: 72 before sol1-third L6. 54 before sol1-third L3, 36 before sol1-first L6 (except in the choice row). 30 or 150 for the variant before its line. No fifth stick anywhere (it was in the parent).

## Scenes (pause cards try1 / try2: Countdown 5 s, figure and question stay visible)
- **intro** (new line): F1; the four sticks light up one after another, "?" at C.
- **question**: L2-4 as the parent's question L1-3. L5 (new): x° arc at C, "angle BCD = x", choice row A 36, B 54, C 72, D 90, E 108.
- **asked**: the parent's asked L2-3 (three triangles tinted in turn; goal arc at C). The parent's name line moved to question L1.
- **sol1-first, sol1-second, sol1-third, sol2-fact, sol2-chain**: the parent's scenes line for line, same numbers (18, 144, 36, 108, 126, 54, 72). Only the coordinates change to F2 (sol1-first L6 now opens with "Points", sol2-chain L4 with "Stick").
- **traps**: the parent's traps L1-4 (its habit line L5 is dropped).
- **variant / try2** (new): F3 with "25°" at O, four sticks, "?" at angle BCD; no fifth stick.
- **variant-answer** (new): F4; L1 landing angles 25° at B (OBA), 50° at C (OCB), 75° at D (ODC), "+25" chips; L2 triangle BCD tinted, 75° at B and at D, row 75 + 75 = 150; L3 row 180 − 150; L4 reveal.
- **recap**: the parent's recap L1-2, then the new sign-off. The parent's five-stick lines and picture are dropped.

## Traps
A 36 = angle BCA (with the ray, not stick CD). B 54 = a base angle of BCD. D 90 = 36 + 54. E 108 = 54 + 54, not taken from 180.

## Thumb
Chip "AMC 8 Practice". Hook "How Wide Is C?" with F1, 18° labelled, ticks, red "?" at C. The parent's thumb hook (five sticks) is not ours.

## As built (where it differs from the plan above)
- Own Composition (helpers rewritten, word cues from words.json); the parent's five-stick code is not carried over.
- Colours: 18°/25° green, 36°/50° blue, 54°/75° amber (each pair of equal base angles shares a colour), 144° and 108° grey, x purple, the answer #21c45d.
- x sits inside angle BCD before the pause, and beside stick CD (with a leader line) from Solution 1 on.
- sol2-chain L4 reads "And since B C equals C D, angle C D B is fifty-four too." ("Stick B C" was misheard as "See, BC").
- variant-answer: the 75° at B appears with L2; 25 → 50 → 75 is also a row of chips. Recap: the same row with 18, 36, 54, then sketch / label / climb.
- Review: the `asked` scene keeps the three triangle names up, with a one-line goal below; triangle BCD is tinted from sol2-chain L4 on.
