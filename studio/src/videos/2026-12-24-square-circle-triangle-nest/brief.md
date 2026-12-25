# Brief: 2026-12-24-square-circle-triangle-nest (script only; Composition not built yet)
Question `amc_practice_amc8_geometry_template:c1-806` (Level 4). Answer **50** (choice B, index 1). Variant (9, 40, 41) answer **32**.
Prompt (verbatim): "A right triangle has sides \(15\), \(20\) and \(25\). A circle fits inside it, touching all three sides, and a square is drawn with all four corners on that circle. What is the area of the square?"
Choices A–E, in order: 25, 50, 100, 150, 300.
Parent: `2026-11-19-two-circles-right-triangle` (NEAR: borrow its touch-point pieces and three-slices drawings, with the numbers below).
`narration.json` + `verify.py` are the contract. Lines are 1-based per scene. Text ≥ 48 px, KaTeX ≥ 56 px, stage above y 860, equation panel x 980–1880, one idea per row.

## Colours
triangle #333; circle green #0cc281; square and its diagonal violet #7b61ff; tangent pieces blue / amber; traps red #ef4343.

## Figures (y up in triangle units; draw with y down)
- **Q, OFF-scale** (intro, question, asked, try1): right angle bottom-left, legs 900 px across (label 20) and 315 px up (label 15), long side label 25.
  Circle radius 130.7 px, centre 130.7 px from both legs. Square with corners on the circle, turned about 17° so no side is parallel to a leg.
  Rulers on the three labels give 17, 78 and 23: never nearest 50 (verify.py).
- **S, true scale** (from sol1-corner L1): 20 across, 15 up, 36 px per unit: 720 × 540. Centre (5, 5), radius 5.
  Touch points: (5, 0), (0, 5), (8, 9). Square corners for solution 1: the diagonal horizontal: (0, 5), (5, 0), (10, 5), (5, 10); keep it for the rest.
- **V, OFF-scale** (variant, try2): 900 across (label 40), 450 up (label 9), long side 41, circle radius 171.9 px, square turned 17°.
- **V true** (variant-answer): 40 across, 9 up, centre (4, 4), radius 4, 24 px per unit; add a zoomed circle (diameter 400 px) on the right for the square.

## Never before it is spoken
radius 5, diameter 10, the diagonal, touch-point radii: not before sol1-corner / sol1-square. 50 (except as choice B) and ✓ on B: sol1-square L5.
Variant: 8 before variant-answer L1, 32 before L4.

## Scenes
- **intro**: figure Q complete from frame 0; triangle, circle, square pulse in the order square, circle, triangle; "?" in the square.
- **question** L1 name line. L2 three side labels pulse. L3 circle. L4 square corners pulse, prompt card on the right. L5 choice chips as read.
- **asked** L1 chips "sides: 15, 20, 25" and "square's area = ?". L2 three icons triangle → circle → square with links.
- **try1** pause card, countdown 5, question visible.
- **sol1-corner** L1 morph Q → S, three radii drawn (square hidden). L2 right-angle marks. L3 little square at the corner, both pieces labelled r.
  L4 pieces 15 − r (top corner) and 20 − r (right corner) shown as equal colour pairs, mirror lines dashed. L5 the two coloured leg pieces slide onto the long side.
  L6 rows "15 + 20 = 35", "35 − 25 = 10". L7 "2 radii = 10", "radius = 5", circle "10 across".
- **sol1-square** L1 the square returns, centre dot, four equal spokes. L2 horizontal diagonal, label 10. L3 two halves tinted, "base 10, height 5".
  L4 "½ × 10 × 5 = 25", then "2 × 25". L5 "= 50", square fills, B ✓, chime at line end.
- **sol2** L1–L2 "½ × 15 × 20 = 150", then three slices from the centre. L3 "15 + 20 + 25 = 60". L4 "30 × r = 150", "r = 5".
  L5 clean stage: circle, square with a horizontal diagonal, upright 10 × 10 box; "10 × 10 = 100". L6 the four corner triangles of the box fold over the
  square's sides, tips meet at the centre. L7 "100 ÷ 2 = 50". L8 when-to-use pill.
- **traps** one card each. A 25 (L1–L2; bank note): 5 × 5 square on one radius; two copies cut along a diagonal, four pieces rearranged into the square.
  C 100 (L3; bank note): the box. D 150 (L4): whole triangle red. E 300 (L5): the 15 × 20 rectangle, triangle is half.
- **variant** figure V + card. **try2** countdown 5.
- **variant-answer** L1 "9 + 40 = 49", "49 − 41 = 8". L2 diameter and diagonal 8. L3 "½ × 8 × 4 = 16", twice. L4 32, chime.
- **recap** L1 "leg + leg − long side = circle's width". L2 circle, square, box: "square = half the box". L3 SignOff "See you at the next one!".

## Thumb
Hook "Three in One" + figure Q without side labels, "?" in the square. No diagonal, no radius, no box, no 50.
