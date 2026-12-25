# Brief: 2026-12-24-circle-square-twice (script only; Composition not built yet)
Question `amc_practice_amc8_geometry_template:c1-762` (Level 4, badge "AMC 8-style · Level 4"). Answer **24π − 48** (choice C, index 2). Variant answer **150π − 300**.
Prompt (verbatim): "The largest circle has radius \(4\). A square has its corners on it, a circle touches the sides of that square, and a smaller square has its corners on that circle, as shown. What is the total shaded area?"
Choices: A \(8\pi - 16\), B \(16\pi - 32\), C \(24\pi - 48\), D \(24\pi - 32\), E \(32\pi - 48\).
Near video `2026-10-30-nested-circles-ring` (NEAR): starts from a square and asks for a ring. Only its fold animation (`fold` scene) can be borrowed: small square, four corner triangles folding in.
Lines are 1-based per scene. Text at least 48 px, KaTeX at least 56 px, everything above y 860. Figure on the left, rows on the right (x 1000-1880).
## Colours
Gray regions as in the bank; outer gray part blue #3c83f6 tint, inner one amber #f59f0a tint once named. Radius violet #7b61ff, total green #0cc281, traps red #ef4343.

## Figure N (90 px per unit, centre (500, 480))
Big circle radius 360. Big square axis-parallel, half side 254.6 (x 245.4-754.6, y 225.4-734.6). Small circle radius 254.6. Small square turned 45 degrees, corners (500 ± 254.6, 480), (500, 480 ± 254.6).
Gray = big circle outside the big square, and small circle outside the small square. Bank label: a slanted radius with "4". The shape is fixed by the question, so it can't be drawn off-scale;
the answer is an area with pi in it, and no length in the figure gives it. Before the pause no grid, no diagonals, no area numbers.

## Never before it is spoken
Diagonals before sol1-big L2; 32 before L4; r before sol1-small L2; 8π before L3; 16 for the small square before L5; 24π − 48 (except as choice C) and a tick on C before sol1-answer L2.
Variant: 200 and 100π − 200 before variant-answer L2, 150π − 300 before L4.

## Scenes
- **intro** L1 the four shapes draw on from the outside in, one per word, then the gray drops in.
- **question** L2 "4" and the radius pulse. L3 big square, then small circle. L4 small square. L5 both gray parts pulse. L6 choices row.
- **asked** L1 the picture splits into two: big circle with square hole, small circle with square hole (slide apart, then back). L2 four chips: circle, square, circle, square, each "?". **try1** pause card, countdown 5.
- **sol1-big** L1 "π × 4 × 4 = 16π". L2 both diagonals, four halves labelled 4. L3 right-angle mark, four triangles. L4 "½ × 4 × 4 = 8", "4 × 8 = 32". L5 "16π − 32", outer part tints.
- **sol1-small** L1 horizontal diameter of the small circle beside the side of the big square. L2 radius r (centre to the right side), "r × r = ¼ × side × side": show the big square cut into four r by r squares.
  L3 "¼ × 32 = 8", "8π". L4 the small square's diagonals, four halves labelled r. L5 "½ × 8 = 4", "4 × 4 = 16". L6 "8π − 16", inner part tints.
- **sol1-answer** L1 the two rows line up. L2 "24π − 48", tick on C, chime at line end.
- **sol2** L1 only the outer part is tinted. L2 dots at the side middles. L3 the four corner triangles (legs r, r) fold in. L4 "big square = 2 × small square". L5 a copy of circle and square shrinks, turns 45 degrees and lands on the inner pair.
  L6 "½ × (16π − 32) = 8π − 16". L7 "24π − 48". L8 pill "nested shapes → look for a shrunk copy".
- **traps** one card each, Figure N small. **variant**, **try2** Figure N labelled 10, no choices. **variant-answer** "100π", "½ × 10 × 10 = 50", "4 × 50 = 200", "100π − 200", "50π − 100", then "150π − 300".
- **recap** L1 diagonal = diameter of the outer circle, L2 side = diameter of the inner circle, L3 one more pair draws in the middle; SignOff "See you next time!".

## Traps
A 8π − 16 inner part only (bank). B 16π − 32 outer part only (bank). D 24π − 32 small square not cut out (bank). E 32π − 48: 16π used for both circles.

## Thumb
Hook "What's Shaded?" with Figure N and the label 4. No diagonals, no areas.
