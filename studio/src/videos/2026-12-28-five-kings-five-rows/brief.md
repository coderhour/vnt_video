# Build brief: 2026-12-28-five-kings-five-rows

Question `amc_practice_amc10_counting_template:c5-110` (AMC 10, level 4, no figure in the bank). Answer **A = 14** (correct_index 0). Variant (4 rows, 5 columns, 4 kings): **20**.
Prompt (verbatim, on the card): "Five kings are placed on a \(5\times5\) board, one in each row and one in each column, so that no two kings are on squares that touch, even at a corner. How many placements are there?"
Choices: A \(14\), B \(24\), C \(32\), D \(53\), E \(120\).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene), as in `at()`. 58 lines: don't add any. App-first: no video.mp4.
Badge "AMC 10-style · Level 4". Hook pattern: guess first. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Parent: `2026-11-15-no-neighbor-digits` (digits 1-5, no two that differ by 1 side by side; same count)
- Same: sol1-ends, sol1-middle (except the choice letter) and sol2 (tiles, tree, tray, pentagon map). Copy those scenes.
- Different: the question is a BOARD. New scene `sol1-code` turns it into a number; every number has a small board beside it. The answer is choice **A** (parent: D).
  The choices, all four traps, the variant, the recap and the thumb are new.
- Leftovers to remove: choices 8/10/12/14/16, the parent's trap cards, the digit 6 variant, "AMC 8" labels, the pentagon in the intro and thumb.
- King token and touch marks: copy from `2026-12-25-four-kings-keep-apart` (purple `#7b61ff` disc, white crown as an SVG path; clash = red rings + red dot where the squares meet).

## Figure
Board 5x5, cell 120, left 170, top 190: x 170..770, y 190..790. Row 1 is the TOP row, column 1 the LEFT column.
King (r, c) centre = (170 + 120(c - 0.5), 190 + 120(r - 0.5)). Column labels 1-5 at y = 155 (48 px), only from sol1-code L0 on.
Main board **13524** = kings (1,1), (2,3), (3,5), (4,2), (5,4) = centres (230,250), (470,370), (710,490), (350,610), (590,730). Legal: checked in verify.py.
Right panel: x 880..1860. Everything above y = 860, maths >= 48 px.
Digit tiles and map dots, one colour per digit as in the parent: 1 `#0cc281`, 2 `#7b61ff`, 3 `#f59e0b`, 4 `#0ea5e9`, 5 `#ec4899`. Kings stay purple; the column label carries the digit colour.
Reading a number backwards = the board flipped upside down (row 1 becomes row 5; columns stay put). Never flip left-right for this.

## Not on screen too early
- 14 as a result, or a mark on A: not before sol1-middle L6. The plain choices row (question, try1) is fine.
- Column labels, digit tiles, "differ by 1": not before sol1-code.
- Tray labels only as spoken: 4 (sol1-ends L5), 8 (L6), 6 (sol1-middle L5).
- "Pentagon" and the ring order: not before sol2 L3. 10 not before sol2 L7.
- Variant: 20 not before variant-sol L5; no map on the variant or try2 card.
- A touching pair is drawn only while the voice talks about it.

## Scenes
- **intro** (figure from frame 0): L0 the main board, kings pop in row by row. L1 the question card + choices come in, "More than 50? or fewer?" under them (all by frame 240).
- **question**: the full card from L0. L0 rows, then columns, sweep over the board. L1 inset of two squares meeting at a corner, red dot. L2 choices pulse one by one, neutral. L3 no change.
- **asked**: L0 one king alone on (3,3); its 8 neighbor squares tint red, the 4 side ones, then the 4 diagonal ones. L1 back to the main board; chips "1 per row", "1 per column".
- **try1**: card, choices, board, `<Countdown seconds={5}>`.
- **sol1-code**: L0 column labels appear; a row highlight steps down the board and drops one tile per row into five slots on the right (first tile: 1). L1 the tiles 1 3 5 2 4 pulse as spoken; chip "1, 2, 3, 4, 5: each once".
  L2 a separate 2-row strip: kings in columns 2 and 3 touch at a corner (red dot), then columns 2 and 4 don't (green check); chips "neighboring rows" + "neighboring columns". L3 rule card "no neighbors that differ by 1", with bad pairs 1-2, 2-3, 3-4, 4-5 in red.
