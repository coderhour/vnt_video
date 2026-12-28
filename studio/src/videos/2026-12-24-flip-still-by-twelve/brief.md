# 2026-12-24-flip-still-by-twelve (amc_practice_amc8_number_theory_template:c1-101)
**Answer:** 14, choice C (index 2): 408, 468, 804, 864, 444, 828, 888 (even middle), 216, 276, 612, 672, 252, 636, 696 (odd middle).
**Variant** (both ways divisible by 36): 6: 468, 864, 828, 216, 612, 252.

**Prompt (verbatim):** A three-digit number does not end in \(0\). It is divisible by \(12\), and so is the number you get by reversing its digits. How many such three-digit numbers are there?
**Choices:** A 8, B 12, C 14, D 16, E 20

**Parent:** 2026-12-14-flip-still-by-four (TWIN). Reuse its flip pair (three digit tiles over the flipped three), the 2 × 2 grid of end pairs, the middle-digit
ladder and the trap cards. **Differences:** divisible by 12, not 4; no fixed digit sum, only a multiple of 3; TWO grids (even middle: ends 4 / 8;
odd middle: ends 2 / 6); a grid cell can hold two middle digits; the last digit can't be 0.

Colours: even #0cc281, odd #7b61ff, traps red #ef4343, passing green #21c45d. No "mod". Line numbers start at 0 in each scene.

## Not on screen before
- 14 (except the choices row), or choice C lit: sol1-odd:4. No running total past "7 + 7 = ?".
- Before the pause: no odd / even, no "4 or 8", no "2 or 6", no 4 × 3, none of the 14 numbers.
- Variant 6 as a count, or its numbers: from variant-answer:1 one by one, the count only on variant-answer:4.

## Scenes
- intro:0 TWO tiles 8 4 swap to 4 8, "÷ 12 ✓" on each row on "both".
- question:0 full prompt card + choices row at once, name line; :1 mark "does not end in 0"; :2 mark "divisible by 12" and "reversing"; :3 choices pulse.
- asked:0 two check rows "last digit ≠ 0", "÷ 12 forwards AND flipped"; :1 flip pair 132 / 231, 132 = 11 × 12 tick, 231 "odd" cross.
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-test:0 12 = 4 × 3 splits into two cards "÷ 4?" and "÷ 3?"; :1 card ÷ 3: blank flip pair, "same digits, same sum"; :2 card ÷ 4: 100 = 4 × 25,
  "last two digits"; :3 (parent sol1-test) bracket middle + last on top, middle + first below, the middle tile glows in both.
- sol1-ends:0 chips 0, 20, 40, 60, 80 "multiples of 4"; :1 end tiles both show "4, 8", 0 struck; :2 chips 10, 30, 50, 70, 90 "2 past" (parent
  sol1-rule); :3 end tiles both show "2, 6".
- sol1-even (2 × 2 grid, rows = first 4, 8, columns = last 4, 8; note "digit sum: multiple of 3"):0 empty grid; :1 cell (4,4) 444; :2 cell (4,8)
  408, 468 and cell (8,4) 804, 864; :3 cell (8,8) 828, 888; "1 + 4 + 2 = 7".
- sol1-odd (second grid 2, 6):0 cell (2,2) 252; :1 cells (2,6) 216, 276 and (6,2) 612, 672; :2 cell (6,6) 636, 696, "7"; :3 both grids side by side,
  "7 + 7 = ?"; :4 reveal 14, badge C (strong beat).
- sol2 (parent ladder, two ladders: even 0, 2, 4, 6, 8 and odd 1, 3, 5, 7, 9):0 side box 4 + 4 = 8, 4 + 8 = 12, 8 + 8 = 16; :1 12 gets "× 2 orders"; :2 note "digit sum: multiple of 3", rungs 0
  and 6: "12 → 2 numbers"; :3 rung 4: "8 → 1", rungs 2 and 8: "16 → 1", total 7; :4 side box 2 + 2 = 4, 2 + 6 = 8 (× 2 orders), 6 + 6 = 12;
  :5 rungs 1, 7: "8 → 2", rung 5: "4 → 1", rungs 3, 9: "12 → 1", total 7; :6 tip card.
- traps:0 card A, 252 with an arrow back to itself, struck; :1 the six mirror numbers 444, 828, 888, 252, 636, 696 turn green, "allowed"; :2 card E,
  14 + 6 = 20; :3 card B, 408 and 804 struck; :4 408 = 34 × 12, 804 = 67 × 12, ticks; :5 card D, both grids with "2" in all 8 cells, 8 × 2 = 16;
  :6 cells (4,4) and (2,2) change to "1", 16 − 2 = 14.
- variant:0 flip pair "? ? ?", "last digit ≠ 0"; :1 "÷ 36" on both rows, "How many?". No choices. try2:0 pause card, 5 s.
- variant-answer:0 36 = 4 × 9, "digit sum: multiple of 9"; :1 even grid 468, 864, 828, "3"; :2 odd grid 216, 612, 252, "3"; :3 cell (4,4) "1 is odd",
  cell (6,6) "6 is even", both grey; :4 reveal 6.
- recap:0 12 = 4 × 3 with "ending" and "digit sum"; :1 flip pair, sum badge stays put, the ending bracket moves; :2 SignOff "Flip it and test it!".

## Traps (the bank gives no notes)
- A 8: throws out the 6 numbers that read the same both ways.
- B 12: doesn't allow 0 in the middle (loses 408 and 804).
- D 16: 8 end pairs × 2 middle digits, but (4,4) and (2,2) have only one.
- E 20: counts the 6 mirror numbers twice.

## As built (where it differs from the plan above)
- Before the pause the figure is a "? ? ?" flip pair on the question, asked and pause cards; asked also keeps the prompt and the choices.
- sol1-test:1 uses 132 / 231 (both digit sums 6), not blank tiles.
- sol1-even / sol1-odd: next to the grid, the ends' sum, the five middle digits of that parity (the ones that fit turn green) and the digit sums; the grid
  title carries the count. sol1-odd shows both grids from the start (even one already full).
- sol2: both ladders end side by side, then "7 + 7 = 14"; the tip card waits for "When both endings".
- traps:1 adds 14 - 6 = 8. variant-answer shows the digit sums under each grid.
- traps: each card's figure (252 pair, mirror numbers, 408 / 804, end pairs) comes in on "is what you'd get", so no card stands empty.
- recap:1 uses 408 / 804: digit sum 12 both, ending 08 / 04.

**Thumb:** chip "AMC 8 Practice", hook "Same Test, Backwards?" (last word red), flip pair "? ? ?" over "? ? ?" with "÷ 12 ?" on each row. No 14, none of the numbers.
