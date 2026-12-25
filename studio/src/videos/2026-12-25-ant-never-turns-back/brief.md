# Builder brief: 2026-12-25-ant-never-turns-back

Question: `amc_practice_amc10_mixed_template:c2-059` (AMC 10-style, level 4)
Prompt: An ant starts at corner \(A\) of a cube. Each move, it walks along one edge to a neighboring corner, and it never goes straight back along the edge it just used. In how many different ways can the ant make exactly \(6\) moves and end at \(A\)?
Core trick: no-backtrack closed walks on a cube, sorted by shape: 6-edge loops through A (x2 directions) + "lollipops" (stick + square face).

Choices A 12 | B 18 | C 24 | **D 30** (correct) | E 36. Variant (triangle prism, 5 moves): **12**. `verify.py` asserts every number, walk and figure position below.
Line refs = `scene[i]`, 0-based. Hook pattern: **trap-first** (as assigned), paid off in `sol1-loops[1]` and `sol1-lollipop`.
Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="Now go try the variant again without me!" />`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.
Related, not duplicates: `2026-12-22-cube-bug-back-home` (the bug MAY turn back; table method), `2026-12-25-cube-loop-skips-two` (counts all undirected loops on the cube, no start, no lollipops).

Title + thumb pairs considered:
1. **"Ant on a Cube, No U-Turns: How Many Ways? | AMC 10 Counting" + "Six moves home?"** (chosen)
2. "This Ant Never Turns Back: How Many Ways? | AMC 10 Counting" + "Find its routes"
3. "The Lollipop Trap on a Cube | AMC 10 Counting" + "What's missing?" (gives the key insight away)
4. "6 Moves, Back at the Start: How Many Walks? | AMC 10 Counting" + "No U-turns!" (too close to cube-bug-back-home)
5. "24 or 30? An Ant Walks Home on a Cube | AMC 10 Counting" + "Which one?" (with this intro it reveals the answer)
Chosen over #2: it says "cube", the word people search, and "No U-Turns" gives the rule at a glance.

## Global rules
- Never show 30, `24 + 6` or highlight D before `sol1-answer[0]`. The plain choice row (question, try1) is fine. 24 may show from intro on, as the trap.
- Never draw or name a lollipop walk before `sol1-lollipop[4]` (the word waits for `[5]`). In the intro show only a "?". Never show `6` as a count of walks for case two before `sol1-lollipop[6]`. Never show the variant's 10 or 12 before their lines.
- Voice says "home" for A: from `asked[0]` on, A carries a small house icon beside its letter.
- Colors: walk so far = thick orange with an arrowhead and small move numbers; stick (first + last edge when they are the same) = purple `#7b61ff`; dead ends and traps red `#ef4343`; answer `#21c45d`.
- A walk always draws edge by edge along cube edges, one move at a time, never across a face. An edge walked twice (the stick) shows as two parallel strokes, 10 px each side of the edge, "out" and "home". Never animate a move that turns straight back, except the marked ✗ examples.
- Glass cube: all 12 edges solid grey; the three back edges AD, CD, DH a lighter grey. Any walked edge is full orange, back or not.
- Maths ≥ 48 px, stage above y ≈ 860, `<Countdown seconds={5}>` on both pause cards.

