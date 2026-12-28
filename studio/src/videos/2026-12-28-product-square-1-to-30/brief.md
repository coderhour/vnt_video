# Build brief: 2026-12-28-product-square-1-to-30

Question `amc_practice_amc10_mixed_template:c1-342` (level 4). Answer **D = 17/225** (index 3; 68/900). Variant (two 12-sided dice) answer **11/72** (22/144).
Parent: `2026-12-21-two-picks-square` (two different numbers from 1 to 20, order ignored, 11/190). Reuse its tile board, leftover machine and group rows.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Two integers \(a\) and \(b\) are each chosen at random from \(1\) to \(30\), independently. What is the probability that \(ab\) is a perfect square?"
Choices, in order: A \(\dfrac{1}{30}\), B \(\dfrac{2}{45}\), C \(\dfrac{7}{150}\), D \(\dfrac{17}{225}\), E \(\dfrac{1}{12}\).

## What differs from the parent
- 1 to 30, not 1 to 20. **The same number can be picked twice, and order counts**: count n x n results per group, never n(n-1)/2 pairs. 900 results, no "divide by 2".
- New groups: 25 joins leftover 1, 27 joins leftover 3, and 6 & 24 and 7 & 28 are groups now. Thirteen loners, and each one DOES count (with itself).
- Solution 2 (scaled-up pairs of squares), all traps and the variant are new. Remove from copied code: 190, 380, 11, "different numbers", `{2, 8} = {8, 2}`, link arcs, the name Quincy, the square-by-square ladder, choice C as the answer.

## Shared visuals
- **Tile board**: 1-30 in reading order, 6 columns x 5 rows, tiles 110 px, gap 16. Top-left (120, 170), so it covers x 120-860, y 170-784. Light grey, dark numbers.
- **Group colors** (from sol1-groups on): leftover 1 green `#0cc281`, 2 purple `#7b61ff`, 3 amber `#f5a524`, 5 sky `#3aa0ff`, 6 pink `#e86db0`, 7 teal `#14a3a8`; loners grey.
- **Result square** (sol1-count, traps): a 30 x 30 grid of 20 px cells, top-left (120, 180), so x 120-720, y 180-780. `a` across, `b` down. Both axes list the numbers in GROUP order:
  1 4 9 16 25 | 2 8 18 | 3 12 27 | 5 20 | 6 24 | 7 28 | 10 11 13 14 15 17 19 21 22 23 26 29 30.
  Good cells are then blocks on the diagonal running from top-left to bottom-right: 5x5 at index 0, 3x3 at 5 and 8, 2x2 at 11, 13 and 15, single cells at 17-29.
  Index i is at x = 120 + 20i, y = 180 + 20i. Total 68 cells. No tick labels (too small); the caption under it says "numbers sorted by group". Check the lit cells in code with `leftover(a) === leftover(b)`.

## Not on screen too early
- Before the first pause: no leftover colors, no groups, no square factors. 6, 24 and 144 are the only worked product.
- 900 not before sol1-total L1. 68 not before sol1-count L4. 17/225 or a green D not before sol1-answer L1 (L0 shows `68/900` and `÷ 4` with `= ?`).
- sol2: 19 and 38 not before L8. 68 not before L9. Variant: 22 not before variant-answer L4, 11/72 not before L5.

## Scenes
- **intro**: board from frame 0; tiles 6 and 24 light up with "not a square" tags, then `6 × 24 = 144` and `12 × 12 = 144` as two rows.
- **question**: prompt card and the full choice row by ~8 s (show the card on L0). L1 marks a and b. L2 marks "1 to 30" and "independently". L3 marks "ab is a perfect square". L4-L5 pulse the chips as read.
- **asked**: L0 `36 = 6 × 6`. L1 two pick slots a and b, each with its own copy of 1-30, tag "same number allowed" (no example number). L2 `(6, 24)` and `(24, 6)` as two separate cards, tag "2 results" is NOT shown (not spoken); use a "≠" between them.
- **try1**: pause card.
- **sol1-total**: L0 slots a and b, 30 under each. L1 `30 × 30 = 900`.
- **sol1-leftover**: leftover machine as in the parent. L1 `18 = 9 × 2`, leftover 2. L2 `12 = 4 × 3`, leftover 3; then 16, leftover 1.
- **sol1-rule**: L0 (square part)(square part) joins into a green square, two purple leftovers stay. L1 "square product ⇔ equal leftovers". L2 `24 = 4 × 6`, leftover 6 beside the tile 6, leftover 6.
- **sol1-groups**: tiles fly from the board into group rows. L0 1 4 9 16 25. L1 2 8 18. L2 3 12 27. L3 5 20, 6 24, 7 28. L4 "17 numbers", then the 13 loners go to a grey shelf, 10 pulses.
- **sol1-count**: result square on the left, sums on the right from x = 800. L0 the 5x5 block fills, `5 × 5 = 25`. L1 the two 3x3 blocks, `3 × 3 = 9`, `2 × 9 = 18`.
  L2 the three 2x2 blocks, `2 × 2 = 4`, `3 × 4 = 12`. L3 `10 × 10` with a square tag, then 13 single cells, `13`. L4 `25 + 18 + 12 + 13 = 68`.
