# 2026-12-24-four-mirror-shading (amc_practice_amc8_geometry_template:c1-993)
**Answer:** 15, choice D (index 3): 2 + 3 + 3 + 7
**Variant:** 9 (4×4 grid, three shaded squares): 3 + 6
**Parent:** none (NEAR; 2026-12-22-strips-on-six-board shares only the idea of a drawn board).

**Prompt (verbatim):** What is the fewest additional squares that must be shaded so that the grid, with its shading, has \(4\) lines of symmetry?
**Choices:** A \(8\), B \(11\), C \(12\), D \(15\), E \(17\)

References are scene:line, lines counted from 0. Numbers on screen at 48 px or more.
Squares are (row, column), row 1 at the TOP, column 1 at the LEFT.

## Figure
5×5 grid, cell 130 px. Shaded at the start (grey #cccccc): (1,1), (1,4), (2,2), (3,2), (3,3), (5,5). Squares added later: green #0cc281, so the first six stay grey.
Mirror lines: dashed violet #7b61ff, full length: vertical, horizontal, two diagonals.
Groups: corners (1,1) (1,5) (5,1) (5,5); center (3,3); ring corners (2,2) (2,4) (4,2) (4,4); ring sides (2,3) (3,2) (3,4) (4,3);
beside a corner (1,2) (1,4) (2,1) (2,5) (4,1) (4,5) (5,2) (5,4); side middles (1,3) (3,1) (3,5) (5,3).

## Scenes
- intro:0 the grid from frame 0, tag "4 mirror lines?".
- question: :1 six shaded squares pulse; :2 card with the prompt; :3 choices.
- asked: :0 a separate tiny 3×3 example with a fold, not this grid; :1 the four dashed lines draw one at a time in the spoken order; :2 "add only" chip. try1:0 pause, countdown 5.
- sol1-idea: :0 one shaded square (2,2), its left-right partner (2,4) outlined; :1 the outline grows to the whole ring corner group; :2 empty tally "+ + +".
- sol1-corners: :0 four corner outlines; :1 (1,5) and (5,1) fill green, tally 2; :2 (3,3) pulses, "+0".
- sol1-ring: :0 the 8 ring squares outlined; :1 (2,4) (4,2) (4,4) fill, tally 3; :2 (2,3) (3,4) (4,3) fill, tally 3.
- sol1-edge: :0 (1,4) pulses; :1 (1,2) outlined, then (5,2) and (5,4); :2 (2,1) (4,1), then (2,5) (4,5) outlined; :3 seven fill green, tally 7.
- sol1-total: :0 2 + 3 + 3 + 7 =, four mirror lines tick ✓ (the side middles stay white: no group is partly shaded); :1 REVEAL 15, D chip, chime.
- sol2: :0 the starting grid again; :1 rule card; :2 the five groups fill, one color flash each; :3 the four side middles outlined, white; :4 25 − 4 = 21, "start: 6"; :5 21 − 6 = 15; :6 text.
- traps: one card each, small grid beside it (see below).
- variant:0 4×4 grid, shaded (2,3), (1,2), (3,4); :1 goal. try2:0 pause, countdown 5.
- variant-answer: :0 (2,2) (3,2) (3,3) fill, +3; :1 (1,3) (2,1) (2,4) (3,1) (4,2) (4,3) fill, +6; :2 corners outlined, white, 3 + 6 =; :3 REVEAL 9, chime.
- recap: :0 one square and its partners; :1 tally row; :2 SignOff "Keep exploring!".
Folds: flip a copy of the shading over the line, never slide through half cells.

## Traps
- A 8 = 2 + 3 + 3: forgot the group of eight. B 11 = 2 + 3 + 3 + 3: gave (1,4) a group of four; it's on no mirror line, so its group is eight.
- C 12 = 2 + 3 + 7: filled just one ring group. E 17 = 4 + 3 + 3 + 7: added four corners, though two were shaded.
- Unlisted slip: 21 is the total shaded at the end, not the number added.

## Not on screen early
- The finished shading before sol1-total:0; 15 (outside the choices) before sol1-total:1; 21 before sol2:4; the variant's added squares before variant-answer; 9 before variant-answer:3.

## Thumb
Hook "Fold and Match?"; chip "AMC 8 Practice"; the starting 5×5 grid with its six grey squares only. No mirror lines, no groups, no count.