- **sol1**: L0 chip "Pickiest digit first". L1 neighbor table `1: 3 4 5`, `2: 4 5`, `3: 1 5`, `4: 1 2`, `5: 1 2 3`; rows 1 and 5 glow ("3 each"), then rows 2, 3, 4 ("only 2"). L2 row 3 glows, friends 1 and 5 enlarge. L3 five slots; tile 3 hops to slot 1, then slot 3. Keep the small table for the next two scenes.
- **sol1-ends**: the parent's tree, a small board of the current leaf beside it.
  `3-1-4-2-5`, `3-1-5-2-4` (L2) and `3-5-1-4-2`, `3-5-2-4-1` (L4); red ghosts: 2 after 1 (L1), 4 after 5 (L3). L5 four leaves into the tray, "3 first: 4". L6 each number reverses while its small board flips upside down: 52413, 42513, 24153, 14253; "ends: 8".
- **sol1-middle**: L0 `_ 3 _` with 1 and 5 flying in. L1 block `1 3 5` outlined, flips to `5 3 1`. L2 chips "4 can't touch 5", "2 can't touch 1". L3 `135|24`, `531|42`. L4 `4|135|2`, `2|531|4`. L5 `42|531`, `24|135`; row `2 + 2 + 2 = 6`. L6 `8 + 6 = 14`, badge "14 (A)", chime at the END of the line.
- **sol2** (strong beat = L3): L0 title "Friendship map". L1 five dots on a circle in the order 1, 2, 3, 4, 5 (dot = column). L2 six lines as spoken: 1-3, 1-4, 1-5, 2-4, 2-5, 3-5. L3 dots glide to the ring order 1 (top), 3, 5, 2, 4 clockwise; "pentagon!". L4 five sides green, 1-5 purple, "shortcut". L5 a marker walks 1-3-5-2-4.
  L6 from dot 1 both ways (13524, 14253), other starts ghosted. L7 `5 x 2 = 10`. L8 shortcut glows; triangle 1-3-5 shown as a closed loop, crossed out; then dot 3 tagged "end". L9 31524, 35142, then their reverses 42513, 24153; "4". L10 `10 + 4 = 14`, no chime.
- **traps**: one card per line, wrong value big in red.
  L0 E `5 x 4 x 3 x 2 x 1 = 120`, with board 12345 (a diagonal of touching kings). L1 D 53: strip "2 then 3: banned", strip "3 then 2: forgotten", both with the red dot. L2 C `2 x 2 x 2 x 2 x 2 = 32`; beside it the row 3-1 with the next digits 4 or 5, then 3-1-4 with only 2. L3 B `4 x 3 x 2 x 1 = 24`, tag "3 first, rest anywhere", example 31245 with 1-2 and 4-5 marked red.
- **variant**: L0 empty board 4 rows x 5 columns, cell 120, left 170, top 250 (y 250..730). L1 four king tokens wait on the right; chips "1 per row", "different columns", "no touching". **try2**: same card + Countdown 5.
- **variant-sol**: the pentagon map with the shortcut on the left, a sum table on the right (column out | trips).
  L0 all five dots, each pulses as "maybe out". L1 dot 3 and its lines fade; ring 1-5-2-4; `4 x 2 = 8`. L2 dot 1 out: chain 3-5-2-4, `2`; dot 5 out: chain 3-1-4-2, `2`. L3 dot 2 out: 4 joined only to 1, then triangle 1-3-5; trips 4135, 4153. L4 reverses 5314, 3514, `4`; dot 4 out: 2 joined only to 5; trips 2513, 2531, 3152, 1352, `4`.
  L5 `8 + 2 + 2 + 4 + 4 = 20`, chime at the END of the line.
- **recap**: L0 main board -> tiles 1 3 5 2 4 -> "no neighbors that differ by 1". L1 two chips: "pickiest digit first", "draw the friendship map". L2 SignOff.

## Traps in one line each
E 120: all one-per-row-and-column boards · D 53: bans only a digit followed by the next bigger one (brute-forced) · C 32: `2^5`, two choices for every king (our story, keep "what you'd get if") · B 24: `4!`, 3 first and no checking (our story, keep "what you'd get if").

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Keep Them Apart"** ("Apart" red). Figure: the main 5x5 board, big, five purple kings. No column labels, no digits, no map, no choices.

## As built (changes from the plan above)
- Parent's table is not kept for sol1-ends / sol1-middle (too crowded next to the small boards); the small boards are 26 px cells beside each leaf.
- Pause scenes (try1, try2) use a compact layout (board left, card middle, countdown ring right, choices below).
- Badge "14 (A)" is the green "14" circle plus choice A turning green, both at the end of sol1-middle L6.
- sol2 / variant-sol use words.json timings (`wf` / `sq` helpers); a missing phrase throws.
