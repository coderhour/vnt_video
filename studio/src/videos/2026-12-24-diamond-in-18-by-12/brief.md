# 2026-12-24-diamond-in-18-by-12 (amc_practice_amc8_geometry_template:c1-359)
**Answer:** 156, choice C (index 2). **Variant:** 255 (rectangle 25 by 15, side 17).

**Prompt (verbatim):** Rectangle \(ABCD\) has \(AB = 18\) and \(BC = 12\). The shaded shape \(AECF\) is a rhombus, with \(E\) on \(AB\) and \(F\) on \(DC\). What is the area of the rhombus?
**Choices:** A 108, B 144, C 156, D 169, E 216

**Parent:** 2026-11-19-rectangle-three-triangles (unrelated; NEAR). 2026-11-17-fold-rectangle-a-to-c solves the same x equation (its VARIANT is this 18 by 12 rectangle, AE = 13): reuse its rectangle and EBC drawing, space the two apart when publishing.

Colours: rhombus green #0cc281, triangle EBC violet #7b61ff, triangle FDA the same violet, lighter; traps red #ef4343. Fractions as \dfrac, no decimals. Line numbers start at 0 in each scene. Off-scale figures carry "not drawn to scale".

## Figures (px, y down; A bottom-left, B bottom-right, C top-right, D top-left)
- **OFF-SCALE, intro to try1 and Thumb:** A (120, 740), B (920, 740), C (920, 340), D (120, 340), E (620, 740), F (420, 340). Still a true rhombus. Measuring suggests 135 (nearest 144) or 180 (nearest 169).
- **TRUE, from sol1:0 (45 px a unit):** A (120, 780), B (930, 780), C (930, 240), D (120, 240), E (705, 780), F (345, 240).
- **Variant, off-scale (variant, try2):** A (120, 740), B (920, 740), C (920, 380), D (120, 380), E (601, 740), F (439, 380).
- **Variant, true (variant-sol, 32 px a unit):** A (120, 760), B (920, 760), C (920, 280), D (120, 280), E (664, 760), F (376, 280).

## Not on screen before
- 13: sol1-solve:3. 156 or choice C lit: sol1-solve:5 (":4" shows "13 × 12 = ?"). 5 and 30: sol2:5 / sol2-area:0. Variant 17: variant-sol:2; 255: variant-sol:4.

## Scenes
- intro:0 off-scale figure, the rhombus fills green.
- question:0 prompt card + choices at once; :1 18 under AB, 12 beside BC; :2 the rhombus outline draws A, E, C, F, then E and F pulse; :3 rhombus glows; :4 choices pulse in order; :5 name line.
- asked:0 equal ticks on the four sides; :1 "side = ?". try1:0 pause card, 5 s.
- sol1:0 morph to the true figure, area = base × height; :1 AE thick, dashed vertical 12 between AB and DC; :2 x on AE, then x on EC; :3 18 − x on EB; :4 EBC violet, right angle at B, EC "longest side";
  :5 (18 − x)² + 12² = x².
- sol1-solve:0 324 − 36x + x² + 144 = x²; :1 both x² fade, 36x travels right; :2 36x = 324 + 144 = 468; :3 x = 468/36 = 13, 13 on AE; :4 13 × 12 = ?; :5 reveal 156, badge C (strong beat).
- sol2:0 labels cleared, EC and EB pulse; :1 AE swings about E onto EC, EC + EB = 18; :2 EC² − EB² = 12² = 144; :3 (EC + EB) × (EC − EB) = 144; :4 18 × ? = 144, difference 8; :5 13 + 5 = 18, 13 − 5 = 8.
- sol2-area:0 corners EBC and FDA lift out, legs 5 and 12, 1/2 × 5 × 12 = 30 each; :1 18 × 12 = 216, 216 − 60 = 156, tick.
- traps:0 E: whole rectangle filled, 216; :1 A: E at the middle of AB, AE = 9, 9 × 12 = 108; :2 legs 9 and 12, EC = 15, "9 ≠ 15"; :3 D: 13 × 13 = 169 as an upright square beside the leaning rhombus; :4 B: 12 × 12 = 144;
  :5 BC 12 and the longer slanted EC side by side.
- variant:0 off-scale variant, 25 and 15; :1 rhombus green "?". No choices. try2:0 pause, 5 s.
- variant-sol:0 true variant, EC + EB = 25; :1 15² = 225, 225/25 = 9 (sum × difference = 225); :2 17 + 8 = 25, 17 − 8 = 9, side 17; :3 17 × 15 = ?; :4 reveal 255.
- recap:0 x on AE and on EC; :1 EBC lit; :2 SignOff "Keep exploring!".

## Traps
- A 108: half the rectangle (bank note), i.e. AE = 9. B 144: 12 taken as the side. D 169: side squared (bank note). E 216: the whole rectangle (bank note).

## Thumb
Chip "AMC 8 Practice", hook "Four equal sides?" (last word red), off-scale rectangle with 18 and 12, rhombus shaded. No 13, no 5, no 156.
