# Build brief: 2026-11-30-divisor-ladders-360

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c2-040` (difficulty 5). Answer **6**
(choice C, index 2). Variant (divisors of 840) answer **8**.
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. App-first: no full render (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "What is the largest number of divisors of \(360\) that can be chosen so
that none of the chosen numbers divides another?" Choices: A 4, B 5, C 6, D 7, E 8.

Hook pattern: **which is bigger / guess first** ("Possible or not? Guess now!"). It names no method and rules out nothing on screen.
Sign-off: `<SignOff text="You have got this!" />` on recap L4.

## Global rules
- Full question card + choice chips A-E on screen by ~8 s (enter on question L1 "Hi, I'm Vantee."; chips light one by one on L4).
- No ✓ on C, no big "6", no green highlighted six-number team before sol1-build L8 ("Six!"). The staircase picks in sol1-build
  L4-L5 appear as circled cells, but the count badge "6 ✓" and the chime come only on L8 (chime at END of L8).
- 840 / 8 answer: no "8 ✓" badge before variant-answer L5.
- Never write "antichain", "Dilworth", "poset" on screen. Words: "team", "column", "layer".
- KaTeX ≥ 48 px; numbers in grid cells ≥ 48 px.

## Figure A: the doubling grid (360) -- the main visual
6 columns x 4 rows, cell 130 w x 110 h, grid box x 330-1110, y 190-630 (when a right panel is used; centre it at
x 570-1350 when alone). **Row x1 at the BOTTOM** (the narration says "doubles as it goes up").
- Bottom row (y 520-630, label "x1"): 1, 3, 5, 9, 15, 45 (these are the column heads, bold, odd numbers in secondary `#7b61ff`)
- Row "x2" (y 410-520): 2, 6, 10, 18, 30, 90
- Row "x4" (y 300-410): 4, 12, 20, 36, 60, 180
- Row "x8" (y 190-300): 8, 24, 40, 72, 120, 360
Row labels x1/x2/x4/x8 at x ~ 260 left of the grid. Under the grid, a caption pill "odd divisors of 45" under the bottom row.
Columns in order 1, 3, 5, 9, 15, 45 (increasing). No geometry here, so nothing misleads; keep cells equal size.
Right panel (x 1180-1880) holds equation rows.

## Figure B: the layers (360) -- solution 2
Seven centred rows of chips (chip ~110x70, gap 16), layer label "layer k" on the left (x ~ 260):
- L0: 1 | L1: 2, 3, 5 | L2: 4, 6, 9, 10, 15 | L3: 8, 12, 18, 20, 30, 45 | L4: 24, 36, 40, 60, 90 | L5: 72, 120, 180 | L6: 360
Rows y = 150, 245, 340, 435, 530, 625, 720 (L6 at 720 stays above 860). Diamond shape. Size tags (1, 3, 5, 6, 5, 3, 1) at the
right end of each row, appear on sol2-layers L4.

## Scenes
**intro** (L1): question card text faint, big headline "7 divisors of 360 -- none divides another?" with two buttons
"Possible" / "Not possible" (both neutral grey, NEITHER highlighted). Figure A grid faded in at 30% from frame 0 (no picks).

**question** L1-L4: full prompt card (top), choice chips row A-E below (y ~ 560); highlight each chip as L4 reads it.

**asked**: L1: chips "8" and "45" pop with "divides 360 ✓" tags (show 360 ÷ 8 = 45 as KaTeX). L2: chips "4" and "12" with a
red arrow 4 -> 12 labelled "4 divides 12" and a red ✗ "not allowed together". L3: goal pill "biggest team, no number divides another".

**try1**: PauseCard, Countdown seconds={5}; question + chips visible.

**sol1-grid**: L2: right panel KaTeX `360 = 8 \times 45`, `8 = 2\times2\times2`, "45 is odd". L3: `\text{divisor} = (\text{odd divisor of }45)\times(\text{some twos})`.
L4: bottom row (1, 3, 5, 9, 15, 45) appears cell by cell as named. L5: columns fill upward row by row with "x2", "x4", "x8"
labels as spoken ("times one, two, four, or eight"). L6: panel `6 \times 4 = 24` and a "each once ✓" tag.

**sol1-bound**: L1: highlight column "3" (3, 6, 12, 24) in amber. L2: arrows up the column 3->6->12->24 each labelled "x2",
plus a bracket "smaller divides bigger". L3: one token per column (a small slot above each column, x6). L4: seven tokens
trying to drop into six slots; the 7th lands on a column already holding one, both flash red ("7 socks, 6 drawers"
pictogram optional). L5: panel "at most 6".

