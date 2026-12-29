# Build brief: 2026-12-24-mystery-middle-of-nine

AMC 8-style, Level 4, `amc_practice_amc8_mixed_template:c1-870`. Answer **28 (choice C, index 2)**. Variant answer **20**.
Parent: `2026-12-14-three-of-nine-perimeters` (NEAR: it asks for the BIG perimeter; its own variant is this question's type). Reuse its figure, bars and edge-slide components.

Prompt (verbatim): "A rectangle with perimeter \(60\) is split into nine smaller rectangles by two vertical lines and two horizontal lines, as shown. The numbers are perimeters: the top-left piece has perimeter \(10\) and the bottom-right piece has perimeter \(22\). What is the perimeter of the middle piece?"
Choices: (A) 16 (B) 24 (C) 28 (D) 32 (E) 38

Contract: `narration.json` + `verify.py` (don't change maths or meaning). `caption_digits` on. Line numbers are 1-based inside a scene.
Not shown before the pause: any ✓, any result. Rows ≥ 56 px, labels ≥ 48 px, stage above y ≈ 860. try1 / try2 = PauseCard +
`<Countdown seconds={5}>` with the figure (try1 also the choice row). Reveals: chime at the end of the line, one strong beat.
Question scene: full prompt card + choice row up by about 8 s; the last line pulses the five chips one by one. Recap last line = `<SignOff>`.

## Figures
- Main, OFF-scale (the bank SVG is to scale, 12 px per unit: don't use it). Columns left to right 130, 190, 240; rows top to bottom 110, 90, 140
  (560 × 340 px; scale 1.4 when big). Labels: 10 top left (green), "?" middle (violet), 22 bottom right (orange), chip "perimeter 60" on the thick
  outer border. Other six cells blank. Small tag "not to scale". Ruler estimates 18.7, 11.7, 16.2 all land nearest 16 (verify.py).
- Variant, OFF-scale: columns 240, 190, 130; rows 110, 90, 140. Labels 12 top right, 18 bottom left, "?" middle, chip "perimeter 50".
- No side lengths before sol1-check.

## Scenes
- intro: main figure; corners tick in, the middle "?" pulses.
- question L2: the four cut lines flash. L3: count nine; chip 60. L4: 10, then 22. L5: middle glows.
- asked L1: "no side lengths" tag; 60, 10, 22 pop. L2: row and column bands sweep; the two corners and the middle each sit alone in their row and column.
- sol1 L1: height bars on the left border, width bars on top (grey). L2: bars slide together into the big height and big width. L3: one outline traced:
  height, width, height, width. L4: `60 ÷ 2 = 30`, "3 heights + 3 widths = 30". L5: top height and left width green, `10 ÷ 2 = 5`.
  L6: bottom height and right width orange, `22 ÷ 2 = 11`.
- sol1-take L1: `5 + 11 = 16`. L2: the two bars left over (middle height, middle width) turn violet and frame the middle piece.
  L3: `30 − 16 = 14`. L4: `2 × 14 = ?`. L5 reveal 28, chip C ✓.
- sol1-check: now to scale. L1: heights 3, 5, 6; widths 2, 9, 5 (outer 14 by 16). L2: middle 5 by 9, `5 + 9 = 14`, `2 × 14 = 28`. L3: heights 4, 6, 8; widths 1, 8, 3
  (outer 18 by 12), `6 + 8 = 14`. Both grids keep 10, 22 and 60 as labels.
- sol2: the parent's sol2 with outlines top left, middle, bottom right. L1: arrows from the three outlines to the border. L2: top edges up, bottom edges down. L3: side edges out. L4: the border is
  green + violet + orange; `10 + ? + 22 = 60`. L5: `60 − 10 − 22 = 28`. L6: card "own row + own column → add them".
- traps: L1 A 16 = `5 + 11`, corner bars lit. L2 D 32 = `2 × 16`. L3 E 38 = `30 − 11 = 19`, `2 × 19 = 38`, the top left corner flashes "forgotten".
  L4 B 24: `10 + 24 + 22 = 56`, "56 ≠ 60".
- variant / try2: variant figure, no choices.
- variant-answer L1: bands sweep on the other diagonal. L2: `12 + ? + 18 = 50`. L3: `50 − 12 − 18 = ?`. L4 reveal 20.
- recap: the parent's recap with this figure.

## Not before
30, 5, 11, 16, 14: sol1. 28: sol1-take L5. "adds up to 60": sol2 L4. 20: variant-answer L4.

## Thumb
Hook "Can You Crack It?" (last word red). OFF-scale main figure with 10, 22 and a big "?", chip 60. No side lengths, no colored bars, no 28.
(The parent's thumb shows 14, 12, 8 in another layout: redraw.) Title pair: "10, 22 and a Mystery Middle: Perimeter?"

## As built (Composition.tsx)
- Question/asked: full-width prompt card (4 lines), choice row under it at y 490, small off-scale figure bottom right with a "perimeter 60" chip and a "not drawn to scale" note on its left (all off-scale figures carry that note). Try1 uses a narrower card so the countdown fits.
- sol1 split into sol1 (bars merge on L2 heights/L3 widths, outer border traced on L3) and sol1-take; the green/orange bars stay lit into sol1-take, where the middle bars turn violet.
- sol1-check: to-scale grids without in-cell labels (cells too narrow); pieces outlined in the colors of the legend chips "top left: perimeter 10 / bottom right: perimeter 22 / whole rectangle: perimeter 60"; outer 14 × 16 / 18 × 12 not shown (never spoken). The 28 ✓ choice row carries over into its first line.
- sol2: small arrows on L1, edges slide as briefed; the sum and the `28` row stay side by side to the end of the scene. Traps: E shows `38 = 2 × (30 − 11)` (19 is never spoken, so never shown).
- Recap: the middle piece shows 28; `10 + 28 + 22 = 60` from "add".
