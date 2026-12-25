# Build brief: 2026-12-24-three-rising-digits-nine

Question `amc_practice_amc8_mock_test_template:c2-130` (AMC 8, Level 4). **Answer: 10 (index 2, choice C).** Variant answer: 11 (three rising digits, digit sum a multiple of 8).
Parent: TWIN of 2026-11-18-multiples-9-increasing (four digits there, three here). 2026-12-01-sofia-climbing-digits has this very question as its variant: space them apart when publishing.

Prompt (verbatim): "A three-digit number has three different digits that increase from left to right, like \(258\). How many such numbers are multiples of \(9\)?"
Choices A-E, in order: 7, 9, 10, 12, 13.

## Global rules
- Card with the full question and the A-E choice row on screen from `question`; chip "AMC 8-style". Line numbers are 1-based in each scene (`at()` is 0-indexed).
- Numbers at least 48 px, KaTeX rows at least 56 px. Teal #0cc281 main, violet #7b61ff second, red #ef4343 traps, green #21c45d correct.
- New numbers appear with the line that says them. Pause cards: `<Countdown seconds={5}>`. Trap scene: one red card per line. Sign-off: `<SignOff>` on the last recap line.
- No measured figure, so nothing can be used as a ruler.

## Scenes
Reuse the parent's scenes with THREE digit tiles in place of four.
- intro: tiles 2, 5, 8 as rising steps, "÷ 9?" note. question: card. asked (parent's asked): L1 no repeats, no zero; L2 digit-sum rule.
- sets (parent `sets`): L1 loose tiles 8, 1, 4; L2 they sort to 1 4 8, "1 set, 1 number"; L3 "1 + 2 + 3 = 6", "7 + 8 + 9 = 24"; L4 a line 6 to 24 with 9 and 18 marked.
- list9 (parent `list18` table): biggest digit 6: 126; 5: 135; 4: 234. L3 "7 + 1 + 2" past 9, "1 + 2 + 3 = 6" too small, "3 sets".
- list18 (parent `list18` table): 9: 189, 279, 369, 459; 8: 378, 468 (288 and 558 crossed out); 7: 567; 6: "6 + 5 + 4 = 15" cross. L5 "4 + 2 + 1 = 7". L6 "3 + 7 =" empty box. L7 the box fills 10, choice C gets the check.
- bottom (parent `bottom`): bar staircase 1, 2, 3; add 3 blocks: (0,0,3) 126, (0,1,2) 135, (1,1,1) 234.
- top (parent `top`): staircase 7, 8, 9; take 6 blocks. L2 (4,1,1) leaves 378. L3 splits by row: 6: 189; 5+1: 279; 4+2: 369; 3+3: 459; 4+1+1: 378; 3+2+1: 468; 2+2+2: 567. L4 "7 + 3 = 10".
- traps, in spoken order: A 7 (sum 18 only); B 9 (one set missed, 378 as the example); E "10 + 3 = 13" (288, 477, 558 have a repeat); D "10 + 2 = 12" (no slip behind it: the list is complete, so no two extra sets exist).
- variant / try2: card with the variant only. variant-answer: L1 a line 6 to 24 with 8, 16, 24; L2 125, 134, then 789; L3 169, 259, 349, then 178, 268, 358; L4 367, 457, "6 + 5 + 4 = 15" cross, "8 sets"; L5 "2 + 1 + 8 =" empty box; 11 only on L6.
- recap (parent `recap` idea line): "One set, one number."

## Not on screen before
9 and 18 as sums before sets L4; any solution list before list9; 10 as a count before list18 L7; 8, 16, 24 before variant-answer L1; 11 as a count before variant-answer L6. 148 (sum 13) is only an example, not a multiple of 9.

## Thumb
Chip "AMC 8 Practice"; hook "Going Up?" with three rising stair blocks showing ? < ? < ? and a "÷ 9" tag. Do not reuse the parent's thumb digits, and show none of the ten numbers. No answer, no choice row.
Title: 3 Rising Digits, a Multiple of 9 | AMC 8 Number Theory
