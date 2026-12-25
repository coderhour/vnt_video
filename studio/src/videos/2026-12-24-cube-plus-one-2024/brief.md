# Build brief: 2026-12-24-cube-plus-one-2024

AMC 8-style, Level 4. Question `amc_practice_amc8_arithmetic_template:c1-058`. Answer **2025** (choice C, index 2). Variant ((50³ − 1)/(50² + 51)) **49**.
Bank prompt (verbatim): "What is \(\frac{2024^3 + 1}{2024^2 - 2023}\)?"
Choices A–E: 2023, 2024, 2025, 2026, 4049. No bank figure.
Nearest video `2026-12-01-twelve-fraction-dominoes` is a different problem (NEAR, new script). Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before the first pause: no small versions, no factoring, no n + 1.
- Before sol1 L8: no 2025 except on its choice chip, no ✓. L7 shows a table row `2024 → ?`.
- Before variant-answer L4: no 49. L3 shows `50 copies − 1 copy` and `= ?`. The variant card has no choices.

## Shared visual
The giant fraction, top green #0cc281, bottom violet #7b61ff. In solution 2 one "bottom" is a violet block carrying three chips: n², −n, +1.
Fractions with \dfrac, ≥ 48 px.

## Scenes
- intro L1: the giant fraction, both 2024s glow.
- question L2: the top. L3: the bottom. L4: "= ?". L5–6: chips A–E one by one.
- asked L1: `top > 8,000,000,000`. L2: 2023 and 2024 side by side, "one less".
- try1: PauseCard, countdown 5, prompt and choices visible.
- sol1 L1: 2024 swaps to 3. L2: `(3³ + 1)/(3² − 2)`. L3: `28/7 = 4`. L4: `(64 + 1)/(16 − 3) = 65/13 = 5`. L5: `(1000 + 1)/(100 − 9) = 1001/91 = 11`.
  L6: table 3 → 4, 4 → 5, 10 → 11, with "+1" arrows. L7: row 2024 → ?. L8: `2025`, chip C green (one strong beat). L9: sticky note "why?".
- sol2 L1: `n = 2024`. L2: `−2023 = −n + 1`. L3: block `n² − n + 1`. L4: `n × block = n³ − n² + n`. L5: one more block below, `n² − n + 1`, like terms in columns.
  L6: `−n² + n²` and `n − n` cancel, `n³ + 1` drops down and matches the top. L7: `n + 1` blocks, `2024 + 1 = 2025`. L8: card `n³ + 1 = (n + 1)(n² − n + 1)`, "one case of the sum of cubes rule".
- traps, one red card each: L1 B `2024³/2024²`. L2 A `2024 − 1`. L3 D (one violet block too many). L4 E `2024 + 2025`.
  L5: `4³ = 64`, `…4 + 1 = …5`. L6: `4² = 16`, `…6 − 3 = …3`, `3 × ? = …5`. L7: last digits of the chips 3, 4, 5, 6, 9; only 5 stays lit.
- variant L1: `50³ − 1`. L2: `(50³ − 1)/(50² + 51) = ?`. try2: PauseCard, countdown 5.
- variant-answer L1: `999/111 = 9`, "one less". L2: `50 × (50² + 50 + 1) = 50³ + 50² + 50`. L3: minus one copy, `50³ − 1`, `= ?`. L4: `49`, green badge.
- recap L1: the sum of cubes card. L2: the small-number table. L3: `<SignOff text="Small numbers first, giants later!" />`.

## Traps (one line each)
A 2023: one down, not one up. B 2024: +1 and −2023 dropped. D 2026: one copy too many. E 4049: 2024 + 2025. (No bank notes; all worded "what you'd get if".)

## Thumb
Chip "AMC 8 Practice". Hook "Monster Division!". Figure: the giant fraction of the prompt with "= ?".
Never the factored form, "+1" arrows, or a choice value.
