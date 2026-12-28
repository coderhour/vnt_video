# Build brief: 2026-12-28-five-digit-sum-20-by-11

Question `amc_practice_amc10_mixed_template:c1-175` (level 5). Answer **C = 486** (index 2). Variant (digit sum 8) answer **50**.
Parent: `2026-11-30-eleven-digit-sum-13` (six digits, sum 13). `narration.json` (55 lines) and `verify.py` are the contract. Lines are
0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 5", both pauses
`Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many five-digit numbers have digit sum \(20\) and are divisible by \(11\)?"
Choices: A \(405\), B \(450\), C \(486\), D \(495\), E \(540\).

## What differs from the parent
- **Five** tiles, not six: odd places are 1, 3, 5 (three tiles), even places are 2, 4 (**two** tiles).
- The total is even, so there is ONE case, 10 and 10 (parent: two cases, 12 and 1). No case cards, no adding of cases: the two counts MULTIPLY.
- The table adds to 10 and has 9 rows, ways 10, 9, …, 2 (no rise and fall as in the parent). No extra row for first digit 0.
- Dots and dividers start from 9 dots, because the first digit is given one dot first; one bad split, not 18.
- New intro, traps, variant. Don't carry over 12, 1, 13 as sums, or 66, 73, 91, 198, 271, or the "more / fewer than 200" buttons.

## Shared visual: the digit strip
Five tiles, 150 px square, 30 px gaps, centers x = 600, 780, 960, 1140, 1320, y 360. "?" in each tile until a scene fills it. Badges
`digit sum = 20` and `÷ 11` to the right, at x ~ 1610. Table scenes park the strip at scale 0.6, y 150 (tiles y 105-195).
Odd places green `#0cc281`, even places purple `#7b61ff`, from sol1-rule L1 on, in every scene.

## Not on screen too early
- No odd/even colours, no split and no counts before sol1-rule. The 10 and 10 not before sol1-split L4.
- 54 not before sol1-odd L5. 9 ways for the even places not before sol1-even L2.
- 486 as an answer or a tick on C not before sol1-total L1 (L0 shows `54 × 9 = ?`). Before that, 486 is only a neutral choice chip.
- In sol2, 55 not before L4, and don't mark the bad split before L5.
- variant and try2 show only the variant question. 50 not before variant-answer L5 (L4 shows `10 × 5 = ?`).

## Scenes
- **intro**: strip and both badges on screen from frame 0. L0 "90,000 five-digit numbers" above it, five tiles pulse. L1 the two badges pulse
  as two tests, then "How many?".
- **question**: L0 prompt card appears, strip parked. L1 marks "five-digit" and "digit sum 20". L2 marks "divisible by 11". L3 the five chips, one per value as read.
- **asked**: L0 `□ + □ + □ + □ + □ = 20`. L1 "multiple of 11", and tile 1 gets the tag "not 0".
- **try1**: pause card.
- **sol1-rule**: strip at y 260. L0 place numbers 1-5 above the tiles. L1 tiles 1, 3, 5 turn green, tiles 2, 4 purple, with boxes "odd sum" and "even sum".
  L2 rule card `odd sum and even sum differ by 0, 11, 22, … ⇔ divisible by 11`. L3 `10 = 11 − 1`, `100 = 99 + 1`, then "…".
- **sol1-split**: L0 `odd + even = 20`. L1 "differ by 11" with `odd number + even number = odd total` (words: this means parity, so don't use
  the green/purple place colours here). L2 "20 is even", "differ by 11" struck. L3 a bar from 0 to 20 with 22 off its end, struck; "differ by 0" stays.
  L4 boxes fill 10 and 10. L5 strip fills `1 4 2 6 7`; `1 + 2 + 7 = 10` green, `4 + 6 = 10` purple, badge `14,267`.
- **sol1-odd**: strip parked, only the three green tiles lit. Table columns `first digit | other two add to | ways`, header y 235, nine rows from y 295, pitch 60
  (last row y 775), total row y 840. L0 header `□ + □ + □ = 10` and first digits 1-9. L1 row `1 | 9 | 10`, pair chips `0+9 … 9+0` to its right
  (label the first and last, dots between). L2 row `2 | 8 | 9`, chips `0+8 … 8+0`. L3 a "−1" step arrow between the two ways. L4 the other rows fill:
  8, 7, 6, 5, 4, 3, 2. L5 total row `10 + 9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 = 54`.
