# Build brief: 2026-12-24-positive-square-differences
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-872`. Answer **35** (third choice, index 2). Variant (1 to 30) answer **20**.
Parent (reuse its scenes): `2026-11-29-square-minus-square` (1 to 100, zero allowed, 75). Here the range is 1 to 50 and **b can't be 0**, so 1 and 4 fail.
Prompt (verbatim): "How many whole numbers from \(1\) to \(50\) can be written as \(a^2 - b^2\), where \(a\) and \(b\) are positive whole numbers?"
Choices in order: 24, 34, 35, 36, 37. Lines below are 1-based within the scene.

## Global rules
- Choice chips show values only, **no A–E letters** (the puzzle's own letters are a and b). Traps are headed by value.
- Colours: odd = `#0cc281`, multiples of 4 = `#7b61ff`, numbers that fail = `#ef4343`.
- The grid is **5 rows × 10, 1–50** (the parent's variant-answer grid), not 1–100.
- No 0 tile in the squares row: it starts at 1. No row may show `1 − 0` or `4 − 0` outside the traps.
- 35 (outside the choice row), "24 + 11 = 35" and the ✓ appear only at sol1-never L9. 24 and 11 as counts are fine once spoken.
- Pre-pause: the grid is flat; the words odd, multiple of 4, gap and factor are not shown; 1 and 4 are not marked.
- Variant answer 20, "14 + 6" and the coloured 1–30 grid only in variant-answer.
- No lengths in this video, so nothing can be measured off a figure.

## Scenes
- **intro** (1 line): `□² − □² = ?` tiles beside the flat 1–50 grid. Drop the "Jonah" chip.
- **question**: parent card with this prompt and these chips. L2 highlight "1 to 50", L3 `a² − b²` and "positive", L4 pulse the chips as read.
- **asked**: L1 parent row `9 − 4 = 5`. L2 chip "positive = 1 or more", a `0²` tile struck out (replaces the parent's `16 − 0`).
- **try1**: parent pause card, Countdown 5.
- **sol1-gaps**: L1 squares 1, 4, 9, 16, 25, … L2 arcs `4 − 1 = 3`, `9 − 4 = 5`, `16 − 9 = 7`. L3 labels 3, 5, 7, 9, …
  L4 `49 = 25² − 24²`. L5 odd cells 3…49 fill green, cell 1 stays plain; `25 − 1 = 24`, counter "24 odd".
- **sol1-skip**: L1 arcs `9 − 1 = 8`, `16 − 4 = 12`, `25 − 9 = 16`. L2 "+4" hops. L3 `48 = 13² − 11²`, cells 8…48 fill purple, cell 4 stays plain.
  L4 `8 = 2 × 4`, `48 = 12 × 4`, a strip 2, 3, …, 12 with counter 11.
- **sol1-never**: L1 cells 1, 4 and 2, 6, 10, 14, … outlined red with "?". L2–L4 as in the parent. L5 cells 2, 6, …, 50 struck.
  L6 `b ≥ 1` chip, `a + b ≠ a − b`. L7 `1 = 1 × 1` (equal ✗), `4 = 2 × 2` (equal ✗), `4 = 1 × 4` (odd with even ✗).
  L8 cells 1 and 4 struck, `24 + 11 = ?`. L9 big **35**, chip 35 turns green with ✓, chime at the end of the line.
- **sol2**: L1–L3 = parent L1–L3; L4 = parent L5 (the parent's L4 summary row may stay as a label with L3).
  L5 `2, 6, 10, …, 50`, `12 jumps + 1 = 13`. L6 1 and 4 join: `13 + 2 = 15`. L7 `50 − 15 = 35`. L8 pill "few fail? count those".
- **traps** (red cards headed by value):
  - L1 **24**: only the odd cells; then `8 = 9 − 1`.
  - L2–L3 **34**: `12 − 2 = 10`, so `24 + 10 = 34`; L3 strip 2…12 counted, 11.
  - L4 **36**: 1 left out, but `4 = 4 − 0` kept (strike the 0).
  - L5 **37**: both `1 = 1 − 0` and `4 = 4 − 0` kept; tag "only if 0 is allowed".
- **variant**: card "How many whole numbers from 1 to 30 can be written as a² − b²? (a and b are positive.)". No choices, no colouring.
- **try2**: pause card over the variant card, Countdown 5.
- **variant-answer**: 3 × 10 grid. L1 odd 3…29 green, `15 − 1 = 14`. L2 8…28 purple, `2 × 4` to `7 × 4`, 6. L3 `14 + 6 = ?`. L4 **20**, chime.
- **recap**: L1 as in the parent. L2 card "odd from 3 up; multiples of 4 from 8 up". L3 SignOff text "Have fun squaring off!".

## Traps in one line each
24 = odd numbers only; 34 = ten multiples of 4 instead of eleven; 36 keeps 4; 37 keeps 1 and 4 (zero allowed).

## Thumb
Chip "AMC 8 Practice", hook **"What Can You Make?"**. Figure: `□² − □²` tiles above a flat 1–50 grid. No coloured cells, no 35, no choices.
Title: "a² − b² Up to 50, No Zeros: How Many? | AMC 8 Number Theory".
