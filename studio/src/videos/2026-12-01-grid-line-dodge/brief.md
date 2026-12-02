# Builder brief: 2026-12-01-grid-line-dodge

Question `amc_practice_amc10_counting_template:c1-631` (AMC 10, level 5). Answer **9** (choice C, index 2).
Variant: fewest dots to force FOUR on one line in the same grid -> **13**. `verify.py` asserts all of it.
Hook pattern: **surprise** (true fact: the 4x4 grid has exactly 14 lines through 3+ dots). Sign-off: "Happy solving!".
54 lines. Every "line" below is the scene's line index (0-based).

## The figure (use everywhere, same geometry)
Maths coordinates, y UP. Dot (x, y), x,y in 1..4 -> screen (340 + 150(x-1), 700 - 150(y-1)), i.e. x 340..790, y 250..700
(left stage; right panel x >= 900 for rows/equations). Equal spacing both ways, so diagonals are true 45 degrees: never stretch it.
Dot r = 14, grey #c8c8c8 unchosen; chosen = filled #0cc281 r = 18; empty-highlight = hollow ring #7b61ff.
The 14 lines (verify.py `lines`):
- rows y=1..4 (4), columns x=1..4 (4);
- long diagonals: (1,1)-(4,4) and (1,4)-(4,1);
- short diagonals (3 dots each): (1,2)-(3,4), (2,1)-(4,3), (1,3)-(3,1), (2,4)-(4,2).
Draw a line as a segment extended ~40 px past its end dots. Colours: rows #0cc281, columns #7b61ff, diagonals #f59e0b.
"Edge dots minus corners" set (the 8-dot dodge, ring): (2,1),(3,1),(1,2),(4,2),(1,3),(4,3),(2,4),(3,4).
Corners (1,1),(4,1),(1,4),(4,4); middle (2,2),(3,2),(2,3),(3,3).

## Scenes
- **intro** (frame 0: the grid is already on screen). L0: the 14 lines draw in fast, grouped (rows, columns, diagonals),
  a counter "14 lines" ticks up on the right. L1: lines fade to 25 %, a "?" chip "picks to force 3 in a line?".
- **question**: L1 grid + question card (right panel) "16 dots, 4 × 4 grid. Fewest dots to be SURE 3 chosen dots lie on one
  straight line?" L3 choice row (A) 7 (B) 8 (C) 9 (D) 10 (E) 11 via `Choices`.
- **asked**: L0 Mark-sweep "to be sure" -> side note "no matter which dots". L1 three sample lines flash: one row, one
  column, one slanted (use short diagonal (1,2)-(3,4)).
- **try1**: pause card, `<Countdown seconds={5}>`, grid + choices visible.
- **sol1-lines**: L1 draw 4 rows then 4 columns, counter "8". L2 draw the 2 long + 4 short diagonals, counter "14"
  (show "2 long + 4 short = 6"). L3 draw a hop arrow (1,1)->(2,3) (one across, two up) and (1,1)->(3,2) (two across,
  one up) in grey dashed. L4 second hop continues off the grid: (2,3)->(3,5) and (3,2)->(5,3), endpoints drawn as red
  ghost dots OUTSIDE the grid with a red X; label "4 steps, grid is 3 steps". L5 all 14 lines solid again, "14 = all".
- **sol1-build**: L0 lines fade to 15 %. L1 highlight row y=4 with 3 chosen dots -> red row line, "≤ 2 per row" pill.
  Clear it. L2 the 8 ring dots pop in one by one (edge order, corners crossed out in grey). L3 row ticks "2" at the
  right end of each row and column ticks "2" under each column (8 ticks). L4 draw both long diagonals: they pass only
  through corners + middle, show "0" chosen on each. L5 draw the 4 short diagonals one at a time, each with a "2" badge.
  L6 green check "8 dots, no line"; Mark "NOT enough".
- **sol1-cap**: L1 right panel: four row boxes, each with 2 slots filled (8 slots) -> "2 × 4 = 8". L2 a 9th chip drops
  into a box that already holds 2, box turns red, "3!". L3 summary row "8 can dodge, 9 can't". L4 `Answer` chip **9**
  (chime at end of the line). Do not show 9 anywhere before L4 except as a choice letter value in the choice row.
- **sol2**: same grid; L1 "16 − 9 = 7 empty" with 7 purple hollow rings scattered (e.g. rows get 2,2,2,1). L2 per row
  "need ≥ 2 empty". L3 "4 × 2 = 8 needed > 7". L4 the row with 1 empty turns red, its 3 chosen dots glow. L5 switch to
  the 8-dot dodge: empty rings on corners + middle, "2 per row" ticks. L6 pill "use when: fewer empty spots".
- **traps** (trap cards, red #ef4343 header, sum on each card):
  - L0–1 card "8": "most dots with no line" + "8 + 1 = 9 to be sure".
  - L2–3 card "7": show any 7 of the ring dots (drop (3,4)) still safe -> "7 can dodge".
  - L4 cards "10" and "11": "force a line, but 9 already does".
  - L5–7 card "only rows & columns": draw corners + middle as chosen (8 dots), row/column ticks "2" (L6), then the two long
    diagonals light red with "4" badges (L7).
- **variant**: L0 fresh grid. L1 question card "Fewest dots to be SURE 4 lie on one line?".
- **try2**: pause card `<Countdown seconds={5}>`.
- **variant-answer**: L0 draw only the 10 four-dot lines (4 rows, 4 cols, 2 long diagonals), counter "10". L1 row boxes
  with 3 slots each: "4 × 3 = 12". L2 all 16 dots chosen, then 4 holes appear (purple rings): (1,1), (2,3), (3,4), (4,2)
  -- one per row and per column (show row/column ticks). L3 highlight long diagonal (1,1)-(4,4) hole at (1,1), and the
  other long diagonal (1,4)-(4,1) hole at (2,3). Check "no line full". L4 "12 can dodge, 13 can't". L5 `Answer` **13** chip.
- **recap**: L0 key idea card "Biggest dodge + 1". L1 three icons row / column / slant. L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Dodge All 14?"** (96 px; "14" in #0cc281). Figure: the 4x4 grid big on the
right with all 14 lines drawn in their three colours, no dots chosen (never show the 8-dot ring or the answer).
Title (meta.json): "4x4 Grid: Fewest Dots for 3 in a Line? | AMC 10 Counting" (56 chars). No shared word with the thumb.

Pairs considered:
1. "4x4 Grid: Fewest Dots for 3 in a Line? | AMC 10 Counting" + "Dodge All 14?"  <- chosen
2. "Three Dots in a Line: How Many Picks? | AMC 10 Counting" + "16 Dots, 14 Lines"
3. "16 Dots: When Must 3 Line Up? | AMC 10 Pigeonhole" + "Not Just Rows!"
4. "Can You Dodge Every Line? | AMC 10 Counting" + "How Many Dots?"
5. "Pick Dots, Avoid 3 in a Line | AMC 10 Counting" + "Hidden Lines"
#1 beats #2: "4x4 grid" + "3 in a line" are the exact search words (query test: "AMC 10 counting 4x4 grid", "fewest
dots three in a line", "pigeonhole grid problem" -> pigeonhole in description line 4), and the thumb carries the surprise.
