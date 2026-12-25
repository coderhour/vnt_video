# Builder brief: 2026-12-25-growing-odd-moves

Question: `amc_practice_amc10_mock_test_template:c1-270` (AMC 10-style, level 4)
Prompt: A robot starts at \((0, 0)\) and makes \(10\) moves. On its \(k\)th move it goes \(2k - 1\) units, either right or up (it chooses each time). How many different points can the robot end at?
Core trick: the point is fixed by the total moved right, a subset sum of 1, 3, 5, …, 19; every total 0–100 works except 2 and 98.

Choices A 51 | B 97 | **C 99** (correct) | D 100 | E 101. Variant (six moves of 3, 4, 5, 6, 7, 8 units): **30**. `verify.py` asserts every number. 58 lines.
Line refs = `scene[i]`, 0-based. Hook pattern: **real-world setup** (a delivery robot whose moves keep growing).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.
Related, not duplicates: `2026-12-25-robot-dog-ten-walks` (iterated function), `2026-12-25-plus-minus-powers-of-two` (signed binary sums), `2026-12-14-bug-nine-steps` (parity on a grid).

Title + thumb pairs considered:
1. **"Right or Up, 10 Times: Where Can It End? | AMC 10 Counting" + "Think it's 101?"** (chosen)
2. "10 Growing Moves: How Many Endings? | AMC 10 Counting" + "Not 1,024!"
3. "The Robot With Growing Steps | AMC 10 Counting" + "How Many Stops?"
4. "1,024 Routes, How Many End Points? | AMC 10 Counting" + "Fewer than you think"
5. "Two Spots This Robot Can't Reach | AMC 10 Counting" + "Which Two?" (gives the answer away: rejected)
Chosen over #2: it is a full question in 40 characters, and 101 is a real wrong choice.

## Global rules
- Never show 99, or highlight C, before `sol1-answer[4]`. Never show 98 as a hole before `sol1-answer[3]`. Never show 2 as a hole before `sol1-small[2]`.
- Never state "n² − 1" or "always two holes" as a formula: the voice only says "two holes" for the lists on screen.
- Never draw the row of all end points, or any gap in it, before `sol1-answer[3]`. Before that the diagonal x + y = 100 is only a faint dashed line.
- Never show variant totals, holes or 30 before their lines in `variant-sol`.
- Say "move of seven" = the move 7 units long, not the 7th move. Label moves by length.
- Colours: right moves green `#0cc281`, up moves purple `#7b61ff`; old list green, slid copy purple; holes = dashed `#ef4343` outline, empty inside; a filled hole turns solid in the colour of the list that filled it; answer `#21c45d`.
- The robot moves along the grid in whole straight moves, never diagonally. KaTeX ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figures
**Street grid** (intro, question, asked, sol1-total, sol2-flip, traps): P(x, y) = (180 + 6.8x, 820 − 6.8y), x and y 0…100 (square 180–860 by 140–820), light grid line every 10 units, equal scales. Labels "0", "100" on both axes, 48 px.
Sample route (right first, alternating): (0,0) → (1,0) → (1,3) → (6,3) → (6,10) → (15,10) → (15,21) → (28,21) → (28,36) → (45,36) → (45,55). Moves 1 and 3 are only 7 and 20 px, so never label them on the street; use the length chips instead.
**Length chips** 1, 3, 5, 7, 9, 11, 13, 15, 17, 19: a row on the right panel, x from 950, pitch 90, y 200; two rows of five if they need more room.
**Tile strip** (sol1-small, sol1-slide): tiles 0…16, centres x = 256 + 88t, 78 px wide, number inside at 48 px. Old list at y 300, copy at y 440, merged result at y 640. Strip length = the current total + 1 tiles.
**Long bars** (sol1-answer): X(t) = 180 + 15.6t, t 0…100, cells 15.6 px wide, bar height 80. Old bar at y 260, copy at y 400, merged bar at y 600. Holes are one cell wide with a leader line to a 48 px label above or below. End labels 0, 81, 19, 100.
**Number board** (sol2-build, sol2-count): tiles 0…52 in rows of ten (0–9 on top, …, 50–52), left panel, centres x = 150 + 88·(ones), y = 170 + 115·(tens); tile 80 px. Equation rows on the right panel from x 1080.
**Variant strip** (variant-sol): tiles 0…16 as in the tile strip, y 300.