## Cube figure
Corner (x, y, z): x right, y back, z up. Screen: X = 180 + 400(x + 0.42y), Y = 720 − 400(z + 0.3y). Dot radius 18, letters 48 px just outside the drawing (D's letter goes above right of its dot). Text and equations go right of x ≈ 900.
| | A (home) | B | C | D | E | F | G (far) | H |
|---|---|---|---|---|---|---|---|---|
| (x,y,z) | 000 | 100 | 110 | 010 | 001 | 101 | 111 | 011 |
| screen | 180,720 | 580,720 | 748,600 | 348,600 | 180,320 | 580,320 | 748,200 | 348,200 |

Next to A: B, D, E. Across a face from A: C, F, H. Opposite: G. No corner sits on or near an edge that isn't its own.

## Scenes
- **intro**: cube from frame 0, an ant on A. [0] big "24" drops in, red ✗ on "wrong". [1] the ant shuffles at A, a "?" card appears. No walk drawn.
- **question**: full card (prompt + choices A–E) from the first frame, small cube beside it. [0] name line, no wordmark. [1] sweep "corner A", "one edge"; ant steps A→B. [2] sweep "never goes straight back"; a red ✗ arrow B→A. [3] sweep "exactly 6 moves", "end at A".
- **asked**: [0] house icon on A; loop A-B-C-G-H-D-A draws, its letters write out as a strip. [1] same loop reversed, second strip A-D-H-G-C-B-A, "≠" between. [2] two rule chips: "visit a corner twice ✓", "turn straight back ✗". No example walk for the ✓.
- **try1**: pause card, question still visible.
- **sol1-split**: [0] A's three edges glow. [1] two case cards: "different edges", "same edge". [2] card one opens: 3 out arrows, then 2 return arrows for each; `3 × 2 = 6 pairs`.
- **sol1-tree**: cube left, tree right (branches B–C–G–H–D, B–F–E–H–D, B–F–G–H–D, B–F–G–C–D). [0] AB lights as "move 1" out, DA as "move 6" home. [1] four empty slots between B and D: "4 moves". [2] ant B→C→D, D pulses with "too early, 2 moves left". [3] D out and back on the same edge, red ✗. [4] C→G→H→D draws, tree branch 1 ✓ (side note at G: "F isn't next to D"). [5] B→F→E; E→A flashes red ✗ "home too early" (small A→D→A: "straight back"); then H, D; branch 2 ✓. [6] F→G, then the ends H→D and C→D one after the other; branches 3, 4 ✓; `1 + 1 + 2 = 4`.
- **sol1-loops**: [0] the pair (out, home) steps through B→D, B→E, D→B, D→E, E→B, E→D with a counter; `6 × 4 = 24`. [1] 24 with an amber "?"; case card "same edge" pulses.
- **sol1-lollipop**: [0] AB turns purple, arrows out and home on it, "?". [1] AB stays; ring B, four slots "B → … → B". [2] B→C→D; from D two arrows, to C and to A. [3] D→C red ✗; then D→A→B→A with the last move red ✗. [4] clear; B→C→G→F→B draws, face BCGF tints amber. [5] the purple home stroke B→A; a small lollipop doodle (stick + square) beside it, label "lollipop". [6] the square turns the other way (B-F-G-C-B), "2 directions"; the stick moves to AD (square D-C-G-H), then AE (square E-F-G-H); `2 × 3 = 6`.
- **sol1-answer**: [0] case cards with 24 and 6; `24 + 6 = 30`, badge D, chime at the end of the line.
- **sol2-halves**: [0] loop A-B-C-G-H-D-A: moves 1–3 orange, 4–6 blue, cut at G. [1] the blue arrows flip: A-D-H-G. [2] branching tree `3 × 2 × 2 = 12`.
- **sol2-ends**: [0] C, F, H glow; faint face diagonals from A (dotted, not walked), each with "2 walks". [1] example A→B→C, then C→G and C→D as the two onward edges. [2] corner tallies: G 6, B 2, D 2, E 2; `6 + 2 + 2 + 2 = 12`.
- **sol2-join**: [0] orange and blue halves meet at G. [1] ✗ both arriving on CG; ✓ one on CG, one on HG. [2] three edges into G (from C, F, H) tagged 2, 2, 2; pick a first half on CG, the two on CG grey out, 4 stay. [3] `6 × 4 = 24`. [4] at B: halves A-D-C-B and A-E-F-B; swap their order, "2 ways". [5] B, D, E: `3 × 2 = 6`, `24 + 6 = 30 ✓`. [6] lollipop A-B-C-G-F-B-A with G ringed as the middle stop; a "6 lollipops" tag slides inside the 24 card, which splits as "18 loops + 6 lollipops"; the 6 card reads "6 loops". [7] pills "shapes: see every walk", "halves: short lists".
- **traps** (one card at a time, small cube on each): [0] C: `24` + greyed lollipop "+ 6 missing". [1] A: `12 loops`, one loop with arrows both ways, "× 2". [2] B: `12 + 6 = 18` struck, "12 needs × 2". [3] E: `6 × 6 = 36`, the two halves both on CG, red ✗ at G.
- **variant**: prism figure, card text: "An ant starts at corner P of a triangle prism. Each move, it walks along one edge to a neighboring corner, and never goes straight back along the edge it just used. In how many ways can it make exactly 5 moves and end at P?" [0] both triangles, then the uprights. [1] ant on P, ✗ on turning back. [2] sweep "exactly 5 moves", "end at P". No example walk.
- **try2**: pause card, variant visible.
- **variant-sol**: [0] P-Q-T-U-R-P, "1". [1] P-Q-T-U-S-P and P-Q-R-U-S-P, "2"; then P-R-U-T-S-P and P-R-Q-T-S-P, "2". [2] `1 + 2 + 2 = 5`, `5 × 2 = 10`. [3] purple stick PS, triangle S-T-U-S, then S-U-T-S; "2". [4] P-Q-R-P-Q, then Q→P red ✗. [5] `10 + 2 = 12`, chime at the end of the line.
- **recap**: [0] one loop with arrows both ways, and one lollipop, side by side. [1] SignOff.

## Prism figure (variant)
P (520,700), Q (920,700), R (760,560) bottom; S (520,360), T (920,360), U (760,220) straight above them. Edges PQ, QR, RP, ST, TU, US, PS, QT, RU. RU crosses ST at (760,360): no dot there, and RU is lighter grey behind ST. Shift the whole figure if the card needs room.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Six moves **home?**" (96 px, "home?" in red). Figure on the right, big: the glass cube, the ant on A with a house icon, one orange arrow A→B and a small red no-U-turn sign at B. No full walk, no lollipop, no numbers, no choice row.
