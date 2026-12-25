# Build brief: 2026-12-24-bottoms-that-are-sums

AMC 8-style, Level 4. Question `amc_practice_amc8_arithmetic_template:c1-046`. Answer **19/21** (choice B, index 1). Variant (first bottom 1+2+3, last bottom 1+…+11) **1/2**.
Bank prompt (verbatim): "What is \(\frac{1}{1 + 2} + \frac{1}{1 + 2 + 3} + \frac{1}{1 + 2 + 3 + 4} + \cdots + \frac{1}{1 + 2 + \cdots + 20}\)?"
Choices A–E: 10/21, 19/21, 19/20, 20/21, 40/21. No bank figure.
Nearest video `2026-12-01-twelve-fraction-dominoes` is a different problem (NEAR, new script); its cancelling row is a usable layout idea. Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before the first pause: no worked-out bottoms (3, 6, 10…), no splitting, no running totals, no bar or number line showing the size of the sum.
- Before sol1 L9: no 19/21 except on its choice chip, no ✓, no (k − 1)/(k + 1). L8 shows `stop at 20 → ?`.
- Before variant-answer L5: no 1/2 as a total; L4 shows `2 × 1/4 = ?`. The variant card has no choices.

## Shared visual
Fractions as tiles, 1 on top; the bottom is a small staircase of dots (rows 1, 2, 3, …). Fractions with \dfrac, ≥ 48 px.
Plus pieces green #0cc281, minus pieces violet #7b61ff, "× 2" badge orange.

## Scenes
- intro L1: the four written fractions of the prompt with ⋯, the bottoms pulse.
- question L2: prompt card. L3: first three bottoms light up in turn. L4: the last bottom. L5–6: chips A–E light one by one.
- asked L1: "stops at 2", "stops at 20", `19 fractions`. L2: a struck ghost tile 1/1 to the left of the row ("not in the list").
- try1: PauseCard, countdown 5, prompt and choices visible.
- sol1 L1: 1+2 = 3, then +3 → 6, +4 → 10, +5 → 15. L2: 1/3 + 1/6 + 1/10 + 1/15 + ⋯. L3–5: running-total rows `1/3 + 1/6 = 3/6 = 1/2`,
  `1/2 + 1/10 = 6/10 = 3/5`, `3/5 + 1/15 = 10/15 = 2/3`. L6: 1/2 → 2/4 and 2/3 → 4/6. L7: row 1/3, 2/4, 3/5, 4/6 with +1 arrows on tops and bottoms.
  L8: tag "stop at 5" over 4/6, `5 − 1` and `5 + 1`. L9: `stop at 20 → ?`. L10: `19/21`, chip B green (one strong beat). L11: sticky note "why?".
- sol2 L1: 1 2 3 4 above 4 3 2 1. L2: columns flash 5, `2 copies = 4 × 5`. L3: `1/(1+2+3+4) = 2/(4×5)`. L4: `1/4 − 1/5 = 1/(4×5)`, so `= 2(1/4 − 1/5)`.
  L5: `2(1/2 − 1/3)`, `2(1/3 − 1/4)`. L6: row of gaps, matching pieces cancel. L7: the last gap `1/20 − 1/21` appears, its 1/20 cancels too, `1/2 − 1/21` left. L8: ×2 on both: `1 − 2/21`. L9: `= 19/21`. L10: "When to use it" tag.
- traps, one red card each: L1 E, L2 D, L3 C, L4 A (`1/3 + 1/6 = 1/2` beside 10/21).
- variant L1: tile 1/(1+2+3). L2: ⋯ + 1/(1+2+⋯+11) = ?. try2: PauseCard, countdown 5.
- variant-answer L1: `1/6 = 2(1/3 − 1/4)`. L2: the chain ends at −1/12. L3: `4/12 − 1/12 = 3/12 = 1/4`. L4: `2 × 1/4 = ?`. L5: `1/2`, green badge.
- recap L1: `1/(1+2+3+4) = 2(1/4 − 1/5)`. L2: the first and last tiles pulse. L3: `<SignOff text="Keep looking for chains!" />`.

## Traps (one line each)
A 10/21: under 1/2, but the first two fractions already make 1/2 (no slip claimed). C 19/20: 1 − 1/20, the D slip plus ending at 1/20.
D 20/21: 1 − 1/21, only the front piece doubled. E 40/21: the list started at 1/1 (bank note).

## Thumb
Chip "AMC 8 Practice". Hook "Sums Under Sums!". Figure: 1/(1+2) + 1/(1+2+3) + ⋯ + 1/(1+2+⋯+20) = ?
Never 1/1 in the list, never a choice value or a split.
