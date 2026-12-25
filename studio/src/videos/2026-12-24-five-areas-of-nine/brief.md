# 2026-12-24-five-areas-of-nine (amc_practice_amc8_geometry_template:c1-267)
**Answer:** 130, choice D (index 3). **Variant:** areas 8, 20, 15, 9, 6 in a new grid: 90.

**Prompt (verbatim):** A rectangle is cut into nine smaller rectangles by two vertical lines and two horizontal lines. The areas of five of them are shown. What is the area of the whole rectangle?
**Choices:** A 104, B 117, C 126, D 130, E 150

**Parent:** NEAR 2026-12-14-three-of-nine-perimeters (same 3 by 3 cut, but perimeters; its sums and sliding edges are not used).
Line refs are scene:index, 0-based as in `at()`. Numbers at least 48 px. Shown = said.

## Figure (rows top to bottom, columns left to right)
| | left | middle | right |
|---|---|---|---|
| top | 6 | 9 | (15) |
| middle | (8) | 12 | 20 |
| bottom | (12) | (18) | 30 |

Brackets = blank until solved. Widths 2, 3, 5 and heights 3, 4, 6 are ONE possible set: only ratios are fixed. Never write "the sides are".
The bank figure is to scale: don't use it before the pause. **Off-scale** (intro, question, asked, try1), tag "not to scale": widths 2, 3, 6.3,
heights 3, 4, 6. The five boxes as rulers read 147, 147, 147, 117, 117 (verify.py). True 2, 3, 5 from sol1:0.
**Variant figure:** top 8, blank, blank; middle 20, 15, blank; bottom blank, 9, 6. True widths 4, 3, 2, heights 2, 5, 3.
Off-scale (variant, try2): widths 3, 3, 2, heights 2, 5, 3 (rulers read 107, 107, 80, 80, 80). True scale from variant-sol:0.

## Scenes
- intro: grid from frame 0 with the five areas, four blank boxes, no "?" sums.
- asked:0 the five areas pop in order 6, 9, 12, 20, 30; the four blanks pulse. asked:1 the outer border glows.
- sol1:0 one row band with a shared height mark, then one column band with a shared width mark. sol1:1 two boxes in a column, one twice as tall, no numbers.
- sol1:2 middle column: 9 as 3 threes, 12 as 4 threes (chips beside the boxes). sol1:3 tag "3 parts : 4 parts" between top and middle rows. sol1:4 6 as 3 twos, fill in 8.
- sol1b:0 12 as 3 fours, 20 as 5 fours; tag "3 : 5" between the middle and right columns. :1 9 as 3 threes, fill in 15. :2 20 and 30 as 2 and 3 tens; tag "2 : 3" between rows. :3 fill in 12. :4 fill in 18.
- sol1c:0, :1 row totals 30, then 40 and 60 at the right side. :2 row 30 + 40 + 60 = ?. :3 reveal.
- sol2: empty the four blanks again. :0 top height 3 (tag "we picked this"). :1 widths 2, 3. :2 height 4, then width 5. :3 height 6. :4 sums 10 and 13. :5 10 × 13. :6 grid
  stretches to heights 6, 8, 12 and widths halved (draw the halves as bars, no numbers), areas stay.
- variant-sol: 0 height 2, width 4; 1 height 5, width 3; 2 height 3, width 2; 3 sums 9 and 10, then 9 × 10 = ?; 4 reveal.

## Traps
- B 117: right column 4 wide, 9 × 13. A 104: right column 3 wide, 8 × 13. traps:2 the 20 box, 4 tall by 5 wide.
- C 126 and E 150 (no natural slip): blanks would total 49 or 73; the given areas total 77 and our blanks 8 + 15 + 12 + 18 = 53.

## Not on screen before
8 (sol1:4), 15 (sol1b:1), blank 12 (sol1b:3), 18 (sol1b:4), 130 (sol1c:3), any side length (sol2:0), 90 (variant-sol:4).

## Thumb
Off-scale grid with 6, 9, 12, 20, 30 and "?" in the blanks. Hook: "No Side Lengths?"

## Every scene
- question: prompt card and choice row up by about 8 s; chips pulse as the choices are read. try1 / try2: `<PauseCard>`, `<Countdown seconds={5}>`, figure visible.
- traps: one red card per choice, its chip lit; the correct value green. recap: last line = `<SignOff>` with that line's last sentence.
- Before the reveal never show the answer or a ✓ on its chip (except the plain choice row). Before the variant reveal never show the variant's answer.
