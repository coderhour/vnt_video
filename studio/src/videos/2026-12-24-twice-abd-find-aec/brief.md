# Scene brief: 2026-12-24-twice-abd-find-aec
Question `amc_practice_amc8_geometry_template:c1-313` (AMC 8, Level 4). Answer **27** (choice index 2, the third choice). Variant answer **56**.
Relation: NEAR (new scenes). Siblings: `2026-12-24-tent-inside-triangle`, `2026-12-24-ten-and-seven-base` (their apex is A; here the apex is B and the base is AC).
Prompt: "Point D is on side AC of triangle ABC, and triangle ABD has twice the area of triangle DBC. E is the midpoint of BD. Triangle ABC has area 54. What is the area of triangle AEC?"
Choices: 18 / 24 / 27 / 36 / 45.

## Figures (screen px, y down; A, B, C never move)
A (140, 760), B (440, 150), C (1040, 760). Base AC is horizontal, B on top.
- BEFORE the pause: OFF scale, tag "not to scale". D (680, 760), E (574.4, 491.6), i.e. 56% down BD: measuring gives about 24, not the answer (asserted). Equal ticks on BE and ED.
- AFTER the pause: exact. D (740, 760), E (590, 455). D and E glide there at `sol1:0`.
- Labels: vertices outside; E label right of E. Equation panel x 1130-1860.
- Colours: ABD pale violet, DBC pale amber, shaded AEC green #0cc281 at 25%, BD violet #7b61ff.

## Scenes
- intro: whole figure from frame 0; AEC shades in, "?".
- question: 0 name line. 1 ABC draws, D pops on AC. 2 ABD and DBC tint in turn, chip "ABD = 2 × DBC". 3 E pops with equal ticks, chip "area 54". 4 AEC shades, "?". 5 choice pills as spoken.
- asked: 0 left and right piece pulse, "double" tag on the left. 1 the shading pulses, first left of BD, then right of it.
- try1: question, figure, choices; `<Countdown seconds={5}>`.
- sol1: 0 shading fades, the two pieces tint. 1 share boxes: one amber, two violet, three in all. 2 "54 ÷ 3 = 18", labels 18 on DBC and 36 on ABD.
- sol1b: 0 ABD alone, AE draws. 1 equal ticks BE, ED; dashed height from A to line BD serves both. 2 "36 ÷ 2 = 18" on AED. 3 CE draws, "18 ÷ 2 = 9" on CED.
  4 "18 + 9 =". 5 badge "27", choice 27 turns green, chime at the end.
- sol2: 0 clean figure; ABC and AEC outlines, base AC glows once. 1 a dot slides from B, stops at E; bar beside it shows half the height left. 2 "1/2 × 54 = 27".
  3 the clue chip "ABD = 2 × DBC" gets a soft strike-through; D may slide on AC while E stays at half height (exact at every step). 4 tip card.
- traps: red cards. 0 "18 = left part only". 1 "36 = all of ABD", ABE flashes. 2 "36 + 9 = 45". 3-4 "2/3 × 54 = 36, 2/3 × 36 = 24". 5 ticks on BE, ED: "1/2, not 2/3".
- variant: same A, B, C, tag "not to scale": D (800, 760), E (600.8, 422.4). 0 "area 84". 1 "ABD = 3 × DBC". 2 "ED = 2 × BE", shaded AEC "?".
- try2: pause card; `<Countdown seconds={5}>`.
- variant-answer: exact D (815, 760), E (565, 353.3). 0 three equal parts on BD, one above E, two below. 1 height bar 2/3. 2 "2/3 × 84 =". 3 badge "56", chime.
  4 pieces 63 and 21 -> 42 and 14. 5 "42 + 14 = 56" with a tick.
- recap: 0 triangle with a corner-to-middle line, two equal tints. 1 three quick midpoint examples. 2 `<SignOff text="See you at the next triangle!" />`.

## Traps
18 = half of ABD only. 24 = two thirds taken twice. 36 = all of ABD. 45 = ABD not halved (36 + 9).

## Not on screen too early
No piece areas before `sol1:2`; 27 only as a choice pill before `sol1b:5`; no "half the height" before `sol2:1`. 56 not before `variant-answer:3`; 63 / 21 / 42 / 14 not before `variant-answer:4`.

## Thumb
Hook "How Much Shade?" (last word red). Chip "AMC 8 Practice". Off-scale figure, AEC shaded with "?", chip "area 54". No answer, no piece areas, no heights.
