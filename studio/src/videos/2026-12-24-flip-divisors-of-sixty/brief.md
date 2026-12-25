# Build brief: 2026-12-24-flip-divisors-of-sixty

Answer **14/5** (index 3, choice D). Variant (divisors of 40) answer **9/4**.
NEAR `2026-11-29-divisor-reciprocals` (there the sum 3 is given and n is asked; its test of 60 shows 168).

Question `amc_practice_amc8_arithmetic_template:c1-098` (level 4). `narration.json` and `verify.py` are the contract.
Bank prompt (verbatim): "What is the sum of the reciprocals of all the positive divisors of \(60\)? (The reciprocal of \(n\) is \(\frac{1}{n}\).)"
Choices in order: \(\frac{9}{5}\), \(\frac{12}{5}\), \(\frac{167}{60}\), \(\frac{14}{5}\), \(\frac{17}{5}\).

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips (lettered A–E) on screen by ~8 s; each chip pulses as it is said.
- Badge "AMC 8-style · Level 4". Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Never chain false equations.
- The bank has no figure; nothing is to scale.

## Not on screen before
- Divisor list, "12 divisors", common bottom 60: sol1-list / sol1-flip. 168: sol1-add L2. 14/5 as the answer: sol1-add L4 (D ticks on L5).
- Variant: no divisors of 40 before variant-answer L1; 90 on L2; 9/4 on L4.

## Scenes
- intro: a card "60" splits into a few blank tiles that flip over and show "1/?". No divisor values, no count.
- question: prompt card incl. the bracketed note, five chips (prompt read on L3, choices on L4).
- asked: L1 "4 → 1/4" flips. L2 "every divisor of 60", tags "1 counts", "60 counts", then "flip" and "add".
- sol1-list: two facing columns, small divisor left (teal), partner right (purple): 1–60, 2–30, 3–20 on L2; 4–15, 5–12, 6–10 on L3. L4 "7 ✗ 8 ✗ 9 ✗", "12 divisors".
- sol1-flip (KEY VISUAL): the row of 12 divisors 1 2 3 4 5 6 10 12 15 20 30 60, cells 120 px wide, x 200–1720, y ≈ 340. Empty fractions "/60" below at y ≈ 560. L1 the bottoms 60 appear. L2 under 2: 1/2 = 30/60; under 3: 1/3 = 20/60. L3 arcs from 2 to 30 and 3 to 20. L4 1/30 = 2/60. L5 all tops fill: 60 30 20 15 12 10 6 5 4 3 2 1.
- sol1-add: L1 the pair sums 61, 32, 23, 19, 17, 16 pop beside the pairs. L2 "168". L3 "168/60", "÷ 12". L4 **14/5**. L5 chip D ✓.
- sol2: L1 "60 = 2 × 2 × 3 × 5". L2 tags over the primes: "0, 1 or 2 twos", "3: in or out", "5: in or out". L3–L4 three brackets (1 + 1/2 + 1/4) = 7/4, (1 + 1/3) = 4/3, (1 + 1/5) = 6/5. L5 one term from each bracket lights and joins, e.g. 1/4 · 1/3 · 1 = 1/12. L6 "7/4 × 4/3 = 7/3", 4s struck. L7 "7/3 × 6/5 = 42/15 = 14/5". L8 tip card.
- traps: chips C, A, B, E in the order spoken, back to the sol1-flip row: L1 the 1/60 cell drops out. L2 the 60/60 cell (divisor 1) drops out. L3 "60 = 2 × 2 × 3 × 5" with a single 2 struck. L4 cells 4, 12, 20, 60 go dark. L5 "17/5 = 204/60" beside "168/60".
- variant: card "Divisors of 40: sum of the reciprocals = ?".
- variant-answer: L1 pairs 1–40, 2–20, 4–10, 5–8. L2 row with tops 40 20 10 8 5 4 2 1, "90". L3 "90/40". L4 **9/4**.
- recap: L1 "sum of 1/d = (sum of the divisors) / number". L2 the 2 → 30/60 arc. L3 `<SignOff start={at('recap', 2, 0.1)} text="See you soon!" />`.

## Traps in one line
9/5 = skips the divisor 1; 12/5 = only one 2 in 60 (loses 4, 12, 20, 60); 167/60 = leaves out 1/60; 17/5 = 204/60, more than the divisors give (no natural slip).

## Thumb
Hook "Upside Down?" (red "Down?"). Figure: tiles "1/1", "1/2", "1/3" and "…" tumbling out of a big 60. No 168, no /60 fractions, no choices.
