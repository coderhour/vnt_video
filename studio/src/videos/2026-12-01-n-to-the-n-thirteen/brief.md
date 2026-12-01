# Builder brief: 2026-12-01-n-to-the-n-thirteen

Question `amc_practice_amc10_number_theory_template:c3-008`. Answer **D, 20**. Variant (n = 1..42, divide by 7) answer **5**.
`python3 verify.py` passes. 60 lines. Hook pattern: which is bigger / guess first ("more than twelve times, or fewer?").
Sign-off line: "Keep exploring!" -> `<SignOff text="Keep exploring!" />`. Line numbers below are 0-based per scene (`at(scene, i, t)`).
Title: "When Is nⁿ + 1 a Multiple of 13? | AMC 10 Number Theory". Thumb hook: **"Over 12, or Under?"**.

## Central visual: the 12 x 12 remainder table (sol1-cycle .. sol2-total, traps)
Rows = base remainder a = 1..12 (top to bottom), columns = exponent remainder m = 1..12 (left to right),
cell = remainder of a^m when divided by 13. Header labels: rows "n mod 13" (or "base remainder"), columns "n mod 12"
(or "exponent remainder"); column 12 stands for remainder 0. 12 x 12 at ~50 px cells = 600 px: place at x ~ 120..720,
y ~ 150..750 (+ headers), digits >= 30 px inside cells is unavoidable at this size; the row/col headers and every number
the voice says must ALSO appear >= 48 px on the right panel (x >= 860). Exact table (from verify.py):
```
a= 1:  1  1  1  1  1  1  1  1  1  1  1  1
a= 2:  2  4  8  3  6 12 11  9  5 10  7  1
a= 3:  3  9  1  3  9  1  3  9  1  3  9  1
a= 4:  4  3 12  9 10  1  4  3 12  9 10  1
a= 5:  5 12  8  1  5 12  8  1  5 12  8  1
a= 6:  6 10  8  9  2 12  7  3  5  4 11  1
a= 7:  7 10  5  9 11 12  6  3  8  4  2  1
a= 8:  8 12  5  1  8 12  5  1  8 12  5  1
a= 9:  9  3  1  9  3  1  9  3  1  9  3  1
a=10: 10  9 12  3  4  1 10  9 12  3  4  1
a=11: 11  4  5  3  7 12  2  9  8 10  6  1
a=12: 12  1 12  1 12  1 12  1 12  1 12  1
```
The 20 "12" cells are the targets: show them in success green (#21c45d) only when counted (sol1-rows), not before.
Row-group colours (reuse in sol1-rows, sol1-total, traps): cycle 2 (row 12) = primary #0cc281; cycle 4 (rows 5, 8) = amber;
cycle 6 (rows 4, 10) = secondary #7b61ff; cycle 12 (rows 2, 6, 7, 11) = blue/teal; odd cycles (rows 1, 3, 9) = grey.
Never show "20" (or any choice value as a total) before sol1-total line 1.

## Scenes
- **intro** (figure from frame 0, <= 8 s): big KaTeX `n^n + 1` centre, under it a strip `n = 1, 2, 3, …, 156` and `÷ 13 ?`.
  Line 1: two buttons/pills "more than 12" vs "fewer than 12" with a "Guess!" tag (no answer shown).
- **question**: full card by ~8 s: "For how many integers n with 1 ≤ n ≤ 156 is nⁿ + 1 divisible by 13?" + choices
  A 9, B 12, C 16, D 20, E 40 (highlight each as read, line 1). Line 2 = name line, no change.
- **asked**: line 0: `nⁿ ÷ 13 → remainder 12`; line 1: `12 + 1 = 13` ✓ "multiple of 13"; line 2: a fast blur strip of
  `1¹, 2², 3³, …, 156¹⁵⁶` with "too many!" then a "find a pattern" pill.
- **try1**: pause card, `<Countdown seconds={5}>`, question card visible.
- **sol1-base**: line 1: `18^n` vs `5^n`: "18 = 13 + 5 → same remainder as 5" chip (base only matters mod 13). Line 2: `13ᵏ`-style: "n = 13, 26, …, 156 (12 numbers): nⁿ + 1 leaves 1" with a red X.
- **sol1-cycle**: line 0-2: draw the row a = 2 cell by cell, synced to the words: 2, 4, 8, (small note 16 → 3), 3, 6, 12, 11, 9 (line 1),
  5, 10, 7, 1 (line 2); a curved arrow from the final 1 back to the start, "12 steps". Line 3: fill the other 11 rows (row by row,
  quick wipe, ~2 s). Line 4: highlight column 12 (all 1s) with a tall box. Line 5: right panel: "exponent: only n mod 12 matters".
- **sol1-cells**: line 0: right panel `n → (row = n mod 13, column = n mod 12)`. Line 1: worked example
  `18 = 13 + 5 → row 5`, `18 = 12 + 6 → column 6`; crosshair on row 5 / column 6, the cell shows 12, green check "18 works!".
  (True: 18¹⁸ + 1 is divisible by 13; 18 is in verify.py's list.) Line 2: two numbers x, y on one cell -> "gap = multiple of 12 and of 13";
  line 3: "→ multiple of 156: too big!" (gap < 156). Line 4: `156 − 12 = 144` numbers, `12 × 12 = 144` cells, "one each".
  Line 5: "count the 12s" pill.
- **sol1-rows**: line 0: side note `12 × 12 = 144 = 11·13 + 1 → remainder 1`; on row 5 show 5, 12, 8, 1 with a bracket
  "12 halfway". Then light the 12-cells group by group, with a counter on the right:
  line 1 row 12 (cols 1,3,5,7,9,11) "6"; line 2 rows 5, 8 at cols 2, 6, 10 "3 + 3"; line 3 rows 4, 10 at cols 3, 9 "2 + 2";
  line 4 rows 2, 6, 7, 11 at col 6 "1 + 1 + 1 + 1"; line 5 rows 1, 3, 9 grey with "odd cycle: 1, 3, 3 → 0".
- **sol1-total**: line 0: `6 + (3 + 3) + (2 + 2) + (1 + 1 + 1 + 1)`; line 1: `= 20`, Answer badge D 20, chime at END of line 1.
- **sol2-clock**: line 0: row-2 strip again: 2⁰..2¹¹ → 1, 2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7. Line 1: under it the bases 1..12 each get
  their k (1 = 2⁰, 2 = 2¹, 4 = 2², 8 = 2³, 3 = 2⁴, 6 = 2⁵, 12 = 2⁶, 11 = 2⁷, 9 = 2⁸, 5 = 2⁹, 10 = 2¹⁰, 7 = 2¹¹).
  Line 2: `12 = 2⁶` (`2⁶ = 64 = 4·13 + 12`). Line 3: `(2ᵏ)ᵐ = 2^{k·m}`. Line 4: a 12-hour clock face (0/12 at top, hours 1..11),
  hour 6 ringed: "need k·m on 6 o'clock".
- **sol2-cols**: clock animation per line (step around the clock by m from 0, mark landing hours; use dots, step hour to hour,
  never sweep continuously): line 0 m = 5 visits all 12 hours once -> "1 base" (cols 1, 5, 7, 11); line 1 m = 3 lands 0, 3, 6, 9 ->
  "3 bases" (cols 3, 9); line 2 m = 2 lands on even hours -> "2 bases" (cols 2, 10); line 3 m = 6: lands 0, 6, 0, 6… -> odd k hit 6,
  "6 bases"; line 4 m = 4 lands 0, 4, 8 -> red "0" (cols 4, 8, 12). Optionally light the matching grid column each time
  (column counts verified: 1 2 3 0 1 6 1 0 3 2 1 0).
- **sol2-total**: line 0: `4·1 + 2·3 + 2·2 + 1·6 = 4 + 6 + 4 + 6`; line 1: `= 20` green, chime at end. Line 2: tip card.
- **traps** (red #ef4343 cards, each with its sum):
  line 0 B 12: `1 per column × 12 columns = 12` (but column 6 has 6). Line 1 A 9: `12 − 3 dead columns = 9` (still 1 per column).
  Line 2 C 16: `20 − 4 = 16` (missed rows 2, 6, 7, 11). Line 3 E 40: `20 + 4 + 4 + 12 = 40` (columns 4, 8, 12 are really 0).
- **variant**: card "1 ≤ n ≤ 42: how many n make nⁿ + 1 divisible by 7?".
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol**: 6 x 6 table (rows a = 1..6, cols m = 1..6, mod 7):
  ```
  1: 1 1 1 1 1 1
  2: 2 4 1 2 4 1
  3: 3 2 6 4 5 1
  4: 4 2 1 4 2 1
  5: 5 4 6 2 3 1
  6: 6 1 6 1 6 1
  ```
  Line 0: `42 = 6 × 7`, "count the 6s". Line 1: row 6 cols 1, 3, 5 green "3". Line 2: rows 3, 5 col 3 green "1 + 1"
  (`3³ = 27 = 3·7 + 6`, `5³ = 125 = 17·7 + 6`). Line 3: rows 1, 2, 4 grey. Line 4: `3 + 1 + 1 = 5` badge, chime at end.
- **recap**: line 0: `n mod p → base`, `n mod (p − 1) → exponent`; line 1: mini cycle with −1 halfway; line 2: SignOff "Keep exploring!".

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Over 12, or Under?"** at 96 px (red "12"), figure: the big `nⁿ + 1` over a
faint 12 x 12 grid of remainders with only a few cells tinted (no count, no 20 anywhere), plus a "÷ 13" tag.
