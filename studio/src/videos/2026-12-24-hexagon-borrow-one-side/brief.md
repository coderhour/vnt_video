# 2026-12-24-hexagon-borrow-one-side (NEAR; polygon + rope-triangle art as in 2026-11-18-octagon-no-side-triangles, but plain numbered corners, no kids)
Question `amc_practice_amc8_counting_template:c1-546`. Answer **12** (C, index 2). Variant answer **45**.
Prompt: "How many triangles with vertices among the 6 vertices of a convex hexagon share exactly one side with the hexagon?"
Choices: 6, 8, 12, 18, 20.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Right #21c45d / dots #0cc281, traps #ef4343, main shape #7b61ff, blocked or edge marks amber #f59e0b. Reveal lines: chime at line end.
question: full prompt card + choice chips A to E on screen by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question and figure still visible.

## Figure
Convex hexagon drawn regular: radius 330 px, center (500, 474), clear of the chapter pill, corners at 0, 60, ..., 300 degrees, dots r 14. Numbers 1 to 6 clockwise, 1 and 2 = the two TOP corners, so 3 is far right and 6 is far left; numbers appear only from sol1-side L2. No lengths. Shared side thick green, triangle violet, blocked corner amber then red cross. Right panel x >= 960.
**Before the pause: no triangle that shares exactly one side is drawn.** Must not show before sol1-count L4: 12 (outside its choice chip), a tick on C.

## Scenes
- intro: one side of the hexagon lifts and glows, a loose triangle outline beside it, "?". question L2: outline and 6 dots. L3: three corners pulse (1, 3, 5), no lines.
- asked L1: two neighbor corners glow, the side between them turns green. L2: the triangle 1, 2, 3 with two green sides, red cross (corner numbers not shown yet).
- sol1-side L1: plan card "side, then corner". L2: numbers 1 to 6, side 1-2 green. L3: 3, 4, 5, 6 ringed. L4: triangle 1-2-3, side 2-3 also green, cross on 3. L5: triangle 1-2-6, cross on 6. L6: triangles 1-2-4 and 1-2-5, both ticked.
- sol1-count L1: the green side steps to the next side, crosses and rings move with it, twice more. L2: one triangle, a single green side. L3: 6 x 2 (no result). L4: = 12, C ticks.
- sol2, tally by shared sides 3 / 2 / 1 / 0. L2: 6 x 5 x 4 = 120. L3: 3 x 2 x 1 = 6, 120 / 6 = 20. L4: triangle on three corners in a row steps round, "6". L5: triangles 1-3-5 and 2-4-6, "2". L6: row 3 gets 0. L7: 20 - 6 - 2 = 12. L8: pill.
- traps: L1 A 6 = 6 x 1. L2 D 18 = 6 x 3, corner 6 let in. L3 its second green side flashes red. L4 E 20 = all. L5 B 8 = 6 + 2.
- variant: convex nine-sided polygon, 9 dots, no numbers, no choices, no 45.
- variant-answer L1: one side green, 9 - 2 = 7. L2: 7 - 2 = 5, two crosses. L3: 9 x 5 (no result). L4: = 45.
- recap L1: side with crosses past both ends. L2: "exactly one" card. L3 SignOff "Happy coloring!" with the hexagon and triangles.

## Thumb
Hook "Pick 3 Corners" (the title already says "side"). Hexagon with one thick green side and a "?"; no triangle, no crossed-out corners, no 12.

## As built (where it differs)
- question: card and choices are up from the first second; each chip pulses as spoken.
- sol1-count L3: the green side goes round all six sides (18 frames each) with both of its triangles.
- sol2: when the sorting starts (L4 "three corners") the equations cross-fade into a pill "all triangles: 20" and the four tally rows; L6 draws 1-2-3 with its two green sides and strikes the third side (corners 1 and 3 are not neighbors); L8 pill "bad cases sort into groups".
- traps: "What went wrong?" until A's number is said. The choice row stays on top; card, picture and red chip switch together, a little after the next letter is said (D on "eighteen" + 15, E on "twenty", B on "eight"), so the last result of each card stays 2 s. Each card opens with its first row already there (A and D: 6 sides; E: every triangle; B: the ones we don't want), and the second factor comes on its word.
- variant: the card opens at "turn" with "Convex polygon:"; "9 corners", "Triangles from its corners" and the question follow on their words.
- variant-answer: the triangle steps through the five allowed third corners (24 frames each).
- recap L3: colored triangle pairs step round the hexagon, SignOff on "Happy".
