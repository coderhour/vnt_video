# Build brief: 2026-12-24-divisors-of-144-total

Answer **403** (index 3, choice D). Variant (divisors of 100) answer **217**.
NEAR `2026-11-29-six-divisors-124` (its divisor grid) and `2026-11-19-sum-of-divisors` (the formula). Space apart from `2026-12-24-multiply-divisors-144` (same 15 divisors, multiplied).

Question `amc_practice_amc8_number_theory_template:c1-222` (level 4). `narration.json` and `verify.py` are the contract.
Bank prompt (verbatim): "The positive divisors of \(12\) add up to \(28\). What is the sum of the positive divisors of \(144\)?"
Choices in order: \(56\), \(259\), \(402\), \(403\), \(784\).

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips (lettered A–E) on screen by ~8 s; each chip pulses as it is said.
- Badge "AMC 8-style · Level 4". Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Never chain false equations.
- The bank has no figure; nothing is to scale.

## Not on screen before
- Divisors of 144, "15 divisors", grid: sol1-grid. 31: sol1-sum L1. 13: sol1-sum L3. 403: sol1-sum L5 (chip D ticks on L6).
- "28 × 28": traps L1 (never hinted before the pause). Variant: no grid before variant-answer L1; 217 on L5.

## Shared visual: divisor grid, 5 columns × 3 rows, cells 150 × 110 px, gap 14 px, x ≈ 220 to 1026, y ≈ 260 to 618; right panel x 1100–1860
```
 1   2   4   8   16
 3   6  12  24   48
 9  18  36  72  144
```

## Scenes
- intro: card "12 → 28" on the left, a bigger card "144 → ?" on the right.
- question: prompt card, five chips.
- asked: L1 "1 counts", "the number counts". L2 "1 + 2 + 3 + 4 + 6 + 12 = 28 ✓", then "144: ?".
- sol1-grid: L1 "144 = 16 × 9 = 2⁴ × 3²". L2 headers 1 2 4 8 16 across, ×1 ×3 ×9 down. L3–L5 one row each. L6 "5 × 3 = 15 divisors".
- sol1-sum (KEY VISUAL): L1 the top row collapses into a bar "31" at the right. L2 the middle row becomes 3 such bars, the bottom row 9 bars. L3 the bars stack, counter "1 + 3 + 9 = 13", "13 × 31". L4 "310 + 93". L5 **403**. L6 chip D ✓.
- sol2: L2–L3 two columns of partners 1–144, 2–72, 3–48, 4–36, 6–24, 8–18, 9–16. L4 a lone 12 (gold), "7 × 2 + 1 = 15 ✓". L5 sums 145, 74, 51, 40 → "310". L6 30, 26, 25 → "81". L7 "310 + 81 + 12 = 403". L8 tip card.
- traps: L1 chip E, "28 × 28 = 784 ?". L2 two copies of 1 2 3 4 6 12 as row and column heads of a 6 × 6 times table. L3 light 1 × 12, 2 × 6, 3 × 4. L4 every cell showing 12 flashes (6 of them), "counted again and again". L5 chip A, "28 + 28 = 56", "144 > 56". L6 chip B, the 144 cell drops out, "403 − 144 = 259". L7 chip C, the 1 cell drops out, "403 − 1 = 402".
- variant: card "10 → 18, 100 → ?".
- variant-answer: L1 "100 = 4 × 25 = 2² × 5²". L2 grid 1 2 4 / 5 10 20 / 25 50 100, top row "7". L3 "1 + 5 + 25 = 31", "31 × 7". L4 hold. L5 **217**.
- recap: L1 the 144 grid. L2 top row "31", first column "13", "31 × 13". L3 `<SignOff start={at('recap', 2, 0.1)} text="Happy adding!" />`.

## Traps in one line
56 = 28 doubled; 259 = without 144 itself; 402 = without 1; 784 = 28 × 28, counts products like 12 many times.

## Thumb
Hook "Add Them All" (red "All"). Figure: a big 144 with "1 + 2 + 3 + …" streaming out of it. No grid, no 28 × 28, no total.
