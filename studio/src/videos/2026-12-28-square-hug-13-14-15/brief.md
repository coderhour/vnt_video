# Build brief: 2026-12-28-square-hug-13-14-15

Question `amc_practice_amc10_geometry_template:c2-023` (level 4). Answer **D = 926** (index 3). Variant (triangle 5, 5, 6) answer **134**.
Parent: `2026-11-29-squares-hug-triangle` (equilateral, side 2). Same construction, hexagon-in-pieces structure, pause cards and trap-card style.
**Different from the parent:** three different squares (169, 196, 225) and three different-shaped gaps; the middle area comes from the height 12
(5-12-13 and 9-12-15); solution 1 gets the gap's height from a copied right triangle (the parent's 120° / 60° / 30-60-90 / √3 work is gone);
solution 2 is a new quarter turn; new traps and variant. Nothing with √3, 2, 60°, 120°, "Nadia" or "octagon" may be left over from the parent's code.
`narration.json` (55 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question and figure visible, chime at the END of each reveal line.

Prompt (verbatim): "Triangle \(ABC\) has \(AB=13\), \(BC=14\) and \(CA=15\). A square is drawn outside the triangle on each side. The six corners of
the squares that are not corners of the triangle are joined in order to make a hexagon, as shown. What is the area of the hexagon?"
Choices: A \(590\), B \(674\), C \(842\), D \(926\), E \(1010\).

## Figure (to scale: the statement fixes the shape; coordinates printed by verify.py)
Maths plane, y up: B (0,0), C (14,0), A (5,12). Frame px at 18 px/unit, hexagon centred on (960, 460), size 684 x 630:
- Triangle: B (834, 523), C (1086, 523), A (924, 307). Labels A, B, C inside or beside their corners, clear of the squares' lines; 13, 14, 15 inside the triangle beside AB, BC, CA.
- Square on BC: B, C, (1086, 775), (834, 775). On CA: C, A, (1140, 145), (1302, 361). On AB: A, B, (618, 433), (708, 217).
- Dashed joins: (834, 775)-(618, 433), (708, 217)-(1140, 145), (1302, 361)-(1086, 775). The other three hexagon edges are the squares' outer sides.
- Gap B = B, (618, 433), (834, 775). Gap C = C, (1086, 775), (1302, 361). Gap A = A, (1140, 145), (708, 217).
- Foot of the triangle's height from A on BC: (924, 523); it cuts BC into 5 (left) and 9 (right).
- Gap B's height: base B-(834, 775) stretched straight UP past B; foot (834, 433). The height is HORIZONTAL, from (618, 433), 12 units. Right triangle: legs 5 (vertical) and 12, long side 13.
- Gap C's height: base C-(1086, 775) stretched up past C; foot (1086, 361). Horizontal, from (1302, 361), 12 units; legs 9 and 12, long side 15.
- Quarter turn of gap B: CLOCKWISE on screen, 90° about B. (618, 433) lands on A (924, 307); (834, 775) lands on (582, 523), in line with BC past B.
Side-panel version: the same drawing in one scaled `<g>`, labels re-sized to stay >= 48 px where they are read. Compute geometry from the maths plane; don't hand-place points.
Colours: triangle purple, squares teal, gaps amber, wrong red, correct green.

## Not on screen too early
- Before sol1-pieces L1: no gap shading or the word "gap". Before sol1-pieces L2: no areas (169, 196, 225). No heights before sol1-center L0. Never a grid or dot background. 590 only inside the choice row until sol1-pieces L3.
- 12, 5, 9 not before sol1-center L1; 84 not before sol1-center L3; 84 in gap B not before sol1-gap L4, gap C not before sol1-others L0, gap A not before sol1-others L2.
- 926 outside the choice row, or a tick on D, not before sol1-total L2 (L1 shows `590 + 336 = ?`).
- Variant: 12 not before variant-answer L2, 48 not before L3 (which shows `86 + 48 = ?`), 134 not before L4. No gap shading in variant or try2.

## Scenes
- **intro**: L0 the full figure from frame 0 with 13, 14, 15; the dashed outline pulses on "hexagon", "?" chip.
- **question**: L0 figure shrinks left, question card and choice row come in (both up by ~8 s). L1 AB, BC, CA light up as read. L2 squares glow. L3 the six outer corners blink, dashed joins retrace. L4 choices pulse as read.
- **asked**: L0 each side and its square glow in pairs (no areas). L1 whole hexagon outline bold, "Goal: area inside".
- **try1**: pause card.
- **sol1-pieces**: L0 outline splits. L1 triangle purple, squares teal, gaps amber one by one with a "gap" tag. L2 `13² = 169`, `14² = 196` written in those squares. L3 `15² = 225`, row `169 + 196 + 225 = 590`.
- **sol1-center**: L0 height from A to (924, 523), right-angle mark. L1 height "12"; left piece tagged 5-12-13, right piece 9-12-15. L2 `5 + 9 = 14` under BC. L3 `½ × 14 × 12 = 84`, 84 in the triangle.
- **sol1-angle**: zoom on B. L0 four arcs (triangle, square, square, gap). L1 ring "360°", two square corners "90°" each, `90° + 90° = 180°`. L2 `gap angle + triangle angle = 180°`. No decimal angle sizes.
- **sol1-gap**: gap B close-up, other pieces faded. L0 sides 14 (down) and 13, base 14 bold. L1 dashed stretch up past B; the angle between it and the 13 side gets the same arc colour as the triangle's angle at B.
  L2 horizontal height to (834, 433), right-angle mark, 13 glows. L3 the triangle's left 5-12-13 piece is copied and turned onto it; height "12". L4 `½ × 14 × 12 = 84`, 84 in gap B.
- **sol1-others**: L0 gap C the same way with the 9-12-15 piece, 84. L1 gap A and the middle triangle both with base 15 bold (A-(1140, 145) and A-C). L2 their two heights to those bases drawn in one colour with an equals mark and NO number; `180°` at A; 84 in gap A.
- **sol1-total**: L0 `590` and four 84 tiles (1 purple, 3 amber). L1 `4 × 84 = 336`, `590 + 336 = ?`. L2 `= 926`, D green with a tick (strong beat).
- **sol2**: L0 gap B lifts, turn arrow around B, squares fade to outlines. L1 mini square with one side turning onto the next. L2 the gap turns 90° clockwise (rotation only, no stretching); its 13 side glows on BA.
  L3 right-angle mark between the old 14 side and BC, then the landed side (582, 523)-B in line with BC. L4 the two triangles side by side, bases "14" and "14", apex A dotted. L5 shared height drawn, `same base, same height -> same area`;
  gaps C (anticlockwise about C, onto CA and the line BC) and A (anticlockwise about A, onto AB and the line CA) show small turn arrows. L6 `590 + 4 × 84 = 926`. L7 "When to use it" pill.
- **traps**: one red card per choice, mini figure with the counted pieces filled. L0 A: squares only, `590`. L1 B: squares + middle, `590 + 84 = 674`, gaps red. L2 C: squares + gaps, `590 + 3 × 84 = 842`, middle red.
  L3 E: `590 + 5 × 84 = 1010`, the fifth 84 tile red. L4 the three gaps side by side, each `84`.
- **variant**: figure at 42 px/unit centred on (960, 450): triangle (834, 471), (1086, 471), (960, 303); outer corners in order (834, 723), (1086, 723), (1254, 345), (1128, 177), (792, 177), (666, 345).
  Base 6, slanted sides 5 and 5. L0 triangle and squares. L1 dashed joins (1086, 723)-(1254, 345), (1128, 177)-(792, 177), (666, 345)-(834, 723), "?" chip. **try2**: pause card.
- **variant-answer**: L0 `25 + 25 + 36 = 86`. L1 height to (960, 471), 3 and 3, 3-4-5, "4". L2 `½ × 6 × 4 = 12`, then 12 in each gap. L3 `4 × 12 = 48`, `86 + 48 = ?`. L4 `= 134`.
- **recap**: L0 main figure, middle and gaps glow as equal areas. L1 "3 squares + 4 × triangle". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 590: squares only · B 674: no gaps · C 842: no middle triangle · E 1010: five triangles of 84 instead of four (our "what you'd get if", the bank has no note for E).

## Thumb
Chip "AMC 10 Practice", hook **"Measure This Hexagon"** ("Hexagon" red). Figure: the main figure big, teal squares, dashed joins, labels 13, 14, 15, a "?". No gap shading, no height, no 84, no choices.
Title: `Squares on a 13-14-15 Triangle: How Big? | AMC 10 Geometry` (58).


## As built (Composition.tsx)
- Scenes follow the plan above. Figure uses `Geo` (main 18 px/unit; variant 42 px/unit) with one `FigBody`; solution scenes put the figure left (hexagon centre x = 620) and equations at x >= 1020 (x >= 1200 in sol1-gap).
- question / asked / try1 / try2: card on the left, labelled figure (A, B, C and side lengths outside the triangle), choice row at y 730. Highlights keep one weight, so the card never re-wraps.
- sol1-angle zooms on B (clip y 130-830). sol1-gap: the middle triangle's left 5-12-13 piece turns a quarter turn about B, inside the figure, onto the gap's right triangle.
- sol1-others: gap C with base 14, 9, 12; then base 15 for gap A and the middle triangle, the base stretched past A, both right triangles shaded, equal heights without a number.
- variant-answer: the middle triangle and the three gaps each carry a 12.
- Thumb: "Measure This Hexagon", figure with 13, 14, 15 and a "?" in the bottom square.
