# Build brief: 2026-12-28-one-to-ten-three-in-a-row

Question `amc_practice_amc10_counting_template:c1-453` (AMC 10, level 4). Answer **D = 520** (index 3). Variant ({1..6}, at least TWO in a row) answer **43**.
Parent: `2026-11-29-no-three-heads` (8 coin flips, never three heads, 149). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px (table cells >= 40 px), badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many subsets of \(\{1, 2, 3, \ldots, 10\}\) contain three consecutive integers? (The empty set counts as a subset.)"
Choices: A \(464\), B \(504\), C \(512\), D \(520\), E \(560\).

## What differs from the parent
- Number tiles that are in or out, not coins. No H, T, "flip", "list", "heads", "tails", "Eli" or "Happy flipping" anywhere.
- We want the subsets WITH a run, so the table total (504) is a wrong choice and 1024 - 504 is the last step. Table has 10 rows, not 8.
- Solution 2 is new (first run's start; no walls and slots). Traps and variant are new (the parent's variant bans four in a row).

## Shared visual: number tiles
Ten rounded tiles 120 x 120, gap 20, x from 270 to 1650 (tile n: left = 270 + 140(n - 1)), the number always readable.
IN = primary `#0cc281` fill, white number. OUT = white, grey outline, grey number. FREE (sol2) = dashed purple outline. GOOD zone (sol2) = pale purple band behind the tiles.
A run gets one bracket around its tiles. On screen, "run" always means 3 or more in a row.

## Not on screen too early
- 1024 not before sol1-plan L0. 504 as a total not before sol1-table L7 (choice chips excepted). `1024 - 504` not before sol1-table L9. 520, or a tick on D, not before the end of sol1-table L9.
- Table rows appear only on their own line. sol2's running total stays hidden until L9.
- 576 not before traps L3. 21 not before variant-answer L4, 43 not before L5.
- The variant card has no choices and no two-column table.

## Scenes
- **intro**: L0 the ten tiles at y ~ 420 from frame 0. Tiles 2, 5, 6, 7, 10 turn IN one by one, bracket on 5-6-7 at "three in a row".
- **question**: L0 full prompt card and the five chips appear together. L1 marks the set. L2 marks "three consecutive integers", then the empty-set note. L3 chips pulse as read.
- **asked**: L0 tiles flash all in, some in, none in. L1 only 4, 5, 6 in, bracket and tick; then 7 joins and the bracket grows. L2 2, 3, 5, 6 in, a gap mark at 4, cross.
- **try1**: pause card.
- **sol1-plan**: L0 `2 x 2 x ... x 2 = 2^10 = 1024` (ten 2s, one under each tile). L1 bar "all = with + without", "without" highlighted, no numbers on the parts. L2 card "good = no three in a row".
- **sol1-columns**: header `numbers | streak 0 | streak 1 | streak 2 | total`. Under the streak heads, tile icons for how the subset ends: last tile OUT; OUT then IN; IN then IN.
  L1 "out" arrows from every column to streak 0. L2 "in" arrows 0 -> 1 and 1 -> 2. L3 "in" arrow from streak 2 to a red cross. Keep the arrows as a small legend at x 1450-1880.
- **sol1-table**: table at x 100-1380, header y 110-170, rows 62 px tall from y 175 (row 10 ends at y 795). Cells slide down from the row above along the legend's arrows.
  Row label n means "subsets of 1 to n".
  L0 rows 1, 2: `1 1 0 | 2`, `2 1 1 | 4`. L1 row 3 `4 2 1 | 7`, tag with tiles 1, 2, 3 crossed. L2 rows 4, 5: `7 4 2 | 13`, `13 7 4 | 24`.
  L3 rows 6, 7: `24 13 7 | 44`, `44 24 13 | 81`. L4 row 8 `81 44 24 | 149`. L5 bracket on totals 2, 4, 7 -> 13, tag "from row 4 on" (text only, `2 + 4 + 7 = 13`).
  L6 row 9 `149 81 44 | 274`. L7 row 10 `274 149 81 | 504`. L8 tag "WITHOUT three in a row" on 504 (amber, not green). L9 `1024 - 504 = 520`, D green, strong beat.
