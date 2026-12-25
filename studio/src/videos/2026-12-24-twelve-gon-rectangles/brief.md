# Build brief: 2026-12-24-twelve-gon-rectangles
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-394` (Level 4). Answer **15** (choice C, index 2). Variant (regular 16-gon): **28**.
NEAR: new script. For the ring drawing see `2026-12-14-twelve-gon-right-triangles` (12-gon on its circle, diameters). Lines are 0-based per scene.

Prompt (verbatim): "How many rectangles (including squares) have all four vertices among the vertices of a regular \(12\)-sided polygon?"
Choices, in order: A 6, B 12, C 15, D 30, E 66. The bank has no figure.

## The figure
Regular 12-gon, corners 0–11 clockwise from the top, corner k at angle 30k° ; R about 300 px, centre (560, 480); equations go right of x = 1000.
Corner k is opposite k + 6. Rectangle = corners a, b, a+6, b+6. Draw it exactly regular: no length is labelled, so nothing can be measured.
Shapes by steps between corners: (1,5): {0,1,6,7} and 5 turns of it; (2,4): {0,2,6,8} and 5 turns; (3,3), the squares: {0,3,6,9}, {1,4,7,10}, {2,5,8,11}. 6 + 6 + 3 = 15.

## Scenes
- **intro**: twelve dots in a ring from frame 0 (no circle, no diagonals); one rectangle {1,2,7,8} draws itself, big "?".
- **question**: L0 name clip. L1 the 12-gon's sides draw, "12 sides". L2 prompt card, highlight "including squares". L3 choice chips.
- **asked**: L0 the circle through all 12 corners. L1 the square {0,3,6,9}. L2 {0,2,6,8}, then the same shape at {1,3,7,9}, with "different corners = different rectangle".
- **try1**: pause, `<Countdown seconds={5}>`, polygon and prompt. No diagonal drawn.
- **sol1-center**: L0 rectangle {0,2,6,8}, then its diagonals 0–6 (red) and 2–8 (blue). L1 equal marks on the four halves. L2 the crossing point glows, four equal segments to the corners. L3 the circle and its centre dot land on that point.
  L4 label "long diagonal" on both. L5 rectangle fades; two other long diagonals 1–7 and 5–11, equal marks on their four halves. L6 the rectangle {1,5,7,11} on their ends.
- **sol1-count**: L0 "1 rectangle = 1 pair of long diagonals". L1 all six long diagonals, one by one, "6". L2 `6 × 5 = 30`. L3 red + blue / blue + red cards, same rectangle, "counted twice".
  L4 `30 ÷ 2 =` with the result box EMPTY. L5 `15`, Answer "C 15", chime.
- **sol2**: L0 ring without diagonals, steps marked along the edge. L1 {0,1,6,7} with arcs 1, 5, 1, 5, "1 + 5 + 1 + 5 = 12". L2 chips "1 + 5", "2 + 4", "3 + 3".
  L3 the (1,5) rectangle jumps one corner at a time, counter 1 to 6. L4 the same for (2,4). L5 the square, counter 1 to 3. L6 `6 + 6 + 3 = 15`. L7 nothing new.
- **traps**: cards in line order A, B, D, E (below); L4 stays on E: corners 0 and 2 as "opposite" with a red ✗, 0 and 6 with a green ✓.
- **variant** / **try2**: a regular 16-gon, "16 sides". No diagonal.
- **variant-answer**: L0 eight long diagonals, "8". L1 `8 × 7 = 56`. L2 `56 ÷ 2 =`, empty box. L3 `28`, chime.
- **recap**: L0 a rectangle and its two lines through the centre. L1 six long diagonals, two light up. L2 a clock face with a rectangle on 1, 5, 7, 11, then `<SignOff text="See you next time!" />`.

## Traps
- A 6: the number of long diagonals; a rectangle needs two.
- B 12: the three squares left out, 15 − 3.
- D 30: each rectangle counted twice, once per order of its diagonals (bank note).
- E 66: 12 × 11 ÷ 2, any two corners taken as opposite corners (bank note).

## Not on screen before
- Any diagonal or the centre dot: sol1-center L0 (the diagonals are the idea). 30 as a count: sol1-count L2. 15: sol1-count L5. 28: variant-answer L3.
- Never show all 15 rectangles together.

## Thumb
Chip "AMC 8 Practice", hook **"Can You Find Them All?"**. Figure: the plain 12-gon with one green rectangle {1,2,7,8}. No diagonal, no circle centre, no number.
