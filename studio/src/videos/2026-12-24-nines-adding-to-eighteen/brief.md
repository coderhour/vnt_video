# 2026-12-24-nines-adding-to-eighteen (amc_practice_amc8_number_theory_template:c1-041)
**Answer:** 54, choice C (index 2). **Variant** (3-digit multiples of 3, digit sum 21): 28.

**Prompt (verbatim):** How many three-digit multiples of \(9\) have a digit sum of exactly \(18\)?
**Choices:** A 45, B 52, C 54, D 55, E 100

**Nearest video:** 2026-11-17-odd-digit-multiples-9 (NEAR: only odd digits, a different count). All scenes below are new.
Colours: hundreds digit violet #7b61ff, digit sum 18 green #0cc281, sums 9 and 27 grey-blue, traps red #ef4343. Line numbers start at 0.

## Not on screen before
- 54 (except the choices row), or choice C lit: sol1-answer:1. On sol1-answer:0 the sum ends "= ?".
- Before the pause: no 100, no groups by digit sum, no 27. The only examples are 891 and 108.
- Variant 28: variant-answer:5. No counter that ticks through 45, 52, 54, 55.

## Scenes
- intro:0 three digit tiles 8 9 1; "891 = 9 × 99", "8 + 9 + 1 = 18".
- question:0 full prompt card + choices row at once, name line; :1 card settles; :2 mark "three-digit", "multiples of 9", "exactly 18"; :3 choices pulse.
- asked:0 tile 891, 8 + 9 + 1 = 18, tick; :1 tile 108, 1 + 0 + 8 = 9, red cross.
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-all:0 strip 9, 18, 27, … 999; :1 9 × 111 = 999, "111 multiples"; :2 9 … 99 greyed, 111 − 11 = 100.
- sol1-sums:0 "digit sum ÷ 9 ↔ number ÷ 9"; :1 9 + 9 + 9 = 27, three bins "sum 9", "sum 18", "sum 27"; :2 "18 = 100 − (sum 9) − (sum 27)", all counts empty.
- sol1-nine:0 999 into bin 27, "1"; :1 slots 1 _ _, "_ + _ = 8"; :2 the pairs 0 8, 1 7, … 8 0, "9"; :3 rows by hundreds digit: 1 → 9, 2 → 8, 3 → 7, …;
  :4 row 9 → 900, "1"; :5 9 + 8 + 7 + … + 1 = 45, bin 9 gets 45.
- sol1-answer:0 100 − 45 − 1 = ?; :1 reveal 54, badge C (strong beat).
- sol2 (staircase, one row per hundreds digit, a dot per way):0 "digit sum 18 → a multiple of 9"; :1 row 1: 189, 198, "2"; :2 row 2: 279, 288, 297, "3";
  :3 rows 3 to 8 grow by one dot each; :4 row 9: tens 0 to 9, "10"; :5 2 + 3 + … + 10, arcs 2 & 10, 3 & 9 "12"; :6 arcs 4 & 8, 5 & 7, 4 × 12 + 6; :7 = 54, tick, tip card.
- traps:0 card E, all three bins together, 100; :1 card A, bin 9 lit instead of bin 18; :2 card D, 100 − 45 = 55, 999 blinking; :3 card B, row 1 (189, 198) missing, 52.
- variant:0 card "three-digit multiples of 3, digit sum exactly 21". No choices. try2:0 pause card, 5 s.
- variant-answer:0 21 = 3 × 7; :1 9 + 9 = 18, rows 1 and 2 greyed; :2 row 3: 399, "1"; row 4: 489, 498, "2"; :3 rows up to 9: 939 … 993, "7";
  :4 1 + 2 + … + 7 = ?; :5 reveal 28.
- recap:0 the three bins; :1 "100 − 45 − 1" beside the staircase; :2 SignOff "Bye for now!".

## Traps
- A 45 (bank note): digit sum 9 instead of 18. E 100 (bank note): no digit-sum check.
- D 55: 100 − 45, forgetting 999. B 52: missing 189 and 198 (hundreds digit 1).

**Thumb:** chip "AMC 8 Practice", hook "Nine's Secret Groups" (last word red). Figure: tiles "? ? ?" with tags "÷ 9" and "sum 18". No staircase, no 100, no 54.

## As built (differences from the plan above)
- Question/asked/try cards: full prompt card + choices + "? ? ?" tiles with tags "multiple of 9" / "digit sum 18" (asked swaps in 8 9 1, then 1 0 8).
- sol1-sums: the three bins appear as "sum 9", "sum 18", "sum 27" are spoken; counts show "?" until sol1-nine / sol1-answer. sol1-nine rows are chips "1 → 9" … "9 → 1".
- sol2 staircase: arcs on the right pair the row counts (2&10, 3&9, 4&8, 5&7), "+ 6" for the middle row; "48 + 6 = 54" with a tick and the tip card.
- recap: bins with 45 / 54 / 1, then "100 − 45 − 1" (no staircase beside it).
- After review: sol2:3 also shows the first number of each row (189, 279, 369, …); "48 + 6 = 54" sits under the tip card; the variant sum sits beside rows 1 and 2.
