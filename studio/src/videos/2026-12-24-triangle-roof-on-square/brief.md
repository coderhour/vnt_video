# Build brief: 2026-12-24-triangle-roof-on-square

Question `amc_practice_amc8_mixed_template:c1-626`, AMC 8-style geometry, Level 4. Answer **30 (C, index 2)**. Variant answer **48**.
Parent: none (new figure; the nearest video 2026-10-29-triangle-in-square is unrelated).
Prompt (verbatim): Triangle \(ABC\) is equilateral, and \(BCDE\) is a square below side \(BC\). What is the value of \(x\)?
Choices: A \(15\) · B \(20\) · C \(30\) · D \(45\) · E \(60\)
`narration.json` and `verify.py` are the contract.

## Figures
- **F1 off-scale (roof and square both squashed, drawn x 40)**: A (530, 170), B (309, 471), C (751, 471), D (751, 780), E (309, 780)
- **F2 true**: A (530, 170), B (367, 453), C (693, 453), D (693, 780), E (367, 780)
- **F3 variant off-scale (drawn angle 58)**: A (530, 170), B (372, 391), C (688, 391), D (786, 631), E (530, 780), F (274, 631)
- **F4 variant true**: A (530, 170), B (403, 390), C (657, 390), D (735, 631), E (530, 780), F (325, 631)
Triangle ABC, square BCDE under it, segments AD and AE. Arc x° at A between AD and AE. Pentagon in F3/F4 has corners B, C, D, E, F in order (E at the bottom); only A, B, C are named in the narration, so label just those and dot the two target corners F and D.
Equal ticks on all sides ONLY from sol1-sides on (they are the key idea).
verify.py measures these coordinates.

## Global rules
- Line numbers are 1-based within a scene. Coordinates are stage px on 1920x1080 (y down), figure box x 160-900, y 170-780; the right half (x >= 1000)
  is for the question card, choices and equation rows. Point labels sit outside the figure, >= 48 px. Badge "AMC 8-style · Level 4".
- Before the pause use F1 only (OFF-scale, small "not drawn to scale" note). From Solution 1 on use F2 (true scale). F3 = variant, off-scale; F4 = variant answer.
- Labels show the GIVEN values, never the drawn ones. Marked x stays "x" until the reveal line, then turns into the value (one strong motion beat + chime).
- Purple #7b61ff = unknown / x, green #0cc281 = given and found, red #ef4343 = trap cards, #21c45d = correct choice.
- One equation per row; write each angle on the figure when it is said and keep it there. Choice chips are not figure points: highlight the chip for "Choice B".
- NOT on screen: 30 before sol1-top L5: in particular NOT as "180 − 150 = 30" in sol1-skinny L4; write (180 − 150) ÷ 2 = 15 as one row. 60° at A not before sol1-top L2. 48 before variant-answer L4.

## Scenes (pause cards try1 / try2: Countdown 5 s, figure and question stay visible)
- **intro**: F1; the triangle drops onto the square like a hat, then AD and AE draw, "x" at A.
- **question**: L2 triangle ABC. L3 square, shared side BC thick. L4 AD, AE. L5 x° pulses, choice row A 15, B 20, C 30, D 45, E 60.
- **asked**: L1 E, D pulse under B, C. L2 goal box "x = ?".
- **sol1-sides** (F2): L1 BC thick. L2 equal ticks run from BC around both shapes. L3 AB and BE thick, skinny triangle ABE tinted green.
- **sol1-skinny**: L1 60° and 90° at B side by side. L2 60 + 90 = 150. L3 equal arcs at A and E. L4 row (180 − 150) ÷ 2 = 15, 15° at A and E.
- **sol1-top**: L1 mirror line, ACD tinted, 15° at A. L2 whole corner A, 60°. L3 zoom inset of corner A in three slices 15 | x | 15. L4 row 60 − 15 − 15. L5 reveal.
- **sol2**: L1 triangle AED tinted purple. L2 corner E: 90° with a 15° slice. L3 90 − 15 = 75. L4 75° at D, 75 + 75 = 150. L5 180 − 150 = 30. L6 plain.
- **traps**: red cards in the spoken order A, D, E, B; L2 row 60 − 15 = 45; L4 row 60 ÷ 3 = 20; L5 slices 15 | 30 | 15.
- **variant / try2**: F3, 108° at B inside the pentagon, the two lines from A to the dots, "?" at A. **variant-answer** (F4): L1 60 + 108 = 168 at B; L2 (180 − 168) ÷ 2 = 6; L3 60 − 6 − 6 (zoom inset, the slices are thin); L4 reveal.
- **recap**: F2 with all ticks; L3 sign-off card.

## Traps
A 15 = base angle BAE. B 20 = 60 ÷ 3. D 45 = 60 − 15 only. E 60 = the whole corner A.

## Thumb
Chip "AMC 8 Practice". Hook "How Sharp Is A?" with F1, lines AD and AE, red "x" at A; no ticks, no numbers.
