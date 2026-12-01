# Builder brief: 2026-11-30-powers-leave-one-mod-11

Question `amc_practice_amc10_mixed_template:c4-093`. Answer **C, 2530**. Variant answer **555**. `python3 verify.py` passes.
Hook pattern: real-world setup (eleven friends sharing candies). Sign-off: "Happy solving!". 60 lines.
Line numbers below are 0-based within each scene (= `at(scene, i, t)`).

## Central visual: the power table (reused in sol1, sol2, traps)
A 10 x 10 grid: rows = remainder r of a (1..10, top to bottom), columns = exponent b (1..10, left to right),
cell = remainder of r^b mod 11. Row header "r", column header "b". Cells ~56-60 px, digits >= 48 px.
Place it on the left (x ~ 80..800, y ~ 140..820); right panel (x >= 900) for equations / counts.
The table (verified in verify.py):
```
r=1 : 1 1 1 1 1 1 1 1 1 1
r=2 : 2 4 8 5 10 9 7 3 6 1
r=3 : 3 9 5 4 1 3 9 5 4 1
r=4 : 4 5 9 3 1 4 5 9 3 1
r=5 : 5 3 4 9 1 5 3 4 9 1
r=6 : 6 3 7 9 10 5 8 4 2 1
r=7 : 7 5 2 3 10 4 6 9 8 1
r=8 : 8 9 6 4 10 3 2 5 7 1
r=9 : 9 4 3 5 1 9 4 3 5 1
r=10: 10 1 10 1 10 1 10 1 10 1
```
Colour the "1" cells green (#21c45d). Group colours for rows: first power 1 (r=1) = primary #0cc281,
first power 2 (r=10) = amber, first power 5 (r=3,4,5,9) = secondary #7b61ff, first power 10 (r=2,6,7,8) = blue/teal.
Use the same four colours on the count rows in sol1-total and the column kinds in sol2.

## Scenes
- **intro** (figure from frame 0): 11 small friend circles in a ring, a pile of candies in the middle labelled `a^b`
  (KaTeX); on line 1 candies deal out round-robin, one candy left glowing in the centre with "1 left over". Keep it <= 8 s.
- **question**: full question card by ~8 s: "For how many ordered pairs (a, b) with 1 <= a <= 100 and 1 <= b <= 100 is a^b − 1
  divisible by 11?" + choice row A 2170, B 2430, C 2530, D 2890, E 3250 (highlight each as read on line 2). Line 3 = name line,
  no visual change needed.
- **asked**: line 0: rewrite as `a^b ≡ 1` → on screen "a^b leaves remainder 1 when divided by 11" (avoid ≡ jargon or show both).
  Line 1: "100 × 100 = 10,000 pairs" + a small 100x100 dot square fading in to show "too many".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-remainder**: line 1: show `13 = 2 + 11`, then `13^2 = 169 → remainder 4`, `2^2 = 4 → remainder 4` (169 = 15·11 + 4, true) as
  matching chips. Line 2: list remainders 1..10 as chips, a grey "0" chip with a red X. Line 3: `11k` to any power = multiple of 11
  → remainder 0.
- **sol1-table**: line 0: fill row r=2 cells 1-4 one at a time (2, 4, 8, then "16 → 5" small note). Line 1: cells 5-10
  (10, 9, 7, 3, 6, 1), last cell green with a pop. Line 2: ring the r=2 col-10 cell, label "first 1 at power 10".
  Line 3: fill r=1 row (all 1s green); mark "first 1 at power 1". Line 4: fill r=10 row; side note `10 × 10 = 100 = 9·11 + 1`; mark
  first 1 at col 2. Line 5: fill rows 3,4,5,9, ring their col-5 cells (purple). Line 6: fill rows 2(already),6,7,8; ring col 10 cells.
  Add a "first power" column at the right of the table: 1, 10, 5, 5, 5, 10, 10, 10, 5, 2.
- **sol1-exps**: line 0: highlight row r=3: 3 9 5 4 1 | 3 9 5 4 1 with a bracket showing the repeat block of length 5.
  Line 1: on the right, "good b = multiples of the first power". Lines 2-3: four rows on the right panel:
  "first power 1 → b = 1..100: 100", "first power 2 → even b: 50", "first power 5 → 5,10,...,100: 20", "first power 10 → 10,...,100: 10".
- **sol1-count**: number line / strip 1..100 cut into 9 blocks of 11 (1-11, 12-22, ..., 89-99) + a lone "100" cell. Line 1: "9 of each remainder".
  Line 2: 100 lights up, "100 = 9·11 + 1 → remainder 1", tally: remainder 1: 10, others: 9 each (remainder 0: 9, never works).
- **sol1-total**: right panel rows (group colours):
  `10 × 100 = 1000` (line 0), `9 × 50 = 450` (line 1), `4 × 9 × 20 = 720` (line 2), `4 × 9 × 10 = 360` (line 3),
  line 4: sum `1000 + 450 + 720 + 360 = 2530`, Answer badge C 2530, chime at END of line 4. Do not show 2530 before line 4.
- **sol2-columns**: same table; highlight one column per line: line 2: column b=1 (or b=3): only r=1 cell is 1. Line 3: column b=2: r=1 and r=10.
  Line 4: column b=5: rows 1,3,4,5,9. Line 5: column b=10: all ten 1s. Show a "how many 1s" counter under each column: 1, 2, 5, 10
  (b=1..10 counters: 1 2 1 2 5 2 1 2 1 10). Note columns repeat every 10, so b=11..100 behave like b=1..10.
- **sol2-count**: line 0: table of kinds: "odd, not ×5: 40 | even, not ×10: 40 | odd ×5: 10 | ×10: 10".
  Line 1: `40·1 + 40·2 + 10·5 + 10·10 = 40 + 80 + 50 + 100 = 270`. Line 2: `9 × 270 = 2430`. Line 3: "a = 100 → remainder 1, works for
  all 100 b" (flash 100 cell). Line 4: `2430 + 100 = 2530` green. Line 5: caption-only tip card "sort exponents vs sort bases".
- **traps** (red #ef4343 cards, each with its sum):
  - line 0: B 2430 = `9 × 100 + 450 + 720 + 360` (remainder 1 given 9 values, forgot a = 100).
  - line 1: A 2170 = `1000 + 450 + 72 × 10` (all 72 other a's need b a multiple of 10). line 2: ring the col-5 ones in rows 3,4,5,9.
  - line 3: D 2890 = `1000 + 450 + 72 × 20` (all 72 work at power 5); show row 2's col-5 cell = 10, not 1.
  - line 4: E 3250 > 2890 > 2530: "too many" card.
  (72 = 8 remainders × 9 values.)
- **variant**: card: "1 <= a <= 50, 1 <= b <= 30: how many pairs with 7 | a^b − 1?" Choices not needed.
- **try2**: pause card `<Countdown seconds={5}>`, variant still visible.
- **variant-sol**: small 6 x 6 table mod 7 (rows r=1..6, cols b=1..6):
  ```
  1: 1 1 1 1 1 1
  2: 2 4 1 2 4 1
  3: 3 2 6 4 5 1
  4: 4 2 1 4 2 1
  5: 5 4 6 2 3 1
  6: 6 1 6 1 6 1
  ```
  line 0-1: first powers 1, 3, 6, 3, 6, 2 marked. line 2: `50 = 7·7 + 1` → remainder 1: 8 values, others 7.
  line 3: `8×30 + 7×15 + 14×10 + 14×5` (good b counts: 30, 15, 10, 5; 14 = 2 remainders × 7). line 4: `240 + 105 + 140 + 70 = 555`, green, chime at end.
- **recap**: key-idea card: "Sort bases by remainder → first power giving 1 → good exponents = its multiples. Watch for the extra value!"
  Last line: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb
Chip "AMC 10 Practice". Hook (96 px): **"Only 1 Left Over?"** (shares no key word with the title).
Figure: the 10 x 10 power table (mod 11) big on the right with the green 1-cells glowing; no answer, no choices.
Title: "When Does 11 Divide aᵇ − 1? | AMC 10 Number Theory".
