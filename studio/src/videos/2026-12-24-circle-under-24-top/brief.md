# Build brief: 2026-12-24-circle-under-24-top

AMC 8-style, Level 4, `amc_practice_amc8_geometry_template:c1-808`. Answer **13 (choice C, index 2)**. Variant answer **25**.
Parent: `2026-11-15-circle-through-rectangle` (TWIN: same problem at 30 × 25). NOTE: this question is that video's own variant, so the variant here is new (48 × 32).

Prompt (verbatim): "A rectangle is \(24\) wide and \(18\) tall. A circle passes through both bottom corners of the rectangle and touches the top side, as shown. What is the radius of the circle?"
Choices: (A) 9 (B) 12 (C) 13 (D) 15 (E) 18

Contract: `narration.json` + `verify.py` (don't change maths or meaning). `caption_digits` on. Line numbers are 1-based inside a scene.
Not shown before the pause: any ✓, any result. Rows ≥ 56 px, labels ≥ 48 px, stage above y ≈ 860. try1 / try2 = PauseCard +
`<Countdown seconds={5}>` with the figure (try1 also the choice row). Reveals: chime at the end of the line, one strong beat.
Question scene: full prompt card + choice row up by about 8 s; the last line pulses the five chips one by one. Recap last line = `<SignOff>`.

No corner letters here (no A, B, C, D, M points on screen): say and show "bottom corner", "top side", "middle line".

## Figures
- Main, OFF-scale until the reveal (the parent and the bank SVG are exact: don't use them). Rectangle 600 × 360 px, circle radius 305 px, center on the
  middle line 305 px below the top side (55 px above the bottom side); it really passes through both bottom corners and touches the top side.
  Labels "24" (bottom), "18" (left), small tag "not to scale". Ruler estimates 12.2 and 15.25 land nearest 12 and 15 (verify.py).
- True figure from sol1-solve L8 on (morph): units, bottom left corner (0, 0), rectangle 24 × 18, center (12, 5), radius 13, touch point (12, 18).
  The circle pokes out past both sides and below the bottom side: draw it truthfully, keep room for it.
- Variant, OFF-scale: rectangle 480 × 420 px, circle radius 278.6 px, same construction. True: 48 × 32, center (24, 7), radius 25.

## Scenes (reuse the parent's scene of the same id; changes only)
- intro: figure from frame 0; the two corners pulse, then the touching point. No trap chip (the parent had "15?").
- question: parent card with the new prompt and chips. asked: corners and touching point glow, "radius = ?".
- sol1-center: L2 equal "r" segments to both bottom corners + dashed middle line. L3 bracket 12, `24 ÷ 2 = 12`. L4-L5 right-angle mark at the
  touching point. L6 "r" from top side to center. L7 height 18 split into "r" and "18 − r".
- sol1-solve: L1 radius to a corner. L2 triangle with legs 12 and 18 − r, long side r. L3 `r² = 12² + (18 − r)²`. L4 an 18 by 18 multiplication grid (18 and −r on each side): 324, −18r, −18r, r²;
  `(18 − r)² = 324 − 2 × 18r + r²`. L5 `2 × 18r = 36r`, row `r² = 144 + 324 − 36r + r²`; r² terms fade, 36r moves left. L6 `36r = 144 + 324 = 468`. L7 `r = 468 ÷ 36 = ?`. L8 reveal 13, chip C ✓, morph to
  the true figure. L9 center height 5, `5² + 12² = 13²`.
- sol2: table "guess | center height | corner distance": 15 | 3 | ≈ 12 ✗; 13 | 5 | 13 ✓. L5 tip card.
- traps: L1-L2 A 9: center at mid-height 9, corner distance 15 (legs 9 and 12). L3 D 15: same center, "15 to the corner, 9 to the top".
  L4 B 12: dashed circle centered on the bottom side, radius 12, top at height 12, gap up to 18. L5 E 18: center on the bottom side, corner 12 away.
- variant / try2: variant figure, labels 48 and 32 only.
- variant-sol: L1 bracket 24, split r / 32 − r. L2 `r² = 24² + (32 − r)²`, then r² terms fade. L3 `64r = 576 + 1024 = 1600`. L4 `1600 ÷ 64 = ?`.
  L5 reveal 25 (true figure, center height 7 may show).
- recap: the parent's three rule rows.

## Not before
Center height 5 or r = 13: sol1-solve L8 / L9. 25 and center height 7: variant-sol L5.

## Thumb
Hook "What's the Radius?" (last word red). OFF-scale main figure, labels 24 and 18, no center dot, no 13 or 5.
Title pair: "24 Wide, 18 Tall: How Big Is the Circle?"
