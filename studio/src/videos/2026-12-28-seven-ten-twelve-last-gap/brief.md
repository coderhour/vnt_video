# Build brief: 2026-12-28-seven-ten-twelve-last-gap

Question `amc_practice_amc10_number_theory_template:c2-016` (level 4). Answer **C = 25** (index 2). Variant (5a + 8b + 9c) answer **12**.
Parent: `2026-12-01-six-ten-fifteen-gaps`. `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line. The bank has no figure. Sign-off text "You have got this!".

Prompt (verbatim): "What is the largest positive integer that cannot be written as \(7a+10b+12c\) with \(a\), \(b\), \(c\) nonnegative integers?"
Choices: A \(18\), B \(23\), C \(25\), D \(29\), E \(53\).

## What differs from the parent
- Blocks 7 / 10 / 12, not 6 / 10 / 15. Table is **7 wide, 1..35** (5 rows), not 6 wide, 1..36.
- Asked for the **largest** gap, not how many: no count badges, no "0 + 1 + ... = 15" row (there happen to be 15 gaps here too: never show a count).
- Totals of 10s and 12s have one repeat column: 24 lands under 3, which 10 already started. It is NOT a starter cell.
- Solution 2 is new (seven in a row, then test 25). The parent's forced blocks, starters 59 and pairs are not true here: delete those scenes.
- `sol1-count` is now `sol1-answer`. Traps and variant (rows of five) are new. The parent's `can()` default parts, `BLOCK` keys, `Tile` type and grids must all change.

## Main figure: the 7-wide table (intro, sol1, sol2, traps, thumb, recap)
Grid x0 150, y0 250, cell 96, 7 columns, 35 numbers: x 150..822, y 250..730. Cell of n: column (n-1) % 7, row floor((n-1) / 7).
Column labels "under 1" ... "under 7" above row 1. Right panel x 900..1860.
Colours: buildable = green tint, gap = neutral grey, starter = primary outline + bold. Blocks: 7 violet, 10 primary, 12 amber.
Starters: 7 (col 7, row 1), 10 (col 3, row 2), 12 (col 5, row 2), 20 (col 6, row 3), 22 (col 1, row 4), 30 (col 2, row 5), 32 (col 4, row 5).
Gaps: col 1: 1, 8, 15 | col 2: 2, 9, 16, 23 | col 3: 3 | col 4: 4, 11, 18, 25 | col 5: 5 | col 6: 6, 13 | col 7: none.

## Not on screen too early
- No grey/green pattern before sol1-fill. In sol1-grid the cascade demo uses column 3 only from 10 down (10, 17, 24, 31).
- sol1-fill L7 greys 4, 11, 18, 25 alike: no ring, no emphasis on 25, no tick on C before sol1-answer L2.
- 12 as the variant's answer not before variant-answer L3 (cell 12 may turn plain grey at L2).

## Scenes
- **intro** L0: from frame 0 block tiles 7, 10, 12 and the empty table (plain cells); at "biggest one they miss" a big "?" chip.
- **question**: L0 name line. L1 blocks slide aside. L2 the full question card (KaTeX, verbatim prompt), up by ~8-10 s. L3 "a, b, c = 0, 1, 2, ..." underlined. L4 choices as read.
- **asked**: L0 tiles named. L1 "x0, x1, x2, ..." under each. L2 `7 + 10 = 17`, `12 + 12 = 24` with green ticks. L3 `11` with a red cross, then Mark on "largest".
- **try1**: pause card, question visible.
- **sol1-tens**: L1 list 0, 10, 12, 20, 22, 24, 30, 32, ... word by word. L2 under 22 `10 + 12`, under 32 `10 + 10 + 12`.
- **sol1-grid**: L0 table fills row by row. L1 arrow "+7" from 10 to 17. L2 cascade 10 -> 17 -> 24 -> 31. L3 `27 = 7 + 20` (27 and 20 both in column 6); small note "same column = same remainder by 7".
- **sol1-fill**, one column per line: L0 col 7 all green. L1 10 starter, 17/24/31 green, 3 grey. L2 12 starter, 19/26/33 green, 5 grey. L3 20 starter, 27/34 green, 6, 13 grey.
  L4 22 starter, 29 green, 1, 8, 15 grey. L5 pulse 24 (already green, col 3), right panel: 24 struck through softly, "column already started". L6 30 starter, 2, 9, 16, 23 grey.
  L7 travel down column 4 to 32 (starter), 4, 11, 18, 25 turn grey behind it.
- **sol1-answer**: L0 a small up arrow "-7" from every starter 10, 12, 20, 22, 30 to the gap above it (3, 5, 13, 15, 23); leave column 4 for L1-L2. L1 ring 32. L2 `32 - 7 = 25`, ring 25, Answer "C 25".
- **sol2-run**: L0-L1 a number strip of seven blank slots, then "+7" copies it to the right, twice. L2 "7 in a row -> all bigger numbers work". L3 slots become 26..32.
  L4-L7 one row per number as spoken: `26 = 7+7+12`, `27 = 7+10+10`, `28 = 7+7+7+7`, `29 = 7+10+12`, `30 = 10+10+10`, `31 = 7+12+12`, `32 = 10+10+12`, each with a green tick (block tiles or coloured terms).
- **sol2-test**: L0 "26, 27, 28, ..." green, 25 with "?". Table with columns "twelves" and "left after 0, 1, 2 tens": L1 row 0: `25, 15, 5`. L2 row 1: `13, 3`, then row 2: `1` (three tens or three twelves already pass 25).
  L3 each leftover gets a red cross, "7, 14, 21: none match". L4 Answer "C 25" (chime). L5 small chip "choices to test? use this way".
- **traps** (red cards): L0 B `23`: the table's 23 and 25 both grey, 25 is bigger. L1 A `32 - 7 - 7 = 18`, 18 sits right above 25. L2 D `7 + 10 + 12 = 29`, then a green tick "can be built".
  L3 E `7a + 10b only -> 53`. L4 `7·3 + 10·2 + 12 = 53` with a green tick.
- **variant**: card "What is the largest positive integer that cannot be written as \(5a+8b+9c\)?" (a, b, c nonnegative integers). **try2**: pause card, variant visible.
- **variant-answer**: table 1..20 in rows of five (4 rows; x0 150, y0 270, cell 110: x 150..700, y 270..710). L0 list 0, 8, 9, 16, 17, ...
  L1 starters: 5 (col 5, for the total 0), 8 (col 3, row 2), 9 (col 4, row 2), 16 (col 1, row 4), 17 (col 2, row 4); below them green. L2 ring 17; gaps grey: 1, 6, 11 | 2, 7, 12 | 3 | 4. L3 `17 - 5 = 12`, answer chip 12.
- **recap**: L0 mini table, columns switching on. L1 ring on the last starter and an arrow one step up. L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 18: takes two sevens from 32 · B 23: second largest gap · D 29: one of each block, so buildable · E 53: `7·10 - 7 - 10`, forgets the 12s.

## Thumb
Chip "AMC 10 Practice", hook **"Find the Last Gap"** ("Gap" red). Figure: block tiles 7 / 10 / 12 beside the plain 7-wide table with a few "?" cells
(put the "?" on 3, 8, 16, 19, 30: not on 25). No green/grey pattern, no 32, no ring.

## As built
Scenes follow the plan. Differences: choices are 52 px chips (own `ChoiceRow`); sol1-fill panel rows read `under k -> first number` + gaps; sol2-run shows three stacked strips with a +7 label between them; sol2-test is a twelves x tens grid of leftovers; the Answer circle shows `C` with `25` beside it. After review: trap cards x 850..1850; column under 4 turns grey in one go with its gap list; results after `=` appear with their word; try2 shows the question plus the rows-of-five hint.
