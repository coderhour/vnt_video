# Builder brief: 2026-12-28-pairs-below-100-by-35

Question `amc_practice_amc10_number_theory_template:c4-075` (AMC 10, level 5). Answer **C = 55** (index 2). Variant answer **25**.
Parent: `2026-12-21-pairs-divisible-by-63` (reuse its 7 × 7 table, equation rows, trap cards and pause cards).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene (L1 = first line). 1920×1080, stage above y ≈ 860,
maths ≥ 48 px, `\dfrac` not `\frac`, badge "AMC 10-style · Level 5", chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many pairs \((a,b)\) of integers with \(1\le a<b\le100\) have \(a^2+ab+b^2\) divisible by \(35\)?"
Choices: A \(28\), B \(54\), C \(55\), D \(110\), E \(190\).

## What differs from the parent
- 35 = 5 × 7, not 63 = 9 × 7; range 1–100; a < b, so pairs are UNORDERED (the parent counts ordered pairs, equal picks included).
- No Maya and Leo. The five is done with a 5 × 5 remainder table (the parent's (a − b)² + 3ab rewrite is not used).
- x, y go to 20, so remainders do not repeat evenly: 1–6 three times, 0 twice. The parent's 2 × 2 copies of the grid do NOT fit; use remainder lists.
- Solution 2 is new (difference of cubes, remainder families), and so are the traps and the variant.

## Not on screen too early
- 4950 not before `asked` L2 (intro shows "almost 5,000 pairs").
- No green cell in the 7 × 7 table before `sol1-table` L5. The zero in the 5 × 5 table is not highlighted before `sol1-five` L5.
- Outside the choice row: 54 not before `sol1-count` L5; 55 or a tick on C not before `sol1-count` L7 (L6 shows `54 + 1 = ?`). No counter sliding through 28, 54, 55 or 110.
- 110 and 190 not before `traps`. 25 as the variant answer not before `variant-sol` L4 (`25(...)` in `sol1-table` is fine).

## Colours
Purple `#7b61ff` = the 5 part, green `#0cc281` / `#21c45d` = the 7 part and cells that work, red `#ef4343` = traps.
Solution 2 families: {1, 2, 4} purple, {3, 5, 6} amber, 0 grey.

## Scenes
**intro** (≤ 8 s). Frame 0: cards "a" and "b" with `<` between them, `a^2+ab+b^2` below and a gate marked "÷ 35 ?". L1 "almost 5,000 pairs". L2 a "?" on the gate. No winning pair shown.

**question**. L1 full question card, `1 \le a < b \le 100`. L2 the expression and "divisible by 35" underlined. L3 choice chips as read. **name**: question stays.

**asked**. L1 `(1, 2)` kept, `(2, 1)` and `(5, 5)` crossed out (the rule a < b, not the divisibility test). L2 `\dfrac{100 \times 99}{2} = 4950`.

**try1**: `<Countdown seconds={5}>`, question and choices visible.

**sol1-five**
- L1 `35 = 5 \times 7`, tag "5 first". L2 `a \to a + 5` changes the sum by `10a + 25 + 5b`, tag "multiple of 5".
- L3 a 5 × 5 grid, rows a = 0–4 (top to bottom), columns b = 0–4 (left to right), headers outside; values fill row by row:
  `0 1 4 4 1` / `1 3 2 3 1` / `4 2 2 4 3` / `4 3 4 2 2` / `1 1 3 2 3`.
- L4 ring on cell (1, 2): `1 + 2 + 4 = 7`, `7 = 5 + 2`. L5 only cell (0, 0) lights up. L6 stamp "a and b: BOTH multiples of 5".

**sol1-table**
- L1 `a = 5x,\; b = 5y`, `1 \le x < y \le 20`. L2 `a^2+ab+b^2 = 25(x^2+xy+y^2)`; under 25 "no factor of 7", box on the inner part "needs a 7".
- L3 `x \to x + 7` changes the inner part by `14x + 49 + 7y`, tag "multiple of 7".
- L4 the 7 × 7 grid, rows x = 0–6 (top to bottom), columns y = 0–6 (left to right), numbers only:
  `0 1 4 2 2 4 1` / `1 3 0 6 0 3 1` / `4 0 5 5 0 4 3` / `2 6 5 6 2 0 0` / `2 0 0 2 6 5 6` / `4 3 4 0 5 5 0` / `1 1 3 0 6 0 3`.
- L5 (0, 0) turns green. L6 rows 1–6, green y = (2x, 4x): 1 → 2, 4; 2 → 4, 1; 3 → 6, 5; 4 → 1, 2; 5 → 3, 6; 6 → 5, 3. Note "2x and 4x by remainder".
- L7 `x^2 + 2x^2 + 4x^2 = 7x^2`. L8 `x^2 + 4x^2 + 16x^2 = 21x^2`.

**sol1-count** (grid left, remainder lists right)
- L1 lists: 1: 1, 8, 15 · 2: 2, 9, 16 · 3: 3, 10, 17 · 4: 4, 11, 18 · 5: 5, 12, 19 · 6: 6, 13, 20. L2 list 0: 7, 14.
- L3 ring one cell (row 1, column 2): 3 values of x times 3 values of y, `3 \times 3 = 9`; tag `6 \times 2 = 12` cells.
- L4 `12 \times 9 = 108`; cells (1, 2) and (2, 1) flash together: "same pair, both orders".
- L5 the diagonal is outlined, no green on it except the corner; `108 \div 2 = 54`.
- L6 corner cell: `(7, 14)`, the only choice with x < y; `54 + 1 = ?`. L7 `54 + 1 = 55`, C glows.

**sol2-cubes**
- L1 `(a-b)(a^2+ab+b^2)` expands to `a^3 + a^2b + ab^2 - a^2b - ab^2 - b^3`; strike BOTH a²b terms and BOTH ab² terms.
- L2 `= a^3 - b^3`, then "5 divides our sum → 5 divides a³ − b³ → same remainder".
- L3 table n: 0 1 2 3 4; n³: 0 1 8 27 64; remainder by 5: 0 1 3 2 4.
- L4 "a and b: same remainder" → `a^2+ab+b^2` acts like `a^2+a^2+a^2 = 3a^2`. L5 "5 divides 3a² → 5 divides a, and b" → `a = 5x,\; b = 5y`.

**sol2-families** (inner part `x^2+xy+y^2` pinned at the top)
- L1 cubes 1, 8, 64 → remainder 1; bubble {1, 2, 4}. L2 cubes 27, 125, 216 → remainder 6; bubble {3, 5, 6}.
- L3 `(x-y)(x^2+xy+y^2) = x^3-y^3`; example x = 1, y = 2: `8 - 1 = 7`, gap `2 - 1 = 1`. L4 the 7 must sit in the inner part: `1 + 2 + 4 = 7`, tick.
- L5 one from each bubble, e.g. 1 and 3: `1 + 3 + 9 = 13`, cross. Then a grey 0 between the bubbles, tag "0³ → remainder 0": it matches neither family.
- L6 same remainder → `3x^2` → grey bubble {0}: 7 and 14.
- L7 the three links inside a bubble (1–2, 1–4, 2–4), each `3 \times 3`; `3 \times 9 = 27`. No halving here: each link is one unordered pair, written smaller number first.
- L8 `27 + 27 + 1 = 55`. L9 tip card "See a² + ab + b²? Think a³ − b³."

**traps**: red cards. A `27 + 1 = 28`. B `(35, 70)` missing, `27 + 27 = 54`. D `55 \times 2 = 110`. E `\dfrac{20 \times 19}{2} = 190`, "the 7 was never tested".

**variant**: card "1 ≤ a < b ≤ 28. How many pairs make a² + ab + b² divisible by 14?" **try2**: `<Countdown seconds={5}>`, card visible.

**variant-sol**
- L1 `14 = 2 \times 7`; odd/even cases: odd, odd → odd + odd + odd; one odd → one odd term + two even terms; both odd totals crossed; even, even kept.
- L2 `a = 2x,\; b = 2y`, `x < y \le 14`, sum `= 4(x^2+xy+y^2)`; lists 1: 1, 8 … 6: 6, 13; 0: 7, 14.
- L3 bubbles again: `3 \times 2 \times 2 = 12`. L4 `12 + 12 + 1 = 25`.

**recap**. L1 "55 of 4950". L2 `35 = 5 \times 7`: "5 → both multiples of 5", "7 → families by cube remainder". L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />` (0-based line index).

## Thumb
Chip "AMC 10 Practice", hook **"Divisible by 35?"** ("35?" red). Figure: cards a and b with `<` between them and `a^2 + ab + b^2` big below.
No 5 × 7 split, no table, no choice row. Title: "4,950 Pairs. How Many Pass the Test? | AMC 10 Number Theory" (no key word shared).

## As built
- All scenes follow the plan; differences: choice chips are all on screen from the start of `question`; the 5 x 5 grid sits right of the left-hand equations; sol1-count keeps the 7 x 7 grid left, remainder lists in the middle, running equations right.
- sol2-families: left stack (`8 - 1 = 7`, `2 - 1 = 1`) stays until line 7; link arcs inside each bubble stand for the three `3 x 3` links; the 0 bubble sits right of the two families.
- Recap shows "4,950 pairs / 55 pass the test" and the 5 x 7 box (the 7 line appears at the end of L2, it is not spoken).
