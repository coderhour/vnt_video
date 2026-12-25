# Build brief: 2026-12-24-never-square-difference
AMC 8-style, `amc_practice_amc8_mixed_template:c1-433`. Answer **25** (second choice, index 1). Variant (1 to 50) answer **13**.
Parent (reuse its scenes): `2026-11-29-square-minus-square`, which counts the numbers that CAN be made (75). Here we count the ones that CANNOT.
Prompt (verbatim): "How many whole numbers from \(1\) to \(100\) cannot be written as \(a^2 - b^2\), where \(a\) and \(b\) are whole numbers and \(0\) is allowed?"
Choices in order: 24, 25, 26, 49, 50. Lines below are 1-based within the scene.

## Global rules
- Choice chips show values only, **no A–E letters** (the puzzle's own letters are a and b). Traps are headed by value.
- Colours: odd = `#0cc281`, multiples of 4 = `#7b61ff`, two more than a multiple of 4 = `#ef4343`.
- Before sol1-never L9: no 25 except in the choice row, no counter of the red cells, no "25 multiples of 4" counter
  (the parent has one in sol1-skip: remove it), no `5²` label or 25 tile in the squares row, no "50 + 25 = 75" row.
  The parent's squares row and its small `0², 1², …` labels must stop at 16, then "…".
- Pre-pause: the 1–100 grid is flat (no colouring, no strikes); the words odd, multiple of 4, gap and factor are not shown.
- Variant answer 13, "12 + 1" and the coloured 1–50 grid only in variant-answer.
- No lengths in this video, so nothing can be measured off a figure.

## Scenes
- **intro** (1 line): parent intro: `□² − □² = ?` tiles beside the flat 1–100 grid. Drop the "Jonah" chip.
- **question**: parent card with this prompt and these five chips. L3 highlight "cannot" and `a² − b²`. L4 highlight "0 is allowed", then pulse the chips as read.
- **asked**: L1 row `5 = 9 − 4`, tag "can be made: not counted". L2 parent row `16 − 0 = 16`, tag "0 is a square". L3 goal chip "count the numbers no two squares can make".
- **try1**: parent pause card, Countdown 5.
- **sol1-gaps**: parent scene. L1 squares 0, 1, 4, 9, 16, … L2 arcs `1 − 0 = 1`, `4 − 1 = 3`, `9 − 4 = 5`. L3 labels 1, 3, 5, 7, … L4 odd cells fill green, `99 = 50² − 49²`, counter "50 odd".
- **sol1-skip**: parent L1–L2 (`4 − 0 = 4`, `9 − 1 = 8`, `16 − 4 = 12`, "+4" hops). L3 `100 = 26² − 24²`; cells 4, 8, …, 100 fill purple. No counter.
- **sol1-never**: L1–L4 as in the parent (cells 2, 6, 10, 14, … outlined red with "?"; `a² − b² = (a − b) × (a + b)`; gap `2b`; odd × odd, even × even).
  L5 red cells get a light strike. L6 (new) rows `1 × 6` and `2 × 3`, each tagged "odd with even ✗".
  L7 (new) redraw the grid as rows of four: `1 2 3 4`, `5 6 7 8`, `9 10 11 12`, …, `97 98 99 100`; the second cell of every row is red.
  L8 `100 ÷ 4 = ?`. L9 big **25**, the 25 chip turns green with ✓, chime at the end of the line.
- **sol2**: L1–L5 as in the parent. L6 row `2, 6, 10, …, 98` with +4 hops. L7 `98 − 2 = 96`, `96 ÷ 4 = 24 jumps`, `24 + 1 = 25` (replaces the parent's `100 − 25 = 75`). L8 parent pill.
- **traps** (red cards headed by value):
  - L1 **24**: the list stopped at 94; then 98 = 96 + 2 is added.
  - L2 **26**: the list run on to 102, which is past 100 (strike 102).
  - L3–L4 **49**: 50 even numbers minus the number 4 (`4 = 4 − 0`); L4 `8 = 9 − 1` and the other multiples of 4 turn purple.
  - L5 **50**: the odd cells, tag "these CAN be made".
- **variant**: card "How many whole numbers from 1 to 50 cannot be written as a² − b²? (0 is allowed.)". No choices, no colouring.
- **try2**: pause card over the variant card, Countdown 5.
- **variant-answer**: parent 5 × 10 grid. L1 odd green, multiples of 4 purple, 2, 6, 10, … red. L2 `50 = 48 + 2`, cell 50 pulses. L3 `50 − 2 = 48 → 12 jumps of 4`. L4 `12 + 1 = ?`. L5 **13**, chime.
- **recap**: as in the parent, L3 is its own line ("Every other whole number can be made"). L4 SignOff text "Have fun squaring off!".

## Traps in one line each
24 stops at 94; 26 runs on to 102; 49 = all evens except 4; 50 = the odd numbers, which can be made.

## Thumb
Chip "AMC 8 Practice", hook **"Find the Misfits!"**. Figure: `□² − □²` tiles above a flat 1–100 grid. No coloured or crossed cells, no 25, no choices.
Title: "Which Numbers Are Never a² − b²? | AMC 8 Number Theory".
