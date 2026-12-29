# Builder brief: 2026-12-24-leaning-rhombus-triangles
Question `amc_practice_amc8_counting_template:c1-515` (AMC 8, level 4). NEAR `2026-10-31-hexagon-triangles` (its triangle-grid and `Slide` helpers fit; new script).
Prompt: The rhombus shown has side length \(3\) and is cut into \(18\) small equilateral triangles. How many triangles of any size are in the figure?
Choices: A 18, B 24, C 26, D 28, E 30. Answer **D = 28** (index 3). Variant answer **60**.

## Figure
Lattice point (a, b), a and b from 0 to 3, sits at x = a + b/2, y = b × √3/2 (y up); the rhombus leans right. Drawn lines: three directions
(flat, along b, and the falling one, a + b constant). It is a counting figure, so draw it true. Short diagonal: (3,0) to (0,3).
Up triangle of side k at (a, b): (a,b), (a+k,b), (a,b+k). Down triangle in the same small rhombus: (a+k,b+k), (a,b+k), (a+k,b). Lines are 0-based.
Up green #0cc281, down violet #7b61ff. Slide ONE shape through its spots with a counter; no pile of outlines.

## Scenes
- intro: the rhombus draws line by line.
- question: L1 "3" on the bottom side; L2 the 18 small triangles shimmer, "18 small"; L3 "any size?"; L4 choice row.
- asked: L0 one small triangle traced along drawn lines. L1 one up, one down (small ones only). try1: pause card, 5 s.
- sol1-small: L0 table with rows "side 1, 2, 3" and columns "up, down". L1 rows light in turn: 3 up + 3 down each; table 9, 9.
- sol1-two: L0 one up triangle, two rows tall. L1 its bottom side on the bottom line, then one line higher. L2 on each line it slides between two spots: (0,0), (1,0), (0,1), (1,1).
  L3 2 × 2 = 4 up. L4 the whole figure turns by 180° (a rigid turn), green becomes violet. L5 4 down, total 8.
- sol1-three: L0 up triangle (0,0), (3,0), (0,3). L1 turn, down triangle (3,3), (0,3), (3,0). L2 a fourth row drawn faint, struck out. L3 18 + 8 + 2. L4 reveal 28. L5 badge D.
- sol2: L0 small leaning rhombuses of sides 1 and 2 glow. L1 one splits along its short diagonal: up + down. L2 a few triangles each grow back into their rhombus.
  L3 the figure without falling lines beside an upright 3 × 3 grid. L4 slide counters 9, 4, 1, total 14. L5 14 × 2 = 28. L6 "when?" tag.
- traps: L0 A: only side 1. L1 C: the two halves, missing. L2 B: 18 + 4 + 2 = 24. L3 E: 15 needed, 9 + 4 + 1 = 14 found.
- variant / try2: rhombus with side 4, "32 small", "any size?".
- variant-sol: L0 counters 16, 9. L1 4, 1, total 30. L2 one rhombus splits, "30 × 2". L3 reveal 60.
- recap: L0 the up / down table. L1 half turn. L2 SignOff "Happy counting!".

## Not on screen early
Any triangle of side 2 or 3 highlighted before sol1-two; 28 outside the choice row before sol1-three L4; 14 before sol2 L4; 60 before variant-sol L3.

## Traps
A: only the small ones. C: the two largest left out (bank note). B: side two counted in one direction only. E: no slip claimed; needs 15 each way, there are 14.

## Thumb
Hook "Spot them all?" Figure: the plain rhombus, big, with "?"; no coloured larger triangle, no 18.

## As built (Composition.tsx)
Choices show from the first frame of `question`/`asked`/pause (card + choices + figure). Pause card: figure small bottom-left, ring right. sol1-small table cells show "3 × 3" (9 is not spoken there);
sol1-two: up-triangle jumps (0,0) → (0,1) (L1), then `Slide` through 4 spots with an "n up" counter; half turn (`HalfTurn`) = the whole figure with its 4 ups turns by 180°, then green → violet; same in sol1-three and the recap. sol1-three: big triangle turns, dashed side-4 triangle struck ("needs 4 rows ✗").
sol2: rhombus slides (9, 4, 1) on the figure and on the upright 3 × 3 grid together; falling lines dim at "so count". Traps: figure left, one card per choice on the right, chip struck at the end of the line. Variant answer 60.
After review: trap B slides one green up triangle through 4 spots, then one red down triangle; trap E says "needs 15 up and 15 down"; sol1-small has an "18 small" chip; sol2 shows "1 rhombus = 1 up + 1 down".
