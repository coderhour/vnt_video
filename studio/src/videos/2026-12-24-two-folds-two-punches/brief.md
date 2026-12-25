# Build brief: 2026-12-24-two-folds-two-punches
Question `amc_practice_amc8_geometry_template:c1-952`. Answer **6** (choice E, index 4). Variant answer **7**.
Parent: none (NEAR `2026-11-29-fold-and-snip`: only its paper look helps; folds here are uneven and there are punches, not cuts). New figures.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene (`at()` is 0-based).

Prompt (verbatim on the card): "A \(10\) by \(10\) sheet of paper lies on a grid, with corners at \((0,0)\), \((10,0)\), \((10,10)\) and \((0,10)\). The part to the right of the line \(x = 7\) is folded over onto the sheet along that line. Then the part above the line \(y = 6\) is folded down onto the sheet along that line. Holes are punched through all the layers at \((2,3)\) and at \((5,5)\). After unfolding, how many holes are in the sheet?"
Choices A–E: 2, 3, 4, 5, 6.

## The sheet (true coordinates on a light grid, axis numbers 0–10; y grows UPWARD in the math, so flip it for the screen)
Sheet front pale yellow, back pale blue, so a flap shows its back. Fold lines dashed, crease x = 7 violet, crease y = 6 green.
After fold 1: sheet 0–7 wide, right flap over x 4–7, full height. After fold 2: outline 7 by 6, top flap over y 2–6 (and over all of x 0–7). Holes = dark circles, radius 0.25 unit.
The top flap carries the folded right flap with it: where both cover (x 4–7, y 2–6) there are four layers.
Folds turn about the crease (scaleX / scaleY about the line); the back color shows after half way.

## Scenes
- **intro**: a sheet folds twice (no grid numbers), two punches; it must not unfold here. **question**: L2 sheet on the grid, (0, 0) dot; L3 fold 1; L4 fold 2; L5 punches at (2, 3) and (5, 5) with labels; L6 choice row.
- **asked**: L1 the punch goes through the stack (side view, number of layers NOT shown: draw a "?" beside it). L2 flat-sheet icon with "?". **try1**: PauseCard, countdown 5, folded sheet with the 2 punches.
- **sol1-back**: L1 the two creases glow, "last fold first"; L2 the two holes.
- **sol1-up**: L1 top part opens; L2 (2, 3) → (2, 9), ticks 3 and 3; L3 (5, 5) → (5, 7), ticks 1 and 1; L4 counter 4.
- **sol1-right**: L1 right part opens, ticks 2; L2 (9, 5), (9, 7); L3 ghost circles at (12, 3), (12, 9) outside the sheet, red ✗; L4 `4 + 2 = ?`; L5 big **6**, chime; L6 choice E green.
- **sol2**: folded sheet again. L1 "holes = layers"; L2 violet band x 4–7; L3 green band y 2–6; L4 (2, 3): "2 layers"; L5 (5, 5): "2 × 2 = 4 layers"; L6 `2 + 4 = 6`, "When to use it" pill.
- **traps** (letter + value cards, small open sheets): L1 A 2: only the two punches. L2 B `2 + 1 = 3`. L3 C 4: only (5, 5), (5, 7), (9, 5), (9, 7). L4 D `1 + 4 = 5`, (2, 9) missing.
  L5 the left strip x 0–4 glows, "no right flap here".
- **variant**: 12 by 12 sheet, creases x = 8, y = 9, three punches (6, 8), (6, 2), (3, 4); folded picture only. **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 bands x 4–8 and y 6–9; L2 "4 layers", "2 layers"; L3 "1 layer", `4 + 2 + 1 = ?`; L4 **7**, chime, open sheet with holes (6, 8), (6, 10), (10, 8), (10, 10), (6, 2), (10, 2), (3, 4).
- **recap**: L1 mirror line; L2 layer counts. L3 `<SignOff text="Have fun unfolding!" />`.

## Traps in one line each
A 2 = punches only; B 3 = 2 + 1; C 4 = second hole's copies only; D 5 = 1 + 4.

## Never on screen before
The open sheet with holes, any layer count: before sol1-up / sol2. 6 as an answer: before sol1-right L5 (choice row and the crease label y = 6 excepted). Variant layers: before variant-answer; 7 not before its L4.

## Thumb
The folded 7 by 6 packet, flaps visible, two punched holes, a hole punch. Hook: **"Now Open It!"**. Never the answer or the open sheet.
