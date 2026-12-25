# 2026-12-24-told-two-heads-or-more (amc_practice_amc8_counting_template:c1-912)
**Answer:** 6/11, choice C (index 2). **Variant** (5 flips, told at least 3 heads, exactly 3?): 5/8.
**Nearest:** 2026-12-01-heads-two-ahead (NEAR: four flips, another question). Borrow its four-coin rows; H gold, T silver.

**Prompt (verbatim):** A fair coin is flipped \(4\) times. You are told that at least \(2\) of the flips were heads. What is the probability that exactly \(2\) were heads?
**Choices:** A \(\frac{3}{8}\), B \(\frac{1}{2}\), C \(\frac{6}{11}\), D \(\frac{3}{5}\), E \(\frac{2}{3}\)

Badge "AMC 8-style · Level 4". Line numbers are 0-based within each scene.

## Scenes
- intro:0 four covered coins, a speech bubble "at least 2 heads". question:0 name; 1 covered coins, clue marked; 2 card, choice row, "exactly 2" marked.
- asked:0 chips "2 H", "3 H", "4 H" under the bubble; 1 "2 H" outlined. try1 pause card.
- sol1-two:0 empty list; 1 HHTT, HTHT, HTTH; 2 T _ _ _; 3 the other T at flip 2, 3, 4: TTHH, THTH, THHT; 4 brace "6".
- sol1-more:0 THHH, HTHH, HHTH, HHHT, "4"; 1 HHHH, "1"; 2 6 + 4 + 1 = 11.
- sol1-answer:0 the 11 rows as equal tiles; 1 six light up; 2 REVEAL 6/11, chime; 3 choice C green.
- sol2:0 all 16 results in columns by number of heads (1, 4, 6, 4, 1); 1 cross out columns 0 and 1; 2 16 − 5 = 11; 3 mirror line through the middle column; 4 columns 0, 1 map to 4, 3: "5"; 5 11 − 5 = 6, check mark.
- traps: A (0–1), D (2–3), B (4–5), E (6).
- variant:0 five covered coins, bubble "at least 3 heads"; 1 question. try2 pause. variant-answer:0 5 × 4 = 20; 1 ÷ 2 = 10; 2 10 + 5 + 1 = 16; 3 10/16, divide by 2; 4 REVEAL 5/8.
- recap:0 16 tiles shrink to 11; 1 six lit, sign-off.

## Traps
- A 3/8: 6/16, clue ignored (bank note). B 1/2: "it is or it isn't" as fifty-fifty; really 6 against 5. D 3/5: 6/10, all-heads left out (bank note). E 2/3: no natural slip, 22/3 > 7 > 6.

## Not on screen early
No list or counts before sol1. No 11 before sol1-more:2, no 6/11 before sol1-answer:2 except in the choice row. 5/8 only at variant-answer:4.

## Thumb
Hook "What's Hidden?"; four covered coins and a bubble "at least 2 H". No fractions, no open coins. Chip "AMC 8 Practice".
