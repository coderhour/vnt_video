# Build brief: 2026-12-24-ten-numbers-of-twos

Question `amc_practice_amc8_number_theory_template:c1-467`. Answer **2, choice B (index 1)**. Variant (7, 77, ... five 7s, divided by 9): **6**.
Prompt (verbatim): "The numbers \(2, 22, 222, \ldots\) continue until the last one has ten \(2\)s. What is the remainder when the sum of these ten numbers is divided by \(9\)?" Choices: A 0, B 2, C 4, D 5, E 8.
NEAR: no parent scenes to reuse; all visuals below are new.

## Rules for every scene
- Badge "AMC 8-style · Level 4". No figure in the bank, nothing is to scale. Show only numbers the current line says; numbers >= 48 px; write "leaves r" in words, no "mod".
- Green #21c45d = answer, red #ef4343 = traps, primary #0cc281 = the lap / kept pieces, violet #7b61ff = current step. Chime at the END of the reveal line.
- Pause scenes: PauseCard + Countdown 5 with the question (try1: also the choices) still visible.
- Not before sol1-add L5: 2 as the remainder of the sum, green on B. Not before sol1-why: "digit sum". Not before variant-answer L4: 6 as the variant answer.

## Shared visual
A right-aligned staircase of ten rows: 2, 22, 222, ... 2222222222 (monospace), with an empty column at its right for digit sums or remainders.

## Scenes
- **intro** the first three rows drop in, then the rest quickly.
- **question** L2 staircase, brace "ten 2s" on the last row. L3 prompt card, "sum ÷ 9". L4 chips A-E pulse in order.
- **asked** L1 last row glows, "over 2 billion". L2 bundles of 9 fade out, "left over: ?".
- **sol1-why** L1 rule card "number and digit sum: same remainder when divided by 9". L2 `10 = 9 + 1`, `100 = 99 + 1`. L3 `20 = 2 × 9 + 2`, `200 = 2 × 99 + 2`.
  L4 222 split into 200, 20, 2; nines fade; `2 + 2 + 2`. L5 `1,000 = 999 + 1`, `10,000 = 9,999 + 1`. L6 the staircase returns, each row with an arrow to an empty box. L7 tag "only nines removed: same remainder for the total".
- **sol1-add** L1 boxes fill 2, 4, 6, 8, ..., 20. L2 arcs join 2 + 20 and 4 + 18, each 22. L3 all five arcs, `5 × 22 = 110`. L4 `12 × 9 = 108`, `110 - 108 = ?`. L5 the "?" becomes 2, B green.
- **sol2** column now "leaves": L2 2, 4, 6, 8, then 10 → 1. L3 3, 5, 7, 0. L4 chips 0 to 8 each ticked once. L5 `36 = 4 × 9`, the nine rows fade out. L6 row ten: digit sum 20 = 18 + 2, leaves 2. L7 "when to use" pill.
- **traps** A 0: row ten missing. C 4: only the row 22. E 8: only the row 2222. D 5: five arcs, tag "pairs". L5 two-item checklist.
- **variant** staircase of 7s, five rows. **variant-answer** L1 7, 14, 21, 28, 35. L2 arcs 42 and 42, middle 21. L3 `42 + 42 + 21 = 105`, `11 × 9 = 99`, "?". L4 6 green.
- **recap** two rule cards, SignOff "See you soon!".

## Thumb
Hook "Ten Rows, One Leftover?" Figure: the staircase of 2s with a "÷ 9" badge. No digit sums, no choices.
