# Review: 2026-12-24-flip-still-by-twelve
verify.py passes; every number, chip and figure in the scenes matches the question. No leftovers, no leaks.

1. **MUST** traps:4 "0 in the middle is fine" is on screen for only 0.5 s. Fix: show it after "thirty-four twelves".
2. **MUST** traps:0, 2, 3, 5 the card is empty (header only) for 2-3 s. Fix: bring the figure in on "is what you'd get".
3. **MUST** all flip pairs: the arrowhead points left, away from the flipped tiles. Fix: turn it towards them.
4. **MUST** sol1-test:0 the "÷ 3 ?" chip shows for only 0.7 s. Fix: both chips on "we test".
5. **NICE** sol1-ends "4/8" and "2/6" in the end tiles read as fractions. Fix: "4, 8" and "2, 6".
6. **NICE** sol2 ladder header "ends" over 12, 16, 8 doesn't say it is their sum. Fix: "ends add to".
7. **NICE** split equations have uneven gaps ("7 + 7= ?", "12 =4 × 3"), and two sums in sol1-odd run together. Fix: normal maths spacing, a gap between the sums.
8. **NICE** question:1 caption breaks "three-digit" at the hyphen.
9. **NICE** sol1-test:0 and recap:0 start empty for about 1.5 s. Fix: "12 =" from the first frame.

## Fixed
- 1. The label shows from "thirty-four twelves", about 4 s.
- 2. The figures come in on "what you'd get" (252 pair, six mirror numbers, 408 / 804, the end pairs).
- 3. The arrowhead points at the flipped number in every scene.
- 4. Both chips come in on "we test", about 2 s.
- 5. "4, 8" and "2, 6".
- 6. "ends add to".
- 7. Even spacing in all split equations; a 32 px gap between the two sums.
- 8. Left as is: cosmetic, not worth a voice / timeline rerun.
- 9. "12 =" shows from the first frame in both.
