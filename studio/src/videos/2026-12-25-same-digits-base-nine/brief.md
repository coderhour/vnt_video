# Builder brief: 2026-12-25-same-digits-base-nine

Question id: `amc_practice_amc10_mixed_template:c1-219` (AMC 10, level 4)
Prompt: For how many three-digit numbers \(\underline{a}\,\underline{b}\,\underline{c}\) with every digit at most \(8\) is \(\underline{a}\,\underline{b}\,\underline{c}_{10} - \underline{a}\,\underline{b}\,\underline{c}_9 \le 60\)?
Choices: (A) 180 (B) 189 (C) **198, correct** (D) 207 (E) 216. Variant: digits at most 7, base 10 minus base 8, at most 80 = 13 × 8 = **104**.
Core trick: same digits read in base 10 minus base 9 = 19a + b, c cancels; count (a, b) pairs, times 9.
`verify.py` asserts every number below. `narration.json` has a `captions` override for every line with numbers. Line numbers are 0-based (L0 = first line).
Hook pattern: **surprise** (as assigned): the digits 1, 0, 0 can mean 81. The 81 returns in `sol2-count` L3. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Not a duplicate: the other base videos count digit sums, zeros, palindromes or divisibility inside one base; none subtracts two readings of the same digits.

## Packaging
Title: "Base 10 Minus Base 9: How Close? | AMC 10 Number Theory" (55). Thumb hook: **"100 = 81?"**
Pairs considered: (1) chosen; (2) "Same Digits, Two Bases: How Far Apart? | AMC 10 Problem" / "100 = 81?"; (3) "Can 257 Also Mean 214? | AMC 10 Number Bases" / "Same digits!";
(4) "At Most 60 Apart: How Many Numbers? | AMC 10 Number Theory" / "Two readings?"; (5) "The Digit That Never Matters | AMC 10 Number Bases" / "Which one?" (gives the key idea away).
(1) beat (2): "base 10" and "base 9" are the words people search, and they come first in the title.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "100 = 81?" at 96 px on two lines ("100 =" / "81?"), "81?" in `#ef4343`. Figure, big: three digit tiles 1, 0, 0; from them two arrows down
to two cards, "base 10" (green) and "base 9" (purple), each with a "?" instead of a value. No 19, no crossed-out last digit, no choice row, never 198.

