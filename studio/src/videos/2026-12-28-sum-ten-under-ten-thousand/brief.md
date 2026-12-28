# Build brief: 2026-12-28-sum-ten-under-ten-thousand

Question `amc_practice_amc10_number_theory_template:c4-050` (level 5). Answer **B = 36** (index 1). Variant (digit sum 11) answer **16**.
Parent: `2026-11-30-eleven-digit-sum-13` (six digits, sum 13, answer 271). App only: `"mp4": "pending"`.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many positive integers less than \(10000\) have digits that add up to \(10\) and are divisible by \(11\)?"
Choices: A \(30\), B \(36\), C \(42\), D \(45\), E \(66\).

## What differs from the parent
- Any length up to four digits, so numbers are padded to **four** tiles; a zero in tile 1 is ALLOWED (parent: "not 0"). Drop the parent's "not 0" tag.
- The difference is **0** (parent: 11), so there is one split, 5 and 5, not two cases. No 12, 1, 13, 66 table or 73 anywhere.
- Pairs in a 6 x 6 grid replace the triples tables. Solution 2 sorts by length (parent: dots and dividers; not used here).
- The variant is digit sum 11, where the difference becomes 11.

## Shared visual: four tiles
150 px tiles, 30 px gaps, centres x = 690, 870, 1050, 1230 (strip 615-1305), y 300. Place numbers 1-4 above, only from sol1-rule L2.
Odd places (1, 3) primary `#0cc281`, even places (2, 4) secondary `#7b61ff`, only from sol1-rule L3. Padding zeros are grey. Badges `sum = 10`, `÷ 11` at x ~ 1500.
The grid: 6 columns x 6 rows, cells 150 x 72; columns start x = 700, rows start y = 250 (ends x 1600, y 682). Row heads (odd pairs, green) at x ~ 610,
column heads (even pairs, purple) at y ~ 210. Tiles and badges move out of the way (scale 0.5, left panel x < 500) while the grid is up.
The number in row (a, c), column (b, d) is a b c d: row 1,4 and column 2,3 is 1243, NOT 1423. Cell text can be small grey except the voiced box, which is >= 48 px in a callout.

## Not on screen too early
- Before sol1-rule: no odd/even colours, no padded zeros, no 55, no lengths ("four-digit"), no 5 + 5.
- "5 and 5" not before sol1-split L2. The grid not before sol1-pairs L4. 36 or a tick on B not before sol1-total L1 (L0 shows `6 x 6 =`). Only the choice chips show 36 earlier.
- Variant: 11 and 0 as sums not before variant-answer L1; 8 not before L2; 16 not before L6 (L5 shows `8 + 8 =`). The variant card shows no choices.

## Scenes
- **intro**: L0 tiles `2 3 3 2` from frame 0; `sum = 10` and `÷ 11` pop as said. L1 "below 10,000" pill and an empty counter `?`.
- **question**: full prompt card from L0. L1 marks "less than 10000", L2 "add up to 10" and "divisible by 11". L3 choice chips as read.
- **asked**: L0 a number line `1, 2, 3, ...` that runs off to the right, with an open end at 10,000. L1 rows "digits add to 10" and "multiple of 11".
- **sol1-rule**: L0 four empty tiles, grey zeros drop in from the left. L1 tiles `0 0 5 5`, "55 = 0055". L2 places 1-4. L3 colours, two sum boxes "odd sum", "even sum".
  L4 card `odd sum - even sum: 0, 11, 22, ...` ("difference", either order). L5 rows `10 = 11 - 1`, `100 = 99 + 1`.
- **sol1-split**: L0 `odd + even = 10`. L1 bar from 0 to 10, 11 past its end and crossed, `difference = 0`. L2 boxes fill `5` and `5`.
  L3 tiles `2 3 3 2`. L4 `2 + 3 = 5` green (places 1, 3), `3 + 2 = 5` purple (places 2, 4).
- **sol1-pairs**: L0 `place 1 + place 3 = 5`. L1 six green pairs one by one, "6 ways". L2 pair 0, 5 pulses, a grey 0 in tile 1.
  L3 six purple pairs, "6 ways". L4 pairs become row heads and column heads, empty grid. L5 row 1,4 and column 2,3 light up, callout `1243`.
  L6 the other boxes fill row by row; no total.
