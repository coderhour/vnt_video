# Builder brief: 2026-12-24-ann-ben-two-plans

Question `amc_practice_amc8_arithmetic_template:c2-195` (AMC 8, level 4), NEAR: no parent scenes reused.
Prompt: Ann and Ben work at steady rates. If Ann works alone for \(3\) hours and then Ben works alone for \(6\) hours, the job is done. If Ann works alone for \(5\) hours and then Ben works alone for \(2\) hours, the job is also done. How many hours would they need to do the job working together from the start?
Choices: A 4, B 6, C 7, D 9, E 12.
Answer 4 = A (index 0). Ann alone 6 h, Ben alone 12 h, 1 Ann hour = 2 Ben hours, job = 12 Ben hours. Variant answer 5: 1 Cal hour = 3 Dia hours, job = 20 Dia hours.

## Figure (all new)
A plan = a row of hour tiles, Ann green #0cc281, Ben violet #7b61ff, all tiles the SAME width, with "3 h" / "6 h" braces. Row 1: 3 Ann + 6 Ben. Row 2: 5 Ann + 2 Ben.
Rows end at different places, so end each with a tick "job done"; note "tiles = time, not work". Before the pause no "together" row is drawn and nobody is shown faster.
From sol1-trade on use WORK tiles: a Ben hour = 1 cell (80 px), an Ann hour = 2 cells; the job = a 12-cell bar (960 px).

## Scenes (lines 0-based)
- intro: two plan rows from frame 0, then both workers side by side with "?".
- question: L1 the two workers, "steady rates"; L2 row 1; L3 row 2; L4 "together = ? hours"; L5 choices one by one.
- asked: L0 "= same job =" between the rows; L1 "Ann ? Ben". try1: pause card, 5 s.
- sol1-compare: L0 rows line up on Ann's first three tiles. L1 Ann's two extra tiles lift: +2 h. L2 Ben's four missing tiles as outlines: −4 h. L3 "2 Ann hours = 4 Ben hours". L4 "1 Ann hour = 2 Ben hours".
- sol1-trade: L0 each Ann tile splits into two violet cells. L1 3 tiles → 6 cells, then 6 more. L2 12-cell bar, "12 Ben hours". L3 one hour together = 2 + 1 = 3 cells, a bracket of 3. L4 "12 ÷ 3 = ?" (don't cut the bar yet). L5 bar cuts into 4 groups of 3, reveal 4. L6 badge A. L7 row 2: 5 × 2 + 2 = 12, tick.
- sol2: L1 "Ben alone: 12 h". L2 "Ann alone: 6 h". L3 1/6 and 1/12. L4 2/12 + 1/12 = 3/12 = 1/4. L5 four quarters fill the job, "4 h". L6 tip card.
- traps: L0 B 6 "Ann alone", "< 6 h" arrow. L1 E 12 "Ben alone". L2 D 9 = 3 + 6 under row 1. L3 C 7 = 5 + 2 under row 2. L4 one-at-a-time vs side-by-side icons.
- variant / try2: rows 2 Cal + 14 Dia, 4 Cal + 8 Dia, equal tiles. variant-sol: L0 +2 / −6, "1 Cal hour = 3 Dia hours". L1 6 + 14 = 20. L2 3 + 1 = 4, "20 ÷ 4 = ?". L3 reveal 5.
- recap: the two rows and the unit bar; SignOff on L2 "Until next time!".

## Must not be on screen early
"1 Ann = 2 Ben" before sol1-compare L4; 12 as the job before sol1-trade L2; 4 as the time together (or 4 groups, or badge A) before sol1-trade L5; variant 5 before variant-sol L3.

## Traps (all from choice_notes)
B 6: Ann alone. C 7: hours of plan 2. D 9: hours of plan 1. E 12: Ben alone.

## Thumb
Hook "Both at Once?" Figure: the two equal-tile plan rows and a third row "?" with both icons. No 4, no 12, no 1 = 2 trade.
