# Build brief: 2026-12-28-eleven-digit-sum-29

Question `amc_practice_amc10_mixed_template:c1-178` (level 4). Answer **C = 20999** (index 2). Variant (digit sum 30) answer **6699**.
Parent: `2026-12-15-nines-fall-short` (digit sum 2024, first two digits). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.
`caption_digits` is on, with one `captions` override (the 121 line).

Prompt (verbatim): "What is the smallest positive integer that is divisible by \(11\) and has digit sum \(29\)?"
Choices: A \(2999\), B \(19{,}919\), C \(20{,}999\), D \(29{,}909\), E \(90{,}992\).

## What differs from the parent
- The whole number is asked, not its first two digits. The number has 5 digits, so draw every tile: no "..." tile and no brace of nines.
- Solution 1 is new (split 29 into two team sums, then build from the front). Solution 2 is the parent's shortfall idea, retold as "cuts".
- Reused lines: name line, `asked`, `try1`, `try2`, and the three lines of the test for eleven (sol1-test L1-L3).
- Leftovers to avoid when copying parent code: Tobias, 2024, 225, 226, 113, 112, 2016, 2025, 2034, 44, 89, 98, 17, 49, 150, 33 as an answer,
  "5 and 5", "first two digits", the helper D. (33 appears here only as a multiple of 11.)

## Shared visual: digit tiles
Tiles 150 px wide, 180 px pitch, one row at y = 330 (centres). Five tiles: x = 600, 780, 960, 1140, 1320 (left to right), place chips 5 4 3 2 1
under them at y = 450. Four tiles: x = 690, 870, 1050, 1230, chips 4 3 2 1. Odd places teal `#0cc281` (chips 5, 3, 1), even places violet
`#7b61ff` (chips 4, 2). Two sum boxes under the tiles, "odd team" (centre x 700) and "even team" (centre x 1220), y = 600; rows from y = 720.
Cuts and losses red `#ef4343`, correct result green `#21c45d`.

## Not on screen too early
- Before sol1-test: no place chips, no team colors, no tile count hint (the intro and question show no row of exactly 5 empty tiles).
- 20 and 9 as team sums: not before sol1-split L4. "5 digits" not before sol1-length L2.
- 20999 as a number, or a tick on C: not before sol1-build L5. In L3 the tens tile gets 9, but the second tile stays an outlined "0?" until L5.
- 0 or 22 in the variant: not before variant-answer L0. 15 | 15 not before L2. 6699 not before L6: the first tile shows 6 at L3, the second
  stays an unresolved "15 - 9" until L6. The variant and try2 cards show only the variant question, no choices.

## Scenes
- **intro**: L0 two rows of blank tiles, one with 4 and one with 5, same size, each with a "?" flag. Both rows leave together (neither is favoured).
- **question**: L0 the prompt card and choice row build in (both up by ~8 s). L1 marks "smallest positive integer". L2 marks "digit sum 29" and
  "divisible by 11". L3-L5 chips pulse as read (A, B / C, D / E).
