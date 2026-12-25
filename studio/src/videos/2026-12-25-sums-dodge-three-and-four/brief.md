# Builder brief: 2026-12-25-sums-dodge-three-and-four

Question `amc_practice_amc10_number_theory_template:c2-070` (AMC 10, level 4). Answer **12 (choice D)**. Variant answer **20**.

Prompt: What is the largest number of elements in a set \(S\) of integers from \(1\) to \(100\) such that the sum of any two different elements of \(S\) is divisible by neither \(3\) nor \(4\)?

Choices: A 9, B 10, C 11, D 12, E 17. Core trick: sort by remainder mod 3 and mod 4 (mod 12); one main class (1, 13, ..., 97: 9 numbers) plus three lone numbers (9, 4, 10).
Hook pattern: **surprise** (as assigned; "can't even take twenty" is true, the maximum is 12, and it reveals no choice). Contract: `narration.json` + `verify.py`.
Related, not a duplicate: `2026-12-15-no-pair-sums-to-five` (COUNTS subsets for one divisor). Don't copy its remainder boxes; use the table and the clock below.
Line numbers are 0-based (L0 = first line).

## Global figures
Colours: main group green #0cc281; loners purple #7b61ff; failed sum red #ef4343 with a cross; passed sum success green with a check. Never colour alone: always the check or cross too.

- **Grid10** (intro, question, asked): 1-100 in 10 x 10, cells 62 px, top-left (90, 180), spans x 90-710, y 180-800. Numbers 26 px are only texture; any number that is spoken is enlarged as a ball at >= 48 px.
- **Table12** (solution 1, from sol1-group L3): 12 columns, 9 rows, cells 76 x 68, top-left (80, 170), spans x 80-992, y 170-782. Row 1 = 1..12, row 9 = 97..100 (only 4 cells).
  Column k = remainder k for 12, the last column = remainder 0. The main group 1, 13, 25, 37, 49, 61, 73, 85, 97 is the whole first column. 9, 4 and 10 are in the top row.
- **Clock** (solution 2): centre (480, 480), spot ring radius 280, spot k at angle 30k degrees clockwise from the top (0 on top, 3 right, 6 bottom, 9 left), spot discs r = 44, digits 48 px.
  Coordinates (k: x, y): 0: 480,200 | 1: 620,238 | 2: 722,340 | 3: 760,480 | 4: 722,620 | 5: 620,722 | 6: 480,760 | 7: 340,722 | 8: 238,620 | 9: 200,480 | 10: 238,340 | 11: 340,238.
  No clock hands (they would suggest time). Label "remainder for 12" in the centre.
- Right panel x 1050-1860 for maths (KaTeX >= 48 px). Stage above y = 860.

## Never show X before Y
- 12 as the size of the set: not before sol1-group L5, and there only as "at most 12". "12 numbers" as the answer / choice D highlighted: not before sol1-build L7 (it is a plain chip in the choice row).
- Table12 or any 12-wide layout: not before sol1-group L3. Column 1 highlighted: not before sol1-group L3. Main group count 9: not before L4.
- Loners 9, 4, 10: each appears on its own line (sol1-build L2, L3, L4). Before that the three loner slots show "?".
- In intro / question / asked never highlight 1, 4, 9, 10, 13, ... The only example numbers are 2, 5 and 6.
- Big spots 1, 5, 7, 11: not before sol2-clock L3. Variant's 20: not before variant-ans L4.

## Scenes
- **intro** (frame 0 = Grid10 complete). L0: a "20 numbers?" tag beside the grid gets a red cross on "can't". Do not light any set of cells. L1: two pills "÷3 ✗" and "÷4 ✗" drop in. Whole scene <= 8 s.
- **question**: full prompt card at once (right), Grid10 left. L0 Mark sweep "1 to 100". L1 sweep "sum of any two different elements" and "neither 3 nor 4". L2 sweep "largest number of elements". L3 choice chips A-E as read. L4 name line, no new visual.
- **asked**: balls 2, 5, 6. L0 `2+5=7`, tags "÷3? no", "÷4? no", check. L1 `2+6=8`, tag "8 = 4 × 2", cross. L2 goal pill "Biggest set where every pair passes".
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-three**: three bins labelled "remainder 0 / 1 / 2 (for 3)", samples 3 6 9 ... | 1 4 7 ... | 2 5 8 ...
  L0 bins fill. L1 `3+6=9` cross; bin 0 gets a padlock "at most 1". L2 `4+5=9` as `(3+1)+(3+2)`, with `1+2=3` glowing; clash line between bins 1 and 2. L3 "at most one multiple of 3 + everyone else in ONE bin".
- **sol1-four**: four bins "remainder 0 / 1 / 2 / 3 (for 4)", samples 4 8 12 | 1 5 9 | 2 6 10 | 3 7 11.
  L0 `4+8=12` cross, bin 0 padlock "at most 1". L1 `2+6=8` cross with `2+2=4`; bin 2 padlock "at most 1". L2 `1+3=4` cross; clash line between bins 1 and 3.
- **sol1-group**: L0 three purple slots "multiple of 3: ?", "multiple of 4: ?", "remainder 2 for 4: ?", then a big green box "main group". L1 two tags on the box: "same remainder for 3", "same remainder for 4".
  L2 "difference: multiple of 3 and of 4 → multiple of 12" (small note: "3 and 4 share no factor"). L3 Table12 appears; a marker hops down column 1: 1, 13, 25, ..., 97, lighting each cell.
  L4 "9 numbers"; then `9\times12=108` jump arrow running past the bottom of the table, note "1 to 100 is only 99 apart". L5 `\le 9 + \le 3` written as "at most 9 + at most 3 = at most 12".
