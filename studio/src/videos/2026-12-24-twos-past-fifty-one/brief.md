# 2026-12-24-twos-past-fifty-one (amc_practice_amc8_number_theory_template:c1-654)
**Answer:** 50, choice D (index 3): layers 25 + 13 + 6 + 3 + 2 + 1, or 97 − 47. **Variant** (31 × … × 60): 30 = 15 + 8 + 4 + 2 + 1.

**Prompt (verbatim):** What is the largest whole number \(k\) such that \(2^k\) divides \(51 \times 52 \times 53 \times \cdots \times 100\)?
**Choices:** A 25, B 47, C 49, D 50, E 97

**Parent:** 2026-11-18-threes-in-100-to-200 (TWIN: factors of 3 in 100 × … × 200). Reuse its "towers" scenes with the numbers below. Line numbers start at 0.
Layer colours: ÷2 green #0cc281, ÷4 violet #7b61ff, ÷8 amber #f5a524, ÷16 pink #e0479e, ÷32 blue #2f80ed, ÷64 teal #14b8a6. Traps red #ef4343.

## Not on screen before
- 50 as a count, or choice D lit: sol1-layers:7 (choices row excepted). Never say or show "50 numbers in the product".
- Never show partial sums (25 + 13 + 6 + 3 + 2 = 49 is choice C). No ticker passing through 47, 49, 50. The sum row on sol1-layers:6 ends "= ?".
- Before the pause: no evens marked, no tower. 47 and 97 only in traps. Variant: layer counts from variant-answer:0, the 30 only at variant-answer:5.

## Central visual
25 columns for the evens 52, 54, … 100; column index of n is (n − 52)/2 (0..24). Label only 52, 56, 64, 72, 80, 88, 96, 100. Blocks stacked per layer:
÷2 all 25; ÷4 the 13 numbers 52, 56, … 100; ÷8: 56, 64, 72, 80, 88, 96; ÷16: 64, 80, 96; ÷32: 64, 96; ÷64: 64. The 64 tower is 6 tall, 96 is 5, 80 is 4, 52 is 2.

## Scenes
- intro:0 a long product bar 51 × 52 × … × 100 sliced in half, then again, "how many times?".
- question:0 full prompt card at once, chip "AMC 8-style · Level 4"; :1 sweep on 2^k; :2 choices row; :3 name line.
- asked:0 2^k = 2 × 2 × … × 2, brace "k twos"; :1 sweep on the product; :2 12 = 2 × 2 × 3, both 2s ringed.
- try1:0 pause card, 5 s.
- sol1:0 number line 51..100, odds fade; :1 five rows of ten, 51–60 … 91–100, 5 evens lit in each, "5 × 5 = 25"; :2 columns get one green block, 52 = 4 × 13, "two 2s"; :3 empty layer table ÷2, ÷4, ÷8, …, first row 25.
- sol1-layers:0 violet blocks, 52 = 4 × 13, 100 = 4 × 25; :1 25 − 13 + 1 = 13; :2–4 the listed numbers get their blocks as spoken, rows 6, 3, 2; :5 last block on 64, row 1, 128 past the end;
  :6 25 + 13 + 6 + 3 + 2 + 1 = ?; :7 reveal 50, badge D (strong beat).
- sol2:0–1 bar 1..100 cut after 50, left part grey "take away"; :2 table row "up to 100": 100 ÷ 2 = 50; :3 row goes on 25, 12, 6, 3, 1; :4 second row "up to 50": 25, 12, 6, 3, 1, set one column to the right;
  :5 equal entries cancel in pairs, the front 50 stays; :6 100 ÷ 4 = 50 ÷ 2; :7 tip card.
- traps:0 card A, green blocks only; :1 card B, the "up to 50" row = 47; :2–3 card C, all blocks but the top one on 64, which then blinks; :4 card E, the "up to 100" row = 97.
- variant:0–1 product 31 × 32 × … × 60, "2s?". No choices. try2:0 pause card, 5 s.
- variant-answer:0 31–40, 41–50, 51–60, 5 evens each, 15; :1 4 × 8 … 4 × 15, 8; :2 32, 40, 48, 56; :3 32 and 48, then 32 alone, 64 past the end; :4 15 + 8 + 4 + 2 + 1 = ?; :5 reveal 30.
- recap:0–1 the towers with layer labels; :2 SignOff "Go hunt for hidden twos!".

## Traps
- A 25: first layer only. B 47: count for 1 to 50 (bank). C 49: stopped after ÷32. E 97: all of 1 to 100 (bank).

**Thumb:** chip "AMC 8 Practice", hook "Keep Halving!" (last word red). Figure: product bar 51 × 52 × … × 100 with scissors. No towers, no 64.
