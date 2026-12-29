# Build brief: 2026-12-24-outline-forty-few-squares
AMC 8-style, Level 4, `amc_practice_amc8_geometry_template:c1-214`. Answer **19** (index 2, choice C). Variant answer **22**.
Nearest video: 2026-11-29-longest-grid-outline (NEAR: a grid limits the shape there; here only the count matters). Its "shared side costs two" animation (sol1-cost) and perimeter counter (sol1-comb) can be reused.

Prompt (verbatim): "A flat shape is made of \(1\) by \(1\) squares joined edge to edge, with full sides touching. Its perimeter is \(40\). What is the smallest number of squares it can have?"
Choices: A \(10\), B \(18\), C \(19\), D \(20\), E \(21\)

## Global rules
- Line numbers are 1-based in each scene. Shown == said. `caption_digits` is on.
- Colours: squares light green with outline (perimeter) #0cc281, hidden sides violet #7b61ff dashed, wrong red #ef4343.
- Choice chips neutral until the reveal; card and chips on screen from question L1. Pause cards: 5 s countdown, question still visible.
- Reveal lines get the one strong motion beat and a chime at the end of the line.

## Figures
- PRE (before the pause): cells (0,0) (1,0) (2,0) (0,1) (1,1) (2,1) (1,2), side about 120 px, tag "just an example". Seven squares, perimeter 12: no choice and not 40 (asserted). No counter beside it, and never a row.
- ROW (from sol1-count L5): 19 squares of 84 px, 1596 px wide, x from 162 to 1758.
- STRIP (variant-answer L6): 22 triangles of side 130 px, height 113 px, up and down in turn: 11.5 sides wide (1495 px), x from 212 to 1707.

## Scenes
- intro: PRE from frame 0, its outline drawn round by a moving dot, "perimeter 40?" with a "?" for the number of squares.
- question: card in, PRE shrinks left. L2 mark "1 by 1", "full sides touching" (a corner-only touch crossed out); L3 mark "40", then "smallest number"; L4 chips pulse.
- asked: L1 PRE's inner sides go dashed violet, the outline stays green. L2 a cloud "shape = ?", "fewest squares".
- sol1-grow: L1 empty stage, counter "perimeter". L2 one square, counter 4. L3 a second square slides up, "+4". L4 the touching sides vanish, "−2", "4 − 2 = 2", counter 6. L5 a new square at several spots, "+2 at most". L6 a square dropped into an L-shaped nook touches two: "+4 − 4 = 0".
- sol1-count: L1 "40 − 4 = 36". L2 "36 ÷ 2 = 18 new". L3 "18 + 1 = ?". L4 REVEAL "19 squares", badge C. L5 ROW builds. L6 top 19, bottom 19, ends 1 and 1, "= 40" ✓.
- sol2: L1 loose squares, all sides lit. L2 a join hides two sides. L3 a small chain: 4 squares, 3 joins (dots and links). L4 "18 squares: 72 − 34", 17 joins. L5 "= 38 < 40" ✗, arrow "fewer squares: smaller still". L6 "19 squares: 76 − 36 = 40" ✓. L7 pill "longest perimeter for a given number of squares".
- traps: L1 (A) ten loose squares, "40 ÷ 4", red "not joined". L2 (B) the first square greyed out, "18 new + 1". L3 (D) "40 ÷ 2 = 20", the two row ends blink. L4 row of 20, "42". L5 (E) "(40 + 2) ÷ 2 = 21" red. L6 "(40 − 2) ÷ 2 = 19" green.
- variant: a small clump: one triangle with a neighbour on each of its three sides (4 triangles), tag "just an example", "perimeter 24", "fewest triangles?". try2: pause.
- variant-answer: L1 one triangle, counter 3. L2 a second one joins: "+3 − 2 = 1". L3 "24 − 3 = 21". L4 "21 + 1 = ?". L5 REVEAL "22 triangles". L6 STRIP, top 11, bottom 11, ends 1 and 1.
- recap: L1 one square plus a joining square, "+2 at most"; L2 the counter climbs 4, 6, 8, …; L3 SignOff "Happy building!".

## Traps
- A 10: squares that never touch (bank note). B 18: forgets the first square. D 20: half of forty, forgets the ends (bank note). E 21: adds the ends instead of taking them away.

## Not on screen early
- Any straight row, "+2", hidden-side arithmetic or 36 before sol1-grow. 19 outside its chip before sol1-count L4. ROW before sol1-count L5. A strip, 21 as "new triangles" or 22 before variant-answer L3 to L6.

## Thumb
Hook "How Low Can It Go?"; chip "AMC 8 Practice"; PRE with a glowing outline and "40" on it, "? squares". No row, no count.

## As built (Composition.tsx)
- New composition (not a copy of the parent). sol1-grow = squares A, B, C, then a nook square (counter 4, 6, 8, 8); sol1-count has the 36 / 18 arithmetic, reveal badge "C" and the ROW with top / bottom / end highlights; sol2 uses chain and snake figures (18 and 19 tiles joined by links) instead of loose squares for the counts.
- traps: four red cards (10, 18, 20 with its row of 20 = 42, 21), then a centre panel "40 − 2 = 38, 38 ÷ 2 = 19". Narration hold of traps raised to 1.3 s so 19 stays on screen 2 s.
- variant: a 4-triangle clump (perimeter 6) tagged "just an example"; variant-answer: two joined triangles, then the 22-triangle strip.
- Thumb: "How low can it go?", PRE's outline without grid lines (its 7 squares have outline 12, not 40), "? squares" inside, "perimeter 40" below.
- After the review: sol1-count keeps the sums until "put them", then the ROW builds; variant-answer goes back to one triangle (perimeter 3) for the 24 − 3 sum and keeps 22 until "strip"; trap card 18 has a "…" gap; recap grows 1, 2, 3 squares with 4, 6, 8.
