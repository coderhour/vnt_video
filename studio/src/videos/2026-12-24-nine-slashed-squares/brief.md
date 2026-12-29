# Build brief: 2026-12-24-nine-slashed-squares
AMC 8-style (Level 4), app-first. Question `amc_practice_amc8_counting_template:c1-516`. Answer **28** (choice D, index 3). Variant answer **22**.
NEAR `2026-12-14-nine-dot-right-triangles` (dots, right triangles: a different problem). Draw a new figure; keep only the usual layout (figure left, rows right).
`narration.json` + `verify.py` are the contract. Lines are 1-based within a scene.

Prompt (verbatim): "In the \(3 \times 3\) grid shown, every unit square has a diagonal from its bottom left to its top right corner. How many triangles are in the figure?"
Choices in order: A 18, B 20, C 24, D 28, E 36. No point labels on the figure, so the choice letters are safe.

## Figure (1920x1080 px, y down)
Grid of 3 by 3 squares, 200 px each: x 200 to 800, y 200 to 800 (left half). Each square: diagonal from bottom left to top right.
Five slanted lines: (200,800)-(800,200) long; (200,600)-(600,200) and (400,800)-(800,400) middle; (200,400)-(400,200) and (600,800)-(800,600) short.
Variant: 2 rows by 4 columns, 170 px each: x 160 to 840, y 330 to 670, same slant.
Colours after the pause: slanted lines purple `#7b61ff`; triangle above the slant green `#0cc281`, below it amber `#f5a524`.

## Must not appear early
- Before the pause: plain dark lines, no highlighted triangle, no count.
- 28 or a tick on D before sol1-count L6; L5 shows "18 + 8 + 2" with no result. 22 only at variant-answer L5; L4 shows "16 + 6".

## Scenes
- intro: grid big; the nine diagonals draw in as slashes; pill "How many triangles?".
- question: figure left, prompt card right on L1; L2 the grid pulses, "3 × 3"; L3 one diagonal draws from bottom left to top right, then all pulse; L4 question line; L5 chips A to E in turn.
- asked: L1 card "any size, sides on drawn lines". L2 trace the long slanted line once in neutral grey.
- try1: PauseCard, countdown 5.
- sol1-shape: L1 the three directions light in turn with small arrows. L2 "1 side in each direction". L3 slant with "1 across, 1 up"; equal ticks on the two straight sides. L4 a square splits along the slant into green and amber halves.
- sol1-count: L1 one unit square steps through the 9 cells, "9 × 2 = 18". L2 a 2 by 2 outline steps through its 4 spots (never tween between spots), "2 × 2 = 4". L3 its slant lights as two joined pieces, "4 × 2 = 8". L4 whole grid, "2". L5 "18 + 8 + 2". L6 "= 28", D green; chime at line end.
- sol2: L1 only slanted lines stay strong. L2 "5 slanted lines"; long line with 4 dots. L3 the 6 pairs step through, "6". L4 the two middle lines, 3 dots each, "3 + 3 = 6". L5 the two short lines, 2 dots each, "1 + 1 = 2". L6 "6 + 6 + 2 = 14". L7 one slanted side with its green and amber triangle, "14 × 2 = 28". L8 "When to use it" pill.
- traps, one red card each: L1 (A 18) unit cells only. L2 (B 20) "18 + 2 = 20", the 2 by 2 size ghosted "skipped". L3 (C 24) one half of a 2 by 2 square lit, the other dashed. L4 "18 + 4 + 2 = 24". L5 (E 36) separate small square with BOTH diagonals, "9 × 4 = 36". L6 our square with one diagonal, "2".
- variant / try2: 2 by 4 grid, card "2 rows, 4 columns".
- variant-answer: L1 "8 × 2 = 16". L2 the 2 by 2 outline steps through 3 spots, "3 × 2 = 6". L3 a 3 by 3 outline sticks out, red. L4 "16 + 6". L5 "= 22"; chime at line end.
- recap: L1 card "Every triangle here is half of a square: count squares by size, then double". L2 SignOff "Happy doodling!".

## Thumb
Chip "AMC 8 Practice", hook "Can You Spot All?" (last word red). Figure: the slashed grid, plain dark lines, no filled triangle, no number.

## As built
- Question/asked/pause: the question card shows from the scene's first frame with the choices; asked and pause use a compact figure (150 px squares, x 60-510) left of the card. Sol1-shape L2-L4 draw the example triangle (lower half of the middle square) enlarged on the right (x 1050-1450). Sol1-count L2/L3 step the 2 by 2 outline through its 4 spots with faint ghost fills; L3 lights the four slants orange.
- Trap E shows a separate small square with both diagonals (four coloured triangles numbered 1 to 4, "both diagonals ✗"; 9 x 4 = 36 is a true equation, so it is not struck) beside one with a single diagonal ("just 1 diagonal ✓", "2 triangles"). Variant answer L3 shows a red dashed 3 by 3 sticking out above the grid.
- Recap: a square split into green/amber halves, "Every triangle = half of a square", "Count squares by size, then double"; SignOff "Add your own slashes to grid paper. Happy doodling!".
- Thumb: "Can You Spot All?" with the plain slashed grid.
- Sol1-shape keeps the three coloured directions up through "never cross"; sol1-count holds "2 x 2 = 4" until "Four squares"; the recap card stays until "add your own slashes".
