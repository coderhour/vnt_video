# Build brief: 2026-12-24-flip-partner-machine

AMC 8-style, Level 4. Question `amc_practice_amc8_arithmetic_template:c1-100`. Answer **19/2** (choice C, index 2). Variant (g(x) = 1/(x+1), inputs 1/7 … 7) **13/2**.
Bank prompt (verbatim): "Let \\(f(x)=\\dfrac{x}{x+1}\\). What is \\(f\\!\\left(\\frac{1}{10}\\right)+f\\!\\left(\\frac{1}{9}\\right)+\\cdots+f\\!\\left(\\frac{1}{2}\\right)+f(1)+f(2)+\\cdots+f(10)\\)?"
Choices A–E: 19/4, 17/2, 19/2, 21/2, 23/2. No bank figure.
Nearest video `2026-11-18-triple-product-fractions` is a different problem (NEAR, new script). Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before sol1-count L5: no 19/2 except on its choice chip, no 9½, no ✓. L4 shows `18/2 + 1/2 = ?`.
- Before the first pause: no pairing, no count of inputs, no f(1/2) value (asked L2 shows `f(1/2) = ?`).
- Outputs are never drawn as bars or on a number line before the pause (a kid could eyeball the total).
- Before variant-answer L5: no 13/2, no 6½. The variant card has no choices.

## Shared visual
A machine box: input card slides in left, output card slides out right. Its label is `f(x) = \\dfrac{x}{x+1}`. Whole-number inputs violet #7b61ff, flips
(1/2 … 1/10) green #0cc281, the input 1 orange. All fractions with \\dfrac, ≥ 48 px.

## Scenes
- intro L1: the machine, cards 1/10, 1/2, 1, 2, 10 queue up; outputs drop out as "?" cards.
- question L2–3: machine in, then its f(x) label glows. L4: the 19 input cards in one row, `1/10, 1/9, …, 1/2, 1, 2, …, 10` (use "…", don't print a count). L5: the full sum from
  the prompt. L6–7: chips A–E light one by one.
- asked L1: 2 goes in, `2/(2+1) = 2/3`. L2: 1/2 goes in, `f(1/2) = ?`.
- try1: PauseCard, countdown 5, prompt and choices visible.
- sol1-flip L1: `(1/2) / (1/2 + 1)`. L2: ×2 on top and bottom. L3: `1/(1+2) = 1/3`. L4: a strip of 3 thirds: 2 violet from f(2), 1 green from f(1/2), full.
- sol1-why L1: `f(3) = 3/4`. L2: `(1/3)/(1/3+1)`, ×3 top and bottom, `1/(1+3) = 1/4`. L3: strip of 4 fourths fills. L4: `n/(n+1) + 1/(n+1) = 1`.
- sol1-count L1: row of 19 inputs; arcs join 10–1/10, 9–1/9, … 2–1/2. L2: counter 9 pairs, `9 × 1 = 9`. L3: the lone card 1 pulses, flips onto itself,
  `f(1) = 1/2`. L4: `18/2 + 1/2 = ?`. L5: `= 19/2`, chip C turns green (one strong beat).
- sol2 L1: outputs row `1/11, 1/10, …, 1/3, 1/2, 2/3, …, 10/11`, then the same row reversed below. L2: columns flash, each "1". L3: middle column `1/2 + 1/2`.
  L4: `9 + 10 = 19` columns. L5: `2 × total = 19`, `total = 19/2`. L6: "When to use it" tag.
- traps, one red card each: L1 B `8 + 1/2 = 17/2`. L2 D `10 + 1/2 = 21/2`, card 1 looks for a partner and finds none. L3 E `11 + 1/2 = 23/2`, only 9 arcs.
  L4 A `19 ÷ 2 ÷ 2 = 19/4`.
- variant L1: machine g, `g(x) = \\dfrac{1}{x+1}`. L2: inputs `1/7, …, 1/2, 1, 2, …, 7`. try2: PauseCard, countdown 5.
- variant-answer L1: `g(2) = 1/3`, `g(1/2) = 1/(1 1/2) = 2/3`. L2: f outputs 2/3, 1/3 beside g outputs 1/3, 2/3, crossing arrows; `1/(n+1) + n/(n+1) = 1`.
  L3: six arcs, `6`, `g(1) = 1/2`. L4: `6 + 1/2 = ?`. L5: `= 13/2`, green badge.
- recap L1: one arc pair with "= 1". L2: card 1 alone pulses. L3: `<SignOff text="Happy hunting!" />`.

## Traps (one line each)
A 19/4: the halving done twice (no bank note). B 17/2: 8 pairs (bank note). D 21/2: 10 pairs (bank note). E 23/2: 11 pairs, but there are only 9.

## Thumb
Chip "AMC 8 Practice". Hook "Feed the Machine!". Figure: the machine box `x/(x+1)` with cards 1/10 and 10 going in and "?" coming out.
Never a pair sum, the number 9 or 19, or any choice value.
