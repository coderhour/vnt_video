# Build brief: 2026-12-24-twelve-degree-corner-slices
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_mixed_template:c1-673`. Answer **15 (B, index 1)**. Variant answer **9** (slices of 20 degrees).
Parent: 2026-10-31-polygon-right-angles (NEAR, only the word "polygon" is shared). The bank has no figure.
Title: Every Slice Is 12°: How Many Sides? | AMC 8 Geometry
Prompt (verbatim): "From one vertex of a regular polygon, all the diagonals are drawn. Together with the two sides at that vertex, they split the interior angle there into equal angles of \(12^\circ\). How many sides does the polygon have?"
Choices: A 12, B 15, C 18, D 28, E 30

## Global rules
- `narration.json` and `verify.py` are the contract. L1, L2... are 1-based lines within a scene; `at()` is 0-indexed.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, one step per row.
- Prompt card and choice row (A-E, order above) on screen from question L1 and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- The real 15-gon, or any figure whose sides or slices can be counted, before the pause. 15 first at sol1 L11; 13 and 156 first at sol1 L12.
- Figure before the pause is OFF-scale: one corner with 4 slices drawn 18 degrees wide each, then a grey cloud over the rest of the fan and the outline;
  every visible slice is tagged with the given 12 degrees, plus "not to scale". verify.py checks it does not point to 15.
- Arc 24 first at sol2 L4. Variant: 9 first at variant-answer L3. The variant card shows no choices.
## Colours
The corner and its slices alternate green `#0cc281` / pale green, triangles outlined violet `#7b61ff`, arcs amber `#f5a623`.
## Scenes
- intro: frame 0 the corner fan with its cloud; the visible slices flash one after another.
- question: fan left, card right. L2 the diagonals draw from the corner; L3 the 12 degree tags appear; L5 pulse the choices.
- asked: L1 a hexagon (example): one corner, its 3 diagonals, the two next-door corners crossed off. L2 equal ticks on the hexagon's sides and angles.
- sol1: L1 chip `sides = n`. L2 square cut into 2, pentagon into 3 (one corner each). L3 on the pentagon the two sides at the corner grey out, each other side lights with its triangle; chip `triangles = n - 2`.
  L4 generic fan with cloud, a triangle lit, its tip 12. L5 row `corner = (n - 2) x 12`. L6 copies of the corner at the other corners, row `total = n x (n - 2) x 12`.
  L7 whole triangle lit, 180. L8 row `total = (n - 2) x 180`. L9 the two rows meet, `(n - 2)` fades on both sides, `n x 12 = 180`. L10 `180 / 12 = ?`.
  L11 `n = 15`, tick B. L12 the true 15-gon with its 13 triangles, `13 x 180 = 2340`, `2340 / 15 = 156`. L13 `13 x 12 = 156`.
- sol2: the true 15-gon in its circle, one vertex at the bottom. L1 circle draws. L2 one slice lit, its side and arc amber.
  L3 general sketch: tip on the circle, angle half of the arc (no numbers). L4 `12` at the tip, `24` on the arc. L5 every arc lights in turn, `360` round the circle.
  L6 `360 / 24 = 15`. L7 tip card.
- traps: L1 E `360 / 12 = 30`. L2 same arc seen from the center (24) and from the corner (12). L3 D `30 - 2 = 28`. L4 C `15 + 3 = 18`.
  L5 A the 12 diagonals of the 15-gon light, the corner itself and its two neighbours greyed: `15 - 3 = 12`.
- variant: a new corner fan with cloud, tags 20, drawn about 28 degrees wide.
- variant-answer: L1 `n x 20 = 180`. L2 `180 / 20 = ?`. L3 `9`, true 9-gon. L4 its circle, `2 x 20 = 40`, `9 x 40 = 360`.
- recap: L1 fan on a 9-gon; L2 card `slice = 180 / n`; L3 `<SignOff text="Try cutting a pizza from the crust!" />`.
## Traps in one line each
A 12 = diagonals from one corner; C 18 = 15 + 3; D 28 = 30 - 2; E 30 = 360 / 12, 12 used as a center angle (bank note).
## Thumb
"Name That Shape": the corner fan running into a cloud, one slice tagged 12 degrees, a big "?". No full polygon, no 15.
