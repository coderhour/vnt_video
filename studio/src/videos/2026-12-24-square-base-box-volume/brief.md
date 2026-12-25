# Builder brief: 2026-12-24-square-base-box-volume

Question `amc_practice_amc8_mixed_template:c1-920`, answer **D, 432** (index 3; box 12 × 12 × 3). Variant (no lid) answer **128** (8 × 8 × 2).
Parent `2026-11-17-box-volume-area` (it fixes one edge at 4 and COUNTS boxes; here the bottom is square and we want the LARGEST volume).

Prompt: A box has a square bottom and whole-number edge lengths. The number of cubic units in its volume equals the number of square units in its surface area. What is the largest possible volume?
Choices: A 216, B 250, C 256, D 432, E 576. No bank figure.

b = bottom edge (violet #7b61ff), h = height (blue #3c83f6), number strips green, corner pink, leftover amber (parent's colours).
All boxes that fit: (b, h) = (5, 10) V 250; (6, 6) V 216; (8, 4) V 256; (12, 3) V 432.

## Figures
- **Figure X** (parent's oblique box): bottom edges both `b`, vertical edge `h`. Before the pause and in the Thumb draw it b : h = 1 : 0.75
  (matches none of the four boxes), labels "?" until `asked` L1, then b, b, h. Never a number on it before sol1-try.
- **Figure R** (parent's rectangle picture): b wide, h tall. Left strip **4** wide (tag 4h), bottom strip **2** tall (tag 2b), corner 4 × 2 = 8,
  leftover (b − 4) by (h − 2). Generic, no unit grid. Draw the bottom strip half as thick as the left strip.

## Scenes (parent scene → changes)
- **intro**: parent intro, one line: cubes "inside" tag = paper squares "outside" tag; edges "?".
- **question**: card; L2 mark "square bottom", "whole-number"; L3 mark volume = surface area; L4 choices.
- **asked**: L1 labels b, b, h. L2 goal pill "every box that fits → biggest volume".
- **try1**: Countdown 5.
- **sol1-setup** (parent `sol1-setup`): L1 V = b·b·h. L2 faces flash: 2 squares b × b, 4 sides b × h. L3 SA = 2·b·b + 4·b·h. L4 b·b·h = 2·b·b + 4·b·h, "÷ b". L5 pinned box bh = 2b + 4h (stays through sol2).
- **sol1-try** (parent table: b | equation | h):
  - L1 bh > 4h ⇒ b ≥ 5. L2 bh > 2b ⇒ h ≥ 3 (two chips, stay on).
  - L3 b=5: 5h = 10 + 4h → h = 10 ✓. L4 b=6: 6h = 12 + 4h, 2h = 12 → h = 6 ✓. L5 b=7: 3h = 14 ✗ not whole. L6 b=8: 4h = 16 → h = 4 ✓.
  - L7 three compact rows b=9: 5h = 18 ✗, b=10: 6h = 20 ✗, b=11: 7h = 22 ✗. L8 b=12: 8h = 24 → h = 3 ✓.
  - L9 stop bar under b = 12; row "b > 12, h = 3: 3b > 2b + 12 too big!" (a taller h is even further off).
- **sol1-volumes** (new): four box cards drawn to one scale, volumes as said. L1 5×5×10 = 250, 6×6×6 = 216. L2 8×8×4 = 256, then 12×12×3 = ? L3 432, Answer badge "D  432", chime, confetti. L4 2 × 144 + 4 × 36 = 288 + 144 = 432 ✓.
- **sol2** (parent `sol2`, Figure R):
  - L1 outline, b, h, area bh. L2 left strip 4, tag 4h. L3 bottom strip 2, tag 2b. L4 corner 4 × 2 = 8 "counted twice". L5 leftover, labels b − 4, h − 2.
  - L6 leftover pulses with corner; row (b − 4)(h − 2) = 8. L7 four amber cards on a unit grid 1 × 8, 2 × 4, 4 × 2, 8 × 1 (width first; here order MATTERS, so all four stay).
  - L8 "+4, +2" arrows: (5, 10), (6, 6), (8, 4), (12, 3). L9 "4 boxes, none hiding" + when-card "product = sum".
- **traps** (one red card per line):
  - L1 E 576: 12 × 12 × 4 with the 4 struck; link height 4 to the 8 × 8 × 4 card.
  - L2 A 216: only the cube card lit, 216 < 432.
  - L3 B 250: only 5 × 5 × 10 lit ("first box").
  - L4 C 256: cards up to 8 × 8 × 4 lit, the 8 × 1 pair / 12 × 12 × 3 card tagged "missed".
- **variant**: open box (no top face, look inside), card: "A box with no lid has a square bottom and whole-number edges. The number of cubic units in its volume equals the number of square units in its bottom and four sides. What is the largest possible volume?" Labels b, h only.
- **try2**: Countdown 5.
- **variant-answer** (parent layout, small Figure R):
  - L1 b·b·h = b·b + 4·b·h → bh = b + 4h. L2 strips 4 wide, 1 tall; corner 4; (b − 4)(h − 1) = 4. L3 1 × 4, 2 × 2, 4 × 1.
  - L4 (5, 5), (6, 3), (8, 2). L5 5×5×5 = 125, 6×6×3 = 108, 8×8×2 = ? L6 badge 128.
- **recap**: L1 Figure R mini: product = sum → strips → leftover → factor pairs. L2 `<SignOff start={at(scene, 1, 0.1)} text="Go measure a box!" />`.

## Never on screen too early
- 12 × 12 × 3 before sol1-try L8; 432 (also as a sum check) before sol1-volumes L3; "4 boxes" is fine from sol1-try L9.
- 128 and the list (5, 5), (6, 3), (8, 2) before the variant-answer lines that say them.

## Thumb
Chip "AMC 8 Practice". Hook "Inside = Outside?". Figure X with "?" edges, a few unit cubes, paper grid on one face. No numbers.

## As built (Composition.tsx)
Cues are keyed to spoken words (words.json). sol1-try rows 9–11 show the equation, a cross and "not whole"; the stop row reads "b > 12, h = 3: 3b > 2b + 12 too big!". variant-answer L1 reads "... divide by b, and b times h equals b plus four h" (re-voiced).
