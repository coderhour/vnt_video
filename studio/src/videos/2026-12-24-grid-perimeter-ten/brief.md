# Build brief: 2026-12-24-grid-perimeter-ten

Question `amc_practice_amc8_mixed_template:c1-873`. Answer **30** (choice D, index 3). Variant answer **28**.
Parent: none used (assigned 2026-11-29-grid-whole-diagonals only for the slide-and-count animation, NEAR)

Prompt (verbatim): "The figure shows a grid of unit squares, \(5\) squares wide and \(4\) squares tall. How many rectangles drawn along the grid lines have perimeter \(10\)?"
Choices, in this order: A \(13\) · B \(20\) · C \(26\) · D \(30\) · E \(40\)

## Rules for every scene
Badge "AMC 8-style · Level 4". `narration.json` and `verify.py` are the contract. Line numbers (L1…) are 1-based inside a scene.
New numbers appear on the line that says them. Before the reveal line: no answer, no ✓, no coloured choice chip. No variant answer before `variant-answer`.
intro / question / asked / try1: plain figure only, no solution colours, labels or counts beyond those in the prompt.
try1 / try2: question card + figure + `<Countdown seconds={5}>`; the variant card has no choices. Font Nunito, numbers ≥ 48 px, traps #ef4343, correct #21c45d.

## Figure
Figure: grid 5 across, 4 down, cell 110 px (550 × 440), black lines as in the bank SVG. A grid must be true scale; no length is the answer.
Slide ONE rectangle through its spots (`Slide` + `slideCount`), faint dots for used spots, never stacked outlines.
Colours by size: 1 × 4 violet #7b61ff, 2 × 3 green #0cc281, 3 × 2 orange, 4 × 1 blue. Sizes are always width × height.

## Scenes
- intro: grid with a magnifier sweeping, no rectangle drawn. question L2: "5" and "4" on the edges; L3: "perimeter 10"; L4: choices.
- asked L1: walk around one 1 × 1 square ("4", not wanted), goal chip "perimeter 10". L2: that square hops about on the lines. Do NOT draw a perimeter-10 rectangle before the pause.
- sol1-sizes L1: a rectangle traced: width, height, width, height. L2: `w + h = 5`. L3: 1 × 4 and 2 × 3 appear. L4: 3 × 2 and 4 × 1. L5: "5 × 0" crossed out, "4 sizes".
- sol1-slide L1: size list with empty counters. L2: 1 × 4 slides, 5. L3: 2 × 3, `4 × 2 = 8`. L4: 3 × 2, `3 × 3 = 9`. L5: 4 × 1, `2 × 4 = 8`.
- sol1-total L1: `5 + 8 + 9 + 8`; L2: `= 30`, choice 30 green (reveal).
- sol2 L1: a dot on a grid corner. L2: grid's top left dot, the four sizes flash one by one from it, "4". L3: 4, 4, 3, 2, 1 written at the top line's first five dots.
  L4: `= 14`. L5: second line 3, 3, 2, 1, "9". L6: third line 2, 2, 1, "5"; fourth line 1, 1, "2". L7: `14 + 9 + 5 + 2 = 30`. L8: chip "different order = real check".
- traps: L1 13 = standing sizes only (5 + 8). L2–L3 26 = 13 × 2, but lying gives 8 and 9. L4 20 = little squares. L5 40: four sizes, each under 10 spots.
- variant: grid 6 across, 3 down (cell 120 px), perimeter 8.
- variant-answer L1 `w + h = 4`, widths 1, 2, 3 (three empty rows). L2 1 × 3: `6 × 1 = 6`. L3 2 × 2: `5 × 2 = 10`. L4 3 × 1: `4 × 3 = 12`. L5 `6 + 10 + 12`. L6 `= 28`.
- recap L1: "half the perimeter = w + h", a size standing then lying. L2: "across × down". L3: SignOff "Keep sliding!".

## Not on screen early
30: not before the reveal line (choice row excepted). 28: not before the last line of variant-answer. Solution counts and colours: not before the pause.

## As built (differs from the plan above)
- Slide: the size steps along the top row while "across" is said, then down one row at a time while "down" is said, repeating the whole row of dots
  (a dot = a counted spot). No running counter: the count box stays empty until the count is said.
- sol1-sizes L1: a plain rectangle (not on the grid): a dot walks around it, then the two widths and the two heights are coloured. "5 wide × 0 tall ✗".
- sol2: size chips grey out when they don't fit the current corner; an amber line shows the room left; a red 1 × 4 sticks out one line down.
- Choice rows: ✓ / ✗ in a badge on the chip's corner, so the row never shifts. Confetti is drawn behind everything. The sign-off starts at "and try".
- traps: choice row on top, the trap's chip turns red with its picture. L1-L3 share one picture: 1 × 4, 2 × 3 standing, 4 × 1, 3 × 2 lying (5? 8? struck, 8 and 9).

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook: "Spot Them All?" + the plain grid with one magnifier, no perimeter-10 rectangle, no count.
