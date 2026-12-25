# 2026-12-24-seven-squares-one-three (amc_practice_amc8_geometry_template:c1-218)
**Answer:** 32, choice C (index 2). **Variant:** six squares, tiny side 1, corner side 5: 48 (11 by 13).

**Prompt (verbatim):** The rectangle is made of seven squares. Two of the side lengths are shown. What is the perimeter of the rectangle?
**Choices:** A 24, B 28, C 32, D 36, E 40

**Parent:** NEAR 2026-11-17-six-squares-rectangle (a different tiling; its x-algebra is not used). Closest layout: 2026-12-24-six-square-rectangle-edge.
Line refs are scene:index, 0-based as in `at()`. Numbers at least 48 px. Shown = said.

## Figure (y up, origin bottom-left, true size 7 wide by 9 tall)
| spoken as | lower-left | side |
|---|---|---|
| corner square (bottom right), labelled 3 | (4,0) | 3 |
| tiny square, labelled 1 | (4,3) | 1 |
| bottom-left | (0,0) | 4 |
| big square | (0,4) | 5 |
| square right of the tiny one | (5,3) | 2 |
| two more above it | (5,5), (5,7) | 2, 2 |

The bank figure is to scale: don't use it before the pause. **Off-scale** (intro, question, asked, try1), tag "not to scale", grid lines:
x = 0, 4.2, 5.6, 7.8; y left column = 0, 5.0, 10; corner top 3.6; tiny 3.6 to 5.0; right column 3.6, 5.8, 7.9, 10.
Rulers read 29.7 (nearest 28) and 25.4 (nearest 24), asserted in verify.py. Slides to true scale at sol1:0.
**Variant figure**, true 11 by 13: corner (6,0) side 5, tiny (6,5) side 1, bottom-left (0,0) 6, big (0,6) 7, stack (7,5) 4 and (7,9) 4.
Off-scale (variant, try2): x = 0, 5.8, 7.6, 12; left column y = 0, 7.8, 14; corner top 6.0; tiny 6.0 to 7.8; stack 6.0, 10.0, 14. True scale from variant-sol:0.

## Scenes
- intro: figure from frame 0, labels 1 and 3, outer border pulses with "?".
- asked:0 tiny, then corner square glows. asked:1 a dot walks once around the border, no numbers.
- sol1:1 bottom-left glows; its right edge splits into the 3 part and the 1 part. sol1:2 label 4. sol1:3 big square, its bottom edge splits 4 | 1. sol1:4 label 5.
- sol1b:0 corner's top edge (3) with the tiny part (1) marked. sol1b:1 label 2. sol1b:2 the column's two side lines glow, two more labels 2.
- sol1c:0 bottom edge 4 + 3 = 7. sol1c:1 left edge 4 + 5 = 9. sol1c:2 the dot walks, 7, 9, 7, 9 light up. sol1c:3 reveal.
- sol2:0 the big square fades to grey. sol2:1 right edge splits 3 | 2 | 2 | 2. sol2:2 = 9. sol2:3 rows 4 + 3 = 7, 7 + 9 = 16, 2 × 16.
- variant-sol: 0 label 6; 1 labels 4, 4; 2 width 11 and right side 13; 3 row 11 + 13 = 24; 4 reveal; 5 label 7 and left side 6 + 7 = 13.

## Traps
- A 24: height = big square only, 7 by 5. B 28: 7 by 7. D 36: 9 by 9. E 40: needs width + height 20, ours is 16 (no natural slip).

## Not on screen before
Sides 4 (sol1:2), 5 (sol1:4), 2 (sol1b:1), width 7 (sol1c:0), height 9 (sol1c:1), 32 (sol1c:3), 48 (variant-sol:4).

## Thumb
Off-scale figure with 1 and 3 only, "?" on the border. Hook: "Enough Clues?"

## Every scene
- question: prompt card and choice row up by about 8 s; chips pulse as the choices are read. try1 / try2: `<PauseCard>`, `<Countdown seconds={5}>`, figure visible.
- traps: one red card per choice, its chip lit; the correct value green. recap: last line = `<SignOff>` with that line's last sentence.
- Before the reveal never show the answer or a ✓ on its chip (except the plain choice row). Before the variant reveal never show the variant's answer.
