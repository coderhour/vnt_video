# Build brief: 2026-12-28-multiples-of-18-digit-sum-nine

Question `amc_practice_amc10_mock_test_template:c1-413` (AMC 10, level 4). Answer **E = 1211** (index 4). Variant (below 100,000, digit sum 9, divisible by 45) answer **255**.
Parent: `2026-11-29-even-digit-sum-nine` (four-digit even numbers, digit sum 9).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many positive integers less than \(1{,}000{,}000\) have digit sum \(9\) and are divisible by \(18\)?"
Choices: A \(715\), B \(1001\), C \(1176\), D \(1206\), E \(1211\).

## What differs from the parent
- Six boxes, not four, and leading zeros are ALLOWED (000018 = 18). Remove the parent's "first digit 1-9" tag, its "take one away" shift and its leading-zero trap.
- New rule scene (18 = 2 x 9). The five other digits are counted with a running-total table, not a staircase. Four dividers, not two. All traps and the variant are new.
- Parent numbers that must not appear as counts: 45, 28, 95, 165 as an answer, 125, 70 (55, 70 and 165 do appear as ordinary table cells).

## Not on screen too early
- Intro to try1: no "2 x 9", no word "even", no last-digit list, no table, no dots, no case counts. The choice row (question L3 on) is the only place 715 or 1211 shows.
- 1211 as a result, and the tick on E: not before sol1-total L2 (L0 shows `715 + 330 + 126 + 35 + 5`, L1 `= ?`).
- 715 as a count: not before sol1-table L7. 330, 126, 35, 5 as case counts: only in sol1-read. Table rows appear one at a time as listed below.
- Variant: 220 and 35 not before variant-answer L3, 255 not before L5 (L4 shows `220 + 35 = ?`). Variant cards have no choices.

## Shared visuals
- **Box strip**: six 140 px boxes, 20 px gaps, x from 490 to 1430, y 180 to 320; the last box has a green outline. Badge `sum = 9` at x ~ 1600. In solution scenes scale it to 0.6 at the top.
- **Case table** (sol1-split on): `last digit | other five add to | ways`, rows 0, 2, 4, 6, 8.
- **Running-total table**: column heads = totals 0 to 9, row heads "1 digit" to "5 digits". Column width 140, row height 100, row-head column x 120 to 380, cells x 380 to 1780, header y 180 to 270, rows y 270 to 770. Digits 48 px.
  | digits | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
  | 2 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
  | 3 | 1 | 3 | 6 | 10 | 15 | 21 | 28 | 36 | 45 | 55 |
  | 4 | 1 | 4 | 10 | 20 | 35 | 56 | 84 | 120 | 165 | 220 |
  | 5 | 1 | 5 | 15 | 35 | 70 | 126 | 210 | 330 | 495 | 715 |

## Scenes
- **intro**: L0 number cards `18` and `108` pop as said, each with a `sum = 9` tag; then blank "?" cards and a "below 1,000,000" pill.
- **question**: L0 full prompt card. L1 marks "less than 1,000,000". L2 marks "digit sum 9" and "divisible by 18". L3 choices A to E as read.
- **asked**: L0 card 108 with `1 + 0 + 8 = 9`. L1 `108 = 6 x 18`, "nothing left over". No factoring of 18 here.
- **try1**: pause card, prompt and choices visible.
- **sol1-rule**: L0 `18 = 2 x 9`. L1 two test chips, "divisible by 2" and "divisible by 9". L2 the 9 chip ticks green, "digit sum 9". L3 the 2 chip becomes "last digit: 0, 2, 4, 6, 8".
- **sol1-split**: L0 six empty boxes; zeros drop into the front ones. L1 boxes read `0 0 0 0 1 8`, front zeros fade to grey, `= 18`. L2 case table with rows `0 -> 9`, `2 -> 7`. L3 rows `4 -> 5`, `6 -> 3`, `8 -> 1`. "ways" column empty.
- **sol1-table**: L0 empty table, "5 digits, total 9" target cell outlined. L1 row 1 fills with 1s, column 3 glows.
  L2 beside row 2: new digit chips 0, 1, 2, 3. L3 partners 3, 2, 1, 0 under them; cell (2 digits, total 3) = 4; row-1 cells 0 to 3 glow (these four 1s are what gets added).
  L4 a bracket sweeps row 1 from the left end to column 3 and an arrow drops into the 4. L5 row 2 fills. L6 row 3 fills left to right (`1 + 2 = 3`, `1 + 2 + 3 = 6` style bracket sweep, no extra text).
  L7 row 4 fills and 220 glows, then row 5 fills and 715 glows. The table fills the stage here: put the L2-L3 chips in the still empty rows 3 to 5.