**sol1-build**: L2: arrow from column 3 to column 9 labelled "3 divides 9". L3: rule card "divides => no more twos" and
"smaller odd part -> MORE twos". L4: circle 8 (col 1, row x8), then 12 (col 3, x4) and 20 (col 5, x4). L5: circle 18 (col 9, x2),
30 (col 15, x2), 45 (col 45, x1) -- the circles form a descending staircase. L6: pair check 12 vs 30: "12 has 2 twos, 30 has 1
two -> 12 can't divide 30", and "30 > 12". L7: panel "6 work, 7 can't". L8: badge "6" + ✓ on chip C, chime at end of line.

**sol2**: L1-L2: KaTeX `360 = 2\cdot2\cdot2\cdot3\cdot3\cdot5` with "6 prime factors" counter. L3: example 12 = 2·2·3 inside
36 = 2·2·3·3 ("all of 12's factors, plus a 3"). L4: rule card "same count -> never divides"; example 12 (2·2·3) vs 18 (2·3·3), red ✗ both ways.

**sol2-layers**: build Figure B row by row: L2 layers 0-1, L3 layer 2, L4 layer 3 (all six named), L5 layers 4-6 then
size tags 1, 3, 5, 6, 5, 3, 1 with layer 3 glowing green. L6: the six layer-3 chips fly into the staircase-circled cells of a
small Figure A (or show both side by side) -- same six numbers. L7: two pills "layers: find the team fast" / "grid: proves no more".

**traps** (one red card each, wrong value big):
- L1-L2 (A, 4): chips 8, 9, 5, then 12 added. Blocked: "multiples of 5 -> 5 divides them", "the rest divide 72 -> clash with 8, 9 or 12".
  Stamp "stuck ≠ most" (stuck at 4 < 6).
- L3-L4 (B, 5): Figure B layer 2 row (4, 6, 9, 10, 15) = 5, next to layer 3 = 6; "5 < 6".
- L5 (D, 7): labels "layer 0 ... layer 6" counted 1-7; red note "7 layers, not 7 team members".
- L6 (E, 8): chips 1, 2, 3, 5, 6, 10, 15, 30 (no repeated prime) = 8, red arrow 2 -> 6 "2 divides 6".
- L7: Figure A mini: 6 column slots, 7 and 8 both crossed: "6 columns -> at most 6".

**variant**: L1-L2: card "Divisors of 840: largest team where none divides another?" No choices. **try2**: PauseCard seconds={5}.

**variant-answer**: L1: `840 = 8 \times 105`, "105 is odd". L2: 105's divisors 1, 3, 5, 7, 15, 21, 35, 105 as 8 column heads
(mini grid 8 cols x 4 rows, cell 95x80, x 330-1090, y 240-560; full rows x2/x4/x8 can be faint), panel "at most 8".
L3: `840 = 2\cdot2\cdot2\cdot3\cdot5\cdot7` "6 prime factors". L4: layer 3 chips 8, 12, 20, 28, 30, 42, 70, 105.
L5: badge "8 ✓", chime at end.

**recap**: L2: Figure B mini with layer 3 glowing + rule card. L3: Figure A mini with one slot per column. L4: SignOff "You have got this!".

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Possible or Not?"** -- shares no word with the title
("7 Divisors of 360, None Dividing? | AMC 10 Number Theory"). Figure: Figure A (the 6x4 doubling grid of all 24 divisors of 360),
big, numbers ≥ 56 px, with one red arrow 4 -> 12 and a small red ✗ (the rule, not the answer). No staircase circles,
no "6", no choice row.

## Title choice (5 pairs considered)
1. "7 Divisors of 360, None Dividing? | AMC 10 Number Theory" / "Possible or Not?"  <- chosen
2. "Divisors of 360: None Divides Another? | AMC 10 Number Theory" (61, too long) / "How Big a Team?"
3. "Can 7 Divisors of 360 Avoid Each Other? | AMC 10 Number Theory" (62, too long) / "6, 7 or 8?"
4. "360's Divisors: How Many Can Dodge? | AMC 10 Number Theory" / "No One Divides?"
5. "The Divisor Team Puzzle: 360 | AMC 10 Number Theory" / "Pick the Most?"
Chosen beats #4 because it puts a concrete number and the exact rule in the first 35 chars (query "divisors of 360 none divides another").
