# Builder brief: 2026-12-24-gaps-four-six-nine

Question `amc_practice_amc8_arithmetic_template:c1-776`. Answer **38** (index 2). Variant (3, 8, 7) answer **36**.
NEAR `2026-12-15-trapezoid-hugs-circle` (only the words "all possible values" match). Nothing is reused.

Prompt: Points \(A\), \(B\), \(C\) and \(D\) are on a number line with \(AB = 4\), \(BC = 6\) and \(CD = 9\). What is the sum of all the possible values of \(AD\)?
Choices: 19, 31, 38, 57, 76. No bank figure.

## Rules for every scene
- Point letters collide with choice letters: the choice row shows VALUES ONLY, no A to E on the chips. The voice names a choice by its value.
- New numbers appear on the line that says them. Maths at least 48 px. Wrong choices red #ef4343, right answer #21c45d, shaded area #0cc281, helper lines #7b61ff.
- Reveal: green tick on the right chip, one strong beat, soft chime at the end of the line. Pause cards: Countdown 5, question still visible.

## Figure
Before the pause there is NO placed picture: a blank number line and three loose sticks labelled AB = 4, BC = 6, CD = 9, side by side but not joined end to end (a joined row is the 19 trap). Nothing on the line, no A, B, C or D placed, so AD can't be measured.
From sol1: number line from −12 to 20, 1 unit = 50 px, every tick, labels at the numbers as they are said. Hops are arcs: 4 green, 6 purple, 9 orange #f59e0b.

## Scenes (lines 1-based)
- **intro**: blank line, three arcs hop about without landing marks. No numbers.
- **question**: card, sticks. L3 the sticks light one by one. L4 "sum of all possible AD". L5 chips.
- **asked**: L1 "AD = distance, never negative". L2 the word "all" pulses in the prompt.
- **sol1**: L1 letters A, B, C, D in a chain, two arrows after each step. L2 A at 0, B at 4. L3 ghost mirror picture with B at −4, then it fades. L4 C at 10 and C at −2, two rows.
- **sol1b**: L1 row C = 10: D at 19 and at 1. L2 AD 19, AD 1 in a list. L3 row C = −2: D at 7 and at −11. L4 AD 7, AD 11 (bar from −11 to 0 labelled 11). L5 tree 2 × 2 = 4. L6 19 + 1 = 20, 7 + 11 = 18. L7 38, tick.
- **sol2**: L1 only A and C. L2 4 + 6 = 10, 6 − 4 = 2. L3 10 + 9, 10 − 9. L4 +9 and −9 struck, 10 + 10 = 20. L5 9 + 2, 9 − 2, twos struck, 9 + 9 = 18. L6 19, 1, 11, 7 "all different", then 20 + 18 = 38. L7 when-card.
- **traps** (one red card per value): L1 19, three hops right. L2 1 + 11 + 19 = 31, a gap where 7 belongs. L3 38 + 19 = 57. L4 38 + 38 = 76, list and its mirror. L5 D at 19 and at −19, both "AD = 19".
- **variant**: loose sticks 3, 8, 7.
- **variant-sol**: L1 AC = 11 or 5. L2 11 + 7 = 18, 11 − 7 = 4. L3 5 + 7 = 12, 7 − 5 = 2. L4 18, 4, 12, 2 "all different", 22, then 14. L5 36.
- **recap**: L1 a stick with arrows both ways. L2 SignOff, text "See you down the line!".

## Traps
19 only the all-one-way case; 31 misses the 7; 57 counts the 19 twice; 76 counts each distance twice, for the mirror picture too.

## Not on screen too early
Any placed point before sol1; 1, 7, 11, 19 before sol1b (chips excepted); 38 (except its chip) before sol1b L7; AC values of the variant and 36 before their lines.

## Thumb
Chip "AMC 8 Practice". Hook "How Far Is D?". Loose sticks 4, 6, 9 over a blank number line. No list, no sum.

## As built (differences)
- intro: three separate equal arcs, never joined. Sticks are equal length (off-scale, asserted in verify.py).
- sol1b: no tree; the two rows stay, C and D dots pulse and "2 × 2 = 4 cases" is written. Letters sit under the dots, numbers under the letters. Reveal = 20 + 18 = 38 and the choice row.
- sol2, variant-sol: two columns of bars (add up / fold back, dashed box = what is left); the strikes are lifted before the AD values are listed.
- traps: value chips on top (no choice letters), one picture per trap, held about 1 s into the next line. The variant has no choices.
- recap L2: "add each different distance once", then the SignOff on "Keep hopping". Thumb hook "How far is D?".
- after review: chip and picture of each trap switch together (while the voice says the next value), sticks marked "not to scale", confetti masked away from the 38.