- **sol1-answer**: L0 `68/900` with ÷4 arrows on top and bottom. L1 `17/225`, big. L2 chip D green.
- **sol2**: left column = pair rows, right column = running counts.
  L0 `10, 10` tile pair, "same number twice: 30". L1 `6 and 24` with ÷6 arrows becoming `1 and 4` (show the 6 as "what they share"). L2 "product still a square" (a shared factor divides it twice), "no shared prime", so both must be squares. L3 "two squares, scaled up".
  L4 row (1, 4): (1, 4) (2, 8) (3, 12) (4, 16) (5, 20) (6, 24) (7, 28), count 7; draw the unspoken middle pairs smaller and faded. L5 (1, 9): (1, 9) (2, 18) (3, 27), count 3; (4, 9): (4, 9) (8, 18) (12, 27), count 3.
  L6 (1, 16), (9, 16), count 2; (4, 16) arrow back to the (1, 4) row. L7 (1, 25) (4, 25) (9, 25) (16, 25), count 4. L8 `7 + 3 + 3 + 2 + 4 = 19`, then `19 × 2 = 38`. L9 `30 + 38 = 68`. L10 chip "double-check your groups".
- **traps**: the result square again, red cards beside it (each choice over 900).
  L0 A `1/30 = 30/900`: only the 30 diagonal cells lit. L1 B `2/45 = 40/900`: diagonal + the 10 cells on ONE side of the diagonal in the 5x5 block, `30 + 10 = 40`.
  L2 C `7/150 = 42/900`: diagonal + the 6 off-diagonal cells in each 3x3 block, `30 + 12 = 42`. L3 E `1/12 = 75/900`: `75 − 68 = 7` too many.
- **variant**: two dice shown as flat 12-sided shapes with "1 to 12" (no rolled values), and a card: "Two fair twelve-sided dice, each numbered 1 to 12, are rolled. What is the probability that the product of the two rolls is a perfect square?" No choices. **try2**: pause card.
- **variant-answer**: L0 `12 × 12 = 144`. L1 group 1 4 9, `3 × 3 = 9`. L2 group 2 8 -> 4, group 3 12 -> 4. L3 5 6 7 10 11 alone -> 5. L4 `9 + 4 + 4 + 5 = 22`, `22/144 = ?`. L5 `11/72`, big, green.
- **recap**: L0 "pull out the biggest square; square product ⇔ equal leftovers". L1 `<SignOff start={at(scene, 1, 0.6)} text="Happy solving!" />`; before it, a tile paired with its own copy.

## Traps in one line each
A 30/900: same number twice only · B 40/900: 30 + the 10 pairs of different squares, one order · C 42/900: 30 + 12 from the groups of three · E 75/900: 7 too many.
Only A's story comes from the bank; keep B and C worded as "you'd get ...".

## Thumb
Chip "AMC 10 Practice", hook **"What Are the Odds?"** ("Odds?" red). Figure: the 1-30 board, big, tiles 6 and 24 glowing, joined by "×". No 144, no group colors, no choices.
Title: "6 × 24 Is a Square. How Often? | AMC 10 Probability" (hook fact + open question; beats "Pick Two Numbers up to 30", which sounds like the parent and reads as two different numbers).

## Built (as shipped)
Composition.tsx follows the scenes above. Differences: sol1-count sums in two columns (x 800 / x 1350) with the total at y 665; sol2 phase A (idea) then phase B (five pair rows with counts 7, 3, 3, 2, 4, middle pairs of row 1 faded); traps card on the right of the result square; variant dice are 12-gons labelled "1–12" (no rolled values).
