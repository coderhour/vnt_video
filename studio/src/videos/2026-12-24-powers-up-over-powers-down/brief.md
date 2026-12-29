# Build brief: 2026-12-24-powers-up-over-powers-down

AMC 8-style, Level 4. Question `amc_practice_amc8_arithmetic_template:c1-629`. Answer **2048** (choice C, index 2). Variant (3¹+…+3⁴ over 3⁻¹+…+3⁻⁴) **243**.
Bank prompt (verbatim): "What is \(\frac{2^{1} + 2^{2} + 2^{3} + \cdots + 2^{10}}{2^{-1} + 2^{-2} + 2^{-3} + \cdots + 2^{-10}}\)?"
Choices A–E: 1024, 2046, 2048, 4096, 1048576. No bank figure.
Nearest video `2026-11-18-triple-product-fractions` is a different problem (NEAR, new script). Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before the first pause: no pairing, no sums, no 2¹¹. The negative powers' values appear only from asked L1–2.
- Before sol1 L10: no 2048 except on its choice chip, no ✓. L7–8 show `2 × 2 × … × 2 (11 twos)` or `2¹¹`, never its value; L9 shows `2 × 1024 = ?`.
- Before variant-answer L5: no 243. L4 shows `3 × 81 = ?`. The variant card has no choices.

## Shared visual
A ladder of powers, one rung per power from 2¹⁰ (top) to 2⁻¹⁰ (bottom), equal rungs. Positive powers green #0cc281, 2⁰ grey, negative powers violet #7b61ff.
Rungs are labels, not a size scale. Fractions with \dfrac, ≥ 48 px.

## Scenes
- intro L1: the giant fraction of the prompt; the top row pulses growing, the bottom row pulses shrinking.
- question L2: the top lights up. L3: the bottom lights up. L4: the fraction bar glows, "= ?". L5–6: chips A–E one by one.
- asked L1: ladder part `2² = 4, 2¹ = 2, 2⁰ = 1, 2⁻¹ = 1/2`, "÷ 2" on each step down. L2: `2⁻¹ = 1/2`, `2⁻² = 1/4`.
- try1: PauseCard, countdown 5, prompt and choices visible.
- sol1 L1: top as 2 + 4 + 8 + ⋯ + 1024. L2: bottom as 1/2 + 1/4 + 1/8 + ⋯ + 1/1024. L3: 1024 and 1/2 framed together. L4: ladder, a bracket from 2¹⁰ to 2⁻¹
  with "11 doublings". L5: 512 and 1/4, bracket from 2⁹ to 2⁻² slides down one rung, "11". L6: the bracket slides on to 2¹ and 2⁻¹⁰.
  L7: `top piece = partner × 2¹¹`. L8: `top = bottom × 2¹¹`. L9: `2 × 1024 = ?`. L10: `2048`, chip C green (one strong beat).
- sol2 L1: 2 + 4 + 8 + ⋯ with an orange extra "2". L2: 2+2 → 4, 4+4 → 8, … → 2048. L3: `2048 − 2 = 2046`. L4: a pizza, bites 1/2, 1/4, 1/8 …
  L5: the last sliver left equals the last bite, `1/1024`. L6: `1 − 1/1024 = 1023/1024`. L7: `÷ 1023, × 1024`. L8: `2046 ÷ 1023 = 2`, `2 × 1024 = 2048`. L9: tag.
- traps, one red card each: L1–2 B (`bottom = 1023/1024 < 1`, arrow "a little above 2046"). L3 A `2¹⁰`, the ladder's 2⁰ rung pulses. L4 D `2¹²`.
  L5 E `1024 ÷ 1/1024 = 1024 × 1024`.
- variant L1–2: the giant fraction in threes. try2: PauseCard, countdown 5.
- variant-answer L1: 81 and 1/3, bracket 3⁴ to 3⁻¹, "5". L2: 27 and 1/9, bracket 3³ to 3⁻². L3: `3 × 3 × 3 × 3 × 3 = 3 × 81`. L4: `= ?`. L5: `243`, green badge.
- recap L1–2: ladder with the sliding bracket. L3: `<SignOff text="Match first, add later!" />`.

## Traps (one line each)
A 1024: 10 doublings, skipping 2⁰. B 2046: the top alone (bank note). D 4096: 12 doublings. E 1048576: only 2¹⁰ ÷ 2⁻¹⁰.

## Thumb
Chip "AMC 8 Practice". Hook "Up Over Down!". Figure: the giant fraction of the prompt with "= ?".
Never the ladder bracket, 2¹¹, or a choice value.

## As built (differences from the plan above)
- asked: no ladder; a row `2² = 4 ÷2 2¹ = 2 ÷2 2⁰ = 1 ÷2 2⁻¹ = 1/2` (L1), then `2⁻¹ = 1/2`, `2⁻² = 1/4` (L2); question card, choices and the bottom row lighting up stay on screen.
- Ladder = 21 equal rungs (no text on rungs), bracket labels `2^k` at its ends (72 px), "11 doublings" / "11 apart" mid label; the bracket slides 10→9 (L5) and on to 1 (L6). Used in sol1 L4–6, traps D (green 11 + red 12) and recap; powers of 3 ladder in variant-answer.
- sol1 L1–3: top/bottom rows (no 1/8: not spoken) with 1024 and 1/2 highlighted, then a `1024 ↔ 1/2` pair; the question card is replaced by the working rows; the choices row returns only at L10 (C green + confetti).
- sol2 pizza is a bar (not to scale: last bite and left-over drawn equal); sol2 L3 `2048 − 2 = 2046` shown only after the voice says it.
- traps: tag chip per choice with a strike on the value; B `2046/1` with the 1 in red, A the ×2 chain 1/2 → 1 → 2 … 1024 (first doubling highlighted), D ladder, E `1024 / (1/1024)`. The 2⁰-rung pulse was dropped.
- Thumb: hook "Don't Add Yet!", the giant fraction with "= ?".
- After review: 2048 and chip C wait for the spoken number; results are held into the next line; ladder brackets appear and slide on their spoken powers; trap D's red bracket is labelled 2^10 and 2^-2; trap E is `1024 ÷ 1/1024`; sol1 opens with the fraction; variant-answer L3 keeps the ladder.
