# Build brief: 2026-12-24-corner-pane-cut-again

AMC 8-style, Level 4, `amc_practice_amc8_counting_template:c1-518`. Answer **19 (choice D, index 3)**. Variant answer **29**.
Parent: none (NEAR). `2026-11-29-corner-cut-grid` and `2026-10-30-staircase-rectangles` count rectangles too, in other figures; borrow highlight components only.

Prompt (verbatim): "A square is cut into \(4\) equal squares, and the top right one is cut again into \(4\) equal squares, as shown. How many rectangles of any size are in the figure? (Squares count as rectangles.)"
Choices: (A) 13 (B) 16 (C) 17 (D) 19 (E) 36

Contract: `narration.json` + `verify.py` (don't change maths or meaning). `caption_digits` on. Line numbers are 1-based inside a scene.
Not shown before the pause: any ✓, any result. Rows ≥ 56 px, labels ≥ 48 px, stage above y ≈ 860. try1 / try2 = PauseCard +
`<Countdown seconds={5}>` with the figure (try1 also the choice row). Reveals: chime at the end of the line, one strong beat.
Question scene: full prompt card + choice row up by about 8 s; the last line pulses the five chips one by one. Recap last line = `<SignOff>`.

## Figure (exact; no lengths, so nothing to mis-measure). Units, y up, big square 0..4
- Outer square; long middle lines x = 2 and y = 2 (full length); short lines x = 3 for y 2..4 and y = 3 for x 2..4.
- Suggested 150 px per unit. Highlighted rectangle = tinted fill + thick outline, ONE at a time (step, never tween through non-rectangles).
- Variant: also short lines x = 1 for y 0..2 and y = 1 for x 0..2 (bottom left square cut again).

## Scenes
- intro: first the two long lines draw, then the two short ones. No count.
- question L2 / L3: the same cuts again, slower. L4: prompt "any size" and "squares count" underlined.
- asked L1: one sample rectangle traced on four sides (use a tiny square). L2: the two short lines pulse, a dot where each stops.
- sol1-big L1: short lines fade out. L3: steps through 4 quarters, 4 halves, the whole; counters 4, 4, 1. L4: `4 + 4 + 1 = 9`.
- sol1-small L1: short lines return, zoom on the quarter, "9". L2: `9 + 9 = 18`; the top right square glows in both lists. L3: `18 − 1 = 17`.
- sol1-mixed L1: "17 … done?" chip. L2: short up-and-down line violet = right side; arrow left to the outer edge. L3: rectangle x 0..3, y 2..4.
  L4: try its top at y = 3: the line is missing for x 0..2 (red dashes, ✗). L5: the same line as a left side: rectangles x 3..4 stay in the small grid (y 2..4), dimmed as already counted.
  L6: rectangle x 2..4, y 0..3 in orange. L7: `17 + 2 = ?`. L8 reveal 19, chip D ✓.
- sol2: a table size → count, one row per item said: 1 → 4, 2 → 4, 4 → 4, 6 → 2, 8 → 4, 16 → 1 (size 2 = pairs of tiny squares, across or
  up-and-down). L5: the column adds to 19.
- traps: L1 C 17: the two long rectangles flash red "missed". L2 A 13: `9 + 4`. L3 B 16: `9 + 9 − 1 − 1`. L4 E 36: short lines extended as red dashes
  across the whole square. L5: 4 lines each way, 6 pairs each way, `6 × 6 = 36`; then the dashes fade.
- variant L1-L3: variant figure draws cut by cut, "?".
- variant-answer L1: `9 + 9 + 9 = 27`. L2: both cut squares glow, `27 − 2 = 25`. L3: the two cut squares, a dot at (2, 2) where they touch.
  L4: four long rectangles in turn: x 0..3, y 2..4; x 2..4, y 0..3; x 1..4, y 0..2; x 0..2, y 1..4. `25 + 4 = ?`. L5 reveal 29.
- recap L1: `9 + 9 − 1`. L2: the two long rectangles once more.

## Not before
9, 17: sol1. The two long rectangles (x 0..3 and y 0..3): sol1-mixed. 19: sol1-mixed L8. 29: variant-answer L5.

## Thumb
Hook "Count Every One" (last word red). The bare figure, big, no highlighted rectangle, no number.
Title pair: "Cut One Corner Again: How Many Rectangles?"
