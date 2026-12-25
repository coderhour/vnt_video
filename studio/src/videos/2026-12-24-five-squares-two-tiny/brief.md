# 2026-12-24-five-squares-two-tiny (amc_practice_amc8_geometry_template:c1-253)
**Answer:** 40, choice C (index 2). **Variant:** same picture, whole rectangle 16 wide: area 160 (16 by 10).

**Prompt (verbatim):** A rectangle is cut into five squares, as shown. The two smallest squares each have side \(1\). What is the area of the rectangle?
**Choices:** A 34, B 39, C 40, D 45, E 48

**Parent:** NEAR (2026-11-18-octagon-from-square is unrelated). Closest layout: 2026-12-24-six-square-rectangle-edge, but there the 1s are side by side and it asks for the perimeter.
Line refs are scene:index, 0-based as in `at()`. Numbers at least 48 px. Shown = said.

## Figure (y up, origin bottom-left, true size 8 wide by 5 tall)
| spoken as | lower-left | side |
|---|---|---|
| two smallest, stacked at the right edge, labelled 1, 1 | (7,3), (7,4) | 1, 1 |
| square on their left | (5,3) | 2 |
| wider square below | (5,0) | 3 |
| biggest, left, full height | (0,0) | 5 |

The bank figure is to scale: don't use it before the pause. **Off-scale** (intro, question, asked, try1), tag "not to scale", grid lines:
x = 0, 5.0, 7.0, 8.3; y = 0, 2.6, 3.9, 5.2. A smallest square as ruler reads 25.5, nearest 34 (verify.py). True scale from sol1:0.
**Variant figure** (variant, try2): same layout, no 1s; a bracket "16" over the whole width. Off-scale: x = 0, 5.0, 7.0, 8.3; y = 0, 3.4, 4.9, 6.4
(ruler reads about 197, not 160). True scale from variant-sol:0.

## Scenes
- intro: figure from frame 0, labels 1, 1, a soft fill sweeps the inside.
- asked:0 the two smallest glow. asked:1 "?" on the width and on the height.
- sol1:1 bracket 1 + 1 = 2 at the pair. sol1:2 label 2 on the left neighbour. sol1:3 the wider square glows, its top edge splits 2 | 1. sol1:4 label 3.
- sol1b:0 biggest square glows, right edge splits 2 | 3. :1 label 5. :2 bottom edge 5 + 3 = 8. :3 height 5. :4 row 8 × 5 = ?. :5 reveal.
- sol2:1 and :2 each square fills with its area: 1, 1, 4, then 9, 25. sol2:3 running total 34, 38, then the answer.
- variant-sol: 0 side labels in blocks 1, 1, 2, 3, 5; 1 bottom 5 + 3 = 8 blocks, height 5 blocks; 2 one block = 2; 3 height 10; 4 row 16 × 10 = ?; 5 reveal.

## Traps
- A 34: 25 + 9 only. B 39: one smallest square forgotten. D 45: 9 wide, both 1s counted along the top (5 + 2 + 1 + 1); show the top edge 5 | 2 | 1.
- E 48: 6 tall, 8 × 6; show the right edge 1 | 1 | 3 = 5.

## Not on screen before
Sides 2 (sol1:1), 3 (sol1:4), 5 (sol1b:1), width 8 (sol1b:2), 40 (sol1b:5), variant block size 2 (variant-sol:2), 160 (variant-sol:5).

## Thumb
Off-scale figure with 1, 1 only. Hook: "Just Two Clues?"

## Every scene
- question: prompt card and choice row up by about 8 s; chips pulse as the choices are read. try1 / try2: `<PauseCard>`, `<Countdown seconds={5}>`, figure visible.
- traps: one red card per choice, its chip lit; the correct value green. recap: last line = `<SignOff>` with that line's last sentence.
- Before the reveal never show the answer or a ✓ on its chip (except the plain choice row). Before the variant reveal never show the variant's answer.