## Global rules
- Colours: base 10 = green `#0cc281`; base 9 (and base 8 in the variant) = purple `#7b61ff`; gap = orange `#f59e0b`; traps `#ef4343`; correct `#21c45d`.
- On screen the digits are always called a (first), b (middle), c (last); the voice says "first digit", "middle digit", "last digit". Tag the tiles with both when `sol1-gap` starts ("a first", "b middle", "c last").
- A number read in base 9 always carries its subscript: `257_9 = 214`. Never write `257 = 214` or a bare `340` next to a base 9 value. (The thumb's "100 = 81?" is a question, so it is fine.)
- Never show "c cancels" / a faded c before `sol1-gap` L1, `19a + b` before `sol1-gap` L4, 22 before `sol1-count` L0, 198 before `sol1-count` L2 (the choice row is the only exception). Chime at the END of the answer lines.
- Never show 340 as failing before `sol2-line` L4, 279 before `sol2-count` L2, or 13 / 104 before `variant-sol` L5.
- Stage above y ≈ 860, math ≥ 48 px (small tags may be 34 px), one idea per row, rows end before x ≈ 1880.

## Recurring widgets
**Place table**: three columns (a, b, c), centres x = 560, 900, 1240, digit tiles 140 px at y = 170. Row "base 10" at y = 350: 100, 10, 1. Row "base 9" at y = 500: 81, 9, 1. Row "gap" at y = 680: 19, 1, 0 (empty until spoken). Row labels centred at x = 270.
**Gap grid**: one row per first digit a, nine cells for b = 0…8. Cell 110 × 100, centres x = 500 + 120b (500 … 1460); header b = 0…8 at y = 190; rows a = 1, 2, 3, 4 at y = 300, 430, 560, 690; row label "a = 1" at x = 300. A cell shows the gap 19a + b. Row tally ("9", "9", "4") at x = 1640.
- a = 1: 19 … 27. a = 2: 38 … 46. a = 3: 57, 58, 59, 60 | 61, 62, 63, 64, 65. a = 4: only the first cell, 76, then "…".
**Number line-up**: number tiles left to right, 100, 101, 102, …, 108, 110, …, 338, 340, …, 888, with small gap tags under the tiles. Use "…" for the skipped parts, and never a tile that contains a 9.

## Scenes
**intro**: from frame 0 three big digit tiles 1, 0, 0 in the centre. L0: arrow to a green card "base 10: 100" on "one hundred", arrow to a purple card "base 9: 81" on "eighty-one". L1: the words "base 10" and "base 9" pulse.

**question**: full card from the first frame of the scene: the prompt with `\underline{a}\,\underline{b}\,\underline{c}_{10} - \underline{a}\,\underline{b}\,\underline{c}_9 \le 60`, and the choice row. L0: nothing new. L1: underline "three-digit numbers", then "every digit at most 8". L2: highlight `abc_{10}` green, `abc_9` purple, then the minus sign. L3: highlight `\le 60`, underline "how many".

**asked**: Place table. L0: base 10 row fills 100, 10, 1. L1: base 9 row fills 81, 9, 1; tag "digits 0 to 8". L2: tiles become 2, 5, 7; `257_{10} = 257`. L3: `257_9 = 2\cdot81 + 5\cdot9 + 7\cdot1`, then `162 + 45 + 7 = 214`. L4: `257 - 214 = 43`, then `43 \le 60` with a green check. Put these rows in place of the table, not on top of it.

**try1**: PauseCard, question visible, `Countdown seconds={5}`.

**sol1-gap**: Place table with letter tiles a, b, c. L0: the two rows appear. L1: column c glows, `1 - 1 = 0`, tile c fades with a tag "cancels". L2: column b glows, `10 - 9 = 1`. L3: column a glows, `100 - 81 = 19`. L4: `\text{gap} = 19a + b` in orange. L5: tiles 2, 5, 7; `19\times2 + 5 = 38 + 5 = 43`, green check.

**sol1-cases**: Gap grid, rule `19a + b \le 60` on top. L0: label "a = 0" flashes and is crossed out; tag "a = 1 to 8". L1: row a = 1 fills with its gaps, cell b = 8 (27) rings on "twenty-seven", with `19 + 8 = 27`. L2: the whole row turns green, tally 9. L3: row a = 2 fills, 46 rings, `38 + 8 = 46`, row turns green, tally 9.
L4: row a = 3: first cell 57 only, `19 \times 3 = 57`. L5: cells 58, 59, 60 fill as "one, two, three" are said, then 61 … 65 fill in red with crosses; `57 + b \le 60`; tally 4. L6: row a = 4: cell 76 in red, cross, then "a = 5, 6, 7, 8" crossed out.

**sol1-count**: L0: tallies fly together, `9 + 9 + 4 = 22` pairs (a, b). L1: tile c returns, unfaded, with a strip 0 1 2 3 4 5 6 7 8, "9 choices". L2: `22 \times 9 = 198`, Answer badge "C) 198", chime at the end.

**sol2-line**: Number line-up. L0: tiles 100, 101, 102, … , 888 slide in. L1: gap tags under the tiles: 19, 19, 19, …. L2: zoom on two neighbours, 188 → 200, gaps 27 → 38: `+19` over the first digit, `-8` over the middle digit, so +11. L3: green bar from 100 to 338, tile 338 with gap 60. L4: an odometer 338 → 340 with 339 greyed ("uses a 9"); 340 red with gap 61.

**sol2-count**: L0: counter in base 9: 0, 1, 2, …, 8, 10, 11, … rolls as an odometer without 9s. L1: small line of tiles 0, 1, 2, …, 8, 10 with counts under them; mark "9 numbers before 10" and `10_9 = 9`. L2: `340_9 = 3\cdot81 + 4\cdot9 = 243 + 36 = 279`; bracket over 0 … 338, "279 numbers".
L3: `100_9 = 81`; bracket over 0 … 88, "81 numbers", turns grey and slides out (the intro's purple card "base 9: 81" comes back beside it). L4: `279 - 81 = 198`, green check, chime at the end. L5: green run bar alone, chip "one unbroken run".

**traps** (choice row on top, current one lit red; below it ONLY the row a = 3 of the Gap grid, b = 0 … 5 with gaps 57 … 62, plus the fixed note "rows a = 1, 2: 18 pairs"). Show a bracket over the cells each slip keeps.
- L0: the row appears, no bracket.
- L1 B: bracket b = 0, 1, 2; `(18 + 3) \times 9 = 189`. L2: cell b = 3 pulses, `60 \le 60` with a green check.
- L3 A: bracket b = 1, 2; `(18 + 2) \times 9 = 180`; cell b = 0 pulses, "0 is allowed".
- L4 D: bracket b = 0 … 4; `(18 + 5) \times 9 = 207`; cell 61 red, `61 > 60`.
- L5 E: bracket b = 0 … 5; `(18 + 6) \times 9 = 216`; cell 62 red, `62 > 60`.

**variant**: card "For how many three-digit numbers abc with every digit at most 7 is `abc_{10} - abc_8 \le 80`?" L0: underline "every digit at most 7", then the subscript 8. L1: highlight `\le 80`. **try2**: PauseCard, 5 s, card visible.

**variant-sol**: L0: Place table with the second row 64, 8, 1. L1: gap row 36, 2, 0; `\text{gap} = 36a + 2b`. L2: Gap grid row a = 1, eight cells b = 0 … 7: 36, 38, …, 50; all green, tally 8. L3: row a = 2: 72, 74, 76, 78, 80 green, then 82, 84, 86 red; `72 + 2b \le 80`; tally 5. L4: row a = 3: 108 red. L5: `8 + 5 = 13`, `13 \times 8 = 104`, Answer badge "104", chime at the end.

**recap**: L0: Place table in small, with the gap row 19, 1, 0. L1: `22 \times 9`, labelled "pairs (a, b)" and "choices for c". L2: SignOff from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.
