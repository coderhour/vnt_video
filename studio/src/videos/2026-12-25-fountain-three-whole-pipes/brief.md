# Builder brief: 2026-12-25-fountain-three-whole-pipes

Question: `amc_practice_amc10_geometry_template:c1-916` (AMC 10, level 4)
Prompt: How many points strictly inside the triangle with vertices \((0,0)\), \((8,0)\) and \((0,6)\) have distances to all three sides of the triangle that are whole numbers?
Choices: A 1, B 2, **C 3 (correct)**, D 4, E 5. Variant (5-12-13 triangle): 2.
Core trick: split the triangle's area into three from the inside point, so 3x + 4y + 5d = 24, then find the positive whole-number solutions.

`verify.py` asserts every number below. Line refs = `scene[i]`, 0-based. Hook pattern: **real-world setup** (as assigned): a fountain in a triangle park.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`. App-first: no mp4 render, keep `"mp4": "pending"`.
Replace the CHAPTERS line in meta.json with the chapter list from tts.py.

Title + thumb pairs considered:
1. **"Whole Distance to Every Side: How Many? | AMC 10 Geometry" + "Just the Middle?"** (chosen)
2. "A Fountain With Whole-Number Pipes | AMC 10 Geometry" + "Where Does It Go?"
3. "17 Dots Inside: Which Ones Work? | AMC 10 Geometry" + "Too Many Dots?"
4. "Inside a 6-8-10 Triangle: How Many Spots? | AMC 10 Geometry" + "Only (2, 2)?"
5. "Every Pipe a Whole Number | AMC 10 Triangle Area" + "One Spot Only?"
Chosen over #2 because it states the real puzzle in search words, and the thumb names the real trap (choice A, stopping at (2, 2)).

## Global rules
- The three working spots are (5, 1) with d = 1, (1, 4) with d = 1, (2, 2) with d = 2. Before `sol1-list1[2]`: never mark, stop at or label any of them.
- Before `sol1-list1`: use only the generic spots below. Their distances show as "?" or x, y, d, never as decimals.
- Before `sol1-answer[1]`: never write a count of working spots or highlight a choice (the choices row itself is fine).
- Before `sol2-idea[0]`: no grid dots inside the triangle. Ticks on the axes are fine.
- Before `sol1-area[2]`: never label the slanted side 10. Before `sol1-area[7]`: never show 3x + 4y + 5d = 24.
- Before `sol2-grid[3]`: no multiple of 5 gets a special colour. All leftovers are the same grey-dark until then.
- Before `variant-sol[3]`: never mark (7, 1) or (2, 2) on the variant triangle; before `variant-sol[9]`: no count 2.
- Equal x and y scales in every plot, so right angles look right. y goes up in maths, down on screen. All pipes END on their side with a right-angle mark.
- Colours: x pipe and left triangle `#7b61ff`; y pipe and bottom triangle `#0cc281`; d pipe and slanted triangle orange `#f59e0b`; working spots `#21c45d`; traps `#ef4343`. Use the same three colours for the terms 3x, 4y, 5d.
- KaTeX with `\dfrac`, at least 48 px, `\\` doubled in JS strings. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figures
- **Main triangle** P(x, y) = (110 + 95x, 750 − 95y): corners (110, 750), (870, 750), (110, 180). Vertex labels (0, 0) and (8, 0) below the bottom side at y ≈ 805, (0, 6) above the top corner at y ≈ 140. Side labels 8, 6, 10 go OUTSIDE the triangle: 8 below the middle of the bottom, 6 left of the left side, 10 above right of the slanted side. Right panel x 940–1880.
- Pipes from a spot (x, y): to (0, y), to (x, 0), and to the foot (x + 0.6d, y + 0.8d) on the slanted side, d = (24 − 3x − 4y)/5.
- **Generic spots** (never a grid dot):
  - G1 = (3.2, 1.4), d 1.76, foot (4.256, 2.808). Main one, used in sol1-area.
  - G2 = (1.5, 2.6), d 1.82, foot (2.592, 4.056).
  - G3 = (4.4, 0.9), d 1.44, foot (5.264, 2.052).
- **Working spots**: (5, 1) foot (5.6, 1.8); (1, 4) foot (1.6, 4.8); (2, 2) foot (3.2, 3.6).
- **Leftover grid** (sol2), same P: row y = 1: 17 14 11 8 5 2; y = 2: 13 10 7 4 1; y = 3: 9 6 3; y = 4: 5 2; y = 5: 1. Numbers sit in white discs of radius ≈ 34 centred on the dots (spacing 95 px), digits about 44–48 px. Discs near the slanted side (leftover 1 or 2) overlap it: draw the discs on top of the side.
- **Variant triangle** W(x, y) = (90 + 66x, 560 − 66y): corners (90, 560), (882, 560), (90, 230). Spots: (7, 1), d 1, foot (7 + 5/13, 1 + 12/13); (2, 2), d 2, foot (2 + 10/13, 2 + 24/13).

