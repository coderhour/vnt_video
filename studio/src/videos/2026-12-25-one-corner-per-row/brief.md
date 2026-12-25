# Builder brief: 2026-12-25-one-corner-per-row

Question `amc_practice_amc10_counting_template:c2-055` (AMC 10, level 4).
Prompt: The 18 points (x, y) with x equal to 0, 1, 2, 3, 4 or 5 and y equal to 0, 1 or 2 are marked. How many triangles with one vertex on each of the rows y = 0, y = 1 and y = 2 have an area that is a positive whole number?
Choices: (A) 72 (B) 90 (C) 99 (D) 108 (E) 198. Answer **B, 90**. Variant (x from 0 to 4, 15 points): **52**. `verify.py` asserts every number below.
Core trick: cut along the middle row; area = length of the cut = distance from the middle vertex to the midpoint of the other two. So the bottom and top dots must have the same parity: 18 pairs × 5 middle dots.
Hook pattern: real-world setup (rubber band on a pegboard). Sign-off "See you at the next one!". Line refs L0, L1… are 0-based within a scene.

## Title + thumb hook pairs
1. **"3 Pegs, 1 Rubber Band: Not 99! | AMC 10 Counting Triangles" + "Whole Area?"** (chosen)
2. "Do Half These Triangles Work? | AMC 10 Counting" + "Think It's 99?"
3. "18 Dots, 3 Rows, 1 Clever Cut | AMC 10 Counting" + "Area 2 or 2½?"
4. "One Cut Reveals the Area | AMC 10 Triangle Counting" + "Even or Odd?"
5. "How Many Triangles in 18 Pegs? | AMC 10 Counting" + "Skip the Flat Ones!"
Pair 1 beats the runner-up (2): it gives a real object to picture and names the trap, and the thumb adds the missing half of the question.

## Visual language
- **Board, to scale, y up:** dot (x, y) → px (200 + 170x, 640 − 170y). Bottom row y px 640, middle 470, top 300; x px 200, 370, 540, 710, 880, 1050. Dots r = 11, ink.
  x labels 0–5 at y px 720 (48 px); row tags "y = 0 / 1 / 2" at x px 80. Rows and columns must use the same unit, or the areas look wrong. Right panel from x px 1180. Everything above y ≈ 860.
- Bottom and top dots of the triangle = purple `#7b61ff`; middle dot = orange `#f59e0b`; the cut = thick green `#0cc281`; halfway point = hollow green ring (not a filled dot, it is not a vertex). Bad = `#ef4343`, good = `#21c45d`. Maths ≥ 48 px.
- Notation (bottom, middle, top) below gives the x values.
- **Main triangle T = (0, 4, 2):** corners px (200, 640), (880, 470), (540, 300); halfway point px (370, 470); cut from (370, 470) to (880, 470), length 3; area 3.
- **Half triangle H = (0, 4, 3):** top corner px (710, 300); halfway point px (455, 470), between dots 1 and 2; cut length 2.5; area 2.5.
- **Flat example = (0, 1, 2):** px (200, 640), (370, 470), (540, 300).
- A vertex moves dot to dot in steps, never stopping between dots. The halfway point does land between dots: that is the lesson.

## Scenes
**intro**: board as pegs from frame 0. L0 a purple rubber band stretches onto three pegs, T, one peg per row. L1 it hops to (1, 0, 4) then (1, 4, 0), and a tag "area = ?" shows. No area value.

**question**: full question card with the board beside it, up from L0. L1 the 18 dots pulse, x = 0…5 and y = 0, 1, 2 marked. L2 three rows tinted in turn. L3 "positive whole number" marked, then the five choices.

**asked**: board. L0 one dot lights per row, bottom, middle, top. L1 card "area 2.5 ✗". L2 the flat example as a straight line, "area 0 ✗".

**try1** (pause, hold 5): question card and choices, `<Countdown seconds={5}>`.

**sol1-area**: board left, rows on the right panel.
- L0 T draws itself, dots 0, 2 and 4 circled as they are said. L1 a dashed line runs along the whole middle row.
- L2 the row line shrinks to the cut inside T; ring at the halfway point; two equal tick marks on the left side, one on each half, and "1 up, 1 more up" beside it.
- L3 `(0 + 2) ÷ 2 = 1` under the ring, `4 − 1 = 3` over the cut. L4 upper piece tinted purple, lower piece tinted orange, the cut pulses ("base" tag).
- L5 height marks "1" up and "1" down from the cut; `½ × 3 × 1 + ½ × 3 × 1 = 3`. L6 rule card "area = length of the cut".

