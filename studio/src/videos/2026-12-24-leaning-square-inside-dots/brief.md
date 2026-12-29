# Build brief: 2026-12-24-leaning-square-inside-dots
AMC 8-style, `amc_practice_amc8_geometry_template:c1-386` (Level 4). Answer **24** (choice E, index 4). Variant answer **33**.
No parent (NEAR; Pick's rule lines borrowed from `2026-12-24-dots-inside-area-11` and `2026-12-01-slanted-parallelogram-dots`). Lines are 0-based per scene.

Prompt (verbatim): "On dot paper with dots 1 unit apart, a square has corners at the dots (0, 3), (4, 0), (7, 4) and (3, 7). How many dots lie strictly inside the square?"
Choices, in order: A 20, B 21, C 22, D 23, E 24.

## Figure (the bank has none)
Dot paper x and y from 0 to 7, (0, 0) at the BOTTOM left (flip y on screen). Square (0,3), (4,0), (7,4), (3,7), green outline with a very light fill.
Before the pause draw all dots the same light grey, with the corner coordinates as labels; never light or number the inside dots.

## Scenes
- **intro**: dot paper; the square's sides draw in turn.
- **question**: L0 name clip. L1 a bracket "1". L2 the four corner labels one by one as said. L3 prompt card, "strictly inside". L4 choice chips.
- **asked**: L0 the corner dot (4,0) with "on the edge: no". L1 the four corners get a small red ring.
- **try1**: pause, Countdown 5 s, square and prompt.
- **sol1-box**: L0 violet box (0,0)-(7,7), "7", "7". L1 the 36 dots with x and y from 1 to 6 light, `6 × 6 = 36`. L2 the four corner triangles tint red.
- **sol1-corner**: zoom on the triangle (0,0), (4,0), (0,3). L0 its rectangle (0,0)-(4,3), "4", "3". L1 dots x = 1, 2, 3 and y = 1, 2 light, `3 × 2 = 6`. L2 the cut from (0,3) to (4,0), step "1 across, 3/4 down".
  L3 heights 2 1/4, 1 1/2, 3/4 marked at x = 1, 2, 3 as open marks (no dots there). L4 split: (1,1), (2,1), (1,2) below the cut, (3,1), (2,2), (3,2) above; "3 and 3".
- **sol1-total**: L0 the triangle turns into the other three corners, `4 × 3 = 12`, those dots fade. L1 `36 − 12`, no result. L2 `= 24`, the inside dots light, "24 E", chime.
- **sol2**: L2 `area = inside + edge ÷ 2 − 1`. L3 `inside = area − edge ÷ 2 + 1`. L4 legs 4 and 3 on one side, `16 + 9 = 25`. L5 four corners ring, `4 ÷ 2 = 2`. L6 `25 − 2 + 1 = 24`.
- **traps** (this order): D 23 `25 − 2`; C 22 `25 − 4 + 1`; B 21 `25 − 4`; A 20 `25 − 4 − 1`; L4 a 2 by 2 square, "area 4", its 8 edge dots ring; L5 `4 − 4 + 1 = 1`, the middle dot lights.
- **variant**, **try2**: dot paper 0 to 8, square (0,3), (5,0), (8,5), (3,8), labels only.
- **variant-answer**: L0 box 8 by 8, `7 × 7 = 49`. L1 rectangle (0,0)-(5,3) and its cut. L2 `4 × 2 = 8`. L3 the cut, step "1 across, 3/5 down", split 4 and 4. L4 `4 × 4 = 16`, `49 − 16`. L5 `= 33`, chime. L6 `25 + 9 = 34`, `34 − 2 + 1 = 33`.
- **recap**: L0 two cards, "box − corners" and "Pick's rule". L1 `area − edge ÷ 2 + 1`. L2 `<SignOff text="See you at the next one!" />`.

## Traps
D 23: no plus one. C 22: all four edge dots taken away, not half. B 21: both slips. A 20: all four edge dots and then one more taken away.

## Not on screen before
- The box, 36, 12, area 25 or a rule: after the pause. 24 as the answer: sol1-total L2 (its chip is fine). 33: variant-answer L5.
- No length on the figure measures the answer (it is a count); don't label the side length 5.

## Thumb
Chip "AMC 8 Practice", hook **"Trapped! Count Them?"** (red "Count Them?"). Figure: the leaning square on dot paper, all dots the same grey. No box, no numbers.

## As built (Composition.tsx)
Grids: main dots 0–7 at 86 px (origin 190, 770), variant 0–8 at 70 px, zoom 150 px for sol1-corner (rectangle 4 × 3 only, no box scene change). Panel x = 1010.
sol1-corner L3: one row "height of the cut: 3 → 9/4 → 6/4 → 3/4" (at x = 0, 1, 2, 3), each value with its spoken step; sol2 rows: both rules (`edge ÷ 2`), `area = 4² + 3²`, `= 16 + 9 = 25`, `edge = 4, 4 ÷ 2 = 2`, `25 − 2 + 1 = 24`.
Traps: one card per choice (strike on the chip value, never on the true row; the wrong part red + a red note). 2 × 2 test drawn at (2,2)–(4,4).
Pause cards (try1/try2) use a short prompt ("Dots 1 unit apart. How many dots lie strictly inside …?") at 48 px with the corner labels on the figure, countdown scale 0.75.
Thumb: "Trapped! / Count Them?" on the grey dot paper with the square, no lit dots.
