# Brief: 2026-12-24-semicircle-from-square (script only; Composition not built yet)
Question `amc_practice_amc8_mock_test_template:c2-529` (Level 4). Answer **10π** (choice B, index 1). Variant (square with area 64) answer **40π**.
Prompt (verbatim): "A square with area \(16\) sits inside a semicircle, as shown. One side of the square lies on the diameter, and the other two corners of the square are on the curve. What is the area of the semicircle?"
Choices: A 8π, B 10π, C 16π, D 20π, E 32π.
Relation: NEAR (no parent scenes to copy; `2026-11-16-square-in-semicircle` and `2026-12-24-square-under-semicircle` ask the reverse (radius given, square wanted); their mirror scenes and some lines are reused). Lines are 1-based per scene. Text >= 48 px, KaTeX >= 56 px, stage y < 860.
Every number spoken is on screen at that moment, and nothing else. Badge "AMC 8-style · Level 4". Traps in red #ef4343, correct in green #0cc281.

**The radius is NOT given here:** never copy their "5" label or a finished √20 / 4.47. Colours: radius violet #7b61ff, 2 and 4 blue/amber, half circle's area green #0cc281.

## Figures
- **Figure Q, OFF-scale** (intro, question, asked, try1, variant, try2, Thumb): O (560,745); square 400 px, x 360-760, y 345-745; the arc is a half ELLIPSE, 420 px to each side
  and 455 px tall (top y 290), through both top corners. With the side as a ruler the width gives about 8.8π, nearest A (verify.py). Label "area 16" in the square (variant "area 64"). O is not marked.
- **Figure S, true scale**: O (560,745), 96 px per unit: square x 368-752, y 361-745, radius 429.3. Morph Q to S at triangle L1.
- **Figure M** (mirror): full circle, O (560,450), 80 px per unit: radius 357.8, rectangle x 400-720, y 130-770, diagonal (400,770)-(720,130).

## Never before it is spoken
O marked, the radius to the corner, the 2 (all from `triangle`); 20 except in choice D before pyth L2; 10π except as choice B before answer L2; a tick on B before answer L3. In the variant: 80 before L2, 40π before L4.

## Scenes
- **intro** L1: Figure Q, "?" on the half circle. **question** L2 the square with its area, L3 base and top corners pulse, L4 the half circle tints, L5 choices. **asked** L1 "radius = ?"; L2 "4 x 4 = 16", side 4.
- **try1**: pause card, countdown 5.
- **triangle** L1: morph to S, dot O. L2: mirror line through O, halfway between the pulsing top corners. L3: 2 across, 4 up. L4: right triangle, long side violet "r".
- **pyth** L1 "r² = 2² + 4²". L2 "4 + 16 = 20". L3 "area = π x r²", r² boxed.
- **answer** L1 the ghost lower half appears, "20π", then fades. L2 10π in the half circle, chime. L3 tick on B.
- **mirror** L1-2: flip down to Figure M. L3: 4 wide, 8 tall. L4: the diagonal, "diameter". L5 "4² + 8² = 16 + 64 = 80". L6 "r² = 80 / 4 = 20". L7 pill "half circle? mirror it".
- **variant**: Figure Q with "area 64". **try2**: same, countdown 5.
- **variant-answer**: Figure S relabelled. L1 "8 x 8 = 64", 4 across, 8 up. L2 "16 + 64 = 80", "80π". L3 "80π / 2". L4 40π, chime. L5 "16 x 4 = 64", "10π x 4 = 40π".
- **recap** L1 O, then the radius. L2 the triangle, "r²". L3 SignOff "See you next time!".

## Traps (one card per choice, small Figure S)
- A 8π (L1-2; bank note): half circle of radius 4 inside the real one; the top corner pokes out: 4 up and 2 across. C 16π (L3): radius 4, full circle.
- D 20π (L4; bank note): the full circle. E 32π (L5-6): a slanted line from the square's bottom left corner to its top right corner, "4² + 4² = 32". L7 habit pill "corner on a circle: draw the radius".

## Thumb
Hook "Size It Up" + Figure Q with "16" in the square and a big "?" on the arc. No O, no radius, no triangle.
