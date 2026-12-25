# Build brief: 2026-12-24-two-obtuse-angles-left-out
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_geometry_template:c1-130`. Answer **12 (C, index 2)**. Variant answer **10** (rest 1200, angles 120 each).
Parent: 2026-11-18-polygon-angles-step-5 (NEAR, same topic only). The bank has no figure.
Title: 2 Missing Obtuse Angles: How Many Sides? | AMC 8 Geometry
Prompt (verbatim): "In a convex polygon, all the interior angles except two add up to \(1500^\circ\). The two left out are equal, and each is obtuse. How many sides does the polygon have?"
Choices: A 10, B 11, C 12, D 13, E 14

## Global rules
- `narration.json` and `verify.py` are the contract. L1, L2... are 1-based lines within a scene; `at()` is 0-indexed.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, one step per row.
- Prompt card and choice row (A-E, order above) on screen from question L1 and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- A closed outline or any countable number of sides before the pause. Triangles cut from the real 12-gon, 10 triangles, 1800: not before sol1 L8.
- 12 as a result first at sol1 L10; 150 degrees for the missing angles first at sol1 L11. Variant: 10 first at variant-answer L5, 120 at L6.
- Figure before the pause is OFF-scale: a piece of outline with 4 visible corners, the rest hidden under a grey cloud. Two of the visible corners
  carry a violet "?" wedge drawn at 115 degrees (not 150); add "not to scale". verify.py checks that neither the corners nor the 115 points to 12.
## Colours
Known angles green `#0cc281`, the two missing angles violet `#7b61ff`, triangle cuts grey, limits amber `#f5a623`.
## Scenes
- intro: frame 0 the partial outline; the two violet "?" wedges pulse.
- question: outline left, card right. L3 the green wedges light, chip `all the others = 1500`; L4 the violet wedges, chip "equal, obtuse"; L5 pulse the choices.
- asked: L1 small convex shape beside a dented one crossed out, `< 180`. L2 an angle arm swinging inside a band from 90 to 180, row `90 < ? < 180`.
- sol1: L1 a generic hexagon gets its cuts from one corner. L2 a pentagon, 5 sides, 3 triangles. L3 chip `total = 180 x triangles`.
  L4-L6 number line from 1500 to 2000 (new drawing, use it as the main visual): lower limit `1500 + 180 = 1680`, upper limit `1500 + 360 = 1860`, amber band between
  (show the 1680 and 1860 only at L6). L7 marker 1620 left of the band, red. L8 marker 1800 inside, green; marker 1980 right of it, red.
  L9 chip "10 triangles", row `10 + 2 = ?`. L10 `12`, tick C. L11 regular 12-gon drawn true, two corners violet, `1800 - 1500 = 300`, `300 / 2 = 150`.
- sol2: triangular jars holding 180 each. L1 a jug labelled 1500. L2 8 jars full, `8 x 180 = 1440`, a ninth filled to 60.
  L3 violet 120 fills the ninth, `120 / 2 = 60`, red "not obtuse". L4 a tenth jar, `120 + 180 = 300`. L5 `300 / 2 = 150`, then a ghost 11th jar, `480 / 2 = 240`, red.
  L6 `10 + 2 = 12`. L7 tip card.
- traps: table "sides | triangles | each missing angle". L1 A: 10 triangles highlighted. L2-L3 B: 11 | 9 | 60, red "not obtuse".
  L4 D: 13 | 11 | 240, a dented corner sketch. L5 E: 14 | 330.
- variant: new partial outline (4 corners visible, "?" wedges at 105 degrees), chips `all the others = 1200`, "equal, obtuse".
- variant-answer: number line again. L1 `180 < pair < 360`. L2 band 1380 to 1560. L3 marker 1440 (neighbours 1260 and 1620 as unlabelled red ticks).
  L4 `8 + 2 = ?`. L5 `10`. L6 `1440 - 1200 = 240`, `240 / 2 = 120`.
- recap: L1 card "total = a multiple of 180"; L2 mini number line with band; L3 `<SignOff text="Keep hunting for missing angles!" />`.
## Traps in one line each
A 10 = triangles, not sides; B 11 = first multiple above 1500 (angles 60, not obtuse); D 13 = angles 240; E 14 = angles 330.
## Thumb
"Fill the Gap": partial outline with two violet "?" wedges and a green tag 1500. No side count, no 150, no full 12-gon.
