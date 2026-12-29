# Build brief: 2026-12-24-only-twos-and-threes

AMC 8-style explainer, `amc_practice_amc8_arithmetic_template:c1-642` (Level 4). Answer **40**, index 2. Variant answer **19** (2ᵃ × 5ᵇ, 1 to 200).
NEAR (new script). Nearest video for looks: 2026-11-29-square-minus-square (choice row without letters only; a different question). The bank question has no figure.

Prompt (verbatim): "How many whole numbers from \(1\) to \(1000\) can be written as \(2^{a} \times 3^{b}\), where \(a\) and \(b\) are whole numbers and \(0\) is allowed?"
Choices, in order: \(36\), \(39\), \(40\), \(41\), \(45\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based inside each scene. `caption_digits` is on; overrides are in `captions`.
- Choices are spoken by VALUE, never by letter. Prompt card and choice row on screen from question L1; the last question line pulses each choice as it is read.
- Every new number appears with the line that says it. Reveal lines: strong beat, chime at the line's end, correct choice turns green.
- try1 / try2: PauseCard with the question still visible, Countdown 5 = `hold`. Traps: red cards (#ef4343), the voiced one bright, the others dim.

## Letter collision
a and b are the exponents, so the choice row has five value chips WITHOUT letters A–E anywhere.

## Never on screen early
- Before the pause: no rows, no list of the numbers, no counts. Only the examples 12 (in) and 10 (out), and 2⁰ = 1, 3⁰ = 1.
- Before sol1-rows L9: 40 as a result. Before variant-answer L6: 19. The word "row" or a table does not appear before the pause.

## Shared visual
Table of chips, one row per power of 3 (left label 3⁰ … 3⁶), each row doubling to the right, count badge at the right end. 2s green #0cc281, 3s violet #7b61ff. Long rows may drop middle chips behind "…" only where the voice does ("and so on", "up to"). Smallest number ≥ 28 px in the table; the spoken row is enlarged.

## Scenes
- **intro**: tiles "2" and "3" with × signs, "how many numbers?".
- **question** L2 strip 1 … 1000. L3 `2ᵃ × 3ᵇ`. L4 "a, b whole, 0 allowed". L5 choices 36, 39, 40, 41, 45.
- **asked** L1 `2 × 2 × 3 = 12`, tick. L2 `10 = 2 × 5`, the 5 crossed. L3 `2⁰ = 1`, `3⁰ = 1`.
- **sol1-twos** L1 row labels "no 3s, one 3, two 3s …". L2 1, 2, 4, 8, 16, …. L3 512, then 1024 crossed past the 1000 line; badge 10. L4 3, 6, 12, …, 768. L5 badge 9.
- **sol1-rows** L1 9, 18, 36, …, 576: 7. L2 27, …, 864: 6. L3 81, 162, 324, 648: 4. L4 243, 486, 972: 3. L5 729: 1. L6 2187 crossed. L7 row labels pulse, "no repeats". L8 `10 + 9 + 7 + 6 + 4 + 3 + 1 = ?`. L9 40.
- **sol2** flip the table: one row per power of 2, tripling. L1 the table turns. L2 1, 3, 9, 27, 81, 243, 729: 7. L3 `1000 ÷ 2 = 500`, 1 … 243: 6. L4 the ten counts 7, 6, 6, 5, 4, 4, 3, 2, 2, 1. L5 sum 40. L6 "7 rows vs 10 rows" pill.
- **traps** L1 39: chip 1 missing, then `1 = 2⁰ × 3⁰`. L2 41: chip 1 shown twice, one crossed. L3–L4 36: table cut after the 81 row; then 243, 486, 972, 729 return. L5 45: each row's next double, all past 1000 (1024, 1536, 1152, 1728, 1296, 1944, 1458).
- **variant** L1 tiles "2" and "5", strip 1 … 200. L2 `2ᵃ × 5ᵇ`, "0 allowed". No choices.
- **variant-answer** L1 1, 2, 4, …, 128: 8. L2 5, 10, 20, …, 160: 6. L3 25, 50, 100, 200: 4 (200 glows on the limit). L4 125: 1; 625 crossed. L5 `8 + 6 + 4 + 1 = ?`. L6 19.
- **recap** L1 one row lit at a time. L2 SignOff "Keep building!".

## Traps
39 = 1 left out (bank note) · 41 = 1 counted twice (bank note) · 36 = stopped at the 81 row · 45 = no natural slip; every row is already full.

## Thumb
Hook "Just 2s and 3s!" with number tiles 2 and 3 multiplying into a "?". No table, no counts, no list.

Title: `2ᵃ × 3ᵇ Up to 1000: How Many Numbers? | AMC 8 Number Theory`

## As built (Composition.tsx)
- Table rows are labelled in words ("no 3s", "one 3" … / "no 2s" … / "no 5s" …), not 3⁰…3⁶; start chip violet (2-rows: green), the rest green (violet); count pills at a fixed column. Row 0 shows "…" only where the voice says "and so on".
- sol1-rows L6 pulses the labels with a "no repeats" tag; L5 shows `3 × 729 = 2187 ✗` on the last row (no strike through the true equation); L8 table fades, the sum and 40 badge sit on top.
- asked: question card and choices stay on top, the worked examples below. `1 = 2⁰ × 3⁰` beside the first row (sol1-twos), `1 = 2⁰ × 5⁰` in variant-answer.
- sol2: the sol1 table turns away at "time", a 10-row table of labels turns in at "sort"; row 1 shows the threes part 1…243 behind a "2 ×" prefix; rows 2–9 are blank squares + counts; limits 500, 250, 125, …; sum and 40 on the faded table.
- traps: stacked red chips 39/41/36/45 (the voiced one bright) beside one red card; `1 = 2⁰ × 3⁰` stays through 39 and 41; 36 = row starts 1,3,9,27,81 | cut | 243, 486, 972, 729; 45 = last number of each row, its double below, all past 1000.
- Recap: the whole table is up from the start, the lit band moves down. Thumb: tiles 2ᵃ × 3ᵇ over "1 … 1000", hook "Just 2s and 3s!".
