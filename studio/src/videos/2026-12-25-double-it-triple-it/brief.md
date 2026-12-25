# 2026-12-25-double-it-triple-it: builder brief

question_id: `amc_practice_amc10_number_theory_template:c4-070` (AMC 10, level 4)
Prompt: A positive integer \(N\) has \(20\) positive divisors, \(2N\) has \(24\), and \(3N\) has \(30\). How many positive divisors does \(6N\) have?
Choices: A 34, **B 36 (correct)**, C 40, D 44, E 48. No figure in the bank. Variant (12, 16 for 2N, 18 for 5N; 10N?): **24**.
Core trick: multiplying by a prime changes only that prime's factor in the divisor count (one more equal row of divisors).
Not a duplicate: `2026-12-14-ten-factors-times-six` first finds n from "a multiple of 12"; `2026-12-15-times-six-times-ten` counts all n up to 900 that fit ratio rules. Here N stays unknown.

Hook pattern: real-world setup (marching band in equal rows).

## Global rules
- 36 never appears before `sol1-six` L4, except in the choice row. Never show three rows of 12 before `sol1-six` L3.
- No row grid, no "+4" / "+10" and no exponents before `sol1-twelve`. 240 never appears before `sol2-answer` L5 (N is unknown until then; 240 is only one possible N).
- Variant: no 24 before `variant-answer` L4.
- Colours, everywhere: N's own divisors teal `#0cc281`, new from ×2 purple `#7b61ff`, new from ×3 (variant: ×5) orange `#f59e0b`. Red only for traps. Choice counts for twos are purple, for threes orange, k grey.
- N's divisor tiles are BLANK (we don't know them). Only 12, 24 and 240 get real numbers.
- Line numbers below start at L1. On-screen maths ≥ 48 px, `\dfrac`, stage above y ≈ 860.

## Shared figure: ROW GRID (sol1-triple, sol1-six, traps A)
Tiles 72 × 72, pitch 84. First tile centre x = 460; row centres y = 300, 400, 500 (gap between rows is larger than between tiles, so it reads as rows).
Row labels right-aligned at x = 395: "no 3s", "one 3", "two 3s".
- N = columns 1–10, rows 1–2 (20 teal). New from doubling = columns 11–12, rows 1–2 (4 purple). New from tripling = columns 1–10, row 3 (10 orange).
  Corner = columns 11–12, row 3 (2 tiles, half purple / half orange). 20 + 4 + 10 + 2 = 36.
- Last column centre x = 1384. The right panel (counts, sums) starts at x = 1480 and must end before 1880.

## Scenes
**intro** (≤ 8 s, from frame 0): a block of small band-player dots in rows, fading out at the right and bottom edges so nobody can count it; pill "N players". L1: the block re-forms once into fewer, longer rows (dissolve between the two formations, no half-valid rows), chip "20 ways". L2: a second equal block slides in beside it, "2 × N players", chip "24 ways".

**question**: full card up from the scene's first frame, as in the prompt, with the five choices. L1 underlines "20" then "2N has 24"; L2 underlines "3N has 30" then the question. L3: shared name line, card unchanged.

**asked**: L1 the band block with a bracket down its side, "number of rows = a divisor of N"; small note "nothing left over". One long row counts too. L2 three cards `N → 20`, `2N → 24`, `3N → 30`; the N card has "N = ?". L3 fourth card `6N → ?` glows, with `6N = 3 × 2N`.

**try1**: Countdown 5, question and choices visible.

**sol1-twelve**: number tiles 110 px in two columns, row labels at the left.
- L1: `12`, its six divisors 1, 2, 3, 4, 6, 12 in one line; title "Sort by twos".
- L2: they travel into rows as named: "no 2s" 1 3 ; "one 2" 2 6 ; "two 2s" 4 12.
- L3: "× 2" arrows from each row down to the next (1→2→4, 3→6→12); then a width bracket over the rows, "same length".
- L4: `12 × 2 = 24`, an empty dashed row "three 2s" appears.
- L5: 8 and 24 land there in purple; counter `6 + 2 = 8 divisors`. Old tiles don't move.

**sol1-triple**: ROW GRID.
- L1: the 20 teal tiles in one loose cloud or single pile (no rows yet), title "Sort by threes".
- L2: the orange row of 10 lands at y = 500; right panel `30 − 20 = 10`.
- L3: the pile sorts into two teal rows of 10 above it; the row labels appear; panel `20 ÷ 10 = 2 rows`.

**sol1-six**:
- L1: the orange row leaves (we are back at N); title changes to `2N`; 4 purple tiles wait at the side; labels "no 3s", "one 3" pulse.
- L2: purple tiles land two per row; panel `24 ÷ 2 = 12 in each row`.
- L3: title `3 × 2N = 6N`; one full row of 12 lands at y = 500, "two 3s". Draw it all in orange here (the corner split is kept for trap A).
- L4: panel `24 + 12 = 36`; Answer badge "B  36", chime at the END of the line.

