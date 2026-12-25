# Build brief: 2026-12-24-tilted-rectangle-top
AMC 8-style (Level 4), app-first. Question `amc_practice_amc8_geometry_template:c1-869`. Answer **12** (fourth choice, index 3).
Variant (corners (2,3) and (8,11), area 150) answer **20**. NEAR: no parent; every scene is new. The bank has no figure. `narration.json` + `verify.py` are the contract.
Lines are 1-based within a scene. Stage above y = 860. Numbers at least 48 px.

Prompt (verbatim): "Two corners of a rectangle are \((1, 1)\) and \((5, 4)\), and they are joined by a side. The rectangle has area \(50\), and its other two corners are above that side. What is the \(y\)-coordinate of the highest corner?"
Choices in order: 8, 9, 10, 12, 13.

## Figures (units, y up)
- SKETCH, before the pause (off-scale): plain axes with NO ticks, numbers or grid. Side (1,1) to (5,4) solid with both points labelled. Other two corners dashed at (-3.2, 6.6) and (0.8, 9.6):
  the other side is drawn 1.4 times the known side (the truth is 2 times). By the labelled points the top reads about 9.6, nearest 10, not the answer. Tag "not to scale". "area 50" inside, "?" on the top corner.
- TRUE figure, from sol1-side on: grid with ticks, x from -6 to 6, y from 0 to 13, about 58 px per unit. P (1,1), Q (5,4), top corner T (-1,12), other corner S (-5,9). T and S stay hidden until named below.
- Colours: known side green #0cc281, other side purple #7b61ff, little triangles pale fills of the same colour.

## Must not appear early
- 12, T's coordinates or a tick before sol1-turn L7; (S's 9 only from traps L1). 10 as a length only from sol1-side L5; 8 up / 6 left only from sol1-turn L4.
- L6 of sol1-turn shows "4 + 8" with no result. Variant's 20 only at variant-answer L6; L5 shows "11 + 9" with no result.

## Scenes
- intro: sketch, leaning rectangle draws in, "?" on its top corner.
- question: prompt card left, sketch right. L2 points and side pulse. L3 "area 50", dashed corners pulse. L4 dotted level line from the top corner to the y-axis, "?" there. L5 choices light in turn.
- asked: same level line pulses. try1: pause card, 5 s countdown, question still visible.
- sol1-side: true grid with P, Q only. L1 arrow P to Q. L2 legs 4 across, 3 up. L3 right triangle filled, right angle mark at (5,1). L4 row "4² + 3² = 16 + 9 = 25", side label 5. L5 row "50 ÷ 5 = 10".
- sol1-turn: L1-2 at Q, a copy of the triangle (drawn so the side starts at Q) turns 90° counter-clockwise: now 4 up, 3 left, tip at (2,8). L3 label 5 on it, target 10. L4 a second copy continues to T: labels "8 up", "6 left".
  L5 P and Q compared: heights 1 and 4. L6 row "4 + 8". L7 big 12, T lands, level line to the y-axis; chime at line end.
- sol2: L1 square on PQ: (1,1), (5,4), (2,8), (-2,5). L2 "25", then a second square on top: (2,8), (-1,12), (-5,9), (-2,5); row "2 × 25 = 50". L3 edge from Q: 4 up, 3 left. L4 height markers 4, 8, 12. L5 "When to use it" pill.
- traps, one red card each: L1-2 (9) S at (-5,9), row "1 + 8 = 9", T above it. L3 (10) other side labelled 10, its climb labelled 8. L4 (8) row "climb 8", missing "+ 4". L5 (13) row "5 + 8 = 13", the 5 of (5, 4) circled as x.
- variant / try2: sketch, no ticks: (2,3), (8,11) labelled, dashed corners at (-5.2, 8.4) and (0.8, 16.4), tag "not to scale", "area 150".
- variant-answer: true figure, corners (-10,12) and (-4,20). L1 legs 6, 8. L2 row "6² + 8² = 36 + 64 = 100", length 10. L3 "150 ÷ 10 = 15". L4 turned triangle "6 up", then "1½ × 6 = 9". L5 "11 + 9". L6 big 20.
- recap: L1 quarter turn swaps the two legs; L2 the higher end pulses; SignOff "Keep on climbing!".

## Traps, one line each
9 = the other new corner; 10 = length of the other side; 8 = the climb without the starting 4; 13 = climb added to the x-coordinate.

## Thumb
Chip "AMC 8 Practice", hook "Find the Top" (last word red). Figure: the off-scale sketch with (1, 1), (5, 4), "?" on the top corner. No grid, no squares inside it.
