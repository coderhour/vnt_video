# Builder brief: 2026-12-25-room-for-the-pumpkin

question_id: `amc_practice_amc10_counting_template:c1-624` (AMC 10, level 4, no bank figure)
Prompt: Cells of a \(6 \times 6\) grid are chosen. What is the fewest cells you must choose to be sure that some \(2 \times 2\) square of cells is all chosen?
Choices A 19, B 25, C 27, **D 28 (correct)**, E 29. Variant (5 × 5 grid): **22**.
Core trick: 9 separate 2×2 blocks each need an unchosen cell; leaving out the 9 cells in even rows and even columns works; 36 − 9 + 1 = 28.
Contract: `narration.json` + `verify.py` (asserts every number and cell list below). L0 = first line of a scene.
Hook pattern: real-world setup (as assigned). Sign-off: "Keep that pencil moving!". App-first: `"mp4": "pending"`, no mp4 render.
Related, not a duplicate: `2026-12-01-grid-line-dodge` (three dots in a line on a 4 × 4 dot grid). Don't copy its scenes.

## Title + thumb pairs considered
1. "6×6 Grid: When Is a 2×2 Block Forced? | AMC 10 Counting" + "Room for one?" (CHOSEN)
2. "36 Cells: How Many Force a Full Square? | AMC 10 Counting" + "Can you dodge?"
3. "The Giant Pumpkin Puzzle: Does It Fit? | AMC 10 Counting" + "Clear how many?"
4. "27 or 28? Fill the Grid, Dodge the Block | AMC 10 Counting" + "One more?"
5. "Can You Fill a Grid With No 2×2? | AMC 10 Pigeonhole" + "Stay unlucky"
Pair 1 beats pair 2: it names both sizes, which is what a parent types, and the pumpkin on the thumb adds the story the title leaves out.

## Global rules
- 28 appears only as choice D, neutral, before sol1-answer L4: no tick, no "27 + 1", no "28 chosen" counter earlier. In sol1-answer L1–L3 the counter reads "27 + one more".
- "At least 9 skipped" only from sol1-need L3; the neat pattern only from sol1-nine L2. "27" as a result only from sol1-answer L0.
- 22 never before variant-answer L5; 4 skips never drawn on the variant and try2 cards.
- Chosen cell = soil brown fill #a16207. Skipped cell = pale green #dcfce7 with a purple × (#7b61ff). Undecided cell = white, grey outline. The × makes colour never the only cue.
- Full 2×2 block = thick orange outline #f59e0b with the pumpkin sitting on it. The nine cut blocks = dark dashed cut lines #333333 between them, never coloured cell fills.
- The pumpkin is a simple SVG (three orange ellipses, green stem), about 1.7 cells wide. It sits only on a fully chosen block; anywhere else it hovers beside the grid.
- Say and show "cells", "block", "skipped", "chosen". Cells are named (row, column), row 1 on top, column 1 at the left.
- Stage above y = 860. Digits and maths ≥ 48 px.

## Shared coordinates (1920×1080, y down)
- 6 × 6 grid: cell 100 px, top left (200, 220). Cell (r, c) has its top left at (200 + 100(c − 1), 220 + 100(r − 1)); the grid covers x 200–800, y 220–820. Cut lines at x = 400, 600 and y = 420, 620.
- Row / column numbers (48 px): rows centred at x = 150, columns at y = 180. Shown only in sol1-nine and the variant answer.
- Right panel x 920–1840: text, sums, answer badge.
- 5 × 5 grid (variant): cell 110 px, top left (200, 240): x 200–750, y 240–790.

