# 2026-12-24-one-six-ten-or-more (amc_practice_amc8_counting_template:c1-942)
**Answer:** 5/11, choice C (index 2). **Variant** (at least one 1, sum at most 5): 7/11.
**Nearest:** 2026-12-22-dice-product-four-given (NEAR: also a "given", other question). Borrow its dice drawing only.

**Prompt (verbatim):** Two fair six-sided dice are rolled, and at least one of them shows a \(6\). What is the probability that the sum is at least \(10\)?
**Choices:** A \(\frac{5}{36}\), B \(\frac{1}{3}\), C \(\frac{5}{11}\), D \(\frac{1}{2}\), E \(\frac{6}{11}\)

Badge "AMC 8-style · Level 4". Line numbers are 0-based within each scene.

Two dice, gold and silver, in that order everywhere. Rolls written (gold, silver).

## Scenes
- intro:0 one die shows 6, the other still spins (blank). question:0 name; 1 dice, "at least one shows a 6" marked; 2 card, choice row, "sum at least 10" marked.
- asked:0 three small pairs: 6 and ?, ? and 6, 6 and 6; 1 sum chips 10, 11, 12; 2 dice take gold and silver. try1 pause card.
- sol1-world:0 empty list; 1 row "gold 6": (6,1) to (6,6); 2 row "silver 6": (1,6) to (5,6); 3 ghost (6,6) at the end of row two bounces off; 4 "6 + 5 = 11 rolls".
- sol1-count:0 "6 + 4 = 10, so the other die is 4 or more"; 1 light (6,4), (6,5), (6,6); 2 light (4,6), (5,6); 3 "3 + 2 = 5"; 4 REVEAL 5/11, chime; 5 choice C green.
- sol2:0 6 × 6 grid of sums, gold = row, silver = column, 1 to 6 downward and rightward; 1 cross out the 5 × 5 block of rows 1–5, columns 1–5; 2 last row and last column glow, 11; 3 outline (4,6), (5,5), (6,4); 4 outline (5,6), (6,5), (6,6), count 6; 5 (5,5) fades, 5 of 11.
- traps: A (0–1), E (2), D (3–4), B (5).
- variant:0 dice, one shows 1; 1 question. try2 pause. variant-answer:0 the first row and first column of the grid, 11; 1 "1 + 4 = 5"; 2 light (1,1) to (1,4), then (2,1), (3,1), (4,1); 3 "4 + 3 = 7"; 4 REVEAL 7/11.
- recap:0 36 squares shrink to 11; 1 5 of them light, sign-off.

## Traps
- A 5/36: divides by all 36 (bank note). B 1/3: no natural slip, 11/3 < 4 < 5. D 1/2: treats one certain die as the 6. E 6/11: counts (5,5) (bank note).

## Not on screen early
No list, no 11 and no 5/11 before sol1 except in the choice row. No grid before sol2. 7/11 only at variant-answer:4.

## Thumb
Hook "Big Total?"; a gold die showing 6 and a silver die with a question mark. No fractions, no 5 and 5. Chip "AMC 8 Practice".

## As built
- Dice drawn with the parent's Die (own copy), gold/silver tinted from asked:2. Rolls are two-square chips (gold, silver). sol1 = list rows (gold 6, silver 6 with a bouncing ghost (6,6)); sol2 = grid of SUMS (rows gold, columns silver) with the 5×5 block crossed out (a stroke through each square), tinted rings on the six sums ≥ 10, (5,5) ring turns red and fades at "so five".
- variant-answer uses the same sums grid (row 1 + column 1 = the 11, sums ≤ 5 green). Traps = 2×2 cards in the order A, E, D, B, struck choice on the left, reasons on the right. Recap = 6×6 squares shrinking to the L of 11, 5 lit. Thumb "Big Total?" gold 6 + silver "?".