- **sol1-read**: L0 in row 5 the cells under 9 and 7 light up (715, 330). L1 cells under 5, 3, 1 (126, 35, 5). Each flies to the case table's "ways" column (table shrinks to 0.6 at the left).
- **sol1-total**: L0 `715 + 330 + 126 + 35 + 5`. L1 `= ?`. L2 `= 1211`, E green with a tick, the one strong motion beat.
- **sol2-dots**: L0 nine dots in a row, tag "last digit 0". L1 four purple dividers drop in, e.g. `** | * | *** | ** | *` -> digits 2 1 3 2 1 (sum 9) in five boxes. L2 slide to `*** || ** | *** | *` -> digits 3 0 2 3 1 (sum 9), the empty group marked 0. L3 13 slots, `9 + 4 = 13`, four slots purple.
- **sol2-count**: L0 `13 x 12 x 11 x 10`. L1 four look-alike dividers, `/ 24` (small `4 x 3 x 2 x 1 = 24` allowed as the reason). L2 `= 715` with a tick against the case table, then a "spots" column 11, 9, 7, 5. L3 330, 126, 35, 5 tick one by one. L4 note "at most 9 dots: no digit past 9". L5 pill "many digits, long table".
- **traps** (one red card per choice): L0 card A 715, row 0 lit, rows 2, 4, 6, 8 flash "forgotten". L1 card C 1176, row 6 struck, "35 skipped". L2 card D 1206, row 8 struck, "5 skipped", the number 18 shown.
  L3 card B 1001: a sixth table row, only its last cell, 2002. L4 `2002 / 2 = 1001`. L5 bars of ways by last digit 0 to 9, falling from left to right (heights 715, 495, 330, 210, 126, 70, 35, 15, 5, 1; to scale, no numbers), evens green, odds grey. L6 `1211 even`, `791 odd`.
- **variant**: L0 five boxes, "less than 100,000". L1 card: "How many positive integers less than 100,000 have digit sum 9 and are divisible by 45?" **try2**: pause card over it.
- **variant-answer**: L0 `45 = 5 x 9`, the 9 chip ticks. L1 last box chips 0 and 5. L2 five boxes, first four bracketed; row 4 of the table slides in. L3 cells under 9 and 4 light: `0 -> 9: 220`, `5 -> 4: 35`. L4 `220 + 35 = ?`. L5 `= 255`.
- **recap**: L0 "digit sum 9 -> divisible by 9 for free", last box glows. L1 small table beside small dots and dividers. L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 715: last digit 0 only · B 1001: half of all 2002 numbers below a million with digit sum 9 · C 1176: 1211 - 35, last digit 6 missing · D 1206: 1211 - 5, last digit 8 missing.
The bank explains A, C and D; B is our own "what you'd get if" story (2002 / 2, checked in `verify.py`).

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice", hook **"All Below a Million"** ("Million" red). Figure: number cards `18`, `108`, `1008` and a "?" card, each number tagged `sum = 9`. No boxes with a green last digit, no table, no count.
Title: "How Many Multiples of 18 Have Digit Sum 9? | AMC 10 Counting" (no shared key word).

## As built (differences from the plan above)
- sol1-read: the table is not shrunk to 0.6 (text must stay >= 48 px): only the header and the 5-digit row show at full size, the case table sits below it and the five numbers fly down into its "ways" column.
- Intro shows number cards 18 / 108 / ? / ? and a "below 1,000,000" pill; the question card and choices come up at the start of the question scene (before frame 240).
- Traps: E card (evens win) is green, not red. Bars heights = ways by last digit x 0.5, to scale, no numbers on them.
- Variant answer: row 4 of the table is shown with the cells for 220 and 35 empty until they are said.
- Reworded in narration: "That skips five numbers, and eighteen is one of them." (the voice misheard "even eighteen").
- Review: sol1-table L2-L3 chips sit on their own panel over rows 3 to 5; variant-answer says "last digit 0: 220 ways" instead of arrows; recap keeps the boxes until "running totals".
