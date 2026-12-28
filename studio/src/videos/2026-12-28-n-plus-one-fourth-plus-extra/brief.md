# Build brief: 2026-12-28-n-plus-one-fourth-plus-extra

Question `amc_practice_amc10_number_theory_template:c3-011` (AMC 10, level 4). Answer **E = 11** (index 4; n = 3 and n = 8). Variant answer **7** (n = 2 and n = 5).
Parent: `2026-12-15-squeezed-between-squares` (n⁴ + 2n³ + 2n² + 81). `narration.json` and `verify.py` are the contract. App-only: no mp4.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses
`Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure. `caption_digits: true`.

Prompt (verbatim): "What is the sum of all positive integers \(n\) for which \(n^4 + 4n^3 + 6n^2 + 23n + 12\) is a perfect square?"
Choices: A \(3\), B \(8\), C \(9\), D \(10\), E \(11\).

## What differs from the parent
- Base **b = (n + 1)²** (not n² + n). Extra = **19n + 11** (not n² + 81). Gap = 2b + 1 = **2n² + 4n + 3**.
- The cap n ≤ 8 comes from "15n + 8 against 2n²", not from (n + 1)² ≤ 81. The hidden small case is n = 3 (not 2).
- Every number, the small-case table, factor pairs, traps C and D, and the variant (which has TWO solutions). No 81-as-a-constant, 145, 73² or n = −10 from the parent.

## Visual language (as parent)
- Expression `N = n⁴ + 4n³ + 6n² + 23n + 12` top centre (y ~ 170). Working panel left (x 120 to 1250), one KaTeX row per idea.
- **Square ladder** right: vertical line x ~ 1450, y 200 to 800, y up = bigger. Rungs b² and (b+1)², later (b+2)², (b+3)². N = amber dot;
  shaded band "gap = 2b + 1"; green brace "extra = 19n + 11" from b² up to N. Rungs are schematic: tag it "not to scale".
  For n <= 7 the dot must be drawn ABOVE (b+1)², for n = 8 ON it, for n >= 9 strictly inside the band. Step the dot, never tween it through a rung.
- Colours: extra #0cc281, base and squares #7b61ff, N amber, traps #ef4343, correct #21c45d.

## Not on screen too early
- n = 3 working, 324 or 18²: not before sol1-small L4. 82² or a tick on 8: not before sol1-eight L0.
- 11, `3 + 8` or a tick on E: not before sol1-answer L0. The intro shows only 8 as the red trap, never 3 or 11.
- Trap numbers 9 and 10 only as choices until the traps scene.
- Variant: 73 and 5 not before variant-solve L1; 121 has no tick before L4; 7 only at the end of L4.

## Scenes
- **intro**: from frame 0 the expression `= □²`. L0 red chip `sum = 8?`, struck (never strike `n = 8`: it does work, only the sum is wrong). L1 magnifying glass moves to a dim smaller `n = ?` chip.
- **question**: full card up by ~8 s. L1 terms highlight as read. L2 marks "perfect square" and "sum of all". L3 choices pop A to E as read.
- **asked**: L0 `N = (whole number)²`. L1 `Σ n = ?` with empty slots.
- **try1**: pause card.
- **sol1-rewrite**: L0 underline the first three terms. L1 `(n + 1)² = n² + 2n + 1`. L2 `((n + 1)²)² = (n² + 2n + 1)(n² + 2n + 1)`, a 3x3 product
  grid (n², 2n, 1 on each side; cells n⁴, 2n³, n² / 2n³, 4n², 2n / n², 2n, 1; like terms coloured), then `= n⁴ + 4n³ + 6n² + 4n + 1`.
  L3 split `23n = 4n + 19n`, `12 = 1 + 11`; box `N = ((n + 1)²)² + 19n + 11`. L4 `n = 1: 2⁴ + 19 + 11 = 46` beside `1 + 4 + 6 + 23 + 12 = 46`.
- **sol1-squeeze**: L0 `b = (n + 1)²`, `N = b² + (19n + 11)`, ladder with the dot above b². L1 rung (b+1)². L2 `(b+1)² = b² + 2b + 1`, band "no square in here".
  L3 `N a square ⟹ 19n + 11 ≥ 2b + 1`.
- **sol1-race**: L0 `gap = 2(n + 1)² + 1 = 2n² + 4n + 3`; table header `n | extra 19n + 11 | gap 2n² + 4n + 3`. L1 row `8 | 163 | 163`, gold TIE. L2 row `9 | 182 | 201`,
  "gap wins". L3 `− (4n + 3)` on both, leaving `15n + 8` vs `2n²`. L4 `n ≥ 9: 2n² = 2·n·n ≥ 2·9·n = 18n = 15n + 3n`. L5 `3n ≥ 27 > 8 ⟹ 2n² > 15n + 8`; box `n ≤ 8`.
- **sol1-eight**: L0 `b = 9² = 81`, the dot steps onto rung `(b+1)² = 82²`, tick `n = 8`. L1 small ladder for n ≥ 9, dot inside the band, red ✗.
- **sol1-small**: L0 red flag "Trap!". L1 `n < 8: extra > gap` (n = 1: `30 > 9` may be a small example). L2 dashed jump over (b+1)² to (b+2)², (b+3)².
  L3-L5 table `n | N | between`, rows only as spoken: `1 | 46 | 6², 7²`, `2 | 130 | 11², 12²`; L4 `3 | 324 | = 18²` green (b = 16, so 18 = b + 2: it jumped one);
  L5 `4 | 712 | 26², 27²`, `5 | 1402 | 37², 38²`, `6 | 2526 | 50², 51²`, `7 | 4240 | 65², 66²`; row 4 pulses.
- **sol1-answer**: `3 + 8 = 11`, E green, chime.
- **sol2-setup**: L0 `N = m²`. L1 `m² − b² = 19n + 11`. L2 `(m − b)(m + b) = 19n + 11`, bracket "differ by 2b". L3 `m − b ≥ 1 ⟹ m + b ≥ 2b + 1 ⟹ 19n + 11 ≥ 2b + 1`, tag "same squeeze".
- **sol2-pairs**: L0 `n = 8: 163, 2b = 162`. L1 `1 × 163, 163 − 1 = 162` ✓. L2 `n = 3: 68, 2b = 32`, `2 × 34, 34 − 2 = 32` ✓. L3 `n = 2: 49, 2b = 18`, pairs `1 × 49` (48) and
  `7 × 7` (0), both ✗. L4 card "square − square → factor pairs".
- **traps**: one card per wrong choice, lines in this order: L0 card B, L1 card A, L2 card C (`8 + 1 = 9`, `n = 1: 46` ✗, between 6² and 7²), L3 card D (`8 + 2 = 10`, `n = 2: extra 49 = 7²` ✓ but `N = 81 + 49 = 130` ✗).
- **variant**: `n⁴ + 4n³ + 6n² + 15n + 19`, the 15 and 19 purple. **try2**: pause card with it.
- **variant-solve**: L0 `N = b² + 11n + 18`. L1 `n = 5: 73 | 73` TIE, then small row `n ≥ 6: 2n² ≥ 12n = 7n + 5n, 5n ≥ 30 > 15 ⟹ 2n² > 7n + 15`. L2 `b = 6² = 36, N = 37²` ✓.
  L3 chips `n = 1: 45`, `n = 2: 121`, `n = 3: 307`, `n = 4: 687`. L4 `121 = 11²` green, others ✗ (between 6² and 7², 17² and 18², 26² and 27²); `2 + 5 = 7`, chime.
- **recap**: L0 card "square + extra". L1 ladder icon "extra ≥ gap caps n". L2 "test every small n". L3 `<SignOff start={at('recap', 3, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 3: small tests only, quits before 8 · B 8: stops at the cap · C 9: 8 + 1, counts n = 1 and misses 3 · D 10: 8 + 2, counts n = 2 and misses 3.
The bank's own notes for C and D ("counting 1 / 2 along with 3 and 8") are wrong arithmetic (12 and 13): don't use them.

## Thumb
Chip "AMC 10 Practice", hook **"Find Them All"** ("All" red; the title shares no key word). Figure: `n⁴ + 4n³ + 6n² + 23n + 12 = □²` big, two dim `n = ?` chips. No (n + 1), no 3, 8 or 11.

## As built
- Layout follows the plan; changes: sol1-race rows compressed (all above y 830, the cap chip beside a boxed `n ≤ 8`); sol1-eight uses a tag instead of the `Check` row (≥ 48 px); trap cards moved up (y 130/480); variant case chips are a 2x2 grid with the "between" text revealed at L4; the sol2-pairs n = 3 line was reworded ("The two b is thirty-two") because the voice check misheard it.
