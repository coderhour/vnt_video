# 2026-12-24-net-fourteen-wide-and-tall (amc_practice_amc8_mixed_template:c1-895)
**Answer:** 72, choice C (index 2); the box is 6 by 4 by 3
**Variant:** 150 (10 by 5 by 3; net 20 wide, 16 tall, column 10)
**Parent:** none (NEAR). The nearest by wording, 2026-12-14-small-ball-crate, is unrelated.

**Prompt (verbatim):** The net shown folds into a box. The whole net is \(14\) cm wide and \(14\) cm tall, and the long column is \(6\) cm wide. What is the volume of the box in cubic centimeters?
**Choices:** A \(48\), B \(60\), C \(72\), D \(84\), E \(96\)

References are scene:line, lines counted from 0. Numbers on screen at 48 px or more; fractions with `\dfrac`.
Figure: redraw the bank net (same layout: column of 4 rectangles, one flap on each side of the SECOND one), OFF-scale, tag "not to scale".
Up to and including sol1-down, px (scale all by one factor k if needed): column 240 wide; row heights from the top 180, 80, 180, 80; flaps 180 wide by 80 tall. Whole net 600 by 520.
Checked in verify.py: no use of 6, 14 across or 14 down as a ruler (in any mix) lands nearest 72. Dimension lines as in the bank: 14 on top, 14 at the right, 6 below the column.
w violet #7b61ff, h green #0cc281, the 6 in dark grey, on every edge that carries them.

## Scenes
- intro:0 net without numbers, edges lift slightly as if to fold.
- question: :0 card and dimmed choices, net at left; :1 net glows; :2 the 14, 14 and 6 dimension lines in turn; :3 small closed box "volume?"; :4 choices light up.
- asked: :0 volume = 6 × ? × ?; :1 the two "?" pulse, tag "not to scale". try1:0 pause, countdown 5.
- sol1-names: :0 the column wraps into a belt (the four faces, flaps still open); :1 back to the flat net, edge labels w, h, w, h down the column; :2 flaps labelled w across, h tall, shown closing the ends.
- sol1-across: :0 row of three segments under the 14: w + 6 + w = 14; :1 2w = 8, w = 4.
- sol1-down: :0 w + h + w + h = 14, then w + h = 7; :1 4 + h = 7, h = 3.
- sol1-answer (true-scale box from here on): :0 box 6 by 4 by 3; :1 bottom layer 6 × 4 = 24 unit cubes, then three layers, 24 × 3 =; :2 REVEAL 72, C chip, chime.
- sol2 (table choice | h = choice ÷ 24 | column height 4 + h + 4 + h): :0 w = 4; :1 24 × h; :2 48: 2, 12 ✗; :3 96: 4, 16 ✗; :4 60: 2.5, 13 ✗ and 84: 3.5, 15 ✗; :5 72: 3, 14 ✓; :6 pill "choices + one missing edge".
- traps (true-scale nets fine): :0 E: column 4 + 4 + 4 + 4 = 16; :1 D: column shaded, 6 × 14 = 84; :2 flat vs solid; :3 A: 14 − 6 = 8, 6 × 8 = 48; :4 the 8 split into two flaps of 4, "h?";
  :5 B: 6 × 5 × 2 = 60, down 5 + 2 + 5 + 2 = 14 ✓; :6 across 5 + 6 + 5 = 16 ✗.
- variant: :0 same layout, 20 across, 16 down; :1 column 10, "volume?". Draw it off-scale: column 240 px, rows 200, 60, 200, 60, flaps 200 by 60, "not to scale". try2:0 pause, countdown 5.
- variant-answer: :0 w + 10 + w = 20, 2w = 10, w = 5; :1 w + h = 8, h = 3; :2 box 10 by 5 by 3, 10 × 5 = 50, 50 × 3 =; :3 REVEAL 150, chime.
- recap: :0 net with "across: w + 6 + w" and "down: w + h + w + h"; :1 SignOff "Happy folding!".

## Traps
- A 48: 6 × 8, where 8 is both flaps together and h is missing.
- B 60: 6 × 5 × 2 fits the height but makes the net 16 wide.
- D 84: area of the flat column, 6 × 14.
- E 96: h taken as 4, the same as w (bank note).

## Not on screen early
- w and h labels before sol1-names:1; 8 and 4 before sol1-across:1; 7 and 3 before sol1-down; the true-scale box or net before sol1-answer:0; 72 (outside the choices) before sol1-answer:2; 5, 3, 150 of the variant before variant-answer.

## Thumb
Hook "Fold It Up"; chip "AMC 8 Practice"; the off-scale net with 14, 14 and 6. No w or h, no box with edge lengths.

## As built
Net drawn at 0.9 of the px above (NX 100, NY 240); sol1-names also shows the belt end-on (w x h rectangle); sol1-answer and variant-answer use an oblique 3D box (bottom layer green, top grid, layer lines); sol2 table is plain text (2½, 3½), sorted 48..96; traps use a true-scale net (34 px/cm) plus a card; the "not drawn to scale" tag sits right of the 6 from question:2 on; w and h labels sit beside the right edge of each column rectangle; intro and question show a box with the drawn net's proportions; w = 4 / h = 3 carried into the next scene so results stay on screen.