## Scenes
- **intro**: street grid from frame 0, robot at (0,0). [0] robot runs the first moves of the sample route, each longer than the last, up to (15,21). [1] small right and up arrows at the robot; a "?" pulses farther up the grid (not on a marked end point).
- **question**: full card with prompt and choices A–E from the first frame, small grid beside it. [0] name line, no wordmark. [1] ring (0, 0), sweep "10 moves". [2] sweep "2k − 1 units", then "either right or up". [3] sweep "How many different points".
- **asked**: [0] `k = 1 → 1`, `k = 2 → 3`, `k = 3 → 5`, …, `k = 10 → 19`, the chips fill in. [1] two mini routes with moves 1, 3, 5, 7 only, own zoomed grid: right on 1 and 7 (up on 3 and 5), and right on 3 and 5 (up on 1 and 7). Both end at (8, 8). One dot, tag "2 routes, 1 end point". Pill "count points, not routes".
- **try1**: pause card, question still visible.
- **sol1-total**: [0] sample route draws; chips 1, 5, 9, 13, 17 turn green, 3, 7, 11, 15, 19 purple; `1+5+9+13+17 = 45` right, `3+7+11+15+19 = 55` up. [1] `45 + 55 = 100`, then "always?". [2] arcs join 1–19, 3–17, 5–15, 7–13, 9–11, each "20"; `5 × 20 = 100`. [3] row `up = 100 − right`; the dashed diagonal appears, dot at (45, 55), "45" drops to the x-axis. [4] pill "Which totals can we make from 1, 3, 5, …, 19?", using each length at most once.
- **sol1-small** (tile strip): [0] tiles 0, 1. [1] copy tiles 3, 4 with a "+3" slide arrow. [2] merged 0, 1, _, 3, 4; slot 2 gets the dashed hole. [3] copy slides by 5: the tiles 0, 1, 3, 4 become 5, 6, 8, 9 and the copy carries its hole to 7. [4] merged 0–9 with holes 2 and 7; brackets "2 above the bottom" (0 → 2) and "2 below the top" (9 → 7).
- **sol1-slide**: [0] old list 0–9 with holes 2 and 7; the copy slides by 7 to 7–16 with holes 9 and 14. [1] column 7 lights: copy tile 7 drops into the merged slot; then column 9: old tile 9 drops in. [2] slot 2: chip 1 "too small", chips 3, 5, 7, … "too long". [3] slot 14: the old bar's end at 9 is marked, an arrow falls short. [4] merged 0–16 with holes 2 and 14, same two brackets.
- **sol1-answer** (long bars): [0] three quick merged bars stacked, lengths 0–25 (holes 2, 23), 0–36 (2, 34), 0–49 (2, 47); only outer holes remain. [1] these clear; old bar 0–81, holes 2 and 79. [2] copy slides by 19 to 19–100, holes 21 and 98 (do not label 98 yet, it stays a plain gap); 79 fills with `60 + 19 = 79`, 21 fills from the old bar. [3] merged bar 0–100, labels 2 and 98. [4] `101 − 2 = 99`, badge C, chime at the end of the line.
- **sol2-flip**: [0] a 0–100 bar, the left half 0–50 glows. [1] street grid: a mini route with only the move of 3 to the right, then its mirror image in the line y = x (rights and ups swapped); end points (3, 97) and (97, 3). [2] pairs on the bar joined by arcs: 0–100, 3–97, 45–55; row `t ↔ 100 − t`.
- **sol2-build** (number board): [0] 0 lights ("all up"), then 1, 3, 5, …, 19. [1] 4, 6, …, 20 light; rows `1 + 3 = 4`, `1 + 5 = 6`, …, `1 + 19 = 20`. [2] tile 2: `1 + 1`, second 1 struck, "only one 1". [3] `19 + (3 to 18) = 22 to 37`, small note "3 to 18 use only 1, 3, …, 17"; tiles light in a sweep. [4] `19 + 17 + (3 to 16) = 39 to 52`, note "3 to 16 use only 1, 3, …, 15". [5] ring the skipped 21 and 38; `17 + 3 + 1 = 21`, 21 lights. [6] `19 + 15 + 3 + 1 = 38`, 38 lights.
- **sol2-count**: [0] board 0–50 full but 2; arc from 2 to 98 on the 0–100 bar. [1] `101 − 2 = 99`. [2] pills "grow the list → the pattern" and "build and flip → one answer fast".
- **traps** (one card at a time, with the 0–100 bar on top): [0] E: `0, 1, 2, …, 100 → 101`, slot 2 rings red. [1] D: `101 − 1 = 100`; slot 98 rings, `98 right → 2 up`, the 2 struck. [2] B: `101 − 4 = 97`, removed: 0, 2, 98, 100. [3] street: all-up route to (0, 100), then all-right route to (100, 0), both ticked. [4] A: `0, 2, 4, …, 100 → 51`; then 1 right on the first move, `1 right, 99 up ✓`.
- **variant**: card "A robot makes 6 moves: 3, 4, 5, 6, 7 and 8 units, each right or up. How many different points can it end at?" Chips 3–8. [1] sweep "right or up", then the question.
- **try2**: pause card, variant card visible.
- **variant-sol** (variant strip): [0] `3+4+5+6+7+8 = 33`; strip 0–16 outlined, a second strip 17–33 greyed out below at y 640 with a flip arrow `t ↔ 33 − t`. [1] 0 lights; 1 and 2 become holes. [2] 3–8 light; then `3+6 = 9`, `3+7 = 10`, `3+8 = 11`. [3] `8+4 = 12`, `8+5 = 13`, `8+6 = 14`, `8+7 = 15`, then `8+5+3 = 16`. [4] `17 − 2 = 15`; the lower strip fills but 31 and 32; `15 + 15 = 30`, answer badge, chime at the end of the line.
- **recap**: the merged 0–100 bar. [0] pill "count the totals, not the routes". [1] glow on hole 2, then an arc to hole 98. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think it's **101**?" (96 px, "101" in red; it is a wrong choice). Figure on the right, big: the growing staircase of the sample route on a light grid, green right moves and purple up moves, thick lines, a small robot at the start and a big "?" at the end. No 99, no holes, no end-point row, no choice row.
