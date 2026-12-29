# Build brief: 2026-12-24-hexagon-parallel-pairs

Question `amc_practice_amc8_geometry_template:c1-034`, AMC 8-style geometry, Level 4. Answer **118 (C, index 2)**. Variant answer **147**.
Parent: none (new figure; NEAR 2026-11-18-trapezoid-equal-sides-angle by wording only).
Prompt (verbatim): In hexagon \(ABCDEF\), \(AB \parallel DE\), \(BC \parallel EF\), and \(CD \parallel FA\). What is the value of \(x\)?
Choices: A \(104\) · B \(112\) · C \(118\) · D \(120\) · E \(138\)
`narration.json` and `verify.py` are the contract.

## Figures
- **F1 off-scale (drawn A 112, B 146, F 102)**: A (285, 712), B (655, 712), C (900, 547), D (775, 238), E (405, 238), F (160, 403)
- **F2 true**: A (239, 729), B (688, 729), C (900, 538), D (821, 221), E (372, 221), F (160, 412)
- **F3 variant off-scale (drawn C 106, D 120, B 134)**: A (322, 719), B (700, 719), C (900, 512), D (738, 231), E (360, 231), F (160, 438)
- **F4 variant true**: A (297, 701), B (658, 701), C (900, 544), D (763, 249), E (402, 249), F (160, 406)
Arrow marks at the middle of each side: one arrow on AB and DE, two on BC and EF, three on CD and FA; the two arrows of a pair point the same way (as in the bank figure).
Arcs: 104° at A, 138° at B, x° at F (inside).
verify.py measures these coordinates.

## Global rules
- Line numbers are 1-based within a scene. Coordinates are stage px on 1920x1080 (y down), figure box x 160-900, y 170-780; the right half (x >= 1000)
  is for the question card, choices and equation rows. Point labels sit outside the figure, >= 48 px. Badge "AMC 8-style · Level 4".
- Before the pause use F1 only (OFF-scale, small "not drawn to scale" note). From Solution 1 on use F2 (true scale). F3 = variant, off-scale; F4 = variant answer.
- Labels show the GIVEN values, never the drawn ones. Marked x stays "x" until the reveal line, then turns into the value (one strong motion beat + chime).
- Purple #7b61ff = unknown / x, green #0cc281 = given and found, red #ef4343 = trap cards, #21c45d = correct choice.
- One equation per row; write each angle on the figure when it is said and keep it there. Choice chips are not figure points: highlight the chip for "Choice B".
- NOT on screen: 118 before sol1-total L7; "242" before sol1-total L6; angle values at C, D, E before their line. No 720 or 360 before sol1-total. 147 before variant-answer L3. Turns (76, 42, 62) only in sol2.

## Scenes (pause cards try1 / try2: Countdown 5 s, figure and question stay visible)
- **intro**: F1 with the two given arcs; the six corners pulse in turn, A and B stay lit, F gets "x°".
- **question**: L2-3 the three parallel pairs light up one pair at a time. L4 arcs 104°, 138°. L5 x° pulses, choice row A 104, B 112, C 118, D 120, E 138.
- **asked**: L1 a pair of arrows blinks. L2 goal box "angle F = ?".
- **sol1-flip**: L1 corners A and D lit. L2-3 thick short sides at A (AB green, AF purple) and at D (DE green, DC purple). L4 a copy of corner A turns 180° and slides onto D (the key visual; it must fit exactly on F2). L5 104° at D. L6 same move B to E, 138°. L7 C to F, "x" at C.
- **sol1-total**: L1 diagonals AC, AD, AE. L2 four triangles tinted, "4 triangles". L3 row 4 × 180 = 720. L4 diagonals fade; pairs A-D, B-E, C-F share a color, row 720 ÷ 2 = 360. L5 row 104 + 138 + x = 360. L6 row 104 + 138 = 242, then x = 360 − 242. L7 reveal.
- **sol2**: a walker dot goes E, F, A, B, C on F2; at F, A, B the old direction is drawn on as a dashed line past the corner and the turn is the arc between dashed line and next side. L3 180 − 104 = 76 at A. L4 180 − 138 = 42 at B. L5 arrows EF and BC side by side, opposite. L6 row "turn F + turn A + turn B = 180". L7 row 76 + 42 = 118 in neutral ink (a sum of turns, not x yet), then 180 − 118 = 62, turn at F 62. L8 180 − 62 = 118. L9 plain.
- **traps**: one red card per choice in the spoken order A, E, D, B; L3 row 720 ÷ 6 = 120; L4 104 and 138 blink; L5 row 2 × (104 + 138 + 112) = 708.
- **variant / try2**: F3, arcs 98° at C, 115° at D, "?" at B, same arrow marks. **variant-answer**: F4; L1 B, C, D lit, "= 360"; L2 98 + 115 = 213; L3 reveal.
- **recap**: F2, opposite corners glow in pairs; L2 any three in a row = 360; L3 sign-off card.

## Traps
A 104 = angle A (= D), wrong pair. B 112: no natural slip, the six would add to 708. D 120 = 720 ÷ 6. E 138 = angle B (= E).

## Thumb
Chip "AMC 8 Practice". Hook "Enough to Solve?" with F1, 104° and 138° labelled, red "x" at F; no diagonals, no 104° at D.

## As built (differs from the plan above)
- Sides: AB, DE green; BC, EF blue; CD, FA amber (also the amber turns in sol2). Angle pairs: A, D green; B, E blue; C, F violet (x). Purple is kept for x.
- Right panel: question card on top, choices in one column under it, parallel pairs (question, asked) or the countdown (try1) beside them.
- sol1-flip: the copy lifts to the middle of the hexagon, spins there (dashed = where it pointed before), then slides onto its partner.
- Angle labels hide while the diagonals are up (sol1-total L1-L3).
- words.json is off in sol1-flip:1; real starts from the waveform and a re-transcribed clip: "A B" 61, "A F" 87, "D E" 183, "D C" 212. Cues: "a b" + 10, "and" + 6, "d e" + 9, second "and" (leg) and + 2 (row).
- sol2: the row reads "Turns at F, A, B: 180 in all"; closing card "Corners one after another? Take a walk, add the turns!".
- traps: each card shows "Choice X" and "Could x be this?", then "= value" on its word; trap B puts a red 112 at F and C.