- **sol1-total**: L0 `6 x 6 =`. L1 `36`, tick on B, the intro counter shows 36.
- **sol2**: L0 four bins "1 digit" to "4 digits". L1 `odd sum = 5`, `even sum = 5`. L2 bin 1: `0`. L3 bin 2: tiles `5 5`, count 1.
  L4 bin 3: tiles `_ 5 _`, `_ + _ = 5` on the outer two. L5 `154, 253, 352, 451, 550`, count 5. L6 bin 4: places 1 and 3, the pairs `1,4 2,3 3,2 4,1 5,0`, `0,5` crossed, "5 ways".
  L7 "6 ways", `5 x 6 = 30`. L8 `1 + 5 + 30 = 36`. L9 pill "one exact length".
  Colour by role: in bin 3 the outer digits are one group (green or purple, but both the same) and the middle is the other.
- **traps** (red cards): L0 A `5 x 6 = 30`, 55 left outside. L1 C `36 + 6 = 42`. L2 the grid's top row (`0055 ... 0550`) glows: already counted. L3 D `36 + 9 = 45`.
  L4 tiles `9 0 1 0`: `9 + 1 = 10`, `0 + 0 = 0`, difference 10, crossed. L5 E `36 + 30 = 66`.
- **variant**: full card: "How many positive integers less than 10000 have digits that add up to 11 and are divisible by 11?" L0 marks 11 (was 10), L1 the rest.
- **variant-answer**: L0 "difference 0" crossed. L1 `odd + even = 11`, difference 11, boxes 11 and 0. L2 eight pairs `2,9 ... 9,2`. L3 tiles `2 0 9 0`, "8 numbers".
  L4 tiles `0 2 0 9`, "8 more". L5 `8 + 8 =`. L6 `16`.
- **recap**: L0 two sum boxes under the tiles. L1 "ways x ways" and grey zeros in front. L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 30: four-digit numbers only · C 42: 36 + the 6 short numbers again · D 45: 36 + 9 pairs from an odd sum of 10 and an even sum of 0 (difference 10, not a multiple of 11) · E 66: 36 + the 30 four-digit numbers again.

## Title + thumb pairs (picked: 1)
1. **"2332 Passes Two Tests. How Many Do? | AMC 10 Divisibility"** / **"Find Them All"**
2. "Can You Find Every Number Like 2332? | AMC 10 Number Theory" / "Two Rules"
3. "Sum 10, Below 10,000, Divisible by 11 | AMC 10 Counting" / "How Many?"
4. "It Looks Easy: Multiples of 11, Digit Sum 10 | AMC 10" / "Count Again?"
5. "How Many Multiples of 11 Have Digit Sum 10? | AMC 10" / "Find Them All"
Pick 1 over 2: it raises a question at once (which tests?), and the description carries the search words.

## Thumb
Chip "AMC 10 Practice", hook **"Find Them All"** ("All" red). Figure: tiles `2 3 3 2`, one neutral colour, badges `sum = 10` and `÷ 11`. No 5 + 5, no grid, no padded zeros, no choice row.

## As built (differences from the plan above)
- Question scene: the choice chips fade in together at scene frame ~226 (before frame 240), each underlined as it is read; the card is up from frame 18.
- `asked` and both pause cards show the question card, the choices (not on the variant) and the four tiles; `asked` adds the 1, 2, 3, ... line with the open end at 10000.
- sol1-split: the 0-10 bar uses 70 px per unit; the `difference = 0` pill sits above it. sol1-pairs: tiles + badges slide to the left panel (scale 0.5) when the grid appears.
- sol2: bins are 420 px wide (x 75, 525, 975, 1425); bins 3 and 4 list their numbers / pairs in two columns, the `5 x 6 = 30` and `1 + 5 + 30 = 36` rows sit under the bins at y 750.
- traps: C's card runs through L2 (the six short numbers get grey zeros in front and turn green: "already in our grid"); D's card runs through L4 (tiles 9 0 1 0).
- Thumb: tiles 2 3 3 2 in one neutral colour, `sum = 10` and `÷ 11` badges, hook "Find Them / All".

## After the review (replaces the plan where they differ)
- intro L1: tiles move up and the question card + choices come up (by frame ~230) instead of the pill and counter; the question scene starts with them on screen.
- sol1-pairs: the left tiles show 1 2 4 3 while the grid is up. sol2: `5 x 6 = 30` stays beside `1 + 5 + 30 = 36`.
- Trap D: `difference = 10` is not struck, it says "not 0, 11, 22, ...". Variant answer: two pills "11 and 0: 8 numbers", "0 and 11: 8 more" above `8 + 8 = 16`.
