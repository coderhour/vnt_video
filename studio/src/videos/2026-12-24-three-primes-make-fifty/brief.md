# 2026-12-24-three-primes-make-fifty (amc_practice_amc8_number_theory_template:c1-961)
**Answer:** 5, choice C (index 2). **Variant** (sum 36): 3.

**Prompt (verbatim):** How many sets of three different prime numbers add up to \(50\)?
**Choices:** A 3, B 4, C 5, D 6, E 10

**Nearest video:** 2026-11-29-three-prime-products (NEAR: products in a range, a different problem). Its prime tiles can be borrowed; all else is new.
Colours: the prime 2 orange, kept pairs green #0cc281, partner tiles violet #7b61ff, traps and crossed-out tiles red #ef4343. Line numbers start at 0.

## Not on screen before
- The count 5 (except the choices row), or choice C lit: sol1-answer:1. Don't number the kept pairs, no running counter.
- Before the pause: no 2 singled out, no odd/even marks, no 48, no example trio with sum 50. The prime list 2, 3, 5, 7, 11 … is fine.
- Variant count 3: variant-answer:4; the 2 there only from variant-answer:0.

## Scenes
- intro:0 three round tokens "?", "?", "?" with + signs, "= 50".
- question:0 full prompt card + choices row at once, name line; :1 mark "three different prime numbers" and "50"; :2 choices pulse.
- asked:0 tiles 2, 3, 5, 7, 11, …; :1 tiles 3, 7, 11 shuffle inside a ring, "same set".
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-odd:0 "odd or even?"; :1 the prime tiles, 2 orange "even", the rest "odd"; :2 dot pairs: odd + odd = even, + odd = odd; :3 "50 is even", "odd + odd + odd" struck,
  one token turns into 2.
- sol1-pairs (table: smaller prime | needs | prime?):0 50 − 2 = 48; :1 "smaller prime below 24", rows 3, 5, 7, 11, 13, 17, 19, 23 with empty "needs";
  :2 45 = 5 × 9, red; :3 43, 41, 37 green; :4 35 = 5 × 7 red; :5 31, 29 green; :6 25 = 5 × 5 red, stop line at 24.
- sol1-answer:0 the green rows become sets {2, 5, 43}, {2, 7, 41}, {2, 11, 37}, {2, 17, 31}, {2, 19, 29}, "sets = ?"; :1 reveal 5, badge C (strong beat).
- sol2 (two rows of 12 tiles, 1 3 5 … 23 above, 47 45 43 … 25 below):0 empty frame; :1 tiles fill in; :2 "12 pairs", "÷ 3"; :3 48 = 3 × 16;
  :4 columns 3/45, 9/39, 15/33, 21/27 struck, "8 pairs left"; :5 columns 13/35 and 23/25 struck; :6 column 1/47 struck; :7 7 × 7 = 49 outside the frame, "past 47", the open columns turn green;
  :8 8 − 2 − 1 = 5, tick, tip card.
- traps:0 card E, sets {2, 5, 43} and {2, 43, 5} merge; :1 card D, 1 + 2 + 47 = 50, the 1 struck; :2 card A, table cut at 13, 17 and 19 rows blinking;
  :3 card B, table cut after 17, row 19 blinking.
- variant:0 three "?" tokens, "= 36". No choices. try2:0 pause card, 5 s.
- variant-answer:0 36 − 2 = 34; :1 3 + 31, 5 + 29, 11 + 23 green; :2 7 + 27, 13 + 21 red; :3 17 + 17 red "same prime", "sets = ?"; :4 reveal 3.
- recap:0 odd + odd + odd = odd; :1 the table with its halfway line; :2 SignOff "See you soon!".

## Traps
- E 10 (bank note): each pair counted in both orders. D 6: 1 treated as a prime, 1 + 2 + 47.
- A 3: stopped when 13 failed (5, 7, 11 only). B 4: stopped at 17, missing 19 + 29.

**Thumb:** chip "AMC 8 Practice", hook "Find Every Trio" (last word red). Figure: three "?" tokens, + signs, "= 50". No tile 2, no pair.
