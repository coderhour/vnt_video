# Build brief: 2026-12-24-squares-or-tens

Question `amc_practice_amc8_counting_template:c1-428` (AMC 8, Level 4). **Answer: 128 (index 2, choice C).** Variant answer: 90 (1 to 500, squares or multiples of 7).
Parent: NEAR 2026-12-14-six-or-ten-sieve (same topic, two circles; different groups and no kicked-out group; new scenes).

Prompt (verbatim): "How many whole numbers from \(1\) to \(1000\) are perfect squares or multiples of \(10\) (or both)?"
Choices A-E, in order: 100, 125, 128, 131, 872.

## Global rules
- Card with the full question and the A-E choice row on screen from `question`; chip "AMC 8-style". Line numbers are 1-based in each scene (`at()` is 0-indexed).
- Numbers at least 48 px, KaTeX rows at least 56 px. Teal #0cc281 main, violet #7b61ff second, red #ef4343 traps, green #21c45d correct.
- New numbers appear with the line that says them. Pause cards: `<Countdown seconds={5}>`. Trap scene: one red card per line. Sign-off: `<SignOff>` on the last recap line.
- No measured figure, so nothing can be used as a ruler.

## Scenes
- intro: a club door with two signs, "perfect squares" and "multiples of 10". question: card.
- asked: L1 49 = 7 × 7 walks in, 70 = 7 × 10 walks in. L2 100 = 10 × 10 with both badges, "1 number".
- sol1-squares: L1 1, 4, 9, ... L2 "31 × 31 = 961" check, "32 × 32 = 1024" cross. L3 left Venn circle labelled "squares: 31".
- sol1-tens: L1 10, 20, 30, ..., 1000. L2 "1000 = 100 × 10", right circle "multiples of 10: 100".
- sol1-both: L1 middle of the Venn glows. L2 a row of last digits 1-9 above the last digits of their squares 1, 4, 9, 6, 5, 6, 9, 4, 1. L3 10, 20, 30. L4 100, 400, 900 drop into the middle, "3".
- sol1-answer: L1 "31 + 100 - 3 =" empty box. L2 the box fills 128, choice C gets the check.
- sol2-piles: two separate stacks. L2 pile 1 "100", with 100, 400, 900 visible inside. L3 the numbers 1-31 with 10, 20, 30 crossed out. L4 pile 2 "28". L5 "100 + 28 = 128". L6 "Use it when" chip.
- traps: A 100 (tens only, 49 left outside); D "31 + 100 = 131" (middle counted twice); B "131 - 6 = 125" (middle removed twice); E "1000 - 128 = 872" (the outsiders).
- variant / try2: card with the variant only. variant-answer: L1 "22 × 22 = 484", "23 × 23 = 529" cross; L2 "7 × 71 = 497"; L3 7, 14, 21 to 49, 196, 441; L4 "22 + 71 - 3 =" empty box; 90 only on L5.
- recap: Venn with "add, then subtract the middle once"; last line shows a plain clock face, minute hand #0cc281, hour hand #7b61ff, no numbers highlighted.

## Not on screen before
the Venn diagram before sol1-squares; 31 before sol1-squares L3; 100, 400, 900 as a group before sol1-both L4; 128 before sol1-answer L2; 28 before sol2-piles L4; 90 before variant-answer L5.

## Thumb
Chip "AMC 8 Practice"; hook "Who Gets In?" with a club door and the tiles 49, 70 and 85 waiting outside (no circles, no counts). No answer, no choice row.
Title: Squares or Multiples of 10 Up to 1000 | AMC 8 Counting