- **sol1-build**: Table12 stays, column 1 green, three "?" slots on the right.
  L0 slots pulse. L1 `13=1+12`, `25=1+12+12`, note "12 = 3 × 4: remainders stay the same". L2 9 lights purple, `9+1=10` check, slot 1 = 9. L3 4 lights, `4+1=5` check, slot 2 = 4.
  L4 10 lights, `10=4+4+2`, `10+1=11` check, slot 3 = 10. L5 `9+4=13`, `4+10=14`, `9+10=19`, a check each. L6 `1+13=14`: "14 = 3 × 4 + 2" and "14 = 4 × 3 + 2", check.
  L7 the full set {1, 13, 25, 37, 49, 61, 73, 85, 97, 4, 9, 10} in two rows, `9+3=12`, choice D green, chime at END (**the aha beat**).
- **sol2-clock**: L0 clock draws. L1 balls 1, 13, 25 slide onto spot 1 one by one, with 13 and 25 travelling once and twice around the ring. L2 beside the clock, a doubled-spot table: `r` and `2r`: 0→0, 1→2, 2→4, 3→6, 4→8, 5→10, 6→12, 7→14, 8→16, 9→18, 10→20, 11→22;
  L3 the doubles 2, 10, 14, 22 get checks, all others get crosses; spots 1, 5, 7, 11 grow (r = 56), the others shrink a little and get "at most 1". Also show why: "spot 2: 2 + 14 = 16 ✗" (one example is enough).
  L4 six rows: `1+5=6`, `1+7=8`, `1+11=12`, `5+7=12`, `5+11=16`, `7+11=18`, each with a cross; matching clash lines between the four spots.
- **sol2-fit**: L0 counts on the big spots: 1 → 9, 5 → 8, 7 → 8, 11 → 8; spot 1 selected. L1 spots 0, 4, 6, 9, 10 light with sums `1+0=1`, `1+4=5`, `1+6=7`, `1+9=10`, `1+10=11`; the other spots fade.
  L2 bracket around 0, 6, 9: "multiples of 3: just one". L3 choose 9, then 4 and 10; `9+4=13`, `9+10=19`, `4+10=14` with checks; `9+3=12`.
  L4 "spot 5, 7 or 11: 8 + 3 = 11"; small note "loners: one multiple of 3, one multiple of 4, one with remainder 2 for 4" and a second note "no big spot at all: at most 3". L5 two cards: "1: prove a limit" / "2: find the numbers".
- **traps** (red cards, working on each): L0 A: `9+0=9`, "loners forgotten". L1 B: `9+1=10`. L2 C: `9+2=11` and `8+3=11 (spot 5)`. L3 E: `9+8=17`, clock with spots 1 and 5 lit. L4 `1+5=6=3\times2`, cross.
- **variant**: question card "Pick whole numbers from 1 to 50. No two different numbers in the set may add up to a multiple of 6. Largest number of elements?" with three example sums only: `5+7=12` cross, `4+8=12` cross, `5+8=13` check.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-ans**: ring of six spots 0-5 (0 on top, clockwise, 60 degrees apart). L0 spots 0 and 3 padlocked: `6+12=18` cross, `3+9=12` cross. L1 clash lines 1-5 and 2-4: `1+5=6`, `2+4=6`.
  L2 counts: 1 → 9 (1, 7, ..., 49), 5 → 8 (5, 11, ..., 47), 2 → 9 (2, 8, ..., 50), 4 → 8 (4, 10, ..., 46). Larger one of each pair turns green. L3 `1+2=3` check; small rows `1+1=2`, `2+2=4` check (same-group pairs).
  L4 loners 6 and 3 join: remainder sums `0+1=1`, `0+2=2`, `0+3=3`, `3+1=4`, `3+2=5`, all checks; `9+9+1+1=20`, chime at END.
- **recap**: L0 icons "many" (a stack) and "only one" (padlock). L1 the final set of 12 from sol1-build, main group green and loners purple. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Can 17 Fit?"** (lines "Can", "17 Fit?"; 17 in red). Figure: four big number balls at the corners of a square, 2 top left, 3 top right, 7 bottom right, 6 bottom left, r = 80, square side 330,
all six pairs joined by thick lines: green for 2-3 (5), 3-7 (10), 6-7 (13); red for 2-6 (8), 2-7 (9), 3-6 (9). A red cross on each red line, off-centre on the two diagonals so they don't pile up. No sums, no 12.

## Title / thumb pairs considered
1. **"No Sum Divisible by 3 or 4! | AMC 10 Number Theory" + "Can 17 Fit?"** (chosen)
2. "1 to 100, but No Bad Pairs | AMC 10 Number Theory" + "Only 17?"
3. "Every Sum Dodges 3 and 4 | AMC 10 Number Theory" + "How Many Fit?"
4. "Why Can't You Pick 20 Numbers? | AMC 10 Number Theory" + "Bad Pairs!"
5. "The Pickiest Set From 1 to 100 | AMC 10 Number Theory" + "Who Gets In?"
#1 beats #3: "divisible by 3" is what people search for, and the thumb names the trap (choice E) in other words.
