# 2026-12-24-area-triple-perimeter (amc_practice_amc8_mixed_template:c1-871)
**Answer:** 98, choice D (index 3), from the 7 by 42 rectangle. **Variant** (area = 4 times the perimeter): 162, from 9 by 72.

**Prompt (verbatim):** A rectangle has whole-number side lengths, and its area is \(3\) times its perimeter. What is the largest possible perimeter of the rectangle?
**Choices:** A 48, B 50, C 64, D 98, E 104

**Parent:** 2026-11-18-area-three-perimeter (TWIN: same equation; it asks HOW MANY rectangles, this asks the LARGEST PERIMETER).
Reuse its colours (a violet #7b61ff, b green #0cc281, perimeter amber #f59f0a, area blue tint), number line, table, strips picture and
pair list. Remove everything about counting: no "5 rectangles", no "squares count", no "turned sideways" and no 10 by 20 example.

Figure: the bank has none. Before each pause draw one plain rectangle 700 x 400 px labelled only a and b (shape 7 to 4, which fits none
of the rectangles that work, asserted in verify.py). No grid and no numbers on it, so it can't be measured.

## Not on screen before
- 98 or a lit choice D: sol1-perims:2 (49 may show at :1). Factor pairs or strips: sol2. Variant 162: variant-answer:4.
- The question scene's choice row does show 98 as choice D, unlit, like the others.

## Scenes (scene:line, lines from 0)
- intro:0 plain rectangle, chips "Area" and "3 x Perimeter" with "=", an amber tracer round the edge, "how big?".
- question:0 name line, the full prompt card is already up; :1 marks on "whole-number" and "area is 3 times its perimeter"; :2 mark on
  "largest possible perimeter"; :3 choice chips pulse in order.
- asked:0 labels a and b, row P = 2a + 2b; :1 rows 3(2a + 2b) = 6a + 6b, boxed goal ab = 6a + 6b. (Parent asked L3, L4.)
- try1:0 pause card, prompt + choices.
- sol1-bounds:0-4 = parent `sol1-bounds`, unchanged: ticks 1-6 struck, 13-15 struck, bracket 7 to 12.
- sol1-table:0-4 = parent `sol1-table` L1-L5, unchanged: b = 6a/(a - 6); 42, 24, 18, 15, 66/5 struck red, 12.
- sol1-perims (new): the table gains a column "perimeter", filled from the bottom row up. :0 12 by 12 gives 48, 10 by 15 gives 50,
  9 by 18 gives 54; :1 8 by 24 gives 64, then the 7 by 42 row glows, 7 + 42 = 49, "x 2"; :2 reveal 98, badge D;
  :3 long thin 7 by 42 rectangle, 7 x 42 = 294 and 3 x 98 = 294, tick.
- sol2:0-5 = parent `sol2`, unchanged: strips 6b and 6a, overlap 36, L-shape = ab - 36, leftover corner 36 with sides a - 6 and b - 6.
- sol2-pairs:0-2 = parent L1-L3 (boxed product, "both positive", pair list 1x36, 2x18, 3x12, 4x9, 6x6). New from :3: sides = pair + 6
  each, 2 x (sum + 12); :4 sums beside the list, 37 and 20 (the voice reads two; the others 15, 13, 12 may show small); :5 1 + 6 = 7,
  36 + 6 = 42, 98 with a tick; :6 parent tip card.
- traps: the perimeter table small on the right. :0 rows 12 by 12 (48, A) and 10 by 15 (50, B) glow; :1 tag "they work, but smallest";
  :2 row 7 by 42 hidden, 64 looks largest (C), then the row comes back; :3 E: 104 / 2 = 52, 3 x 104 = 312; :4 6 x 46 = 276 and
  7 x 45 = 315 on a line with 312 between them, red cross. Rectangles with closer sides are bigger still.
- variant:0 card "Whole-number sides. Area = 4 x perimeter.", plain a by b rectangle; :1 "Largest perimeter?". No choices. try2:0 pause card.
- variant-answer:0-1 = parent L1, L2 (8-wide strips, 8 x 8 corner, (a - 8)(b - 8) = 64); :2 pairs 1x64, 2x32, 4x16, 8x8 with 1x64 lit,
  then 9 by 72; :3 9 + 72 = 81, "x 2"; :4 reveal 162.
- recap:0 = parent L1 card; :1 pair list with 1 x 36 lit, a long thin rectangle beside it; :2 SignOff "See you soon!".

## Traps
- A 48: the 12 by 12 square works, but it has the smallest perimeter.
- B 50: 10 by 15 works, second smallest.
- C 64: list started at 8, so 7 by 42 was missed.
- E 104: sides would add to 52 with area 312; 6 x 46 = 276 and 7 x 45 = 315 skip it.

**Thumb:** chip "AMC 8 Practice", hook "The maximum?" (last word red), plain a by b rectangle with an amber outline, "Area = 3 x P" under it.