- **asked**: L0 two rows with blank pictogram tiles: "fewer digits -> smaller number", "same length -> smaller front digits win".
- **try1**: pause card, prompt and choices visible.
- **sol1-test**: L0 two empty team boxes, odd and even. L1 place chips 1, 2, 3, ... count in from the RIGHT under a row of six blank tiles
  (six, so it doesn't hint at the length). L2 rule card "odd sum - even sum is a multiple of 11" and a small "0 counts". L3 tiles `1 2 1`,
  row `1 + 1 - 2 = 0`, then `121 = 11 x 11`.
- **sol1-split**: L0 a bar of 29 unit squares cut into two parts, "odd + even = 29"; the cut is hidden behind a "?" (no part sizes shown).
  L1 number line of differences 0, 11, 22, 33: 0 and 22 crossed, "must be odd". L2 33 crossed, "more than 29"; 11 circled.
  L3 `29 - 11 = 18`, the 18 splits into 9 | 9. L4 the 11 goes back on one part: `9 + 11 = 20`, boxes read 20 and 9 (not yet tied to a team color).
- **sol1-length**: L0 two tiles `9 + 9 = 18`, "less than 20", a third tile joins. L1 four tiles with chips: 2 teal, 2 violet, crossed.
  L2 five tiles with chips: 3 teal, 2 violet. L3 odd box = 20 (teal), even box = 9 (violet).
- **sol1-build**: L0 first tile (chip 5, teal) tries 1. L1 `20 - 1 = 19`, `9 + 9 = 18`, the 1 is crossed. L2 first tile 2, chips 3 and 1 become 9;
  `2 + 9 + 9 = 20`. L3 second tile "0?", tens tile 9; `0 + 9 = 9`. L4 hold. L5 all five tiles solid and green, "20,999", C ticked.
  L6 `11 x 1909 = 20,999`.
- **sol2**: L0 three 9 tiles, `3 x 9 = 27`. L1 four 9 tiles, `36 - 29 = 7`, difference `18 - 18 = 0`. L2 one tile drops 9 to 8, tag "1 cut"; a walker on a difference line from -8 to 12
  starts at 0 and takes seven steps of 1. L3 the odd stops -7, -5, ..., 7 light up, 0 and 11 crossed. L4 five 9 tiles, `45 - 29 = 16`,
  difference `27 - 18 = 9`. L5 difference line from -15 to 35: start 9, reach -7 to 25 shaded, -11 and 33 outside it, 0 and 22 crossed "even",
  11 circled. L6 violet arrow up "even cut +1", teal arrow down "odd cut -1". L7 `9 + 9 - 7 = 11`, `9 + 7 = 16`.
  L8 first tile `9 - 7 = 2`, second tile `9 - 9 = 0`. L9 20,999 green; pill "use it when the digits are almost all nines".
- **traps**: one card per choice, the voiced card full, others dimmed, tiles with team colors.
  L0 A: `2 9 9 9`, digit sum 29 ticked. L1 `9 + 9 = 18`, `2 + 9 = 11`, `18 - 11 = 7`, crossed. L2 B: `1 9 9 1 9`, odd `1 + 9 + 9 = 19`,
  even `9 + 1 = 10`. L3 `19 - 10 = 9`, crossed. L4 D: `2 9 9 0 9`, odd 20, even 9, both rules ticked.
  L5 D above C, second tiles 9 and 0 circled, "bigger". L6 E: `9 0 9 9 2`, both rules ticked, the last tile 2 and the first tile 9 circled, "bigger".
- **variant**: card "Digits add up to 30. Divisible by 11. Smallest number?". **try2**: pause over that card.
- **variant-answer**: L0 differences 0, 11, 22: 11 crossed "odd". L1 `26 + 4 = 30`, `26 - 4 = 22`; three teal tiles for 26, "5 digits or more".
  L2 `15 + 15 = 30`; `3 x 9 = 27` crossed; four tiles, chips 4 3 2 1 (first tile is on the EVEN team, violet, here). L3 the first tile and the tens tile
  link: `15 - 9 = 6`, first tile 6. L4 second tile and ones tile link (teal): second tile "15 - 9", last two tiles 9. L5 hold. L6 6,699 green.
- **recap**: L0 "29 -> 20 | 9 -> build from the front" as three small panels. L1 `<SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 2999: smallest number with digit sum 29, difference 7 · B 19919: teams 19 and 10, difference 9 ·
D 29909: passes (11 x 2719), nine in second place instead of the tens place · E 90992: passes (11 x 8272), the 2 is last instead of first.

## Thumb
Chip "AMC 10 Practice", hook **"Pass the 11 Test"** ("11 Test" red). Figure: two blank tiles, a "..." tile, one blank tile,
with a "÷ 11" stamp and a brace "sum = 29". No digits in the tiles, no team colors, no tile count that hints at 4 or 5.

## As built
Scenes as planned. Differences: sol1-split L0 bar is neutral blue/grey (no team colours, parity words only); sol1-build L5-L6 drop the team boxes
for the "20,999" pill, the `11 x 1909` row and the choice row (C ticked); traps stack D over C at scale 0.8 in L5; variant-answer L4 shows both `15 - 9` links as one row.
Review: sol2 L8 shows two rows ("first digit 9 - 7 = 2", "second digit 9 - 9 = 0"); variant 6,699 pill sits at y 560; trap "not a multiple of 11" appears with the difference.
