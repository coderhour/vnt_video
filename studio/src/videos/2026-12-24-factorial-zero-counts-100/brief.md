# 2026-12-24-factorial-zero-counts-100

Question `amc_practice_amc8_number_theory_template:c1-626` (level 5). Answer **21** (choice B, index 1). Variant (n from 1 to 150): **31**.
Parent: `2026-11-29-skipped-zero-counts` (TWIN: it asked which counts from 0 to 50 never appear; here we count the counts that do appear for n = 1 to 100).

Prompt (verbatim): "Here \(n!\) means \(1 \cdot 2 \cdot 3 \cdots n\). As \(n\) goes from \(1\) to \(100\), how many different numbers of zeros can appear at the end of \(n!\)?"
Choices: A 20, B 21, C 24, D 25, E 100.

## Scenes
- intro: factorial cards 1!, 2!, 3!, ..., 100! with hidden endings and "zeros: ?".
- question / asked / pause: the prompt and choices; collect the zero count of every n!, each number once.
- Solution 1, fives: every zero needs a 2 and a 5, fives are scarcer; 5!, 10!, 20! end in 1, 2, 4 zeros; 10! to 14! stay at 2.
- Solution 1, jumps: 25, 50, 75, 100 bring two fives, so the count skips 5, 11, 17, 23.
- Solution 1, range and count: counts run from 0 (1!) to 24 (100!); 25 numbers minus 4 skipped = 21.
- Solution 2: the count changes only at multiples of 5 and only goes up; 100 / 5 = 20 new counts, plus the count 0 = 21 (step graph).
- traps: one card per wrong choice (below).
- variant: n from 1 to 150; 150 / 5 = 30, plus 1 = 31. Check: 37 zeros, 38 numbers, 7 skipped (125 skips two; 25, 50, 75, 100, 150 skip one).
- recap: the count changes only at multiples of 5; add 1 for the count 0.

## Traps
- A 20: leaves out the count 0, but 1! to 4! end in no zeros.
- D 25: counts every number from 0 to 24, but 5, 11, 17, 23 never appear.
- C 24: the zeros of 100!, which is the biggest count, not how many counts.
- E 100: one count per factorial, but counts repeat (5! to 9! all end in 1 zero).
