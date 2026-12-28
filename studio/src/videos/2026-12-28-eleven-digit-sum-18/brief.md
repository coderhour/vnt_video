# Build brief: 2026-12-28-eleven-digit-sum-18

Question `amc_practice_amc10_number_theory_template:c2-019` (AMC 10, level 5). Answer **C = 2475** (index 2). Variant (four-digit numbers divisible
by 11 with digit sum 10) answer **30**. App-only repeat (`"mp4": "pending"`).
Parent: `2026-11-30-eleven-digit-sum-13` (digit sum 13, answer 271). Reuse its digit strip, sum boxes, tables and dots-and-dividers row.
`narration.json` (57 lines, `caption_digits` + `captions`) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, KaTeX rows >= 56 px ending before x ~ 1880. Badge "AMC 10-style · Level 5".
Both pauses `Countdown seconds={5}` with the question card visible. The bank has no figure.

Prompt (verbatim): "How many six-digit positive integers are divisible by \(11\) and have digits that add up to \(18\)?"
Choices: A \(495\), B \(2025\), C \(2475\), D \(3025\), E \(4950\).

## What differs from the parent
- 18 is even, so the two sums CAN be equal: difference 0, both sums 9. One case, not two. The parent's "12 and 1", "Case 1 / Case 2" are false here.
- So the counts are MULTIPLIED (45 x 55), not added: "job 1" and "job 2", never "case".
- No group can pass 9, so solution 2 has no "ten or more" removal (parent's 91 - 18). The odd places park one dot first instead.
- All four trap stories and the variant are new. Leftovers to look for when copying scenes: 13, 12/1, 66, 73, 91, 198, 271, 913000, "200".

## Not on screen too early
- No odd/even colours, no 9/9 split and no counts before the first pause ends. No 333333 before sol1-split L4.
- 9 as a sum not before sol1-split L3. 45 not before sol1-odd L4, 55 not before sol1-even L2.
- 2475 (outside the choice row) or a tick on C not before sol1-total L3; L2 shows `2250 + 225 = ?`.
- 5 as a sum (variant) not before variant-answer L1; 30 not before L5 (L4 shows `5 x 6 = ?`).

## Digit strip (parent's coordinates)
Six tiles 150 px, gaps 30: centres x = 510, 690, 870, 1050, 1230, 1410, y 360. Place numbers 1-6 above, only from sol1-rule L0. Tag "not 0" under tile 1
from asked L0. Badges `sum = 18` and `÷ 11` at x ~ 1610. Odd places primary `#0cc281`, even places secondary `#7b61ff`, from sol1-rule L1 on.
Parked at scale 0.6, y ~ 150, over the tables. Variant: four tiles, centres x = 690, 870, 1050, 1230.

## Scenes
- **intro**: frame 0 already shows the six "?" tiles and both badges. L1 two neutral buttons "more than 3,000" (x 700) / "fewer than 3,000" (x 1220), y 640.
- **question**: L0 the prompt card. L1 marks "six-digit", "divisible by 11". L2 marks "add up to 18". L3 choices A-E as each is read.
- **asked**: L0 struck red 0 at tile 1, "not 0". L1 `□+□+□+□+□+□ = 18`, "multiple of 11".
- **try1**: pause card, prompt and choices.
- **sol1-rule**: as parent. L0 place numbers. L1 colours, boxes "odd sum" / "even sum". L2 `odd sum - even sum = 0, 11, 22, ...` either way round.
  L3 `10 = 11 - 1`, `100 = 99 + 1`.
- **sol1-split**: L0 `odd + even = 18`. L1 bar of 18 cut into 11 + 7, the 7 as "smaller + smaller", `2 x smaller = 7` struck. L2 bar 0 to 18, 22 off its
  end, then `difference = 0`. L3 bar cut in half, boxes fill 9 and 9. L4 tiles `3 3 3 3 3 3`, `3 + 3 + 3 = 9` green and purple. L5 cards "Job 1: odd
  places" / "Job 2: even places".
- **sol1-odd**: table `first digit | other two add to | ways`. L0 header, `odd places = 9`, first digits 1-9. L1 row `1 | 8 | 9`, chips `0+8` ... `8+0`.
  L2 row `2 | 7 | 8`, chips `0+7` ... `7+0`. L3 rows 3-8 (`6|7, 5|6, 4|5, 3|4, 2|3, 1|2`), then `9 | 0 | 1` with chip `0+0`.
  L4 `9+8+7+6+5+4+3+2+1 = 45`, "Job 1: 45 ways".
- **sol1-even**: L0 the same table in purple, a new column for digit 0 (first even place = place 2). L1 row `0 | 9 | 10`, chips `0+9` ...
  `9+0`. L2 `45 + 10 = 55`, "Job 2: 55 ways".
- **sol1-total**: L0 one green card linked to several purple cards, `45 x 55`. L1 `45 x 50 = 2250`, `45 x 5 = 225`. L2 `2250 + 225 = ?`.
  L3 `= 2475`, C turns green, "fewer than 3,000" lights up, chime at the END of the line.
- **sol2**: L0 `□ + □ + □ = 9`. L1 nine dots, two dividers (groups 2, 4, 3). L2 `9 + 2 = 11` spots. L3 `11 x 10 ÷ 2 = 55` (even places).
  L4 a divider slides to the end: empty group tagged 0; then all nine dots in one group, "9 is a digit". Move divider slot to slot, no tween between slots.
  L5 one dot locked in group 1 ("first digit >= 1"). L6 the other `8 + 2 = 10` spots, `10 x 9 ÷ 2 = 45` (odd places).
  L7 ticks beside 45 and 55; pill "total 9 or less".
- **traps** (red cards, the voiced one at full opacity): L0 A `9 x 55 = 495`. L1 places 3 and 5, first digit 1: `0 8`, `1 7`, ... all differ.
  L2 B `45 x 45 = 2025`, tile 2 with a 0 and a green tick. L3 D `55 x 55 = 3025`. L4 tiles `0 9 9 0 0 0`, the first struck, `99,000` "5 digits".
  L5 E `2475 x 2 = 4950`. L6 boxes 9 and 9 swap places, "same case".
- **variant**: four tiles, badges `sum = 10`, `÷ 11`, the prompt; no choices. **try2**: same card.
- **variant-answer**: L0 colours on places 1, 3 and 2, 4. L1 bar 0 to 10 with 11 off its end, boxes 5 and 5. L2 chips `1+4, 2+3, 3+2, 4+1, 5+0`, `0+5` struck,
  "5 ways". L3 chips `0+5` ... `5+0`, "6 ways". L4 `5 x 6 = ?`. L5 `= 30`, chime at the END.
- **recap**: L0 "11 rule" card splits a total into green and purple. L1 "count each group · first digit not 0 · multiply".
  L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each (B and D are the bank's notes; A and E are "what you'd get if")
A 495 = 9 x 55 · B 2025 = 45 x 45 (zero also banned in place 2) · D 3025 = 55 x 55 (zero allowed in place 1) · E 4950 = 2 x 2475 (swap counted twice).

## Title + Thumb
Picked: "Six Digits, Sum 18, Divisible by 11? | AMC 10 Number Theory" with **"Over or Under 3,000?"** ("3,000?" red).
Runner-up title "Digit Sum 18: How Many Multiples of 11? | AMC 10 Counting" is too close to the AMC 8 video `2026-12-24-nines-adding-to-eighteen`.
Chip "AMC 10 Practice". Figure: six big "?" tiles in one neutral colour, badges `sum = 18` and `÷ 11`. No odd/even colours, no 9s, no choices.

## As built
Scenes follow the plan above. Differences: sol1-odd / sol1-even replace the parent's case scenes (tables only, one pairs row per line); sol1-total shows the green card linked to three purple cards, then the buttons and choice row; trap A (L1) shows places 3 and 5 chips for first digit 1; trap E ends with the two sum boxes swapping; Thumb lines `Over or / Under / 3,000?` over six neutral `?` tiles with `= 18` and `÷ 11`. Reveals of 2475 and 30 are keyed to words.json.
Review changes: question card + choices from intro L1 and in asked; tables are read by "column"; sol2 spots show the dots and dividers (2, 4, 3); see review.md.
