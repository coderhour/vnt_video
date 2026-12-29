# 2026-12-24-plus-sign-rectangles (amc_practice_amc8_geometry_template:c1-896)
**Answer:** 29, choice D (index 3). **Variant:** cross with a column of 7 and a row of 3 sharing one square: 33.

**Prompt (verbatim):** The plus sign is made of \(9\) equal squares, as shown. How many rectangles of any size are in the figure? (A square counts as a rectangle.)
**Choices:** A 15, B 25, C 28, D 29, E 30

**Parent:** NEAR 2026-11-29-corner-cut-grid (same count-both-arms idea, on an L of 2-wide arms). Reuse its arm highlights and trap cards, not its line-pair counting.
Line refs are scene:index, 0-based as in `at()`. Numbers at least 48 px. Shown = said.

## Figure
Plus sign: unit squares, row (0..4, 2) and column (2, 0..4), sharing (2,2). No lengths are labelled, so the true drawing is fine from frame 0.
Suggested 110 px per square. Colours: row green #0cc281, column violet #7b61ff, middle square orange when "both" is meant.
**Variant figure:** column of 7, row of 3 crossing at the column's middle square (9 squares in all), 90 px per square.

## Scenes
- intro: the plus from frame 0; "Guess!" pill. No rectangle outlined yet.
- question:1 one single square outlines on "square counts as a rectangle".
- asked:0 outline 1 square, then a strip of 2, then a strip of 3, one at a time. asked:1 a 2 by 2 outline that sticks out of the plus turns red.
- sol1:0 row fills green, then column violet. sol1:1 a 2 by 2 outline tries the four inner corners, one square always empty. sol1:2 it fades; row, then column glow.
- sol1-count:0 to :2 ONE strip per length slides step by step through its places on the row (leave faint ghosts, counter): 5, 4, 3, 2, 1.
  :3 row 5 + 4 + 3 + 2 + 1 = 15. :4 the green row turns upright onto the column, second 15.
- sol1-overlap:0 15 + 15 = 30 and a "?". :1 middle square orange, tag "counted twice". :2 30 − 1 = ?. :3 reveal.
- sol2: table length 1 to 5, one row per line: 9; 4 + 4 = 8; 3 + 3 = 6 and 2 + 2 = 4; 1 + 1 = 2; then the total at :5.
- variant-sol:0 column sum = 28. :1 row sum = 6. :2 28 + 6 = 34, shared square orange, "− 1 = ?". :3 reveal.

## Traps
- A 15: the row only. E 30: overlap not taken away. C 28: taken away twice, middle square then counted 0 times. B 25: 5 × 5, the full grid's small squares.

## Not on screen before
15 (sol1-count:3), 30 (sol1-overlap:0), 29 (sol1-overlap:3), 33 (variant-sol:3). The words "row and column", and the two arm colours: not before sol1:0.

## Thumb
The plain one-colour plus with a big "?". Hook: "Spot Them All" (built; "Count" is too close to the title's "Counting"); the "?" sits in the middle square

## Every scene
- question: prompt card and choice row up by about 8 s; chips pulse as the choices are read. try1 / try2: `<PauseCard>`, `<Countdown seconds={5}>`, figure visible.
- traps: one red card per choice, its chip lit; the correct value green. recap: last line = `<SignOff>` with that line's last sentence.
- Before the reveal never show the answer or a ✓ on its chip (except the plain choice row). Before the variant reveal never show the variant's answer.

## As built
Scene ids follow narration.json (sol1, variant-sol). Plus at 110 px/square (x 150, y 270); variant 88 px. Traps: a red ✗ beside the card chip instead of strikes; asked and pause scenes also carry the question card and choices. Row/column fills green/violet from sol1:0; 2 by 2 tries in sol1:1 are red outlines with a ✗ on the empty square.
After review: sol1-count keeps a length / places table, no "= ?" rows, recap steps stack, the variant asks "of any size" with the square rule, trap B draws all 25 cells.
