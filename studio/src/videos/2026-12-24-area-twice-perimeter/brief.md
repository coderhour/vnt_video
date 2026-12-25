# 2026-12-24-area-twice-perimeter (amc_practice_amc8_mock_test_template:c2-181)
**Answer:** 3, choice B (index 1). **Variant:** area equals perimeter: 2 (3 by 6, 4 by 4)
**Parent:** 2026-11-18-area-three-perimeter (TWIN, same question with 3 times the perimeter). Reuse its scenes; its brief.md has the full layout. Every 6 becomes 4, 36 becomes 16.

**Prompt (verbatim):** How many rectangles with whole-number side lengths have an area equal to twice their perimeter? A square counts, and a rectangle and the same rectangle turned sideways count as one.
**Choices:** A \(2\), B \(3\), C \(4\), D \(5\), E \(6\)

Lines are counted from 0 (scene:line). Digits at least 48 px; captions carry fractions as a/b, on screen use \dfrac.
Colours: main shapes purple #7b61ff, key highlight amber, correct green #21c45d, traps red #ef4343.
Colours as in the parent: side a violet #7b61ff, side b green #0cc281, area blue, perimeter amber, strips amber tint.
Off-scale: before the pause the rectangle is generic, drawn 170 by 100 px units (17 : 10), labelled only a and b. That shape matches none of 5 × 20, 6 × 12, 8 × 8 (asserted in verify.py).

## Scenes
- intro:0 the generic rectangle from frame 0, area fills blue, an amber dot runs around the edge; a balance tips between "area" and "2 × perimeter". No numbers but 2.
- question (parent scene, no example rectangle): :1 "whole-number sides", "area = 2 × perimeter"; :2 a square slides in with a tick; :3 a rectangle turns sideways, "same one"; :4 choice chips.
- asked: :0 labels a and b, perimeter 2a + 2b; :1 4a + 4b, then ab = 4a + 4b.
- try1: pause card, 5 s.
- sol1-bounds: number line for a, 1 to 12. :1 ab ≤ 4b shaded for a ≤ 4; :2 1 to 4 struck out, a ≥ 5; :3 4a + 4b ≤ 8b; :4 above 8 struck out, 5 to 8 stay.
- sol1-table: :0 ab − 4b = 4a, (a − 4)b = 4a; :1 b = 4a/(a − 4), table rows a = 5, 6, 7, 8; :2 20/1 = 20, 24/2 = 12; :3 28/3 red cross, 32/4 = 8;
  :4 the 5 by 20 rectangle to scale, 100, 50, 2 × 50 = 100; :5 the 8 by 8 square with a tick; :6 REVEAL 3, chip B green, chime at line end.
- sol2 (parent scene): rectangle drawn 12 by 6 units at 50 px, with a faint unit grid, labels a and b only. :1 bottom strip 4 tall, 4b; :2 left strip 4 wide, 4a;
  :3 the 4 × 4 overlap darkens, 16, "counted twice"; :4 4a + 4b − 16 = ab − 16; :5 the unshaded corner (8 by 2 units) 16, sides b − 4 and a − 4.
- sol2-pairs: :0 (a − 4)(b − 4) = 16, pairs 1 × 16, 2 × 8, 4 × 4, then 8 × 2 and 16 × 1 greyed as flips; :1 + 4 arrows to 5 × 20, 6 × 12, 8 × 8; :2 "when to use" card.
- traps, in the order spoken: :0 A, the 8 by 8 crossed out; :1 and :2 D, 5 × 20 and 6 × 12 drawn standing and lying; :3 E, 3 × 2 = 6, the square turned onto itself; :4 C, 2 × 2 = 4, no square.
- variant: card "area = perimeter (same number)". try2: pause 5 s.
- variant-answer: :0 ab = 2a + 2b, strips 2 wide; :1 overlap 2 × 2 = 4, (a − 2)(b − 2) = 4; :2 sides longer than the strips, pairs 1 × 4, 2 × 2;
  :3 + 2 arrows to 3 × 6, 4 × 4; :4 REVEAL 2, chime; :5 the 3 by 6 grid, 18 squares inside, 18 around.
- recap: :0 strips and corner picture; :1 pair list, the square pair ringed once; :2 SignOff text "Bye for now!".

## Traps
- A 2: leaves out the 8 by 8 square (bank note).
- C 4: both turns of 5 × 20 and 6 × 12, no square.
- D 5: both turns of the two non-squares, plus the square (bank note).
- E 6: all three doubled, even the square.

## Not on screen early
- The strips, 16 and (a − 4)(b − 4) before sol2; any of 5 × 20, 6 × 12, 8 × 8 before sol1-table; 3 outside the choice row before sol1-table:6.
- 3 × 6, 4 × 4 before variant-answer:3; the count 2 before variant-answer:4.

## Thumb
Hook "Double the Edge?"; chip "AMC 8 Practice"; the generic 17 : 10 rectangle with a blue inside and a thick amber edge, "?" on both sides. No strips, no side numbers.
