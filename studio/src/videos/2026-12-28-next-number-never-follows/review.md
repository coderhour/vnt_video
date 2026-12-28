# Review: 2026-12-28-next-number-never-follows

Own answer 309 = C (recurrence 1, 3, 11, 53, 309; also inclusion-exclusion); variant 426. verify.py passes; every number on screen is right.

1. MUST, variant-answer L1-L3: the "3 links" chip stayed up while 1 or 2 links were forced. Name the step instead.
2. MUST, all glued tiles: "34", "345", "123456" read as one number. Space the digits.
3. MUST, sol1-overlap L0 / sol1-more L0: neighbouring underlines merged or crossed, so 2 links looked like 1. One segment per link.
4. MUST, asked: question and choices missing. Add both.
5. MUST, sol1-glue L2: a swapping tile brushed the "5! = 120" row. Lower the row.
6. MUST, sol2-erase L1: the lifted 6 touched the title, and the row was no longer an ordering of 1 to 6. End the title at "erase".
7. MUST, sol2-erase L3: "1-5 -> 5 rows of 6" was unclear, chip still said 6 spots. Reword; "5 spots left".
8. MUST, sol1-overlap L1: the ten pair chips touched. More spacing.
9. MUST, variant-answer: the "subtract" chip reached x ~ 1890 while popping. Move left.
10. NICE, choice rows and link chips off centre, "120" not under its chip; equation parts off the baseline; trap labels too high; recap tile far from "= 1 tile".
11. NICE, sol1-overlap L0: "x2" alone was vague; "subtracted x2".
12. NICE, caption "four-/link sets" breaks at the hyphen.

## Fixed
1. Chips now read "3 links", "force 1 link: 3 choices", "force 2 links: 3 choices", "force all 3 links".
2. Digits spaced inside every glued tile.
3. Underlines run mid-tile to mid-tile, one per link.
4. Question card and choices added to `asked`.
5. "5! = 120" row moved down, clear of the swapping tiles.
6. Title ends when the 6 is erased.
7. "1 good row of 1 to 5 / gives 5 good rows of 1 to 6"; chip changes to "5 spots left".
8. Pair chips spaced out.
9. Sign chips moved left; right edge stays under x 1800.
10. Rows centred, baselines aligned, trap labels level with their equations, recap group tightened.
11. Chip reads "subtracted x2".
12. Left: only a hyphen break, two lines, no wording change needed.
