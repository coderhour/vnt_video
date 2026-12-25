# Builder brief: 2026-12-25-cube-loop-skips-two

Question: `amc_practice_amc10_mock_test_template:c4-082` (AMC 10-style, level 4)
Prompt: A loop on a cube is a path along \(6\) of its \(12\) edges that visits \(6\) different corners and ends where it started. Two loops that use the same \(6\) edges count as the same loop. How many loops are there?
Core trick: a loop skips 2 corners, one of each checkerboard color, so sort the loops by the skipped pair: 12 edge pairs + 4 opposite pairs.

Choices A 4 | B 8 | C 12 | **D 16** (correct) | E 24. Variant (loops through 8 of 9 dots in a 3 by 3 grid): **5**. `verify.py` asserts every number, loop and corner name below.
Line refs = `scene[i]`, 0-based. Hook pattern: **which is bigger / guess first** (as assigned: edges or loops?), paid off in `sol1-answer[2]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.
Related, not duplicates: `2026-12-22-beetle-tour-start-cube` (coloring a 3×3×3 path), `2026-12-22-cube-bug-back-home` (walks that may revisit corners).

Title + thumb pairs considered:
1. **"How Many 6-Edge Loops on a Cube? | AMC 10 Counting" + "Think it's 12?"** (chosen)
2. "Every Loop Skips Two Corners | AMC 10 Counting" + "Which Two?" (gives the method away)
3. "Walk 6 Edges, Get Home: How Many Ways? | AMC 10 Counting" + "Same Loop?" (sounds like counting routes)
4. "Edges or Loops: Which Has More? | AMC 10 Counting" + "12 vs ?"
5. "Two Colors Crack This Cube | AMC 10 Counting" + "Find the Loops"
Chosen over #4: it says "cube", which is what people search, and the thumb names a real wrong choice.

## Global rules
- Never show 16, "12 + 4", "4 × 4" or highlight D before `sol1-answer[1]`. The plain choice row (question, try1) is fine.
- Never show corner colors before `sol1-color[0]`, "12 loops" before `sol1-edge[4]`, "4 loops" before `sol1-opposite[3]`. Never show the variant's dot colors or 5 before their lines in `variant-sol`.
- Colors: purple corners `#7b61ff`, green corners `#0cc281`; a loop = thick orange line (one highlight color, never purple/green/red); skipped corner = its colored dot turned hollow with a grey ✕ on it, and its three edges faded; painted face = translucent amber. Red `#ef4343` only for dead ends and traps; answer `#21c45d`.
- Corner letters A–H below are for you only: the voice never says them, so don't print them.
- Loops draw edge by edge along the cube's edges, never across a face. Hidden edges (AD, CD, DH) are dashed grey; when a loop uses one, draw it orange and dashed.
- Maths ≥ 48 px, stage above y ≈ 860, `<Countdown seconds={5}>` on both pause cards.

## Cube figure
Corner (x, y, z), x right, y back, z up. Screen: X = 180 + 400(x + 0.42y), Y = 720 − 400(z + 0.3y).
| | A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|---|
| (x,y,z) | 000 | 100 | 110 | 010 | 001 | 101 | 111 | 011 |
| screen | 180,720 | 580,720 | 748,600 | 348,600 | 180,320 | 580,320 | 748,200 | 348,200 |
| color | purple | green | purple | green | green | purple | green | purple |

Checked: no corner sits on another corner or near an edge that isn't its own. Dot radius 18. Text and equations go right of x ≈ 900.
Faces: front ABFE, right BCGF, top EFGH, back CDHG, left DAEH, bottom ABCD.
- **Book loop** A-B-F-G-H-E: rim of front + top, spine EF, skips C and D (ends of edge CD).
- **Zigzag loop** A-B-C-G-H-E: rim of front + right + top, skips F and D (opposite corners). All six edges are solid in this view; it is the outline of the drawing.