## Scenes
- **intro** (main triangle as a green park, from frame 0, no vertex labels): a small fountain icon at G1 with three pipes. [0] pipes draw out to the three sides. [1] fountain slides G1 → G2 → G3, pipes follow; a "?" m tag on each pipe, never a number.
- **question**: full question card + choices row on the right from the first frame, main triangle left without spot. [0] name line, no wordmark. [1] the three vertex labels pulse in turn. [2] sweep "strictly inside", then "all three sides", then "whole numbers".
- **asked**: [0] the three sides flash red, "on a side: not allowed"; the interior fills light green. [1] G1 with its three pipes and three right-angle marks.
- **try1**: pause card, question and figure visible.
- **sol1-area** (figure left, rows right): [0] G1 pops in. [1] pipes draw in one at a time with labels x, y, d. [2] labels 6 and 8 pulse; panel "6² + 8² = 36 + 64 = 100", then "slanted side = 10". [3] lines from G1 to the three corners; the three triangles tint in their colours; right-angle marks at the pipe feet, "distance = height". [4] left triangle lifts: base 6 (the left side), height x; panel "½ · 6 · x = 3x". [5] "½ · 8 · y = 4y", then "½ · 10 · d = 5d", each lighting its triangle. [6] whole outline pulses; "½ · 8 · 6 = 24". [7] the three terms travel together into "3x + 4y + 5d = 24", boxed. This is the aha beat.
- **sol1-list1** (equation pinned at the top, table on the right, triangle small at left): [0] chips "x, y, d ≥ 1"; empty list with columns d, y, left, x. [1] "d = 1: 3x + 4y = 24 − 5 = 19". [2] row y = 1: "19 − 4 = 15", x = 5, green check. [3] rows y = 2: "19 − 8 = 11", y = 3: "19 − 12 = 7", grey ✗. [4] row y = 4: "19 − 16 = 3", x = 1, green check. [5] row y = 5: "4 · 5 = 20 > 19", ✗.
- **sol1-list2**: finished rows shrink to "(5, 1), d = 1" and "(1, 4), d = 1" at the side. [0] "d = 2: 3x + 4y = 24 − 10 = 14". [1] y = 1: "14 − 4 = 10" ✗, y = 3: "14 − 12 = 2" ✗. [2] y = 2: "14 − 8 = 6", x = 2, check. [3] "d = 3: 3x + 4y = 24 − 15 = 9"; y = 1: "9 − 4 = 5" ✗, y = 2: "9 − 8 = 1" ✗. [4] "d = 4: 24 − 20 = 4", "3x + 4y ≥ 3 + 4 = 7 > 4", stop bar under the list.
- **sol1-answer**: [0] main triangle; step arrows from (0, 0): 5 right and 1 up, then 1 right and 4 up, then 2 right and 2 up; each spot lands green with its pipes labelled (5, 1, 1), (1, 4, 1), (2, 2, 2). [1] the three checked list rows link to the spots; answer badge "C: 3", chime at the END of the line.
- **sol2-idea**: [0] a spot's x and y pipes "whole" → the grid dots fade in inside the triangle (dots only, all alike). [1] the rows light one by one from the bottom; panel "6 + 5 + 3 + 2 + 1 = 17". [2] panel "24 − 3x − 4y = 5d" (from the pinned equation: 3x and 4y travel across). [3] panel "leftover is a multiple of 5 → d is whole".
- **sol2-grid**: [0] dot (1, 1): "24 − 3 − 4 = 17", disc 17. [1] hop right along the bottom row, "−3" on each arrow; 17, 14, 11, 8, 5, 2 land on the words. [2] "−4" arrow up from 17 to 13; then all discs fill in row by row. [3] 5 at (5, 1), 10 at (2, 2), 5 at (1, 4) turn green in that order with "d = 1", "d = 2", "d = 1"; the others dim. Chime at the end. [4] two pills "small numbers → list" / "want to see it → grid".
- **traps** (one card at a time, main triangle left): [0] A: only (2, 2) shown, red "1". [1] its pipes 2, 2, 2; then (5, 1) with pipes 5, 1, 1 fades in beside it, "not equal, still whole". [2] B: the d = 1 rows "(5, 1), (1, 4)" lit, "d = 2" row greyed with "missed!". [3] D: red dot at (3, 0) on the bottom side, distances "3, 0, 3", "3 + 1 = 4". [4] E: red dot at (0, 1) on the left side as well, distances "0, 1, 4", "3 + 2 = 5".
- **variant**: card "How many points strictly inside the triangle with vertices (0, 0), (12, 0) and (0, 5) have distances to all three sides that are whole numbers?" + variant triangle with vertex labels, no dots.
- **try2**: pause card, card + triangle visible.
- **variant-sol** (figure left, rows right): [0] "12² + 5² = 144 + 25 = 169 = 13²", label 13. [1] "area = ½ · 12 · 5 = 30"; a generic spot (4.3, 1.6) joined to the corners; "½ · 5x + ½ · 12y + ½ · 13d = 30", then "× 2". [2] "5x + 12y + 13d = 60", boxed. [3] "d = 1: 60 − 13 = 47"; y = 1: "47 − 12 = 35", x = 7, check, spot (7, 1). [4] y = 2: "47 − 24 = 23" ✗, y = 3: "47 − 36 = 11" ✗. [5] "d = 2: 60 − 26 = 34"; y = 1: "34 − 12 = 22" ✗. [6] y = 2: "34 − 24 = 10", x = 2, check, spot (2, 2). [7] "d = 3: 60 − 39 = 21"; y = 1: "21 − 12 = 9" ✗, y = 2: "24 > 21" ✗. [8] "d = 4: 60 − 52 = 8", "5 + 12 = 17 > 8", stop. [9] both spots with pipes, answer badge "2", chime at the end.
- **recap**: [0] G1 with three tinted triangles and "3x + 4y + 5d = 24". [1] "x, y, d ≥ 1". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Just the **Middle**?" (96 px, "Middle" in red). Figure right, big: the main triangle in light green, one fat dot at (2, 2) with its three thick pipes and right-angle marks, each ending in a large "?". No other spots, no numbers, no choices.
