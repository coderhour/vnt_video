# Build brief: 2026-12-24-cookie-gap-between-os

Question `amc_practice_amc8_counting_template:c1-255` (level 4). Answer **C = 4/15** (index 2). Variant (PUZZLES, exactly three letters between the Z's) answer **1/7**.
NEAR by wording only, `2026-12-01-divisor-pairs-720`: nothing to reuse but the stock lines.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime on both reveals.

Prompt (verbatim): "The letters of the word COOKIE are put in a random order. What is the probability that there is exactly one letter between the two O's?"
Choices: A 2/15, B 1/5, C 4/15, D 1/3, E 2/5.

## Look
Six slots in a row, numbered 1 to 6, letter tiles. The O tiles are green cookies; the other letters are grey. Pairs of places = arcs over the slots, and a triangle grid of 15 cells (first place, second place).

## Not on screen too early
- Before the pause never show a scramble with exactly one letter between the O's next to a ✓ more than once (one sample in `asked` L1 is fine), and no arcs, no 15.
- 4/15 or "4 good pairs" as a count: not before sol1-good L4 (L1 and L2 show the arcs, L3 shows `? / 15`).
- Variant 1/7: not before variant-answer L4.
- No figure to scale.

## Scenes
- **intro**: COOKIE tiles shake and land in a few real orders with different gaps between the O's.
- **question**: L1 tiles shuffle, prompt card; L2 "exactly one letter between"; L3 choice row.
- **asked**: L0 six slots. L1 one sample, `K O E O C I`, bracket over O E O.
- **try1**: pause card, question and choices visible.
- **sol1-pairs**: L0 grey letters fade, two O cookies hop between slots. L1 the triangle grid, cells all the same colour. L2 row for place 1: 5 cells; row for place 2: 4 cells. L3 rows 3, 2, 1; `5 + 4 + 3 + 2 + 1 = 15`.
- **sol1-good**: L0 "2 apart". L1 arcs 1–3, 2–4, 3–5, 4–6 as spoken, the same cells turn green. L2 dashed arc from 5 to a missing slot 7, ✗. L3 `? / 15`. L4 `4/15`, ✓ on C.
- **sol2**: L0 one O drops in, then the other. L1 "6 places, then 5". L2 first O at 3 (good: 1, 5) or 4 (good: 2, 6). L3 first O at 1, 2, 5, 6: one good place each. L4 `6 × 5 = 30`. L5 `2 × 2 + 4 × 1 = 8`. L6 `8/30 = 4/15`.
- **traps** (red cards): L0 D 5/15, O's side by side. L1 B 3/15, two letters between. L2 A 4/30. L3 the arc 1–3 drawn twice, once per first O. L4 E 12/30: place 1 has a partner on one side only.
- **variant**: L0 PUZZLES tiles, Z's green. L1 "exactly three letters between". **try2**: pause.
- **variant-answer**: L0 seven slots, `6 + 5 + 4 + 3 + 2 + 1 = 21`. L1 "4 apart". L2 arcs 1–5, 2–6, 3–7. L3 `3/21`. L4 `1/7`.
- **recap**: L0 two cookies on the slots. L1 `good pairs / all pairs`. L2 `<SignOff start={at(scene, 2, 0.5)} text="See you next time!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Shaken Cookie Odds"** (last word red). Figure: scrambled tiles `C O I E K O` with the two O's as cookies and a "?" between them (three letters between, so not the asked case). No arcs, no fractions.