- **sol2**: tiles at y ~ 250, one row that restages per start; tally `start -> ways` on the right. The run's three tiles stay IN; the tile just before the run is OUT.
  L0 a bracket steps over starts 1 to 8, tile to tile (it can't start at 9 or 10).
  L1 run 1-3, 4-10 free, `2^7 = 128`. L2 run 2-4, 1 out, 5-10 free, `2^6 = 64`. L3 run 3-5, 2 out, 1 free, 6-10 free, `2 x 32 = 64`.
  L4 run 4-6, 3 out, 1-2 free, 7-10 free, `4 x 16 = 64`. L5 run 5-7, 4 out, GOOD zone on 1-3; flash 1, 2, 3 in with a cross ("that run starts at 1").
  L6 table row 3 total 7 flies in, 8-10 free, `7 x 8 = 56`. L7 run 6-8, 5 out, 1-4 good, 9-10 free, `13 x 4 = 52`; then run 7-9, 6 out, 1-5 good, 10 free, `24 x 2 = 48`.
  L8 run 8-10, 7 out, 1-6 good, `44 x 1 = 44`. L9 `128 + 64 + 64 + 64 + 56 + 52 + 48 + 44 = 520`, green at the end. L10 pill "table = less work, this = a check".
- **traps** (card headed by letter and value; voiced card full opacity, others dimmed):
  L0 B 504: `504 = without`. L1 C 512: `1024 / 2 = 512`, tag "a guess". L2 card A opens with legend "run = 3 or more in a row"; tile before the run marked OUT, tiles further left marked "not checked".
  L3 `128 + 7 x 64 = 576`. L4 tiles 1, 2, 3, 5, 6, 7 in, two brackets, "counted at start 1 AND at start 5". L5 `576 - 56 = 520` (green).
  L6 `520 - 56 = 464`, tag "two-run subsets not counted at all". L7 E 560: `1024 - 464 = 560`.
- **variant**: six tiles, 1 to 6 (x from 550 to 1370), all grey. Prompt text "at least two numbers in a row". **try2**: pause card over it.
- **variant-answer**: table `numbers | streak 0 | streak 1 | total`. L0 `2^6 = 64`, bar "all = with + without". L1 header; the "in" arrow from streak 1 goes to a cross.
  L2 rows 1, 2: `1 1 | 2`, `2 1 | 3`. L3 rows 3, 4: `3 2 | 5`, `5 3 | 8`. L4 rows 5, 6: `8 5 | 13`, `13 8 | 21`. L5 `64 - 21 = 43`, green.
- **recap**: L0 bar "all - without = with". L1 mini table growing one row, no numbers. L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 464: two-run subsets removed twice, so only one-run subsets are counted · B 504: forgot to subtract from 1024 · C 512: guessed half · E 560: `1024 - 464`, slip A followed by a subtraction.
Only B and C are the bank's own stories; A and E are ours, worded "you'd get".

## Thumb
Chip "AMC 10 Practice", hook **"Spot the Streak"** ("Streak" red). Figure: the ten tiles in two rows of five, with 2, 3, 5, 6, 7, 10 in, no bracket. No table, no 504, no 1024, no choices.
Title: "1 to 10: How Many Subsets Hold 3 in a Row? | AMC 10 Counting" (bare puzzle; carries "subsets" and "3 in a row", and shares no key word with the thumb).
Runner-up: "Pick from 1 to 10: Any 3 in a Row? | AMC 10 Counting" + "Find the Run", which loses the search word "subsets".

## As built (differences from the plan above)
- Tiles: 120 px (intro, asked, plan), 96 px (sol2 and pauses), 72 px (traps card A, table tag); the question scene shrinks the row to 0.75 at y 130.
- sol1-columns: two icon rows "now" / "next" (dashed boxes with mini tiles) with OUT / IN arrows; legend at x 1470. sol1-table: columns x 190/480/740/1000/1260, rows 62 px; choices as a 2-column grid at x 1450, y 560; the L9 sum is two stacked lines at x 1470.
- sol2: tiles at y 250 (x 60-1146), tally x 1250; L9 sum on two lines; "7 ways" chip flies in at L6 (table row 3).
- traps: three small cards on top (B, C, E at L7), card A below with its own tile row; every card has a red cross.