**sol2-choices**: three choice boxes across, x centres 480, 960, 1440.
- L1: `N = 2^x · 3^y · (other primes)`.
- L2: purple box "twos: 0, 1, 2, …, x" → `x + 1`. L3: orange box "threes: 0, 1, …, y" → `y + 1`; grey box "others" → `k`.
- L4: × signs drop in: `(x + 1)(y + 1) · k = 20`. This row stays at the top through sol2-solve.

**sol2-solve**: rows on the left, results on the right ("twos: 5 choices" etc.).
- L1: `(x + 2)(y + 1) · k = 24` under the 20 row; only the purple factor pulses.
- L2: the two rows as one fraction; strike BOTH other factors (y + 1 and k, top and bottom); `\dfrac{x+2}{x+1} = \dfrac{24}{20} = \dfrac{6}{5}`.
- L3: "+1" arcs from x+1 to x+2 and from 5 to 6; `x + 1 = 5`. Small note: "12/10 would be a jump of 2" (why it can't be 10 and 12).
- L4: `\dfrac{y+2}{y+1} = \dfrac{30}{20} = \dfrac{3}{2}`; `y + 1 = 2`.
- L5: `5 × 2 × k = 20`, then `k = 2`.

**sol2-answer**:
- L1: boxes tick over: twos 5 → 6, threes 2 → 3, others 2.
- L2: `6 × 3 × 2 = 36`, light chime at the end.
- L3: arrow square: N 20 → (× 2) 2N 24 across; N 20 → (× 3) 3N 30 down, arrow tag `× \dfrac32`; the same tag lands on the arrow from 2N down to 6N.
- L4: `24 × \dfrac32 = 36` fills the corner.
- L5: table `240 → 20`, `480 → 24`, `720 → 30`, `1440 → 36`, small `240 = 2^4 · 3 · 5`; note "one possible N".
- L6: two tip cards: "Rows: fast for a count", "Choices: finds the powers too".

**traps**: one card per choice, red cross, each with its sum.
- A (L1, L2): `20 + 4 + 10 = 34` with the ROW GRID: teal, purple, orange parts, the corner (columns 11–12, row 3) empty and dashed. L2: the 2 corner tiles land, "+ 2"; tag "extra 2 and extra 3". Don't mark 34 right at any point.
- C (L3): `4 × 10 = 40`, note "gains are new divisors, not choices".
- D (L4, L5): `20 + 24 = 44`; L5 two circles, the N circle fully INSIDE the 2N circle, "counted twice".
- E (L6, L7): `24 × 2 = 48`; L7 "no 3s: 1 row → 2 rows, doubles" beside "one 3: 2 rows → 3 rows".

**variant**: card "N has 12 positive divisors, 2N has 16, and 5N has 18. How many positive divisors does 10N have?" No choices, no grid.
**try2**: Countdown 5, variant card visible.
**variant-answer**: ROW GRID with the same pitch, labels "no 5s", "one 5", "two 5s". L1 orange row of 6, `18 − 12 = 6`. L2 two teal rows of 6. L3 orange row leaves, 4 purple tiles land two per row, `16 ÷ 2 = 8`. L4 a row of 8 lands; `16 + 8 = 24`, chime at the end.

**recap** (chapter, must be ≥ 10 s): L1 the 12 → 24 rows, new row dropping in, "× prime → 1 new row". L2 the N grid, `new row 10 → 20 ÷ 10 = 2 old rows`. L3 `<SignOff text="See you at the next one!" />`.

## Thumb
Chip "AMC 10 Practice". Hook: **"Now Do Both"** ("Both" in red). Figure: arrow square, four big number tiles: 20 top left, "× 2" arrow right to 24, "× 3" arrow down to 30, bottom right a big "?" tile. Small label "divisors" on the 20 tile. No rows, no +4 / +10, no 3/2, no choices.

Title + hook pairs considered:
1. **N Has 20, 2N Has 24: How Many for 6N? | AMC 10 Divisors + "Now Do Both"**: chosen; the title states the real puzzle in numbers, and the thumb shows the missing corner.
2. Double the Band: Only 4 New Ways? | AMC 10 Divisors + "Where's the Rest?": runner-up; good story, but it hides what is asked.
3. Can You Count Divisors Without N? | AMC 10 Number Theory + "N Is Secret"
4. 20, 24, 30: What Does 6N Get? | AMC 10 Divisors + "Fill the Corner"
5. The Row Trick for Counting Divisors | AMC 10 Divisors + "Secret Number"
