# 2026-12-24-nine-rows-of-ones (amc_practice_amc8_mixed_template:c1-293)
**Answer:** 5, choice D (index 3). **Variant:** 2 + 22 + … + 2222222 (seven 2s) divided by 11: 8.

**Prompt (verbatim):** Let \(N = 1 + 11 + 111 + \cdots + 111111111\), where the last term has nine \(1\)s. What is the remainder when \(N\) is divided by \(11\)?
**Choices:** A 0, B 1, C 4, D 5, E 9

**Parent:** 2026-12-21-fifth-powers-eleven (NEAR: only the divisor 11 is shared; new visuals, reuse card and choice-row helpers).

**Style:** no bank figure, nothing drawn to scale. Every number is on screen when it is said, ≥ 48 px, one equation per row, never a chained
`a × b = c = d + r`. Write "leaves r" in words, no "mod". Primary #0cc281, secondary #7b61ff, traps #ef4343, correct answer #21c45d.
Line numbers count from 0 inside each scene. `question` keeps prompt card + choice row A–E up through try1.
Pause scenes (try1, try2): pause card + `<Countdown seconds={5}>`, the question (try1: also the choices) still visible.

## Scenes
- intro: frame 0, a staircase of nine right-aligned rows, 1 to 111111111, dropping in one by one.
- question: L1 `1 + 11 + 111 + ⋯ + 111111111`, brace "nine 1s" on the last term; L2 `N ÷ 11`; L3 choices light up one by one.
- asked: L0 staircase with digit counts 1, 2, …, 9 at the left; L1 tag "remainder = what's left after the 11s".
- sol1-small: table "number | leaves". L1 rows 1 → 1 and 11 → 0; L2 `111 = 110 + 1`, `110 = 10 × 11`, → 1; L3 `1111 = 1100 + 11`, → 0;
  L4 the column 1, 0, 1, 0 pulses.
- sol1-why: digit tiles. L0 five 1-tiles are bracketed in twos FROM THE LEFT: [11][11][1]; L1 values 11000 and 110 under the brackets, and for six tiles
  the last bracket is a plain 11; L2 six tiles, all paired, "leaves 0"; L3 five tiles, the last 1 glows, "leaves 1".
- sol1-count: staircase again. L0 rows 1, 3, 5, 7, 9 turn green with "1" beside them; L1 rows 2, 4, 6, 8 turn grey with "0"; L2 the green 1s slide
  into a sum with `= ?`; L3 `?` → 5, chip D green, chime at the END of the line; L4 `5 < 11`.
- sol2: L0 the staircase as a column addition; L1 column heights 9, 8, 7, … light from the right; L2 the total 123456789 (thin spaces ok);
  L3 to L5 long division by 11, one step at a time: 12→1, 13→2, 24→2, 25→3, 36→3, 37→4, 48→4, 49→5. Quotient 11223344 may show, it is not spoken.
  L6 chip "short enough to write out".
- traps: cards E, C, B, A in spoken order, L4 stays on card A with 111 → leaves 1.
- variant: card `2 + 22 + 222 + ⋯ + 2222222`, brace "seven 2s", ÷ 11.
- variant-answer: L0 22 = 2 × 11, pairs of 2-tiles; L1 five 2-tiles, the lone 2 glows; L2 rows 1, 3, 5, 7 of the seven-row staircase green; L3 four 2s
  slide into a sum `= ?`; L4 8, chime.
- recap: L0 two cards "even → leaves 0", "odd → leaves 1"; L1 "add what each one leaves"; L2 SignOff "See you at the next puzzle!".

## Traps
- A 0: as if 11 divided every number made of 1s (111 leaves 1).
- B 1: only the last number, not the sum.
- C 4 (bank note): the last number, nine 1s, left out.
- E 9 (bank note): all nine numbers counted as leaving 1.

## Not on screen before
- the odd/even colouring or any "leaves" value before sol1-small; 5 as a result before sol1-count L3; 123456789 before sol2 L2; 8 before variant-answer L4.

## Thumb
Chip "AMC 8 Practice", hook "One Digit, Nine Rows!" with the staircase of ones and a "÷ 11" badge. No remainders, no pairs, no choices.

## As built (differs from the plan above)
- question: no brace; the card marks the sum / "nine 1s" / "divided by 11", row `N ÷ 11` under the choices (choices visible from frame 0 of the scene).
- asked, try1: two columns: card + choices left, staircase right with digit counts 1 to 9; try1 adds the countdown ring between them. variant, try2 the same with the seven-row 2s staircase (no choices).
- sol1-why: tiles for 5 and 6 ones with pair boxes, values 11000 / 110 and 110000 / 1100 / 11, `11111 = 11000 + 110 + 1`, chips "leaves 0" / "leaves 1".
- sol1-count: green 1s slide into `1 + 1 + 1 + 1 + 1 = ?`, then 5, chip "D 5 ✓", `5 < 11`.
- sol2: column counts 9 to 1 drop into the sum row; long-division steps listed on the right with the digit brought down ringed in N.
- traps: a row of nine boxes with each number's remainder; chip per choice (struck); A shows the struck idea, then `111 leaves 1`.
- variant-answer: five 2-tiles [22][22][2], then the seven-row staircase (rows 1, 3, 5, 7 green), four 2s slide into `2 + 2 + 2 + 2 = 8`.
- recap: two chip pairs (even → multiple of 11, odd → leaves 1), `1+0+1+0+1+0+1+0+1 = 5`.
- Reworded for the voice: sol1-count L2 "N leaves…" → "The whole sum leaves…", with "N leaves" on screen above the sum.