**sol1-whole**:
- L0 T with `cut = distance from halfway point to middle dot`; both ends ringed. L1 the top dot hops 2 → 3, H appears, ring at 1.5, `(0 + 3) ÷ 2 = 1.5`.
- L2 cut `4 − 1.5 = 2.5`, "area 2.5 ✗". L3 jump arrows on the top row from above the bottom dot: jump 2 → ring on a dot ✓; jump 3 → ring between dots ✗.
- L4 even columns (0, 2, 4) one tint, odd columns (1, 3, 5) another; three pairs drawn: 0→2 "even to even", 1→5 "odd to odd", 2→2 straight up "jump 0 ✓".

**sol1-count**:
- L0 the nine even-even segments from bottom 0, 2, 4 to top 0, 2, 4 draw in one at a time, thin; `3 × 3 = 9`. L1 clear them, then the nine odd ones; `3 × 3 = 9`; `9 + 9 = 18 pairs`.
- L2 keep one pair only, 0→2; the six middle dots light up. L3 dot 1 is on the segment: red ✗, "area 0".
- L4 the other five middle dots turn green, with cut lengths 1, 1, 2, 3, 4 for middle dots 0, 2, 3, 4, 5. L5 `18 × 5 = ?`. L6 **90** (`Answer`, chime at the END of the line), choice B green.

**sol2**: board left, rows on the right.
- L0 bottom dot 1 and middle dot 3 light up. L1 `6 × 6 = 36`.
- L2–L3 the top dot steps 0 → 5, and a small table fills in: top 0, 1, 2, 3, 4, 5 → cut 2.5, 2, 1.5, 1, 0.5, 0. Whole cells green, half cells grey. The top-5 cell (0) stays green here with a small "flat" tag. "3 of 6" at the end of L3.
- L4 `36 × 3 = 108`, then the flat line (1, 3, 5) flashes red with "cut = 0".
- L5 six vertical lines, `6`. L6 four lines leaning right (bottom 0–3), then four leaning left (bottom 2–5), `4 + 4`. L7 two each way (bottom 0, 1 → top 4, 5; bottom 4, 5 → top 0, 1), `2 + 2`; total `6 + 4 + 4 + 2 + 2 = 18`. Show one group at a time and fade the last one.
- L8 `108 − 18 = 90 ✓`. L9 tip card "Pick this when the straight lines are quick to count."

**traps** (one red card per wrong choice):
- L0 card "E 198: every triangle". L1 `6 × 6 × 6 = 216`, `216 − 18 = 198`. L2 card "C 99", `198 ÷ 2 = 99`.
- L3 a bar of 198 split into 108 "area with a half" (grey) and 90 "whole area" (green). L4 card "D 108", `90 + 18 flat = 108`.
- L5 card "A 72", `18 × 4 = 72`; the pair 0→2 with dot 1 crossed out in red and a second dot crossed out with a "?".

**variant**: board with 5 columns (x = 0…4, same scale, drop the x = 5 column) and card "The 15 points (x, y) with x equal to 0, 1, 2, 3 or 4 and y equal to 0, 1 or 2 are marked. How many triangles with one vertex on each row have an area that is a positive whole number?" L0 marks "0, 1, 2, 3 or 4".
**try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.

**variant-answer**: L0 cut on (0, 4, 2) again, "both even or both odd". L1 columns 0, 2, 4 tinted ("3 even"), then 1, 3 ("2 odd"). L2 `3 × 3 = 9`, `2 × 2 = 4`. L3 `9 + 4 = 13`. L4 pair 0→2, middle dot 1 crossed out, four left; `13 × 4 = ?`. L5 **52** + chime at the end of the line.

**recap**: L0 T with its cut, heights 1 and 1, `area = cut`. L1 two check cards "even–even or odd–odd" and "remove the flat ones". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Global rules
- 90 is never shown, and choice B is not tinted, before sol1-count L6. `18 × 5` first appears on sol1-count L5. 18 as a count of pairs appears only from sol1-count L1 (before that, 18 is only the number of points).
- The flat count 18 (sol2 L7) gets its own red color: it is a different count from the 18 pairs, though each pair has exactly one flat line.
- 52 and 13 never appear before variant-answer L3–L5.
- `area = cut` always comes with heights 1 and 1 on screen: it is not a rule for other row spacings.
- Every spoken number is on screen on its line. Captions stay at 2 lines.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"Whole Area?"** at 96 px (lines "Whole", "Area?"; "Whole" in secondary purple). Figure: the 6 × 3 peg board filling about 620 px of width (unit 118 px, big dots), triangle (0, 4, 2) as a thick purple rubber band with a light fill and a big "?" inside. No cut line, no numbers, no choice row.
