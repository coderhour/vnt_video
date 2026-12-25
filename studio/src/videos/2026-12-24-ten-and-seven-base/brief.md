# Scene brief: 2026-12-24-ten-and-seven-base
Question `amc_practice_amc8_geometry_template:c1-309` (AMC 8, Level 4). Answer **34** (choice index 2, the third choice). Variant answer **26**.
Relation: NEAR (new scenes). Siblings: `2026-12-24-tent-inside-triangle`, `2026-12-24-twice-abd-find-aec`; here the total area is unknown.
Prompt: "Point D is on side BC of triangle ABC, with BD = 10 and DC = 7. Triangle ABD has 12 more area than triangle ADC. E is the midpoint of AD. What is the area of triangle BEC?"
Choices: 24 / 30 / 34 / 40 / 68.

## Figures (screen px, y down; B and C never move)
B (140, 760), C (1040, 760).
- BEFORE the pause: OFF scale, tag "not to scale". A (420, 200), D (650, 760), E (516.6, 435.2), 42% down AD; equal ticks on AE and ED.
  Labels 10 under BD and 7 under DC. Neither the area share nor a ruler made from 10 or 7 lands nearest the answer (asserted).
- AFTER the pause: exact, 52.94 px per unit. A (420, 336.5), D (669.4, 760), E (544.7, 548.2). Glide there at `sol1:0`, tag fades.
- Equation panel x 1130-1860. Labels: vertices outside, E up-right of E.
- Colours: ABD pale violet, ADC pale amber, BEC green #0cc281 at 25%, AD violet #7b61ff.

## Scenes
- intro: whole figure from frame 0 with 10 and 7; BEC shades, "?".
- question: 0 name line. 1 D pops, labels 10 and 7. 2 ABD and ADC tint, chip "ABD = ADC + 12". 3 E pops with ticks, BEC shades, "?". 4 choice pills as spoken.
- asked: 0 "total ?" and "height ?" chips, then "difference 12". 1 whole outline pulses, then the shading.
- try1: question, figure, choices; `<Countdown seconds={5}>`.
- sol1: 0 the two triangles tint, base line extends dashed. 1 dashed height from A to BC, chip "10 : 7". 2 bar of 10 violet cells above a bar of 7 amber cells (beside the figure, cells = area parts).
  3 the 3 extra cells glow, "3 parts = 12, 1 part = 4". 4 "10 + 7 = 17", "17 × 4 = 68".
- sol1b: 0 bars fade, BEC shades, its base BC glows. 1 dashed heights from A and from E, E at half. 2 "1/2 × 68 =". 3 badge "34", choice 34 turns green, chime at the end.
- sol2: 0 clean figure, height h from A. 1 "1/2 × 10 × h" on ABD, "1/2 × 7 × h" on ADC. 2 "1/2 × 3 × h = 12". 3 "3 × h = 24, h = 8". 4 height 4 at E, base 17. 5 "1/2 × 17 × 4 = 34". 6 tip card.
- traps: red cards. 0 "68 = whole triangle". 1 "40 = ABD = 10 × 4". 2 "30 -> whole 60". 3 "3/17 × 60 < 11, need 12". 4 "24 -> whole 48, 3/17 × 48 < 9".
- variant: tag "not to scale": A (420, 200), D (790, 760), E (671.6, 580.8), labels 9 and 4. 0 "ABD = ADC + 40". 1 "AE = 3 × ED". 2 BEC shades, "?".
- try2: pause card; `<Countdown seconds={5}>`.
- variant-answer: D (763.1, 760), E (677.3, 620), A (420, 200) (proportions exact, no unit scale). 0 cells 9 and 4, "5 parts = 40, 1 part = 8". 1 "13 × 8 = 104".
  2 four equal parts on AD, height bar 1/4. 3 "1/4 × 104 =". 4 badge "26", chime.
- recap: 0 two triangles, one height, bases 10 and 7 as bars. 1 extra cells glow. 2 `<SignOff text="Keep counting parts, and I'll see you soon!" />`.

## Traps
24 and 30 = the whole would be 48 or 60, and the difference comes out under 12 (no natural slip, so shown to fail). 40 = triangle ABD. 68 = the whole triangle.

## Not on screen too early
No parts, no 68, no 40 on the figure before `sol1:2` (they are choice pills only). 34 not before `sol1b:3`. h = 8 not before `sol2:3`. Variant: 8 and 104 not before `variant-answer:0` / `:1`, 26 not before `variant-answer:4`.

## Thumb
Hook "12 More Than What?" (last word red). Chip "AMC 8 Practice". Off-scale figure, labels 10 and 7, BEC shaded with "?". No answer, no 68, no heights, no cells.
