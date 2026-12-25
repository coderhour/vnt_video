# 2026-12-24-six-square-rectangle-edge (amc_practice_amc8_geometry_template:c1-200)
**Answer:** 42, choice C (index 2). **Variant** (two smallest squares have side 3): 126.

**Prompt (verbatim):** The rectangle is made of six squares. The two smallest squares have side \(1\). What is the perimeter of the rectangle?
**Choices:** A 26, B 34, C 42, D 52, E 68

**Parent:** 2026-11-17-six-squares-rectangle (TWIN in type, but a DIFFERENT tiling). Reuse its layout: figure left, rows right, perimeter
tracer, trap cards, ghost outlines. Don't reuse its coordinates, its algebra labels (x, x+2...) or its guess-and-check table.

## Figure (maths coords, y up, origin bottom-left; true size 13 wide by 8 tall)
| name (never drawn) | where | lower-left | side |
|---|---|---|---|
| a, b | bottom-left corner, side by side | (0,0), (1,0) | 1, 1 |
| c | on top of a and b | (0,1) | 2 |
| d | right of b and c | (2,0) | 3 |
| e | top-left, on c and d | (0,3) | 5 |
| f | big, right, full height | (5,0) | 8 |

True scale from sol1 on: 60 px/unit = 780 x 480. Label squares by side length inside (at least 48 px; the 1s fit at 60 px).
**Off-scale before each pause** (intro, question, asked, try1, variant, try2): grid lines x = 0, 1.3, 2.6, 5.4, 13 and
y = 0, 1.3, 3.5, 8.1, same px/unit, so a = 1.3 x 1.3, c = 2.6 x 2.2, d = 2.8 x 3.5, e = 5.4 x 4.6, f = 7.6 x 8.1. Small tag
"not to scale". The little square used as a ruler reads about 32, nearest the wrong 34 (asserted in verify.py). At sol1:0 and
variant-sol:0 the lines slide to true scale and the tag goes.

## Not on screen before
- 2, 3, 5, 8 as side labels: each only at its own line (sol1:2, sol1:4, sol1b:1, sol1b:3). 13: sol1c:0. Height 8: sol1c:2. 42 / C: sol1c:4.
- Variant sides 6, 9, 15, 24, then 39, 63: variant-sol:0-3. 126: variant-sol:4.

## Scenes (scene:line, lines from 0)
- intro:0 six squares draw in from frame 0, tracer runs round the outside, "How far around?". Only the two 1s labelled.
- question:0 full prompt card + choices row up at once; squares pulse 1 to 6, the two 1s glow; :1 tracer, "perimeter = ?"; :2 choice chips
  pulse in order; :3 name line.
- asked:0 "?" in the other four squares; :1 braces "width = ?" and "height = ?". try1:0 pause card, figure + choices.
- sol1:0 card "Start small, build the rest", figure slides to true scale; :1 brace under a + b, 1 + 1 = 2; :2 that brace becomes c's
  bottom edge, label 2; :3 d glows, its left side splits into b's right side (1) and c's right side (2); :4 row 1 + 2 = 3, label 3.
- sol1b:0 e's bottom edge = c's top (2) + d's top (3); :1 row 2 + 3 = 5, label 5; :2 f's left side = d's right side (3) + e's right side (5);
  :3 row 3 + 5 = 8, label 8; :4 list 1, 1, 2, 3, 5, 8 with small arcs joining each pair to the next number.
- sol1c:0 top brace 5 + 8 = 13; :1 bottom brace 1 + 1 + 3 + 8 = 13, tick; :2 f's height = the full height, 8; :3 tracer, side totals
  13, 8, 13, 8 appear on their words; :4 reveal 13 + 8 + 13 + 8 = 42, badge C.
- sol2 (new scene):0 empty stage, "perimeter" counter; :1 one square, counter 4; :2 square b slides onto a's right side, the shared
  side turns red and fades; :3 b's other three sides glow green: -1 side, +3 sides = +2 sides; :4 the squares 2, 3, 5, 8 land one by one
  (each covers one whole side), row 1 + 2 + 3 + 5 + 8 = 19, NO running perimeter on screen; :5 row 2 x 19 = 38, 38 + 4 = 42;
  :6 tip card "Grows square by square? Add 2 sides each time."
- traps: solved figure left, one red card per choice; :0 A only top and bottom drawn; :1 B top, bottom and one side drawn; :2 D ghost 13 by 13
  outline; :3 ghost snaps back to height 8; :4 E a dashed 13-square lands on top; :5 ghost 21 tall by 13 wide, 2 x (21 + 13) = 68, crossed out.
- variant:0 off-scale figure, both little squares labelled 3; :1 tracer, "perimeter = ?". No choices. try2:0 pause card.
- variant-sol:0 true scale (20 px/unit = the same size), labels 6, 9; :1 labels 15, 24; :2 braces 39 and 24; :3 39 + 24 = 63, "x 2";
  :4 reveal 126; :5 check 3 x 42 = 126.
- recap:0 squares build outward, labels 1, 1, 2, 3, 5, 8; :1 only the outside outline stays bold; :2 SignOff "See you at the next one!".

## Traps
- A 26: 2 x 13, width doubled, height left out (bank note).
- B 34: 13 + 8 + 13, only three sides added.
- D 52: 4 x 13, the width used as the height too (bank note).
- E 68: one more square (side 13) added, giving 21 by 13.

**Thumb:** chip "AMC 8 Practice", hook "Only two 1s?" (last word red), the off-scale figure with the two 1s and "?" in the rest. No other number.
