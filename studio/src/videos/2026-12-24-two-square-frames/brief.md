# Brief: 2026-12-24-two-square-frames (script only; Composition not built yet)
Question `amc_practice_amc8_geometry_template:c1-268` (Level 4, badge "AMC 8-style · Level 4"). Answer **120** (choice C, index 2). Variant answer **198**.
Prompt (verbatim): "Two identical square frames are each \(10\) on the outside and \(2\) wide. The second frame is moved \(4\) to the right and \(4\) up from the first, as shown. What is the total area covered by the frames?"
Choices: A \(104\), B \(112\), C \(120\), D \(124\), E \(128\).
No parent (NEAR): draw the scenes new.
Lines are 1-based per scene. Text at least 48 px, KaTeX at least 56 px, everything above y 860. Figure on the left, rows on the right (x 1000-1880).
## Colours
First frame blue #3c83f6 tint, second frame amber #f59f0a tint, shared squares violet #7b61ff, total green #0cc281, traps red #ef4343. Before the pause both frames are the bank's gray.

## Figures (y up in units, origin = bottom left of the first frame, at screen (240, 760))
- **Figure Q, OFF-scale** (intro, question, asked, try1, Thumb; relabelled 12, 3, 5 for variant and try2): outside 400 px, border 56 px, shift 130 px right and up.
  Labels as in the bank: 10 under the first frame, 2 in its left border, 4 with a bracket above the shift. A ruler gives 92, 188 or 140, never nearest 120 (verify.py).
- **Figure S, true scale**, 40 px per unit: first frame x 240-640, y 360-760, hole x 320-560, y 440-680. Second frame x 400-800, y 200-600, hole x 480-720, y 280-520.
  Shared squares: x 560-640, y 520-600 (right of the first, bottom of the second) and x 400-480, y 360-440 (top of the first, left of the second).
- **Figure V** (variant-answer), 32 px per unit: outside 12, border 3, shift 5. Shared 3 by 3 squares at units x 9-12, y 5-8 and x 5-8, y 9-12.

## Never before it is spoken
Shared squares marked: not before sol1-overlap L3 (first) and L4 (second); asked shows nothing about an overlap. 120 (except as choice C) and a tick on C: not before sol1-answer L2.
Variant: 18 not before variant-answer L3, 198 not before L5.

## Scenes
- **intro** L1 the second frame slides from the first one's place, 4 right and 4 up. **question** L3 labels 10 and 2 pulse, L4 label 4 and an "up 4" arrow, L6 choices row.
- **asked** L1 borders pulse, holes stay white. L2 all the gray pulses together, tag "gray area = ?". **try1** pause card, countdown 5, figure and choices visible.
- **sol1-one** L1 morph Q to S, second frame fades. L2 "10 × 10 = 100". L3 "10 − 2 − 2 = 6". L4 "100 − 36 = 64". L5 second frame returns, "64 + 64 = 128".
- **sol1-overlap** L2 the two strips glow. L3 first violet square, "2 × 2 = 4". L4 the other. L5 scan along the borders; the rest stays blue or amber. L6 "4 + 4 = 8".
- **sol1-answer** L1 "128 − 8". L2 "= 120", all gray turns green, tick on C, chime at line end.
- **sol2** L1 holes fill in, two solid squares. L2 shared 6 by 6 outlined (units 4-10). L3 "100 + 100 − 36 = 164". L4 first hole white again (units 2-8), its part under the second square (units 4-8) hatched.
  L5 white L "36 − 16 = 20", then the mirror L. L6 white centre square (units 6-8), "4". L7 "20 + 20 + 4 = 44", "164 − 44 = 120".
- **traps** one card each: E "64 + 64"; D "128 − 4", one violet square left; B "128 − 8 − 8"; A "128 − 24", tag "shared: only 8".
- **variant**, **try2** Figure Q relabelled, no choices. **variant-answer** Figure V: "12 − 3 − 3 = 6", "144 − 36 = 108", "2 × 108 = 216", "9 + 9 = 18", "216 − 18", then 198.
- **recap** L1 "add − shared (once)". L2 SignOff "See you soon!".

## Traps
E 128 overlap forgotten (bank). D 124 one shared square only (bank). B 112 overlap taken away twice (bank). A 104 no natural slip: it needs a shared part of 24.

## Thumb
Hook "Total gray?" with Figure Q in gray, labels 10, 2, 4. No violet squares, no 120.
