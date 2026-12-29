# Scene brief: 2026-12-24-one-to-two-every-side
Question `amc_practice_amc8_geometry_template:c1-303` (AMC 8, Level 4). Answer **15** (choice index 2, the third choice). Variant answer **35**.
Relation: NEAR (new scenes). Close relatives: `2026-12-24-two-midpoints-one-third` (corner fractions), `2026-12-24-four-points-at-thirds` (grid of boxes).
Prompt: "Triangle ABC has area 45. Points D, E, F are on AB, BC, CA with AD : DB = BE : EC = CF : FA = 1 : 2. What is the area of triangle DEF?"
Choices: 5 / 10 / 15 / 20 / 25.

## Figures (screen px, y down; A, B, C never move)
A (410, 150), B (140, 760), C (1040, 760).
- BEFORE the pause: OFF scale, tag "not to scale", dots drawn 26% along. D (339.8, 308.6), E (374, 760), F (876.2, 601.4). Measuring gives about 19, nearest 20 (asserted).
- AFTER the pause: exact. D (320, 353.3), E (440, 760), F (830, 556.7). Glide there at `sol1:0`.
- Variant: before its pause draw the dots 31% along, D (326.3, 339.1), E (419, 760), F (844.7, 570.9), tag "not to scale"; exact in variant-answer: D (342.5, 302.5), E (365, 760), F (882.5, 607.5).
- Equation panel x 1130-1860. Labels outside the triangle, next to each dot.
- Colours: DEF green #0cc281 at 25%; corners A violet, B amber, C sky, all pale.

## Scenes
- intro: whole figure from frame 0; DEF shades, "?".
- question: 0 name line. 1 "area 45", dots D, E, F pop. 2 parts 1 and 2 labelled on AB, then on BC. 3 on CA (1 next to C, 2 next to A). 4 DEF shades, "?". 5 choice pills as spoken.
- asked: 0 brackets "1 part" and "2 parts" on every side (no tick marks while the figure is off scale). 1 the short pieces AD, BE, CF pulse in turn with arrows A->B, B->C, C->A.
- try1: question, figure, choices; `<Countdown seconds={5}>`.
- sol1: 0 the three corners tint and lift off, then settle back. 1 corner ADF alone, helper line BF draws. 2 dashed height from B to line AC, bases AF and AC glow. 3 CF 1 part, AF 2 parts of AC.
  4 "2/3 × 45 = 30" on ABF. 5 dashed height from F to line AB, bases AD and AB glow, "AD = 1/3 AB". 6 "1/3 × 30 = 10" on ADF.
- sol1b: 0 card "1/3 × 2/3" beside corner A. 1 corner B tints, "10". 2 corner C tints, "10". 3 "3 × 10 = 30", "45 − 30 =". 4 badge "15", choice 15 turns green, chime at the end.
- sol2: 0 marks at thirds, lines parallel to the sides draw. 1 rows light: 1, 3, 5. 2 "45 ÷ 9 = 5" in a tile. 3 box A (410, 150), D (320, 353.3), X (740, 760), F (830, 556.7): four tiles glow.
  4 DF, the diagonal of the box, cuts it, half stays. 5 the boxes at B and C flash in turn, "3 × 2 = 6, 9 − 6 = 3". 6 "3 × 5 = 15". 7 tip card.
- traps: red cards. 0 "10 = one corner", "20 = two corners". 1 "45 − 20 = 25", third corner blinks. 2 corner A with 1/3 wrongly on both sides. 3 "1/3 × 45 = 15, 1/3 × 15 = 5". 4 corner A with 1/3 and 2/3 marked.
- variant: 0 "area 80", "1 : 3" on every side. 1 dots, DEF "?".
- try2: pause card; `<Countdown seconds={5}>`.
- variant-answer: 0 corner A: 1/4 and 3/4. 1 "1/4 × 80 = 20, 3/4 × 20 = 15". 2 "3 × 15 = 45, 80 − 45 =". 3 badge "35", chime.
- recap: 0 corners lift off. 1 "1/3 × 2/3 of 45". 2 `<SignOff text="See you next time!" />`.

## Traps
5 = one third used twice in a corner. 10 = one corner. 20 = two corners. 25 = only two corners cut off.

## Not on screen too early
No corner areas and no small-triangle grid before the pause. The number 15 is only a choice pill before `sol1b:4`: no helper triangle of area 15 (that is why the helper line is BF, area 30, not DC).
The helper line BF only in sol1. 35 not before `variant-answer:3`.

## Thumb
Hook "One Dot per Side" (last word red). Chip "AMC 8 Practice". Off-scale figure, DEF shaded with "?", chip "area 45". No answer, no tinted corners, no grid.

## As built (differences from the plan above)
- DEF is not a union of whole small triangles, so sol2 counts by subtraction: DF halves the box at A, the boxes at B and C flash, each corner half keeps its tint and a "2", DEF gets a badge "3" that turns into "15". The outline of DEF is hidden while the tiles are counted.
- sol1: DEF and its "?" are hidden while ABF and ADF are sized; "30" leaves when "10" comes.
- sol1b: the corner B line was reworded ("we take 1/3 of side BC, and 2/3 of side AB") because TTS misheard "B E"; the sides are highlighted instead of BE/BD named.
- Part labels use "1"/"2" (question) and "1 part"/"2 parts" (asked) beside the sides; pause cards use a compact question card, the choices and a scaled-down countdown ring.
- Thumb: "One Dot per Side", off-scale figure, "area 45".
- Traps: the "5" row says "1/3 for both sides" in words, so the two equations under it have room.
