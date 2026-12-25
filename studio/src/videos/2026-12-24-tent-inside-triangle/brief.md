# Scene brief: 2026-12-24-tent-inside-triangle
Question `amc_practice_amc8_geometry_template:c1-294` (AMC 8, Level 4). Answer **40** (choice index 2, the third choice). Variant answer **36**.
Relation: NEAR (new scenes; `2026-10-30-cevian-area-ratio` only shares the topic).
Prompt: "Triangle ABC has area 80. Point D is on BC with BD : DC = 3 : 1, and E is the midpoint of AD. What is the area of triangle BEC?"
Choices: 20 / 30 / 40 / 45 / 60.

## Figures (screen px, y down; A, B, C never move)
A (330, 150), B (140, 760), C (1040, 760). Side BC is horizontal; AD is clearly slanted. The "tent" = triangle BEC, light green fill.
- BEFORE the pause (intro, question, asked, try1): OFF scale, small tag "not to scale". D (815, 760), E (543.4, 418.4): E is drawn 44% down AD,
  so measuring gives about 45, not the answer (asserted). Midpoint shown by one equal tick on AE and on ED.
- AFTER the pause: exact. D stays, E (572.5, 455). At `sol1:0` E glides there and the tag fades.
- Heights: vertical dashed lines from A to (330, 760) and from E to (572.5, 760).
- Equation panel at x 1130-1860. Points >= 48 px labels, vertex labels outside, E label up-right of E.
- Colours: tent green #0cc281 at 25%, AD violet #7b61ff, triangle ABD pale violet, triangle ADC pale amber.

## Scenes
- intro: whole figure from frame 0, tent fades in, "?" in the tent.
- question: 0 name line. 1 outline of ABC, chip "area 80". 2 D pops, BD marked as 3 equal parts and DC as 1 (chip "3 : 1"). 3 AD draws, E pops with two equal ticks.
  4 tent shades, "area BEC = ?". 5 the five choice pills pop as spoken.
- asked: 0 the three parts and the one part pulse. 1 E pulses on AD, then the tent.
- try1: question, figure and choices stay; `<Countdown seconds={5}>`.
- sol1: 0 ABC outline and tent outline pulse in turn. 1 base BC glows once for both. 2 a dot walks from A to D while a bar beside the figure shows the height dropped, 0 to full.
  3 the dot restarts and stops at E; the bar stops at half. 4 the two dashed heights stand side by side: "h" and "h / 2".
- sol1b: 0 "same base, 1/2 height -> 1/2 area". 1 "1/2 × 80 =". 2 badge "40", choice 40 turns green, chime at the end of the line.
- sol2: 0 tent splits along ED into BED and CED (two tints). 1 AD thick; dashed height from A to line BC serves both parts. 2 "3 : 1", four boxes of 20 filling 80. 3 labels 60 on ABD, 20 on ADC.
- sol2b: 0 BE draws, equal ticks AE and ED. 1 "60 ÷ 2 = 30" on BED. 2 CE draws, "20 ÷ 2 = 10" on CED. 3 "30 + 10 = 40". 4 tip card.
- traps: red cards. 0 "20 = ADC" and "60 = ABD", each area flashing. 1 "30 = BED only", CED blinks. 2-3 "3/4 × 80 = 60, 3/4 × 60 = 45". 4 chip 3 : 1 lands on BC, chip 1 : 1 lands on AD.
- variant: new figure, same A, B, C, OFF scale ok: D (890, 760), E (654.8, 503.8), tag "not to scale". 0 "area 108", "5 : 1". 1 AE marked "twice ED", tent "?".
- try2: pause card, variant stays; `<Countdown seconds={5}>`.
- variant-answer: exact D (890, 760), E (703.3, 556.7). 0 three equal parts on AD. 1 height bar: 2/3 dropped, 1/3 left. 2 "1/3 × 108 =". 3 badge "36", chime.
- recap: 0 two triangles on one base, heights h and h/2. 1 chips 3 : 1 and 1 : 1 on their own lines. 2 `<SignOff text="Happy tent building!" />`.

## Traps
20 = triangle ADC. 30 = only piece BED. 45 = three quarters used twice. 60 = triangle ABD.

## Not on screen too early
40 as an answer, "1/2 × 80" and any height bar before `sol1b:1` (40 is only a choice pill until then; the bar starts at `sol1:2`). Lines BE and CE are the tent's own edges, but no piece areas before `sol2:3`.
36 not before `variant-answer:3`. No "one third as high" before `variant-answer:1`.

## Thumb
Hook "Tent in a Triangle" (last word red). Chip "AMC 8 Practice". Off-scale figure with the tent shaded and "?" in it, chips "area 80" and "3 : 1". No answer, no height lines, no piece areas.
