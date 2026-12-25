# 2026-12-24-strip-over-two-pieces (amc_practice_amc8_geometry_template:c1-225)
**Answer:** 38, choice C (index 2). **Variant:** 12 wide, one strip on top, three pieces below, all perimeters 30: 52 (12 by 14).

**Prompt (verbatim):** A rectangle \(10\) wide is cut into three smaller rectangles, as shown: one across the top and two side by side below it. All three small rectangles have perimeter \(24\). What is the perimeter of the large rectangle?
**Choices:** A 34, B 36, C 38, D 40, E 44

**Parent:** NEAR 2026-12-14-three-of-nine-perimeters (perimeters of pieces, but another cut). Its edges-slide-to-the-border animation suits sol2.
Line refs are scene:index, 0-based as in `at()`. Numbers at least 48 px. Shown = said.

## Figure (true size 10 wide by 9 tall)
Strip 10 by 2 on top; two lower pieces, each 5 wide by 7 tall. Label 10 under the bottom edge; a tag "24 around" may sit inside each piece.
The bank figure is to scale: don't use it before the pause. **Off-scale** (intro, question, asked, try1), tag "not to scale": width 10, strip 2.6 tall,
lower pieces 4.4 tall, cut at the middle. Rulers read 34.0 (the 10), 32.4 (strip, 24) and 43.4 (lower piece, 24), none nearest 38 (verify.py). True scale from sol1:0.
**Variant figure**, true 12 by 14: strip 12 by 3, three lower pieces 4 wide by 11 tall. Off-scale (variant, try2): width 12, strip 3.4, lower 5.6.
True scale from variant-sol:0.

## Scenes
- intro: figure from frame 0; a dot runs around each of the three pieces at once. No numbers.
- question:1 strip, then the two lower pieces glow. question:2 "24" tags. question:3 outer border glows.
- asked:0 label 10, "?" on the height. asked:1 a dot walks around one lower piece.
- sol1:0 one rectangle: width, height, width, height light up. :1 half of the outline stays; row 24 ÷ 2 = 12. :2 strip: 12 − 10 = 2, height 2.
  :3 the two lower pieces: equal height marks, then equal width marks. :4 widths 5, 5. :5 12 − 5 = 7, height 7.
- sol1b:0 heights 2 and 7 stack, 9. :1 10 + 9 = 19, then 2 × 19 = ?. :2 reveal.
- sol2: height numbers off. :0 strip green, one lower piece violet, the other grey. :1 the strip's bottom edge slides down to the big bottom. :2 its short sides stay on the upper part.
  :3 the violet piece's two tall sides go to the far left and far right, lower part; border complete. :4 its top and bottom (5, 5) remain, orange. :5 24 + 24 = 48, 48 − 10.
- variant-sol: 0 30 ÷ 2 = 15, height 3; 1 widths 4, 4, 4; 2 15 − 4 = 11; 3 3 + 11 = 14, 12 + 14 = 26, 2 × 26 = ?; 4 reveal.

## Traps
- A 34: strip's height forgotten, 10 by 7. E 44: 12 used as the height (10 by 12). D 40: a 10 by 10 square.
- B 36: half of all three perimeters (72); show the inside cuts drawn double, they are still in the sum.

## Not on screen before
12 (sol1:1), 2 (sol1:2), 5 (sol1:4), 7 (sol1:5), 9 (sol1b:0), 38 (sol1b:2), 52 (variant-sol:4).

## Thumb
Off-scale figure, "24" in each piece, "?" on the border. Hook: "Only 24s?"

## Every scene
- question: prompt card and choice row up by about 8 s; chips pulse as the choices are read. try1 / try2: `<PauseCard>`, `<Countdown seconds={5}>`, figure visible.
- traps: one red card per choice, its chip lit; the correct value green. recap: last line = `<SignOff>` with that line's last sentence.
- Before the reveal never show the answer or a ✓ on its chip (except the plain choice row). Before the variant reveal never show the variant's answer.