## Scenes
- **intro** (≤ 8 s): the 6 × 6 grid, all white, from frame 0, pumpkin hovering on the right with an empty 2 × 2 outline under it. L0: that outline pulses, label "2 × 2". L1: a few cells turn brown: (1,1), (2,5), (5,2), (6,6); text "How many to be SURE?".
- **question**: full prompt card (KaTeX) up at once, choice row below, small grid beside it. L0 highlight "6 × 6 grid"; L1 highlight "fewest", "to be sure", "2 × 2 square"; L2 pulse the five choices in turn, all the same colour.
- **asked**: L0 name tag. L1 two small grids: left, cells (3,3), (3,4), (4,3), (4,4) brown with the pumpkin on them, "lucky"; right, (1,1), (2,5), (5,2), (6,6) brown, "far apart". L2 "EVERY way of choosing" boxed, the right grid pulses.
- **try1**: PauseCard, question and choices visible, `<Countdown seconds={5}>`.
- **sol1-worst**: grid. L0 title "Plan for the worst case". L1 text "most chosen, no full 2 × 2". L2 two counters as arrows only, no numbers: "chosen ↑" and "skipped ↓", then "fewest skipped = ?".
- **sol1-need**: L0 cut lines draw in; blocks numbered 1–9 lightly, "3 × 3 = 9 blocks". L1 block 1 fills brown, a red "full!" flash, then its (2,2) cell turns into a purple ×. L2 blocks 1 and 2 slide 20 px apart and back to show that they share no cell. L3 "skipped ≥ 9"; don't draw nine × yet, put one "×1" tag on each block instead.
- **sol1-nine**: L0 cut lines stay; outline the block (1,2)-(2,3) across the first cut, dashed. "9 enough?".
  L1 careless skips (1,1), (1,4), (1,5), (3,1), (3,3), (3,5), (5,1), (5,3), (5,5), all others brown; one skip per cut block; the block (1,2), (1,3), (2,2), (2,3) is full: orange outline + pumpkin lands on it.
  L2 reset; × lands in the bottom-right cell of each cut block, one by one. L3 row and column numbers appear; bands on rows 2, 4, 6, then columns 2, 4, 6; the nine crossings glow.
  L4 a two-row bracket steps down rows 1–2, 2–3, 3–4, 4–5, 5–6, the even row lit each time; then the same for columns.
  L5 a 2 × 2 frame steps cell by cell through several blocks, including ones across cuts, with its one × lit in each. "9 skips are enough".
- **sol1-answer**: L0 the 27 other cells turn brown; "36 − 9 = 27". L1 text "27 can fail"; cell (4,4) loses its × and wiggles; "27 + one more". L2 "skipped: 8", "8 < 9 blocks". (4,4) is now brown. L3 orange outline on the cut block (3,3)-(4,4), pumpkin lands; small note "one example: any 8 skips miss a block". L4 "27 + 1 = 28", badge "D 28", chime at the END.
- **sol2**: L0 nine separate 2 × 2 boxes (the cut blocks pulled 30 px apart), empty. L1 one box takes three brown cells, the fourth slot stays an outline: "at most 3". L2 all nine boxes hold three; "9 × 3 = 27". L3 a 28th cell drops into the middle box and fills it, orange outline, "28 > 27". L4 boxes slide together into the neat pattern, 27 brown, nine ×. L5 label "Pigeonhole principle", a tiny pigeon and the nine boxes. L6 tip card "Equal blocks, nothing left over".
- **traps**: choice row on top, D green with a tick throughout, small grid left, sums right.
  L0 C: neat pattern, "36 − 9 = 27, no full block". L1 A: rows 2, 4, 6 all ×. L2 "18 + 1 = 19", then "18 skips > 9 skips". L3 B: a 2 × 2 frame steps over its 5 across positions, then 5 down, "5 × 5 = 25". L4 "25 blocks, not cells". L5 E: "36 − 8 = 28, 28 + 1 = 29", with "8 skips?" struck out and "9 blocks" beside it. L6 "29 forces it, 28 already does".
- **variant**: the 5 × 5 grid, all white, and a card with the question. L0 "5 × 5" pops. L1 highlight "fewest", "to be sure", "2 × 2".
- **try2**: PauseCard, variant card visible, `<Countdown seconds={5}>`.
- **variant-answer**: L0 four cut blocks outlined: rows 1–2 and 3–4 with columns 1–2 and 3–4; row 5 and column 5 hatched "left over". L1 "skipped ≥ 4". L2 × at (2,2), (2,4), (4,2), (4,4), row and column numbers on. L3 the two-row bracket steps rows 1–2 to 4–5, then columns. L4 the other cells turn brown, "25 − 4 = 21". L5 (4,4) turns brown, "3 skips < 4 blocks", then "21 + 1 = 22", chime at the END.
- **recap**: L0 the neat 6 × 6 pattern, "1. Most you can choose and still fail". L1 "2. Add one", then the cut lines draw in, "3. Separate blocks prove it". L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

Chapters: The question / Solution 1: count the skipped cells / Solution 2: count the chosen cells / Common traps / Your turn: a variant / Recap. Replace `CHAPTERS` in meta.json with the list from `tts.py`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook lines "Room", "for one?" at 96 px, "one?" in red #ef4343. Figure, big: the 6 × 6 grid with 12 scattered brown cells and no full block:
(1,1), (1,2), (2,2), (2,4), (3,4), (3,5), (4,1), (5,1), (5,3), (5,6), (6,3), (6,5). A big pumpkin hovers tilted over the top-right corner of the grid. No ×, no cut lines, no numbers, no neat pattern.
