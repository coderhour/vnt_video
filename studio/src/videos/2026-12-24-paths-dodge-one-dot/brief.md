# Build brief: 2026-12-24-paths-dodge-one-dot
Answer **17** = choice B (index 1). Variant ((0,0) to (5,2), avoid (3,1)) **9**. Question `amc_practice_amc8_mock_test_template:c2-315`, level 4.
Parent (TWIN): `2026-11-29-bug-sticky-dots`; its dot grid, bug and grid-filling scene are reused, and some lines word for word.
Prompt: "Moving one unit right or one unit up at each step, how many paths go from \((0,0)\) to \((4,3)\) without passing through the point \((2,1)\)?"
Choices: A 12, B 17, C 18, D 20, E 35.

## Rules for every scene
Captions use digits; points are written (x, y) through `captions`. Line numbers are 1-based inside each scene. Numbers >= 48 px.
Grid: 5 dots across (x 0..4), 4 dots up (y 0..3), origin bottom left, equal spacing, axis numbers. Blocked dot (2,1) red. There is only ONE red dot
(the parent has two). Right = teal #0cc281, up = purple #7b61ff.
Not before sol1-answer L2: "= 17", a tick on B. Not before sol1: 35, 3, 6 or 18 outside the choice row. No numbers on dots before sol2.
Not before variant-answer L5: 9.

## Scenes
- intro (parent intro, new grid): the bug starts to crawl, the red dot pulses.
- question: card and chips. L2 start and end dots pulse; L3 a right arrow and an up arrow; L4 red dot; L5 highlights the chips in order.
- asked: L1 one safe path R,U,U,R,R,U,R drawn, with "4 rights + 3 ups"; L2 a path R,R,U,... hits the red dot and gets a red cross.
- try1: parent pause card.
- sol1-all (parent sol1-all): L2 seven slots, three filled with U. L3 "7 x 6 x 5 = 210". L4 "3 x 2 x 1 = 6 orders", then "210 / 6 = 35".
- sol1-through (parent sol1-each, one dot): L1 the 2 by 1 box from (0,0) to (2,1) shaded. L2 its three paths in turn, "3 ways". L3 the 2 by 2 box
  from (2,1) to (4,3) shaded, four slots. L4 "4 x 3 = 12", "12 / 2 = 6". L5 "3 x 6 = 18".
- sol1-answer: "35 - 18 =", then "= 17" and the tick on B (strong beat).
- sol2 (parent sol2, new numbers; fill by rows, not by slants). L2 ones on row y=0 and column x=0. L3 two arrows into a dot. L4 zero on (2,1).
  L5 row y=1: 1 2 0 1 2. L6 row y=2: 1 3 3 4 6. L7 row y=3: 1 4 7 11. L8 (4,3): "11 + 6 = 17". L9 parent pill.
- traps: cards in the spoken order C, E, A, A, D.
  C 18: the paths that DO pass (2,1). E 35: all paths. A 12: only the safe paths through (1,2), 3 x 4; L4 adds the safe routes by (0,3) and (3,0).
  D 20: all paths to (3,3) with nothing blocked; draw the grid one column short.
- variant / try2: grid 6 dots across, 3 up, red dot (3,1), question card without choices.
- variant-answer: L1 "7 x 6 / 2 = 21". L2 box to (3,1), four slots, "4 ways". L3 box from (3,1) to (5,2), "3 ways". L4 "4 x 3 = 12", "21 - 12 =". L5 "= 9".
- recap: L1 "ways to the dot x ways from the dot"; L2 "all - bad = safe"; L3 SignOff "See you soon!".

## Thumb
Hook "Don't Touch Red!". The dot grid with one red dot and the bug at the start. No path counts, no numbers on dots, no 17, no 18.

## As built
- sol1-through merges the parent's sol1-each (one dot): the three paths to (2, 1) are shown as URR / RUR / RRU, right column keeps "3 ways" and the 3 × 6 = 18 beat.
- sol2 uses arrows (left / below) into dot (1, 1); sol1-answer shows "bad = 18" then "safe = 35 − 18 = 17" with B ticked.
- traps: C, E, A (only through (1, 2), then also (0, 3) or (3, 0)), D (grid one column short, ghost column, no red dot); all four struck at the end, then "B 17 ✓".
- Pause cards and `asked` show the question, choices and the grid. Thumb: "Don’t Touch Red!", grid + one red dot + bug + a dashed safe path.
