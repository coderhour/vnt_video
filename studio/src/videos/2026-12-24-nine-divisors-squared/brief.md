# Build brief: 2026-12-24-nine-divisors-squared
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-175` (level 4). Answer **25** (choice B, index 1). Variant (n has 14 divisors) answer **39**.
Parent (TWIN): `2026-11-29-square-to-cube-divisors` (n² has 15 → n³). Same scenes; the given count is for **n** and the asked one for **n²**.
Lines are 1-based per scene. Line numbers follow `narration.json`; `verify.py` holds the maths. `caption_digits` on. Badge "AMC 8-style · Level 4".
One equation per row, numbers ≥ 48 px. Reveals: own line, chime at line end. Traps red `#ef4343`, correct green `#21c45d`.
question L1 shows the full prompt card + choice row; choice chips pulse as said. try1 / try2: pause card, 5 s, question still visible.

Prompt (verbatim): "A positive integer \(n\) has exactly \(9\) positive divisors and exactly \(2\) different prime factors. How many positive divisors does \(n^2\) have?"
Choices, in order: A 18, B 25, C 27, D 36, E 81.

## Must not be on screen early
- Before the pause: only tiles `n → 9 divisors` and `n² → ?`. No grid, no 3 × 3, no exponents.
- 25, a 5 × 5 grid, `5 × 5` and a tick on B not before sol1-square L4-5 (25 itself only at L5). 36 as n not before sol2 L1.
- Variant: exponents 1 and 6, `3 × 13` not before variant-answer; 39 only at L5.

## Scenes (parent scene → change)
- **intro**: parent's two tiles, now `n` → "9 divisors", `n²` → "?". No "Tara" tag.
- **question**: L2 highlight "9 positive divisors"; L3 "2 different prime factors", then the question. **asked**: parent layout, `n → 9`, `n² → ?`.
- **sol1-rule**: parent's scene unchanged (grid for 12, rule card "+1").
- **sol1-exponents** (parent sol1-square): L1 `n = p^a × q^b`; L2 `(a + 1) × (b + 1) = 9`; L3 `9 = 1 × 9` tagged "a prime is missing", `9 = 3 × 3` ✓; L4 `a = 2, b = 2`.
- **sol1-square** (parent sol1-cube): L1 `n = p² × q²`, 3 × 3 empty grid; L2 `n² = p⁴ × q⁴`, exponents double; L3 `4 + 1 = 5` twice; L4 `5 × 5 = ?`; L5 `= 25`, grid grows to 5 × 5, B ticks.
- **sol2** (new, replaces the cube check): L1 `36 = 2² × 3²`; L2 `36² = 1296 = 2⁴ × 3⁴`; L3 a mirror line at 36 with two arcs, e.g. `4 × 324 = 1296` and `27 × 48 = 1296`;
  L4-5 the list 1, 2, 3, 4, 6, 8, 9, 12, 16, 18, 24, 27 fills on the left, "12 below"; L6 a red 32 = 2⁵, "only four 2s"; L7 `12 + 12 + 1 = 25`; L8 pill.
- **variant / try2**: tiles `n → 14 divisors`, `n² → ?`, "2 different primes". No choices.
- **variant-answer**: L1 `14 = 2 × 7`, `1 × 14` greyed; L2 exponents 1, 6; L3 → 2, 12 → `3`, `13`; L4 `3 × 13 = ?`; L5 `= 39`.
- **recap**: L1 `9 → a = 2, b = 2 → double → 25`; L2 rule card; L3 sign-off "Bye for now!".

## Traps
A 18 = 9 × 2, doubled the count (L1). E 81 = 9 × 9, squared the count (L2). C 27 = 9 × 3 (L3). L4: strip "change the exponents → + 1 each → multiply".
D 36: the smallest n itself; a square has an odd count (one divisor pairs with itself) (L5-6).

## Thumb
Chip "AMC 8 Practice", hook **"Now Square It!"**. Figure: tile `n: 9` with arrow to `n²: ?`. Not the parent's 15-cell grid, no 5 × 5 grid, no 25, no 81.

## As built (Composition.tsx)
- sol1-exponents: L2 `(a+1)×(b+1)=9`; L3 `9 = 1×9` dimmed + "a prime is missing", `9 = 3×3 ✓`; L4 `a = 2`, `b = 2` rows.
- sol1-square: one 5×5 `DGrid` (p/q headers) whose first 3×3 shows from L1 ("divisors of n"), rows/cols 3-4 + "divisors of n²" appear at L5; `4+1=5` twice side by side; B ticks at L5.
- sol2: L1-L2 rows stay to the end; L3 log-scale number line (4↔324 outer arc, 27↔48 inner arc, mirror at 36); L4-5 chips 1…27 in two rows; L6 red `32 = 2⁵ ✕` + "only four 2s"; L7 `12 + 12 + 1 = 25` stays through L8; L8 "When to use it" pill.
- traps: four cards (18, 81, 27, 36) in a 2×2, strip chips under them at L4. Pause cards show the n / n² tiles as the figure.
- After review: the recap chain stays on screen through L2 with the rule card under it; the sol2 number line says "not to scale"; captions write powers above 3 in words ("p to the 4th").
