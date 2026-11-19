# Builder brief: 2026-11-17-right-triangles-two-rows

Question `amc_practice_amc8_counting_template:c1-563`. Answer **C = 46**. Variant answer **68** (two rows of six dots).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers below are 0-indexed within each scene (L0 = first line).

Choices (letters fixed): A 40, B 43, C 46, D 52, E 100.

## Global rules
- Never show 46 (or a running total reaching it) before `count` L0. Never show 68 before `variant-answer` L3.
  No counter that sweeps through choice values (40 → 43 → 46). In `case2`, the slanted count goes 3 then 6 only (shown as "3", then "3 + 3 = 6"); the running total "40 + 6" appears only in `count`.
- Hook payoff ("which kind wins?") is revealed in `count` L1 only. Don't label the 40 as "the winner" earlier.
- Stage above y ≈ 860; all numbers/maths ≥ 48 px; `\dfrac` for any fraction (radius `\dfrac12`).
- Colours: upright (case one) triangles = primary green `#0cc281`; slanted (case two) triangles = purple `#7b61ff`;
  failed tests / trap cards = red `#ef4343` (✗); confirmed = success `#21c45d` (✓). Square-corner mark = small square at the vertex.
- "Square corner" = right angle. Always draw the small right-angle square at the corner being discussed.