## Scenes
- **intro**: cube centered large, from frame 0. [0] the 12 edges flash together on "edges", then the book loop draws and closes on "loops like this one". [1] two cards "edges" and "loops" with a "?" between; no numbers.
- **question**: full card with prompt and choices A–E from the first frame, small cube beside it. [0] name line, no wordmark. [1] sweep "6 of its 12 edges". [2] sweep "6 different corners"; a dot travels the book loop and gets back to its start. [3] sweep "count as the same loop", then "How many loops".
- **asked**: [0] the same book loop drawn from A one way, then from G the other way, "=" between, label "same loop". [1] the loop's six edges lift out as six orange bars, "6 edges → 1 loop".
- **try1**: pause card, question still visible.
- **sol1-skip**: [0] three loops drawn quickly over each other, then cleared. [1] book loop; `8 − 6 = 2`; C and D pulse with "?".
- **sol1-color**: [0] corners color in, then every edge blinks showing one end of each color. [1] a dot walks A→B→F→G, a strip of chips fills purple, green, purple, green. [2] the strip completes to six chips; "3 purple + 3 green". [3] corner tally: `4 − 3 = 1` purple, `4 − 3 = 1` green.
- **sol1-across**: [0] A and F on the front face joined by a dashed grey face diagonal, both purple, ✗. [1] skip A and F; at B the edges BA and BF fade, only BC is left; red ring on B, "dead end".
- **sol1-pairs**: [0] ring F (purple); lines glow to its three green neighbors B, E, G; then a dashed line through the cube to D, the fourth green corner. [1] two case cards: "ends of an edge" (small cube, CD marked) and "opposite corners" (small cube, D and F marked). No counts on them.
- **sol1-edge**: [0] skip C and D. [1] front and top faces tint like an open book, spine EF glows. [2] ring A, B, G, H; at each, its two remaining edges turn orange. [3] those edges are already the whole book loop (AB, AE, BF, FG, GH, HE); the spine EF stays grey. [4] slide the skipped edge around the 12 edges with a counter, its loop following; "12 loops".
- **sol1-opposite**: [0] skip D and F, dashed line between them. [1] at each of A, B, C, G, H, E one edge fades and two stay. [2] the zigzag loop draws. [3] step through the four pairs A–G, B–H, C–E, D–F with their loops; "4 loops".
- **sol1-answer**: [0] both case cards with the skipped pair and its one loop. [1] `12 + 4 = 16`, badge D, chime at the end of the line. [2] the intro cards return: "loops 16 > edges 12".
- **sol2-cut**: colors gone. [0] book loop; front + top tint amber, the other four faces tint pale grey (show a small second cube turned around, or a face counter "2 | 4"). [1] splits "1 | 5", "2 | 4", "3 | 3"; the smaller side is painted. For 3 | 3 it's a tie: either side. [2] "edges around the paint = 6".
- **sol2-two**: [0] front face painted, its four edges count 1–4, "4 ✗". [1] front + top pulled apart, `4 + 4 = 8`; the two copies of EF glow and close together. [2] `8 − 2 = 6 ✓`, book loop draws. [3] slide the shared edge around the 12 edges, counter to 12; small note "opposite faces don't touch: two regions, not one".
- **sol2-three**: [0] front, top, back in a row, shared edges EF and GH, `12 − 4 = 8 ✗`. [1] front, right, top around F, shared edges FB, FE, FG, `12 − 6 = 6 ✓`, zigzag loop draws. [2] keep the loop; repaint the other side: back, left, bottom around D. Same loop. [3] `8 ÷ 2 = 4`, then `12 + 4 = 16`. [4] pills "visits corners → colors", "surface → faces". Note for [0]: any three faces that include two opposite faces make a row, otherwise they meet at a corner.
- **traps** (one card at a time, small cube on each): [0] A: zigzag loop, "4 zigzag only", add "+ 12". [1] B: `8 × 1 = 8` struck; one zigzag loop lit with both F and D ringed. [2] C: book loop, "12 books only", add "+ 4". [3] E: `12 + 12 = 24`, edges then face diagonals light. [4] diagonal AF: both ends purple, ✗.
- **variant**: 3 by 3 grid, dots at x = 560, 960, 1360 (use 200 px spacing if the card needs room), 12 short lines. Card text: "A loop follows the lines, visits 8 different dots and ends where it started. Loops that use the same lines are the same loop. How many loops are there?" Do not draw an example loop.
- **try2**: pause card, variant visible.
- **variant-sol**: [0] corners and center purple, the four side dots green; "5 purple, 4 green". [1] `5 − 4 = 1` purple skipped. [2] skip the center: outer square loop, "1". [3] skip the bottom-left corner: the other three corners' lines turn orange (six lines), then the last two go through the center, since each of its two loose ends has only the center left; three unit squares tint as an L. [4] the skipped corner steps around four spots, counter 4; `4 + 1 = 5`, chime at the end of the line.
- **recap**: colored cube with the zigzag loop and its strip of chips. [0] chips alternate. [1] case cards ✓ "one of each color", ✗ "same color". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think it's **12**?" (96 px, "12" in red; it is a wrong choice). Figure on the right, big: the cube with the book loop in thick orange, all corners the same dark dot. No corner colors, no second loop, no 16, no choice row.
