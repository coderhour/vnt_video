# 2026-12-24-factorial-five-zeros (amc_practice_amc8_number_theory_template:c1-615)
**Answer:** 0, choice A (index 0): 24! ends in 4 zeros, 25! in 6. **Variant** (16, 17 or 18 zeros): 10 (n = 70 to 79; 17 is never hit).
**Parent:** none; nearest are 2026-11-07-factorial-zeros-double and 2026-12-14-sevens-in-factorial (NEAR). Same problem, other bank id: 2026-12-24-exactly-five-end-zeros. Siblings 2026-12-24-zero-counts-never-seen and
2026-11-29-skipped-zero-counts count the missing zero counts; this one asks for n with one given count. All scenes are new.

**Prompt (verbatim):** Here \(n!\) means \(1 \cdot 2 \cdot 3 \cdots n\). How many positive integers \(n\) make \(n!\) end in exactly \(5\) zeros?
**Choices:** A 0, B 1, C 4, D 5, E 6

Colours: works green #0cc281, cards / variant violet #7b61ff, fails / traps red #ef4343. Fractions, roots and powers as real maths; no "!" right after a number.
No bank figure. Lines are written scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.
"fives" = coins marked 5; "zeros" = a counter "zeros at the end".

## Not on screen early
- Before the pause: no factorial past 5! = 120, no counter jump. 25 = 5 x 5: sol1-grow:3; counter 6: sol1-grow:4.
- 0 as the answer or lit A: sol1-count:3 (on :2 the box shows "?").
- Variant: 70 at variant-answer:0, band 70 to 74 at :2, 75 to 79 at :4, "5 + 5 = ?" at :5, 10 at :6.

## Scenes
- intro:0 a long number of grey blocks ending in 00000.
- question: :0 name; :1 n! = 1 x 2 x 3 x ... x n; :2 prompt card, "exactly 5 zeros" marked; :3 choices.
- asked: :0 5! = 1 x 2 x 3 x 4 x 5 = 120; :1 the end 0 marked, "1 zero"; :2 goal pill "how many n?", "exactly 5".
- sol1-fives: :0 0 <- 10 = 2 x 5; :1 a pile of 2s, a few 5s; :2 one 5 coin -> one zero.
- sol1-grow (number tiles 1 to 30 and the counter): :0 1 to 4 grey, counter 0; :1 5, 10, 15, 20 each drop a coin, counter 1, 2, 3, 4; :2 21 to 24 grey, counter stays 4; :3 25 = 5 x 5 drops TWO coins; :4 counter 4 -> 6.
- sol1-count: :0 coins stay in the jar; :1 bands "up to 24: at most 4" and "from 25: at least 6"; :2 box "exactly 5: ?"; :3 REVEAL 0, badge A, chime; :4 counter dial hopping from 4 to 6 over 5.
- sol2: :0 n / 5 rounded down; :1 + n / 25 rounded down; :2 n < 25: at most 4 + 0; :3 n >= 25: at least 5 + 1; :4 "at least 6", red cross on 5; :5 "When?" card "big n", "from 125 on: + n / 125 rounded down".
- traps: :0 C, 24! -> 4 zeros, "a zero count, not how many n"; :1 E, 25! -> 6 zeros; :2 D, 25 with one coin (wrong), counter 5; :3 band 25 to 29, "5 values", then the second coin drops; :4 B, one n per count; :5 band 20 to 24 on count 4, count 5 empty.
- variant:0 prompt with 16, 17, 18. No choices.
- variant-answer: :0 70 / 5 = 14, extra coins at 25 and 50; :1 14 + 2 = 16, 69 -> 15; :2 band 70 to 74, "5 values"; :3 75 = 3 x 25, counter 16 -> 18, 17 crossed; :4 band 75 to 79, 80 -> 19; :5 5 + 5 = ?; :6 REVEAL 10, chime.
- recap: :0 card "up only at multiples of 5"; :1 card "multiples of 25 jump by 2 or more"; :2 SignOff "See you next time!".

## Traps
- B 1: thinks each zero count has a single n. C 4: the zero count of 24! (bank note). D 5: gives 25 only one five, so n = 25 to 29. E 6: the zero count of 25! (bank note).

**Thumb:** chip "AMC 8 Practice", hook "How many look like this?", figure: a grey number ending in 00000. No 24, 25, 0 as a count, no jump.
