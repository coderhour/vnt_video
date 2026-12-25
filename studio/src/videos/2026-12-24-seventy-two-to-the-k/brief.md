# Build brief: 2026-12-24-seventy-two-to-the-k

Answer **6** (index 2, choice C). Variant (divisors of 120 as 120ᵏ) answer **8**.
TWIN of `2026-12-14-multiply-factors-72` (the same product, there written as 2ᵃ × 3ᵇ). Also close: `2026-12-24-multiply-factors-of-36`, `2026-12-24-multiply-divisors-144`, `2026-11-16-divisor-product-n6`. Space them apart.

Question `amc_practice_amc8_number_theory_template:c1-212` (level 4). `narration.json` and `verify.py` are the contract.
Bank prompt (verbatim): "The product of all the positive divisors of \(72\) can be written as \(72^k\). What is \(k\)?"
Choices in order: \(3\), \(5\), \(6\), \(11\), \(12\).

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips (lettered A–E) on screen by ~8 s; each chip pulses as it is said.
- Badge "AMC 8-style · Level 4". Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Never chain false equations.
- The bank has no figure; nothing is to scale.

- The parent's letters a, b don't appear here; the only letter is k.

## Not on screen before
- Pairs, divisor list: sol1-pairs. "12 divisors": sol1-pairs L5. Number of pairs (no counter, no numbering of the pairs): sol1-count L4. Chip C ticks on L5. Table: sol2 L2.
- Before the pause the product shows only as "1 × 2 × … × 72" with the tag "divisors only".
- Variant: no pairs before variant-answer L1, no pair counter before L4; 8 on L4.

## Shared visual: the parent's factor table (sol2), 4 columns × 3 rows, cells 170 × 120 px, gap 14 px, x ≈ 200 to 922, y ≈ 270 to 658; right panel x 1060–1860
```
 1   2   4   8
 3   6  12  24
 9  18  36  72
```

## Scenes
- intro: a long shut crate labelled "1 × 2 × … × 72"; a "72" stamp hovers, "how many?".
- question: prompt card, "72ᵏ" large, five chips.
- asked: L1 "72 ÷ 8 = 9 ✓". L2 "72ᵏ = 72 × 72 × …" with a brace "k copies" (dots, no countable number of 72s).
- sol1-pairs: the divisors 1 2 3 4 6 8 | 9 12 18 24 36 72 in one row (cells 120 px, x 200–1720, y ≈ 340), filled as said from both ends toward the middle; arcs join partners. L4 "5 ✗ 7 ✗". L5 "12 divisors".
- sol1-count (KEY VISUAL): L1 all arcs glow. L2 each arc pulls its two tiles together into one "72" block. L3 "12 ÷ 2". L4 the blocks stack as 72⁶, **6**. L5 chip C ✓.
- sol2: L1 "72 = 8 × 9 = 2³ × 3²". L2 table with headers (cells fill). L3–L4 scanner down the columns, tags 0, 1, 2, 3. L5 "(0 + 1 + 2 + 3) × 3". L6 "18 twos", "18 ÷ 3 = 6". L7 row tags 0, 1, 2, "(0 + 1 + 2) × 4 = 12", "12 ÷ 2 = 6". L8 tip card.
- traps: L1 chip E, two tiles make one 72. L2 chip A, "12 → 6 → 3", second step struck. L3 chip D, one tile missing: "12 − 1 = 11", "no pairs". L4 chip B, "72 = 2³ × 3²". L5 "3 + 2 = 5 primes in one 72".
- variant: card "Divisors of 120, multiplied = 120ᵏ. k = ?".
- variant-answer: L1 1 × 120, 2 × 60, 3 × 40, 4 × 30. L2 5 × 24, 6 × 20, 8 × 15, 10 × 12. L3 "7 ✗ 9 ✗ 11 ✗". L4 **8**.
- recap: L1 the arcs. L2 small 36 example: 6 alone in the middle. L3 `<SignOff start={at('recap', 2, 0.1)} text="See you around!" />`.

## Traps in one line
3 = halved twice; 5 = 3 + 2, the exponents of one 72; 11 = missed a divisor and didn't pair; 12 = counts divisors, not pairs.

## Thumb
Hook "How Many Copies?" (red "Copies?"). Figure: the shut crate with a "72" stamp on it. No pairs, no arcs, no countable stack of 72s. (The parent's thumb is the calculator with 2 and 3 tiles.)
