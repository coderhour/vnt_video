# Build brief: 2026-12-24-white-diamond-shaded
Question `amc_practice_amc8_mixed_template:c1-713`. Answer **50** (index 2). Variant (8 by 5 rectangle, 6 by 6 square, overlap 4 by 3) **52**. New script (NEAR; format from 2026-11-29-corner-to-midpoint-cut). Sibling 2026-12-24-up-down-triangles asks what is in NEITHER triangle: keep that part unshaded and unlabelled here.

Prompt (verbatim): "Square \(ABCD\) has side \(10\). \(M\) and \(N\) are the midpoints of \(CD\) and \(AB\). What is the area of the shaded region, which is inside exactly one of the triangles \(ABM\) and \(DCN\)?"
Choices in order: 25, 40, 50, 60, 75.

## Rules for every scene
- The figure uses letters, so the choice chips show VALUES only (no A-E labels anywhere). The narration names choices by value.
- Badge "AMC 8-style · Level 4". Prompt card and choice row are on screen from question L1 ("Hi, I'm Vantee.").
- Shown == said: a new number appears on the line that says it. Numbers at least 48 px, KaTeX rows at least 56 px, fractions with \dfrac.
- Lead-in lines before a reveal show the sum WITHOUT its result; the result lands on the reveal line, chime at the line's end.
- Traps: red #ef4343 card per wrong value, voiced card bright, others dim. Correct: #21c45d. Line numbers are 1-based in each scene.

## Figure (px, y down)
64 px per unit: A (200,800), B (840,800), C (840,160), D (200,160), M (520,160), N (520,800). The sides cross at P (360,480) and Q (680,480) (dots only, no letters in the voice). "10" on the left side.
Shaded: ABM and DCN minus the diamond M-P-N-Q, pale green; diamond white; the two side triangles outside both (A-D-P and B-C-Q) plain background.
Off-scale is impossible: every length follows from the square, and the shaded share is always 1/2. So before sol1 draw only the bank figure: no center lines, no width 5, no box, no part areas.
Do not show before their lines: center lines and 5 by 5 (sol1-squares L1), "half" (sol1-squares L6), 100 and the answer 50 with its green chip (sol1-answer L2, L3), triangle area 50, width 5 of the diamond and 25 (sol2), 12, 28, 24, 52 (variant-answer).
Colors: triangle ABM green #0cc281, DCN purple #7b61ff when shown apart, diamond outline orange #f59e0b.

## Scenes
- intro: figure big, shaded part pulsing with "?". No numbers.
- question: figure left, card right. L2 side 10, M and N pop with ticks; L3 ABM outlined (points up), then DCN; L4 shaded part fills; L5 chips pulse in turn.
- asked: L1 a dot moves through the figure: green tick in one triangle, cross in the diamond. L2 diamond outline glows, stays white.
- try1: PauseCard, 5 s, card and chips visible.
- sol1-squares: L1 both center lines, four small squares, "5" by "5". L2 zoom bottom left, colored triangle A-N-P. L3 base AN glows. L4 the whole figure flips top to bottom and lands on itself; P and Q dots on the level center line. L5 tip P on the top side of the small square. L6 dashed height from P; the two white bits of the small square fold in and cover the triangle, "half".
- sol1-answer: L1 the mirrored copies light up one by one. L2 10 × 10 = 100, "100 ÷ 2 ="; L3 50, chip green.
- sol2: L1 both triangles side by side. L2 ABM, 10 and 10, 100 ÷ 2 = 50. L3 DCN flips out of it, 50 + 50 = 100. L4 they slide together, the diamond glows orange, "counted twice". L5 N to M marked 10. L6 a level line in ABM rises, shrinks and stops halfway: 5. L7 box 5 by 10, its four corner triangles fold in, 50 ÷ 2 = 25. L8 100 − 25 − 25 = 50. L9 pill "Two shapes, one overlap".
- traps: L1 (25) diamond red. L2 (75) 50 + 50 − 25 = 75. L3 the diamond lifts off a second time. L4 (40) 100 − 30 − 30 = 40, "6 wide?". L5 (60) 100 − 20 − 20 = 60, "4 wide?", then green "5 wide".
- variant: 8 by 5 rectangle with a 6 by 6 square over its corner: rectangle (0,0)-(8,5), square (4,2)-(10,8), overlap 4 wide, 3 tall, white; the rest shaded with "?". try2: PauseCard 5 s.
- variant-answer: L1 40, 36, 12. L2 40 − 12 = 28. L3 36 − 12 = 24. L4 "28 + 24 ="; L5 52.
- recap: L1 row "first + second − 2 × overlap". L2 the overlap lifts off twice. L3 SignOff "Happy coloring!".

## Traps
25 the diamond; 75 subtracts the overlap once; 40 would need a diamond of 30 (6 wide); 60 a diamond of 20 (4 wide); the real one is 5 wide.

## Thumb
Hook "Exactly One Triangle". The figure with the "10". No center lines, no 25, no 50.
