# Build brief: 2026-12-24-leo-two-digit-fives

Question `amc_practice_amc8_number_theory_template:c1-657`. Answer **21, choice D** (index 3). Variant: **factors of 7 in the same product, 15**.
NEAR `2026-11-18-threes-in-100-to-200` (same layers and top-minus-bottom scenes; the layer rows and the split bar can be reused with new numbers).
Prompt (verbatim, LaTeX as plain text): "Leo multiplies all the two-digit numbers, from 10 to 99. What is the largest whole number k such that 5^k divides his product?"
Choices: A 17, B 18, C 19, D 21, E 22. Lines are 1-based inside a scene. `narration.json` and `verify.py` are the contract.
Badge everywhere "AMC 8-style". Try1 / try2: question card, countdown 5 s, choices only on try1.

## Must not be on screen early
- `21` as the answer and the green chip D: sol1-second L5 (L4 ends on `18 + 3 =`). In sol2 `22 − 1 = 21` on L6.
- `25`, `50`, `75` marked as double fives: 75 from sol1 L4, all three from sol1-second L2. `15`: variant-answer L6 (L5 ends on `13 + 2 =`).

## Scenes
- **intro**: Leo's strip `10 × 11 × 12 × … × 99`, small "5?" glints behind it. Highlight no particular number.
- **question**: L2 the strip. L3 `5^k divides the product`, "largest k?". L4 chips A–E.
- **asked**: L1 `5^k = 5 × 5 × 5 × …` with a brace "k fives". L2 "k = how many 5s inside".
- **sol1**: L1 the strip keeps only 10, 15, 20, …, 95. L2 `10 = 5 × 2`, `95 = 5 × 19`. L3 `19 − 2 + 1 = 18`, first layer row "18".
  L4 `75 = 3 × 5 × 5`, the second 5 pops.
- **sol1-second**: L1 second row "multiples of 25". L2 25, 50, 75 light up, 100 greyed "3 digits", row "3". L3 `125`, crossed.
  L4 `18 + 3 =`. L5 `21`, tick on D.
- **sol2**: L1 a bar 1 to 99. L2 cut it: 1–9 (grey) and 10–99 (green, "Leo"). L3 `99 ÷ 5 = 19 r 4`. L4 `+ 3 = 22`. L5 `5` in the grey part: 1.
  L6 `22 − 1 = 21`. L7 "when to use it" pill (line recorded in the parent).
- **traps**: L1 B 18: only the first row, second row dim, 25, 50, 75 glow. L2 A 17: `19 − 2 = 17`, the first tick (10) is missed.
  L3 C 19: row 5, 10, …, 95. L4 the 5 is crossed out ("one digit"), the extra row is missing. L5 E 22: the whole 1–99 bar, grey part not removed.
- **variant**: the strip, "7s?". **variant-answer**: L1 `14 = 7 × 2`, `98 = 7 × 14`. L2 `14 − 2 + 1 = 13`. L3 49 and 98, `+ 2`. L4 `7 × 7 × 7 = 343` crossed.
  L5 `13 + 2 =`. L6 `15`.
- **recap**: L1 the two rows. L2 the cut bar. L3 `<SignOff text="Happy hunting!" />`.

## Traps in one line each
A: first layer without the plus one. B: first layer only. C: multiples of 5 from 1 to 99, no second layer. E: 1 to 99, start not removed.

## Thumb
Hook **"Leo's Giant Product"**. Figure: `10 × 11 × 12 × … × 99` in big tiles, a "5" peeking out behind with "×?". No count.
Publish away from the other videos on the same product (its trailing zeros) and from the parent.

## As built
- Scene ids: intro, question, asked, try1, sol1, sol1-second, sol2, traps, variant, try2, variant-answer, recap. Reworded: question L3 "his product" → "Leo's product" (TTS heard "this").
- sol1 / sol1-second / variant-answer share a to-scale ruler 10..99 (ticks of 5, or of 7), layer rows (green = 5s / 7s, purple = 25s / 49s) at y 605 / 710 and the sum row at y 478; 10 and 99 label the ruler ends until the 10 / 95 rings.
  Sol1 L2 shows `19 − 2 = 17`, which is replaced by `19 − 2 + 1 = 18` on "plus one" (no chained equation). The 100 tick + "3 digits" chip are in sol1-second only.
- sol2: the 1..99 bar (grey 1–9, green 10–99) with the rows `99 ÷ 5 = 19 r 4`, `19 + 3 = 22`, `5s to 9 = 1`, `22 − 1 = 21`; the 5 sits inside the grey part; all of it stays under the L7 pill.
- traps: B (two layer rows, 25/50/75 chips red), A (`19 − 2 = 17` boxed, not struck), C (`5, 10, …, 95` + two red notes), E (`19 + 3 = 22` + cut bar, grey part ringed red).
- Every text is ≥ 48 px; asked / try1 / question all show the question, the choices and the strip `10 × 11 × … × 99`.
- Thumb "Leo's Giant Product": tiles `10 × 11 × 12 × … × 99` and a violet "5 ×?".
