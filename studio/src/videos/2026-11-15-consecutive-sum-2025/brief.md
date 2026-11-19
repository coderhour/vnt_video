# Build brief: 2026-11-15-consecutive-sum-2025

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-924` (difficulty 5). Answer **64, choice B**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on; `narration.json` `captions` overrides the captions where a spoken "one" must show as 1 (`1 + 2, all the way to 63`, `1 to 13`…), plus `63 by 64 rectangle`, `2025 = 3⁴ × 5²` and `half of 63 × 64`. Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Stage above
y ≈ 860 (captions). The bank has no figure. The two key visuals are the **staircase** (Solution 1) and the **list strip /
list table** (Solution 2, traps).

Choices (letters fixed): A 45, B 64, C 65, D 67, E 1013.
Hook pattern: surprise ("2025 is a sum of numbers in a row in 14 different ways"). True: verify.py asserts 14 runs.

## Colours (one meaning each, whole video)
- **the top (largest number)** = secondary violet #7b61ff, everywhere (top column of the staircase, last chip of a strip, "top" column of the table).
- **blocks / numbers we keep** = primary green #0cc281; **blocks we drop** (1–10, 1–8) = grey #b0b0b0 fading out.
- **too short / too much / not positive** = amber `C.amber` #f59f0a. Traps red #ef4343; correct answer success green #21c45d.

## Figure A: the list strip
A row of rounded number chips (KaTeX, ≥ 56 px digits) with `+` between them, used for short lists, and an ellipsis form for long ones:
`11 + 12 + 13 + ⋯ + 64` (first and last chip solid, `⋯` in the middle, a brace underneath labelled `54 numbers`).
The last chip is violet (the top). Never tween a chip's digits through other values; cross-fade.

## Figure B: the staircase
Columns of unit blocks, column j has j blocks, bottom-aligned on a baseline y = 820, left x = 160. For n = 63 or 64 use
column width 10 px, block height 10 px (64 columns → 640 px wide, 640 px tall: top at y = 180). Draw each column as one
rect (no 2000 separate block outlines: that turns into a mesh); faint horizontal grid lines every 10 px are fine.
Equation rows on the right panel x ≈ 900–1860, KaTeX ≥ 56 px.

## Scenes

### intro (chapter "The question", 2 lines, figure on screen from frame 0)
Frame 0: big `2025` (120 px) at top centre; under it three sample strips fading in one after another on L1:
`1012 + 1013`, `403 + 404 + 405 + 406 + 407`, `221 + 222 + ⋯ + 229` (never the 11…64 strip: it is the answer). A counter chip `14 ways` pops on "fourteen".
L2: the last chip of each strip turns violet and a `?` chip "smallest top?" appears. No 64 anywhere.

### question (no chapter; full question on screen by ~8 s)
L1 name line: the question card comes in NOW (full question on screen by ~8 s), at top: "A list of two or more consecutive positive integers adds up to 2025. What is the smallest possible value of the largest number in the list?" (56 px). Intro strips shrink below it.
L3: Mark sweep on "smallest possible value of the largest number".
L4: choice row (Choices A–E, ≥ 56 px) at y ≈ 700: 45, 64, 65, 67, 1013 appearing on each spoken value. Keep it through `asked`.

### asked
L1: example strip `5 + 6 + 7 + 8` with tag `in a row, no gaps`; next to it a red-crossed `5 + 7 + 8` (gap).
L2: tag `every number ≥ 1`, with `0` and `−3` chips crossed in amber.
L3: goal chip: "make the top number as small as possible" (top in violet).

### try1 (pause, hold 5)
PauseCard + `<Countdown seconds={5}>`, question card and choices still visible.

### climb (chapter "Solution 1: climb from one")
L1: a strip `? + ? + ⋯ + top` with the violet `top` chip.
L2: two lists ending at the same top, e.g. `5 + 6 + 7 + 8` vs `1 + 2 + ⋯ + 8` (sums 26 vs 36 shown); the one starting at 1 gets a green "most" tag.
L3: Figure B grows column by column from the left (first few columns big, e.g. 1, 2, 3 labelled, then zoom out to the 10 px scale) up to 63 columns. Top column violet.
L4: label `1 + 2 + ⋯ + 63 = ?` on the right panel.
L5: a violet copy of the staircase rotates 180° and slots on top, forming a 63 × 64 rectangle (63 wide, 64 tall in blocks: 630 × 640 px). Dimension labels `63` (bottom) and `64` (side), ≥ 48 px. Check this geometry: two staircases of 1..63 do make 63 columns of height 64.
L6: row `1 + 2 + ⋯ + 63 = 63 × 64 ÷ 2 = 2016`. The rotated copy fades.
L7: a gauge bar: `2016` filled vs a target line `2025`; amber gap label `9 short`. Row `2016 < 2025`.
L8: row `top ≥ 64` (boxed).

### trim
L1: staircase gains column 64 (violet top moves). Row `1 + 2 + ⋯ + 64 = 64 × 65 ÷ 2 = 2080`.
L2: gauge now overshoots: amber `55 too much`; `2080 − 2025 = 55`. Arrow pointing at the bottom-left columns: "drop from the bottom", and the rule chip `extra = 1 + 2 + ⋯ + m` (it returns in the variant).
L3: columns 1–10 turn grey; row `1 + 2 + ⋯ + 10 = 10 × 11 ÷ 2 = 55`; then they fade out.
L4: Figure A `11 + 12 + ⋯ + 64` with brace `54 numbers` and `= 2025` (green). Count check `64 − 11 + 1 = 54` small under the brace.
L5: answer badge `64`, choice B highlighted green; chime at the END of the line. Do not show 64 as an answer before this line (64 as the `top ≥ 64` bound on climb L8 and the 64-column staircase are fine: they are the reasoning).

### middle (chapter "Solution 2: the middle number")
L2–L3: strip `403 + 404 + 405 + 406 + 407`, middle chip ringed; row `2025 ÷ 5 = 405`.
L4: tag `odd count → middle is whole → count divides 2025`.
L5: even example: the 6-number list `335 + 336 + 337 + 338 + 339 + 340`, arcs pairing 335–340, 336–339, 337–338, each labelled `675`.
L6: row `3 pairs × 675 = 2025` → tag `pairs divide 2025`.
L7: row `2025 = 3⁴ × 5²`, then divisor chips: `1 3 5 9 15 25 27 45 75 81 135 225 405 675 2025`.
L8: first two chip rows under the divisor chips: `odd count = d` and `even count = 2d` (so 27 → 54, 25 → 50, 15 → 30…); counts over 63 (their lists would dip below 1, e.g. 75, 90, 81…) fade grey, and d = 1 as an odd count is crossed (a single number). Then the **table** of all 14 lists, two columns of 7 rows (≥ 48 px), columns `count | from d | list | top` (`from d` = `d` or `2 × d`; top column violet), sorted by count:
`2: 1012…1013 → 1013`, `3: 674…676 → 676`, `5: 403…407 → 407`, `6: 335…340 → 340`, `9: 221…229 → 229`, `10: 198…207 → 207`, `15: 128…142 → 142`,
`18: 104…121 → 121`, `25: 69…93 → 93`, `27: 62…88 → 88`, `30: 53…82 → 82`, `45: 23…67 → 67`, `50: 16…65 → 65`, `54: 11…64 → 64`.
The last row shows 64, already revealed in `trim`, so that's fine here. Keep the table through `longest` L1–L2.

### longest
L1: an arrow down the table: counts grow, tops shrink (violet column highlights descending).
L2: a long strip vs a short strip with the same total (`2025`), the long one sitting visibly lower (bar heights).
L3: question chip "longest list?".
L4: row `64 numbers ≥ 1 + 2 + ⋯ + 64 = 2080 > 2025` (amber).
L5: row `count ≤ 63`.
L6: two filtered rows: odd counts ≤ 63 from the divisor chips `… 27, 45` → `45`; even counts `2 × divisor ≤ 63` → `2 × 27 = 54` (the 54 boxed). Pair label `27 pairs`.
L7: row `2025 ÷ 27 = 75`.
L8: rows `first + last = 75`, `last − first = 53` (with `= 54 − 1` small).
L9: row `last = (75 + 53) ÷ 2 = 64` + green `same answer!`.
L10: row `75 numbers: middle 27`, `27 − 37 = −10` amber, strip `−10 + ⋯ + 64` with the `−10 … 10` part bracketed `= 0` (grey) and the `−10` chip crossed amber `not positive`.
L11: two chips: `climb → one quick answer`, `middle number → every list`.

### traps (chapter "Common traps")
One red trap card per wrong choice, choice row at the bottom marking the one discussed.
L1 (A 45): `45 × 45 = 2025` red card, `45` labelled `square root`.
L2: 45 identical `45` chips (draw as a row of ~9 with `⋯`) morph into the spread strip `23 + ⋯ + 45 + ⋯ + 67` (45 in the middle ringed). No digit tweening.
L3 (D 67): the `45: 23…67` table row in red, tag `works, not the longest`.
L4 (C 65): `50: 16…65` row red, next to the green `54: 11…64` row.
L5 (E 1013): `1012 + 1013` red, `shortest list → tallest top`.
L6: habit chip: "Check: does 1 + 2 + ⋯ + top reach the total?"

### variant (chapter "Your turn: a variant")
Card: "A list of two or more consecutive positive integers adds up to 100. What is the smallest possible value of the largest number?" (56 px). Small staircase icon.

### try2 (pause, hold 5) — same card, `<Countdown seconds={5}>`.

### variant-answer (chapter "Variant: the answer")
Right panel rows; left a small staircase (block size 30 px, up to 16 columns → 480 px wide/tall) growing with each line.
Show the staircase-sum ladder as a chip row `1, 3, 6, 10, 15, 21, 28, 36` (each value appears when spoken; 28 shown but not spoken is OK as a grey filler, or omit it).
L1: `1 + ⋯ + 13 = 91` (amber `too small`), `1 + ⋯ + 14 = 105`.
L2: `105 − 100 = 5`; chips `1, 3, 6` with `5` red crossed between 3 and 6 → `14 ✗`.
L3: `1 + ⋯ + 15 = 120`, `120 − 100 = 20`; chips `15, 21` with `20` crossed → `15 ✗`.
L4: `1 + ⋯ + 16 = 136`, `136 − 100 = 36 = 1 + ⋯ + 8` (green), columns 1–8 grey and fade.
L5: strip `9 + 10 + ⋯ + 16 = 100`, answer badge `16` (chime at end of line). Don't show 16 as an answer before L5.

### recap (chapter "Recap")
L1: `average = total ÷ count`. L2: `positive lists: longer list → smaller top`. L3: `stretch it as long as you can, every number ≥ 1`
(small: `2025 → 11 + ⋯ + 64`). L4: `<SignOff start={at(scene, 3, 0.1)} text="Keep climbing!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"How low can it go?"** Figure: the staircase (Figure B style, ~40 columns, green) with the
top column violet and a big violet `?` chip on it, plus `= 2025` beside it. Optional small strip `? + ? + ⋯ + ?`.
No 64, no 11, no choices, no captions.

## meta.json
- title: `AMC 8 Practice: Consecutive Integers That Sum to 2025 — How Low?` (64 chars)
- description line 1: `AMC 8 practice problem on sums of consecutive integers: the smallest possible largest number in a run that adds up to 2025, solved with staircase sums and the middle number (Level 5 of 5)`
  then: `Start the list at 1 and climb: 1 + 2 + … + 63 is only 2016, so the top must be at least 64.\nThe middle-number method finds all 14 lists and shows why the longest one wins.\nWe also cover every wrong choice and a variant to try yourself.` + blank line + chapter lines from tts.py.
- pinned_comment: `A list of two or more consecutive positive integers adds up to 2025. What is the smallest possible value of the largest number? Comment your answer before you watch the solution!`
- created `2026-11-15`, question_id `amc_practice_amc8_number_theory_template:c1-924`, posts [].