## The figure (base for every scene)
Bank SVG: viewBox 280×115, dots at x = 30, 85, 140, 195, 250 (55 apart), y = 30 (top row) and y = 85 (bottom row), r = 4.
Rows are exactly 1 unit apart = same as neighbour spacing, so the figure is a 4×1 unit strip of SQUARE cells (keep the aspect true:
a slanted triangle's legs must look like exact 45° lines; if spacing were stretched the "square corner" would look wrong).
Suggested stage: unit u = 200 px, dots at x = 560 + 200·i (i = 0..4 → 560…1360), top row y = 300, bottom row y = 500, dot r ≈ 14 px,
dark `#333`. Leaves the right side x ≈ 1420–1880 for a panel of equation rows / tables. Use math coordinates in the head:
dot (i, j), i = 0..4 across, j = 1 top / 0 bottom. Label dots 1–5 under the bottom row only where the narration names positions
("second, third, fourth", "dots one and three…") — small grey numbers ≥ 48 px.

## Scenes

### intro (1 line, figure on screen from frame 0)
- L0: the 10 dots. Two example triangles fade in side by side above/over the figure: one upright (green: dots (0,0),(2,0),(0,1),
  right-angle square at (0,0)) tagged "straight-up side", and one slanted (purple: (1,0),(3,0),(2,1), square at (2,1)) tagged
  "no straight-up side". A big "Which kind wins? Guess first!" header. No numbers.

### question (4 lines)
- L0: question card: "10 points in two rows of 5", figure.
- L1: dimension marks: "1" between two neighbouring top dots, "1" between the rows (vertical bracket).
- L2: the question text "How many right triangles have all three vertices among these points?" + choices row A 40 · B 43 · C 46 · D 52 · E 100.
  Full question visible by ≈ 8 s.
- L3: (name line) nothing new; keep the card.

### asked (3 lines)
- L0: draw one right-angle square symbol + "90°" chip.
- L1: highlight three dots in the top row joined by one straight line, red ✗ "a line, not a triangle".
- L2: highlight two dots in the bottom row (green ring) + one dot in the top row (labelled "lone dot"). Caption-panel: "2 in one row + 1 lone dot".

### try1 (pause, hold 5) — `<Countdown seconds={5}>`, figure + question still visible.

### case1 (5 lines) — chapter "Solution 1: find the square corner"
- L0: header "Where is the square corner?" Two option chips: "at a row dot" (case 1) / "at the lone dot" (case 2).
- L1: chip "Case 1" lights. Draw corner dot (0,0) with the square mark.
- L2: from (0,0): a horizontal side to a row partner (2,0), and the other side going straight up to (0,1) (the only dot straight across).
  Side note "must go straight up". Green triangle.
- L3: show "10 choices" (all ten dots pulse once as corner candidates) then "4 choices" (with corner (0,0) fixed, step the partner
  dot through (1,0),(2,0),(3,0),(4,0) one at a time, faint ghosts, ×4 counter). Screen: `10` and `4`.
- L4: `10 × 4 = 40` on the right panel. Small note "one square corner each → no repeats".

### case2 (14 lines)
- L0: chip "Case 2: square corner at the lone dot?" Lone dot (2,1) on top.
- L1: example: row dots (2,0) and (4,0). (2,0) is straight below the lone dot → the square mark appears at (2,0), not at the top. Note "→ case 1".
- L2: example: lone dot (0,1), row dots (2,0),(4,0) — both to the right. Both sides lean right; show the narrow angle at the top
  (arc, red ✗ "less than 90°").
- L3: lone dot (2,1), one row dot to its left, one to its right; brackets "p steps left", "q steps right" under the row.
- L4: side from (2,1) to (1,0): legs "1 across, 1 down", row: `1² + 1² = 2`.
- L5: triangle (1,0),(3,0),(2,1) in purple. Table row: `1 & 1:  2 + 2 = 4 ;  2² = 4  ✓`.
- L6: triangle (1,0),(4,0),(2,1): long-right side "2 across, 1 down": `2² + 1² = 5`.
- L7: table row: `1 & 2:  2 + 5 = 7 ;  3² = 9  ✗` (red).
- L8: lone dot (1,1), row dots (0,0),(4,0) (1 left, 3 right): `1 & 3:  2 + (3² + 1) = 12 ;  4² = 16  ✗`.
- L9: lone dot (2,1), row dots (0,0),(4,0): `2 & 2:  5 + 5 = 10 ;  4² = 16  ✗`.
  (These four rows — (1,1),(1,2),(1,3),(2,2) — are every left/right split that fits in 5 dots, up to flipping; the longest side is at most 4.)
- L10: note "long side ≤ 4 (five dots)" and a small mirror icon next to rows 1&2 and 1&3 ("2 & 1", "3 & 1" same sums).
- L11: row 1&1 stays ✓ (pulse); the others dim.
- L12: lone dot slides dot-to-dot (no smooth tween) over top positions 2, 3, 4 (i = 1, 2, 3), each with its purple triangle
  (base = the dots one left and one right below). Ghosts stay. Counter "3". Mark positions 1 and 5 with "no neighbor on one side".
- L13: flip: the same three with the lone dot in the BOTTOM row (base in top row). Show `3 + 3 = 6`.

### count (2 lines)
- L0: big panel `40 + 6 = 46`, answer reveal (Answer component, chime at END of line), choice C highlighted.
- L1: hook payoff: two bars/chips "with a straight-up side: 40" (green, crown/✓) vs "without: 6" (purple).

### circle (7 lines) — chapter "Solution 2: the circle test"
- L0: row pair (1,0),(3,0) highlighted; draw a circle with that segment as diameter (centre (2,0), radius 1 unit).
  Draw only the UPPER semicircle (toward the other row) in this whole scene: with u = 200 a full four-step circle would reach y = 900, under the captions.
- L1: note "lone dot on the circle ⇔ square corner at the lone dot". Small demo: a point on the circle with the right-angle square at it.
- L2: one-step pair (0,0),(1,0): circle radius `\dfrac12` — visibly doesn't reach the top row (red ✗). Screen "r = ½" as `\dfrac12`.
- L3: two-step pair (1,0),(3,0): radius `1`; the circle passes exactly through top dot (2,1) — pulse it, purple ✓.
- L4: three-step pair (0,0),(3,0): radius 1.5, crosses the top row at x ≈ 0.38 and 2.62 (between dots); four-step pair (0,0),(4,0):
  radius 2, crosses at x ≈ 0.27 and 3.73. Mark the crossings with small red ✗ between dots. Screen: "3 steps", "4 steps", no decimals.
- L5: the three two-step pairs in the bottom row: dots 1&3, 2&4, 3&5 (label dots 1–5 under the row), each with its small circle stepping
  dot to dot. Screen "3 per row", `3 × 2 = 6`.
- L6: chip "rows farther apart? circle test". No new numbers.

### traps (5 lines) — chapter "Common traps"; one red-bordered card per wrong choice, with the sum on the card
- L0: card A `40` = "case 1 only" (green triangles only).
- L1: card B `40 + 3 = 43` = "flipped three forgotten" (spoken "forty plus three").
- L2: card D `40 + 12 = 52` = "six counted twice" (show `6 + 6 = 12`).
- L3: card E `100` = "every triangle".
- L4: on card E: `4 + 3 + 2 + 1 = 10` pairs a row, `10 × 5 × 2 = 100` (100 was spoken on L3).

### variant (1 line) — chapter "Your turn: two rows of six"
- L0: figure with 6 dots per row (u = 180 px, x = 450 + 180·i, i = 0..5, same rows). Text "two rows of 6, 1 unit apart. How many right triangles?" No numbers beyond 6 and 1.

### try2 (pause, hold 5) — `<Countdown seconds={5}>`, variant figure visible.

### variant-answer (4 lines) — chapter "Two rows of six: the answer"
- L0: `12 × 5 = 60` (12 dots, 5 partners each).
- L1: one purple triangle: lone dot over the middle of a two-step pair.
- L2: top-row dots 2–5 lit in turn (dots 1 and 6 dim), "4 per row", `4 × 2 = 8`.
- L3: `60 + 8 = 68` reveal (chime at end of line).

### recap (3 lines)
- L0: big sentence "Sort by where the square corner sits."
- L1: two chips: "straight-up sides: quick count" (green) · "slanted ones: hunt separately" (purple).
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep counting carefully!" />`

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"How many right triangles?"** (or "Spot them ALL?"). Figure: the 10 dots big, with one green upright
and one purple slanted triangle drawn (as in the intro), right-angle squares visible. Never 46, no choices row, no captions.

## meta.json text
- **title** (≤ 70): `AMC 8 Practice: Right Triangles on Two Rows of Dots — Spot Them All?` (68 chars)
- **description**:
  ```
  AMC 8 practice problem on counting right triangles on two rows of dots, solved by sorting cases and a circle test. (Level 5 of 5)
  Ten dots, two rows. Most right triangles are easy to spot, but some hide with no straight-up side.
  Vantee sorts them by where the square corner sits, checks the tricky shapes with Pythagoras, then shows a quick circle test.
  Then try a variant with two rows of six dots.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Ten points in two rows of five; neighbors and rows are 1 unit apart. How many right triangles have all three corners on these points? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_counting_template:c1-563`
