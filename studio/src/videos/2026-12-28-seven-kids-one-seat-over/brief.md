# Build brief: 2026-12-28-seven-kids-one-seat-over

Question `amc_practice_amc10_counting_template:c1-539` (AMC 10, level 4). Answer **D = 31** (index 3). Variant (nine children) answer **78**.
Parent: `2026-12-15-eight-chairs-one-step` (8 children, answer 49). Same ring, swap brackets, shift arrows, row, Fibonacci table and scene ids.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Seven kids sit in seven chairs around a round table. They all stand up and sit down again, each in their own chair or in one of the two chairs next to it, one kid per chair. How many seatings are possible, including the starting one?"
Choices: A \(21\), B \(29\), C \(30\), D \(31\), E \(58\).

## What differs from the parent (leftovers to hunt)
- 7 chairs, not 8: the wrap-around pair is **7-1**, child 1's neighbors are 7 and 2. Ring and tokens need n = 7 (and n = 9 for the variant).
- Table is 0 | 1, 1 | 7, 2 | 14, 3 | 7. There is **no "4 swaps" row** and no "0 + 6 / 2 + 4" split: `sol1-three` is new (ONE child stays), `sol1-total` has 2 lines, not 3.
- Row list stops at 21 (7 chairs). Ring: 21 + 8 = 29, + 2 = 31.
- Traps: A 21, B 29, C 30, E 58 (5 lines, one card each). The parent's "nobody keeps their chair" card is gone, the doubling card is new.
- Variant is nine chairs (the parent's was seven = this question). Sign-off text is new.
- None of 47, 48, 49, 34 (before variant-answer), 20 or 16 may be left anywhere.

## Figure
- Table: circle centre (520, 430), radius 170. Chair k on radius 290 at screen angle -90 + (360/7)(k-1) degrees, so numbers go CLOCKWISE:
  1 (520, 140), 2 (747, 249), 3 (803, 495), 4 (646, 691), 5 (394, 691), 6 (237, 495), 7 (293, 249). Neighbor chairs are 252 px apart.
- Variant ring, same centre and radius: 1 (520, 140), 2 (706, 208), 3 (806, 380), 4 (771, 575), 5 (619, 703), 6 (421, 703), 7 (269, 575), 8 (234, 380), 9 (334, 208); 198 px apart.
- Chair = rounded square ~90 px with its number (>= 48 px); child = coloured token with its number, child k starts in chair k. Number tag outside the ring so a token never hides it.
- Swap = green bracket joining two neighboring chairs, the tokens trade places. Shift = all tokens step one chair along the ring together. Arrows run along the ring, never across the table.
- Tokens step chair to chair; never hold a frame with a token between chairs or two tokens in one chair.
- Right panel x 1020 to 1880 for counts and equations.

## Not on screen too early
- 31 only in the choice row until sol1-total L1; no tick on D before the end of that line.
- 29 in the intro only as the struck-through trap; as a total not before sol1-total L0.
- 21, 13, 8, 5 and the Fibonacci list not before sol2-row L4 (1 and 2 at L3); the word "Fibonacci" only as the chapter name before that.
- Variant: no 34, 55, 76 or 78 before the variant-answer line that says it. variant and try2 show only the 9-ring and the question.

## Scenes
- **intro** L0: ring with the 7 children from frame 0, big red "29?", struck through on "It's wrong".
- **question**: full question card on the right by ~8 s, ring on the left. L1 tokens pulse. L2 tokens lift and settle. L3 child 1 only: chairs 7, 1, 2 ticked green. L4 "How many seatings?" highlighted, "starting one counts". L5 choice row A 21, B 29, C 30, D 31, E 58.
- **asked**: L0 chip "move <= 1 chair: left, right, stay". L1 the gap between chairs 7 and 1 in orange, "neighbors too!".
- **try1**: countdown, ring and choices visible.
- **key-follow**: L0 token 1 goes to chair 2 (token 2 waits lifted outside the ring, not in the chair), chair 1 dashed. L1 "?" on chair 1, arrows from children 2 and 7. L2 child 2 into chair 1, green bracket 1-2, "swap"; then undo. L3 child 7 into chair 1, chair 7 dashed, arrow from child 6 (child 1 is busy in chair 2). L4 6 into 7, 5 into 6, 4 into 5, 3 into 4, 2 into 3. L5 seven clockwise arrows, "full shift".
- **key-two-kinds**: L0 small mirror ring, counterclockwise. L1 card "Shift: 2" with two mini rings. L2 card "Swaps that don't touch": mini ring with (1,2) and (4,5); beside it (1,2) and (2,3) crossed, "child 2 can't be in two swaps". L3 that card's count is "?".
- **sol1-small**: table "swaps | seatings". L1 row 0 | 1. L2 one bracket slides through the 7 pairs, ending on 7-1, with ghosts and a xN counter; row 1 | 7.
- **sol1-two**: L0 bracket on (1,2), "7 choices". L1 (1,2), (7,1), (2,3) marked red. L2 (3,4), (4,5), (5,6), (6,7) glow; `7 - 3 = 4`; "A then B = B then A". L3 row 2 | `7 x 4 / 2 = 14`.
- **sol1-three**: L0 `3 x 2 = 6`, child 1 gets a "stays" star. L1 link 1-2 crossed, bracket (2,3). L2 brackets (4,5), (6,7). L3 the star walks round chairs 1 to 7 and the brackets jump with it (step, no slide), counter to 7; row 3 | 7. L4 `4 x 2 = 8 > 7`, row 4 | none, crossed.
- **sol1-total**: L0 `1 + 7 + 14 + 7 = 29`. L1 `29 + 2 shifts = 31`, D ticked at the end of the line.
- **sol2-row**: L0 the ring unrolls into a row 1 to 7 at y ~ 300, link 7-1 removed. L1 child 7: "stay" or "swap with 6". L2 brackets "row of 6" and "row of 5" under the two cases (no counts). L3 table chairs 1 to 7, ways 1, 2; "sum of the two before". L4 3, 5, 8, 13, 21 one by one, each with arrows from the two before.
- **sol2-ring**: L0 link 7-1 orange, "swap or not?". L1 link crossed, row 1 to 7, 21. L2 bracket on (7,1), chairs 2 to 6 as a row of 5, 8. L3 `21 + 8 = 29`, `29 + 2 = 31`. L4 chip "big ring: use the row".
- **traps**: L0 A `21 = straight row`, 7-1 link crossed, shift arrows crossed. L1 B `29 = 1 + 7 + 14 + 7`, "+ 0 shifts". L2 C `30 = 29 + 1`, clockwise ring shown, counterclockwise one missing. L3 E `58 = 29 x 2`. L4 `x 2` crossed, `29 + 2` in green with the two shift rings.
- **variant**: 9-chair ring, "9 children, same rule. How many seatings?". **try2**: countdown.
- **variant-answer**: L0 table to 7 (ends 13, 21), then `13 + 21 = 34` for 8 and `21 + 34 = 55` for 9, each on its spoken number; "9-1 don't swap: 55". L1 bracket on (9,1), chairs 2 to 8 as a row of 7, "9-1 swap: 21". L2 `55 + 21 = 76`, `76 + 2 = 78` at the end of the line.
- **recap**: L0-L1 card "Each moves <= 1 seat around a circle: full shift OR non-touching neighbor swaps". L2 "Swaps: Fibonacci. Then + 2 shifts." L3 `<SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 21: chairs in a straight row · B 29: no shifts · C 30: one shift only · E 58: `29 x 2` instead of `29 + 2`.

## Thumb
Title: "Can You Count This Round Table Shuffle? | AMC 10 Counting". Chip "AMC 10 Practice", hook **"Own Chair or Next?"** ("Next?" red).
Figure: the 7-chair ring, big, tokens in their own chairs, two curved arrows from child 1 to chairs 7 and 2. No 29, no 31, no swap brackets, no choice row.

## As built (Composition.tsx)
Copied from the parent and re-keyed to `words.json` (`tf` throws on a missing phrase). Ring n = 7 (variant n = 9), numbers clockwise as in the parent's `Ring`
(chairs on r 295, tokens r 193, table r 158, all x 0.92, centre (560, 485)). Differences from the plan above: choice chips are on screen from frame 70 of `question` (pulse on each spoken value);
pause cards use a short question card (`QCard short`) so text stays >= 48 px; sol1-three stars sit on the table next to the child who stays, the walk shows brackets only and the tokens swap on its last stop;
variant-answer shows the 9-chair row, `13 + 21 = 34`, `21 + 34 = 55`, then the 7-chair row for "9-1 swap: 21" and `55 + 21 = 76`, `76 + 2 = 78`.