- **sol1-even**: the two purple tiles lit. L0 `□ + □ = 10`. L1 tiles show 0 and "10", red strike on the 10. L2 nine pairs `1 9`, `2 8`, … `9 1`; "9 ways".
- **sol1-total**: L0 green card 54, purple card 9, `54 × 9 = ?`. L1 `= 486` (the strong beat), chip C green with a tick.
- **sol2**: 11 spots, pitch 90 px, centers x = 510, 600, … 1410, y 420. L0 title "odd places add to 10". L1 ten dots; one slides into a box "1st digit", at x 300, y 420.
  L2 nine dots left, two purple bars drop between them as `●●●● | ●● | ●●●`, labels 1st, 2nd, 3rd (no group sizes; the 1st group also owns the boxed dot).
  L3 the 9 dots and 2 bars sit in the 11 spots, `9 + 2 = 11`. L4 `11 × 10 ÷ 2 = 55`. L5 bars move to the two right-hand spots, all nine dots in the 1st group,
  `1 + 9 = 10` red "not a digit". L6 `55 − 1 = 54`, tick; then `54 × 9 = 486`. L7 pill "big totals, long tables".
- **traps** (one red card each, the voiced one at full opacity): L0 card A, the table's pair chips with `0 + …` struck in every row.
  L1 `9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 45`, `45 × 9 = 405`. L2 card B, row `7 | 3 | 4` struck, `54 − 4 = 50`, `50 × 9 = 450`.
  L3 card D, odd tiles `10 0 0` with the 10 red, `55 × 9 = 495`. L4 card E, `54 × 10 = 540`. L5 even tiles `0 10`, the 10 struck.
- **variant**: five "?" tiles, badges `digit sum = 8` and `÷ 11`, card "How many five-digit numbers have digit sum 8 and are divisible by 11?". **try2**: pause card.
- **variant-answer**: L0 boxes 4 and 4. L1 table row `1 | 3 | 4`. L2 rows `2 | 2 | 3`, `3 | 1 | 2`, `4 | 0 | 1`, then `4 + 3 + 2 + 1 = 10`.
  L3 purple pairs `0 4`, `1 3`, `2 2`, `3 1`, `4 0`; "5 ways". L4 `10 × 5 = ?`. L5 `= 50`.
- **recap**: L0 total splits into a green and a purple box, "rule for 11". L1 `green count × purple count`, tag "first digit not 0". L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 405: 45 × 9, every row skips its pair starting with 0 · B 450: 50 × 9, the row of four is lost · D 495: 55 × 9, first digit 10 allowed ·
E 540: 54 × 10, zero with 10 counted for the even places. (D is the bank's note; A, B, E are "what you'd get if".)

## Title + thumb
"Can You Count These Multiples of 11? | AMC 10 Number Theory" (59). Chip "AMC 10 Practice", hook **"Which Ones Pass?"** ("Pass?" red).
Figure: five "?" tiles, all one neutral colour (no odd/even colours, they give the method away), badges `digit sum = 20` and `÷ 11`. No 10 and 10, no choices.

## meta.json
The builder replaces the `CHAPTERS` line with the chapter lines from `tts.py`.

## As built (changes from the plan above)
- sol1-odd: the sum `10 + 9 + … + 2 = 54` sits right of the table (two lines, x 1450, y 470/570), because a row at y 840 collides with the captions.
- The question card and five choices appear in intro L1 (by frame ~140), slide up in the question scene, and each choice pulses as read; the asked and pause cards show the question, choices and strip.
- sol1-odd table columns at x 230/640/1000; row-1/2 pair chips at x 1330/1480/1630. Variant table columns 200/660/1000, even pairs centred at x 1480.
- Parked strip at scale 0.5, y 160 (clear of the chapter pill); badges `digit sum = N` at x 1450, `÷ 11` at x 1760.
