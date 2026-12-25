# Build brief: 2026-12-24-slice-across-two-squares

AMC 8-style, Level 4, `amc_practice_amc8_mixed_template:c1-966`. Answer **54 (choice B, index 1)**. Variant answer **160**.
Parent: none (NEAR; `2026-10-30-sliding-triangle` also uses similar right triangles).

Prompt (verbatim): "A square with side \(4\) and a square with side \(12\) sit side by side, as shown. A segment joins the bottom left corner of the small square to the top right corner of the large square. What is the area of the shaded part of the large square, above the segment?"
Choices: (A) 48 (B) 54 (C) 72 (D) 90 (E) 96

Contract: `narration.json` + `verify.py` (don't change maths or meaning). `caption_digits` on. Line numbers are 1-based inside a scene.
Not shown before the pause: any ✓, any result. Rows ≥ 56 px, labels ≥ 48 px, stage above y ≈ 860. try1 / try2 = PauseCard +
`<Countdown seconds={5}>` with the figure (try1 also the choice row). Reveals: chime at the end of the line, one strong beat.
Question scene: full prompt card + choice row up by about 8 s; the last line pulses the five chips one by one. Recap last line = `<SignOff>`.

## Figures
- Main, OFF-scale until sol1 (the bank SVG is to scale, 14 px per unit). Small square 180 px, large square 300 px, both on one floor line, touching.
  Segment from the small square's bottom left corner to the large square's top right corner; it crosses the shared side 112.5 px up. Shaded: the triangle
  above the segment in the large square. Labels "4" and "12" under the squares, small tag "not to scale". Ruler estimates 45 and 14 land nearest 48 (verify.py).
- True figure from sol1 L2 on (morph): units, small square x 0..4, large square x 4..16, height 12; crossing point (4, 3).
- Variant, OFF-scale: squares 150 and 300 px, labels 5 and 20. True: small x 0..5, large x 5..25, height 20; crossing point (5, 4).
  Small square 5 tall, so the crossing (4 up) is just below its top corner.

## Scenes
- intro: squares appear, the segment draws across, the shaded part fills.
- question L2-L5: highlight each phrase; both end corners pulse on L3 and L4.
- asked L1: outline the shaded triangle, right-angle mark at the large square's top left. L2: crossing point pulses, "?".
- sol1 L2: across bracket `4 + 12 = 16`. L3: up bracket 12. L4: a dot climbs the segment; ticks at 1/4 across and 1/4 up. L5: `4 = 1/4 of 16`.
  L6: `1/4 of 12 = 3`, label 3 on the shared side below the crossing.
- sol1-area L1: `12 − 3 = 9`, label 9 on the shaded side. L2: 9 and 12 on the triangle, right-angle mark. L3: a second copy completes a 9 × 12 rectangle,
  `9 × 12 = 108`, `108 ÷ 2 = ?`. L4 reveal 54, chip B ✓.
- sol2 L2: `12 × 12 = 144`. L3-L4: big triangle 16 by 12, `16 × 12 ÷ 2 = 96`; the tip glows. L5: tip 4 by 3, `4 × 3 ÷ 2 = 6`. L6: `96 − 6 = 90`.
  L7: `144 − 90 = 54`. L8: tip card.
- traps: L1-L2 C 72: the large square's diagonal as red dashes, `144 ÷ 2`, next to the real segment. L3 D 90: white part tinted red. L4 E 96: whole triangle.
  L5-L6 A 48: a red point 4 up at the small square's top right corner, `12 − 4 = 8`, `8 × 12 ÷ 2 = 48`; the real crossing at 3.
- variant: variant figure, labels 5 and 20, "?" on the shaded part.
- variant-answer L1: 25 across, 20 up, `5 = 1/5 of 25`. L2: `1/5 of 20 = 4`. L3: `20 − 4 = 16`, `16 × 20 ÷ 2 = ?`. L4 reveal 160.
- recap L1: the climbing dot again. L2: the triangle with 9 and 12.

## Not before
16 across, crossing height 3, side 9: sol1. 54: sol1-area L4. 90 / 96 / 144 as results: sol2. 160: variant-answer L4.

## Thumb
Hook "What Got Shaded?" (last word red). OFF-scale main figure, labels 4 and 12, no crossing height, no diagonal, no red point.
Title pair: "Two Squares, One Slanted Line: Area?"
