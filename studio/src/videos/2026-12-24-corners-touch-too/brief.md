# 2026-12-24-corners-touch-too (amc_practice_amc8_counting_template:c1-734)
**Answer:** 48, choice B (index 1): 12 × 2 × 2
**Variant:** 720 (same grid and rule, five colors): 20 × 6 × 6
**Parent:** 2026-10-30-grid-coloring (NEAR: topic only). Closest in form: 2026-12-14-two-by-three-colors (column by column, but there corners may match and there are three colors).

**Prompt (verbatim):** Each square of the \(2 \times 3\) grid shown is colored with one of \(4\) colors. Squares that touch, even at just a corner, must be different colors. Not every color has to be used. How many colorings are there?
**Choices:** A \(24\), B \(48\), C \(72\), D \(96\), E \(144\)

References are scene:line, lines counted from 0. Numbers on screen at 48 px or more.
Colors on screen: red #ef4343, blue #3b82f6, green #0cc281, yellow #f5c542, each with its letter (R, B, G, Y).

## Figure
Two rows, three columns, cell 200 px, white squares, dark outline.

## Scenes
- intro:0 empty grid, four color chips, a corner contact pulses.
- question: :1 card; :2 one side contact and one corner contact light up; :3 text; :4 choices.
- asked: :0 the three kinds of contact in turn, red ✗; :1 left and right columns outlined, "never touch"; :2 four chips with letters. try1:0 pause, countdown 5.
- sol1-first: :0 left column outlined; :1 top square, chip 4; :2 bottom square, chip 3, 4 × 3 = 12.
- sol1-next: :0 left column R over B; :1 top middle square: lines to R (side) and B (corner), both crossed out; :2 the same for the bottom middle, chips G and Y left; :3 G over Y, then Y over G, chip 2.
- sol1-last: :0 middle G over Y; right column: G, Y crossed out, R, B left; :1 R over B, then B over R, chip 2.
- sol1-total: :0 12 × 2 × 2 =; :1 REVEAL 48, B chip, chime.
- sol2: :0 empty grid, middle column outlined; :1 contact lines from each middle square to the five others; :2 G and Y drop in, 4 × 3 = 12; :3 both side columns show R, B chips; :4 left orders 2, right orders 2, 12 × 2 × 2 = 48; :5 text.
- traps: one card each (see below); :2 G over G crossed out; :4 left R over B, right G over Y, middle "?" with no chip left.
- variant:0 empty grid, five chips (add violet #7b61ff, V). try2:0 pause, countdown 5.
- variant-answer: :0 5 × 4 = 20; :1 3 × 2 = 6; :2 3 × 2 = 6; :3 20 × 6 = 120, × 6 =; :4 REVEAL 720, chime.
- recap: :0 left column's colors crossed out in the next column; :1 "same number of ways each time → multiply"; :2 SignOff "See you next time!".

## Traps
- A 24 = 12 × 2: stops after two of the three columns (bank note).
- D 96 = 12 × 4 × 2: gives both middle squares two free choices, but they touch.
- E 144 = 12 × 12: colors the outside columns freely; the middle may then have no color.
- C 72 = 3 × 24: would need three ways for the last column; there are two.

## Not on screen early
- Any colored square before sol1-next:0; the "middle touches everything" lines before sol2:1; 48 (outside the choices) before sol1-total:1; 120 before variant-answer:3; 720 before variant-answer:4.

## Thumb
Hook "No Twins Touching?"; chip "AMC 8 Practice"; the empty 2×3 grid with one corner contact circled in red. No colored squares, no numbers.
