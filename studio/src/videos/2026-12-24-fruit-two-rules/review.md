# Review: 2026-12-24-fruit-two-rules

Maths checked: `verify.py` ok (60 = C, variant 90); every number, chip, equation, figure and trap card matches the question. No parent leftovers, no early answer.

1. **MUST** sol1-multiply L3: the green C chip is up only 1.4 s. Fix: `hold: 1` on the scene (2.4 s).
2. **MUST** traps L2 caption breaks inside "8 / times 7"; sol1-apples L4, L5, L7 break inside "share / 1", "other / 2 kids", "is / 6 ways". Fix: no-break spaces in `captions`.
3. **MUST** sol1-bananas L1: the third "both bananas" plate step comes 14 frames after the second, and the plates blink empty at each step. Fix: steps 21 frames apart; fruit pops in with a 6-frame head start.
4. **NICE** sol1-bananas L2: all three plates show 0 for a second between the two cases. Fix: go straight to the next case.
5. **NICE** sol1-apples L3: "1 apple, 2 kids" is up 1.9 s. Fix: start it at "one apple".
6. **NICE** recap: the × is up 1.9 s before the sign-off starts. Fix: start it at "then multiply".
7. **NICE** sol2 L3, L5: 5 × 4 and 4 × 3 have no "where from". Fix: on-screen notes "5 gaps, then 4 left" and "4 spots, then 3 left".

Looked at and fine: variant-answer L3 (new wording is true and clear, 6 × 15 lands on its words, 90 only in L4 and up 2.1 s); the sign-off card at 0.4 of the last line (up 2.3 s, clean cross-fade).

## Fixed
1. `hold: 1` on sol1-multiply; the green C is up 2.4 s; chapter times in meta.json moved by 1 s.
2. `captions` overrides with no-break spaces; the four captions now break between phrases.
3. Steps 21 frames apart; fruit has a 6-frame head start, checked at two consecutive frames of a step.
4. The all-zero step is gone.
5. The label starts at "one apple" (2.6 s).
6. The × starts at "then multiply" (2 s before the sign-off).
7. Both notes added; 10 × 6 = 60 moved down 25 px to make room.
