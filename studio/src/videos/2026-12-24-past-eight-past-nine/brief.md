# Build brief: 2026-12-24-past-eight-past-nine
AMC 8-style, question `amc_practice_amc8_counting_template:c1-041` (Level 4). Answer **14** (choice D, index 3). Variant answer **9**.
Nearest by wording `2026-11-29-twos-threes-fives` (NEAR, different maths). Same topic: `2026-12-24-leaves-five-leaves-seven`.
Prompt (verbatim): "How many positive whole numbers less than \(1000\) are \(3\) more than a multiple of \(8\) and \(2\) more than a multiple of \(9\)?"
Choices A-E: 11, 12, 13, 14, 15. The bank has no figure. Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before sol1: no 72, no list of numbers that work, no 11 except in the choice row. The full list of 14 never appears before sol1-count L5: show 11, 83, 155, "...".
- Variant: no 17, 35 or 9 before variant-answer.

## Scenes
- intro: two rule cards, "multiple of 8, + 3" (green) and "multiple of 9, + 2" (violet), over an empty number line.
- question: prompt card; L4 choice row.
- asked: L1 19 = 16 + 3, green tick. L2 19 = 18 + 1, red cross on the violet card.
- try1: countdown 5 s, question visible.
- sol1-first: list 2, 11, 20, ... (violet). L3 2 struck out. L4 11 = 8 + 3 and 11 = 9 + 2, both ticks.
- sol1-step: number line, an arrow from 11. L1 "multiple of 8", L2 "multiple of 9", L3 8 x 9 = 72 on the arrow. L4 the stretch between is greyed.
- sol1-count: hop along the line. L1 11, 83, 155. L2 13 x 72 = 936, 936 + 11 = 947. L3 1019 past a red wall at 1000. L4 "1 + 13" (no sum). L5 14, tick on D.
- sol2: each 9 drawn as a block of 8 plus one loose cube. L1 "9 + 9 + ... + 2". L3 one 9: 1 + 2 = 3 loose cubes. L4 eight loose cubes snap into a full 8.
  L5 row 1, 9, 17, ... L6 110 x 9 + 2 = 992. L7 105 kept, 113 crossed. L8 (105 - 1) / 8 = 13, 13 + 1 = 14.
- traps: the hop row with its ends marked. C drops 947 (L2: 13 arrows). B drops both ends. A ring on the first number, 11. E adds 1019 past the wall.
- variant / try2: two rule cards "multiple of 5, + 2" and "multiple of 7, + 3", "less than 300".
- variant-answer: L1 3, 10, 17, 17 = 15 + 2. L2 5 x 7 = 35. L3 8 x 35 = 280, 280 + 17 = 297. L4 332 past the wall at 300, "1 + 8". L5 9.
- recap: "first number" card, then "jump" card. Sign-off text "Happy jumping!".

## Thumb
Hook "Obey both rules?" (last word red). Figure: the two rule cards "8s + 3" and "9s + 2" with "?" between. No 11, no 72, no hops.

**As built:** composition adapted from `2026-12-24-leaves-five-leaves-seven` (same first-number-and-step pattern), no parent code. Intro: two rule cards over an empty tick line. asked: the cards with 19 = 16 + 3 ✓ and 19 = 18 + 1 ✗ (red card). sol1-first has no L-count list, only 2, 11, 20, "…". sol1-count draws the hops as 14 purple dots on a 0 to 1050 line with a red wall at 1000 and a red 1019 dot. sol2 uses cubes (8 green + 1 amber per nine, +2 violet); 3 loose cubes, then 8 amber cubes turn into a full green 8; the second half is a number list 1, 9, 17 with 110 × 9 = 990, 105 / 113 rows, (105 - 1) / 8 = 13. 992 is not shown (never spoken): the row reads 990 + 2 < 1000, with "one more 9 passes 1000". traps: 14-dot row with per-trap states (947 struck, 13 arcs, both ends struck, ring on 11, wall + 1019). variant: rule cards for 5/+2 and 7/+3; no 35, 9 or 17 before variant-answer. Thumb: "8s + 3" / "?" / "9s + 2".
