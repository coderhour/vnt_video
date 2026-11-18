# Build brief: 2026-11-12-angle-sums

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-angle-sums"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (77 lines, ≈ 9 min) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS,
and list it). Line numbers below are 1-based within each scene. Maths coords are y UP; flip for the screen.
All angle marks are arcs (radius ≈ 0.9–1.2 units) unless "sector" (filled wedge) is said. Degree signs on screen everywhere.

## Colours (one per quantity, whole video, figure AND KaTeX)
- Triangle corners (Figure A only, and the tips/short): **A = violet** `C.violet` #7b61ff, **C (top) = blue** `C.blue` #3c83f6,
  **B = pink** #e8559a (add a local `PINK` const; it is spoken: "the pink corner"). KaTeX `{\color{#7b61ff}\angle A}` etc.
- Polygon **inside angles** = violet arcs. **Outside angles / turns** = amber `C.amber` #f59f0a (sectors, with a dashed amber
  extension of the side). `inside + outside = 180°`: violet + amber, always on a straight line.
- **180°, 360° and every sum/total** (straight lines, the full-turn disc, `720°`, `900°`) = primary green `C.primary` #0cc281.
- Fan triangles: four pale tints, each with its own 2 px outline in the darker shade: T1 blue #dbe8fd/#3c83f6,
  T2 violet #e9e4ff/#7b61ff, T3 pink #fde2ef/#e8559a, T4 green #d9f5ea/#0cc281.
- n (number of sides) = ink, bold. Traps red `C.error` #ef4343, correct answers success green.

## Figure A: the triangle (intro, says L1, proof-tri, tips, Thumb, short)
A = (0,0), B = (9,0), C = (3,6). Angles A 63.43°, B 45°, C 71.57° (never print these; no numbers on the triangle at all).
Scale ≈ 62 px/unit; the figure (with the hook's line at y = −3) spans y −3.6..6.6 → place it on the left half, top ≈ y 140 px.
Corner pieces = filled sectors, radius 1.6 units, corner colour at ~35 % alpha + 3 px outline in the corner colour (a slightly
torn/zig-zag arc edge is nice, optional). Sector rays (directions in degrees, ccw from +x):
A [0°, 63.43°], B [135°, 180°], C [243.43°, 315°].
- **intro L1, frame 0**: triangle + its three coloured corner sectors already on screen (no fade-in). On "Tear" each piece lifts
  (scale 1.04 + soft shadow), then ONE AT A TIME (~35 frames each, violet, blue, pink) it moves its vertex to P = (4.5, −3)
  while rotating rigidly about its own vertex: A by +116.57°, C by +161.57°, B by −135°. Final sectors at P:
  pink [0°, 45°], blue [45°, 116.57°], violet [116.57°, 180°] (checked in verify.py: they tile exactly [0°, 180°]).
  The ghost outline of the triangle stays where it was. On "ALWAYS make a straight line" a green line y = −3, x 1.5..7.5,
  draws under the pieces and glows. No "180" yet.
  **L2**: title card "Angle Sums" (≥ 96 px) top right; three small chips appear: `triangle` · `polygon` · `outside angles`.
- Do NOT show 180, 360 or (n − 2) before **says**.

## says (formula cards, right half; Figure A stays small at left)
- L1 label `180°` on the green line (green); then card 1 `{\color{#7b61ff}\angle A} + {\color{#e8559a}\angle B} + {\color{#3c83f6}\angle C} = 180^\circ` (≥ 72 px).
- L2 small Figure F hexagon (no fan yet) with the generic label `n sides`; card 2
  `\text{inside sum} = (n - 2) \times 180^\circ` (≥ 72 px, built term by term: "(n − 2)", "× 180°").
- L3 at one hexagon corner (P2) the dashed amber extension + amber sector; card 3 `\text{outside sum} = 360^\circ`.
- L4 pill "no dents: every corner points outward" + a tiny dented (arrow-head) shape crossed out in grey.
- L5 a square (side 2.5 units) with four violet right-angle marks; rows `4 - 2 = 2`, `2 \times 180^\circ = 360^\circ`.
- L6 the four marks pulse in turn, row `4 \times 90^\circ = 360^\circ` ✓. Hold 0.5 s.

## proof-tri (Figure A, big, left/centre; rows on the right)
- L1 fresh triangle (pieces back in place) with the three corner arcs (not sectors) in violet / pink / blue and vertex labels A, B, C (48 px).
- L2 a line through C parallel to AB: y = 6, x −2..10, ink 3 px; parallel arrow ticks (">") on AB and on the new line.
- L3 the Z: highlight A→(far right of AB), A→C, C→(left end of the top line) in violet; a copy of A's violet sector turns
  180° about the midpoint of CA, M1 = (1.5, 3), and lands at C between the top line's left ray (180°) and CA (243.43°).
  (verify.py: this half-turn sends A to C and the sector to [180°, 243.43°].) Small tag "Z: equal angles". The spin happens
  on "Spin it around its middle": the whole violet Z (with A's sector) turns 180° about M1, ~40 frames, then the copy stays.
- L4 the backwards Z (B, BC, right part of the top line) in pink; B's pink sector turns 180° about M2 = (6, 3) and lands at C
  in [315°, 360°].
- L5 at C: violet, blue, pink side by side on the top line; the line glows green with `180°`; row
  `{\color{#7b61ff}\angle A} + {\color{#3c83f6}\angle C} + {\color{#e8559a}\angle B} = 180^\circ` (soft chime at line end). Hold 0.5 s.

## Figure F: the hexagon (says, proof-fan, proof-ext, traps, summary, short) — THE key visual, build it exactly
P1 = (0,0), P2 = (5,−1), P3 = (8,2), P4 = (7,6), P5 = (3,7), P6 = (−1,4) (convex, counter-clockwise, all six angles different:
115.35°, 123.69°, 120.96°, 118.07°, 129.09°, 112.83°: never print them). Scale ≈ 70 px/unit (9 × 8 units → 630 × 560 px),
left half. Labels P1..P6 are NOT needed on screen (they're never spoken); use a dot at the fan corner P1.
**proof-fan**
- L1 the hexagon draws side by side, pill "6 sides, not regular" (the sides visibly differ).
- L2 dot at P1 pulses; diagonals P1P3, P1P4, P1P5 draw one at a time (~20 frames each); the four triangles tint in order
  T1 = P1P2P3, T2 = P1P3P4, T3 = P1P4P5, T4 = P1P5P6 (tints above).
- L3 for each triangle in turn its FAR side (P2P3, P3P4, P4P5, P5P6) glows thick in that triangle's colour, with a counter 1, 2, 3, 4.
- L4 the two sides at P1 (P6P1, P1P2) turn grey-dashed with tag "touch our corner"; row `6 - 2 = 4` triangles.
- L5 violet inside-angle arcs at all six corners; inside each corner, the triangle-angle slivers light in their triangle tints:
  P1 holds 4 slivers, P3, P4, P5 hold 2 each, P2 and P6 hold 1 each; pill "corners fill exactly".
- L6 rows `4 \times 180^\circ = 720^\circ` (green 720°). 
- L7 big row `\text{inside sum} = (n - 2) \times 180^\circ` with the line "n sides → n − 2 triangles" above it. Hold 0.5 s.
**proof-ext** (same hexagon, fan cleared)
- L1 at P2: side P1P2 extends past P2 as an amber dashed segment (2.5 units, direction of P1→P2).
- L2 amber sector between the extension and side P2P3 (the 56.31° turn, no number), violet inside arc at P2; row
  `{\color{#7b61ff}\text{inside}} + {\color{#f59f0a}\text{outside}} = 180^\circ` (they sit on one straight line: show it).
- L3–L4 a walker (small solid arrow-head, ink) walks P1→P2→…→P6→P1 along the sides (≈ 9 s total, from L3 start into L4);
  at each corner it pauses and rotates by that corner's turn while the amber dashed extension + amber sector appear there.
  L4: back at P1 the walker faces its starting direction again; pill "1 full turn".
- L5 the six amber sectors (radius 1.0) slide by PURE TRANSLATION, one at a time (~25 frames each, corner order P1..P6), so
  their apexes meet at M = (3.667, 3) (inside the hexagon): they tile a full disc with no gap or overlap (verify.py: each turn
  spans one side's heading to the next). Label `360°` (green). Strong motion beat + chime at line end.
- L6 right panel row `n \times ({\color{#7b61ff}\text{in}} + {\color{#f59f0a}\text{out}}) = n \times 180^\circ`.
- L7 rows: `{\color{#f59f0a}\text{outside sum}} = n \times 180^\circ - (n - 2) \times 180^\circ`, then
  `= n \times 180^\circ - n \times 180^\circ + 2 \times 180^\circ` (the two n × 180° strike through), then `= 360^\circ`.
- L8 tie-back card: "Triangles, and one full turn." Hold 1.5 s.

## Figure E1: regular 9-gon (ex1, ex1-solve, traps L5, short `use`)
Centre (0,0), circumradius 3.2 units, vertex k at angle 90° + 40°·k (k = 0..8). Scale ≈ 75 px/unit, left half.
- ex1 L1 the 9-gon draws; a violet arc with "?" at the bottom-left vertex (k = 4, angle 250°). Do NOT show 140 before ex1-solve L3.
- ex1-solve L1 equal-side ticks on all 9 sides, equal violet arcs at all 9 corners. L2 rows `(9 - 2) \times 180^\circ`,
  `= 7 \times 180^\circ`. L3 `= 1260^\circ`, `1260^\circ \div 9 = 140^\circ` — "?" becomes 140°, green chip, chime at END of line.
- L4 amber dashed extension of the side from vertex k = 3 through k = 4, continued past k = 4; amber sector between it and
  side k = 4 → k = 5; row `360^\circ \div 9 = 40^\circ`.
- L5 row `180^\circ - 40^\circ = 140^\circ` ✓.

## Figure E2: the heptagon (ex2, try2, ex2-solve, traps L6) — real shape, honest angles
V1 = (0,0), V2 = (3,0), V3 = (4.5,2.598), V4 = (4.5,5.598), V5 = (2.598,6.696), V6 = (0,5.196), V7 = (−1.5,2.598).
Angles: 150° at V3 and V6, 120° at the other five (verify.py builds it from its turns and checks closure). Scale ≈ 70 px/unit.
**Answer leak guard:** the true shape shows which corners are nearly flat, so BEFORE ex2-solve L5 draw a REGULAR heptagon
(circumradius 3.4 units, centred where the true one will sit) with a small pill "not to scale" and a grey "?" at every corner,
no angle labels or colouring. At ex2-solve L5 morph it vertex-by-vertex into V1..V7 (both convex, so every in-between frame is a
valid heptagon), then the labels appear.
- ex2 L1 the regular (not-to-scale) heptagon draws, pill "7 sides". L2 chips `120°` and `150°` with "each corner is one of these". L3 "how many 120°?".
  L4 choice chips 2, 3, 4, 5, 6 (A–E).
- ex2-solve L1 row `(7 - 2) \times 180^\circ`. L2 `= 5 \times 180^\circ = 900^\circ` (green 900°).
- L3 a strip of 7 boxes (right panel), each `150`, total `7 \times 150^\circ = 1050^\circ`.
- L4 row `1050^\circ - 900^\circ = 150^\circ` "too much"; ONE example box flips 150 → 120 with tag `−30°`.
  Do NOT run a counter of flipped boxes (it would pass through choices 2, 3, 4).
- L5 row `150^\circ \div 30^\circ = 5`; five boxes show 120 at once; the heptagon morphs to its true shape; V1, V2, V4, V5, V7 light violet `120°`,
  V3 and V6 `150°`; chip 5 green — answer reveal, chime at END of line.
- L6 rows `5 \times 120^\circ = 600^\circ`, `2 \times 150^\circ = 300^\circ`, `600^\circ + 300^\circ = 900^\circ` ✓.
- L7 chip 2 grey + tag "the 150° corners". L8 small table, chips grey as their row appears:
  `4 → 930^\circ`, `3 → 960^\circ`, `6 → 870^\circ` (each = 4/3/6 boxes at 120, rest at 150). L9 each gets a red `≠ 900°`.

## Figure E3: two corners (ex3, try3, ex3-solve)
Two corner close-ups side by side (each two sides 3 units long meeting at a vertex, plus a dashed amber extension and amber
sector): **R** corner with inside 150° / outside 30°, **Q** corner with inside 165° / outside 15°. True angles, NO numbers
until ex3-solve. Labels "R" and "Q" (48 px).
- ex3 L1 labels `R` and `Q: twice as many sides`. L2 violet inside arcs, chip `Q's angle = R's angle + 15°`.
  L3 chips 6, 8, 10, 12, 24 (A–E). Do NOT show 12, 30, 150 or 165 before ex3-solve L5–L7.
- ex3-solve L1 pill "use outside angles". L2 rows `\text{in} + \text{out} = 180^\circ`, then
  `\text{in} + 15^\circ \Rightarrow \text{out} - 15^\circ` (amber sectors pulse: Q's is the smaller).
- L3 row `\text{out}_R = 360^\circ \div n`. L4 row `\text{out}_Q = 360^\circ \div 2n = \tfrac12\,\text{out}_R` (use `\dfrac`).
- L5 rows `\tfrac12\,\text{out}_R = 15^\circ`, `\text{out}_R = 30^\circ`.
- L6 row `360^\circ \div 30^\circ = 12`; a regular 12-gon draws beside R's corner (and a 24-gon beside Q's, smaller);
  chip 12 green — answer reveal, strong motion beat, chime at END of line.
- L7 rows `180^\circ - 30^\circ = 150^\circ` (12 sides), `180^\circ - 15^\circ = 165^\circ` (24 sides).
- L8 row `165^\circ - 150^\circ = 15^\circ` ✓; chip 24 grey + tag "Q's sides".
- L9 rows `6 \to 30^\circ`, `10 \to 18^\circ`, `8 \to` "between" (only these: the working 150 − 120 etc. is NOT spoken, so
  not shown; 22.5° is never spoken either), then red `> 15^\circ` "too big!" on all three; chips 6, 10, 8 grey.

## Traps, tips, summary
- **traps** L1 Figure F hexagon, red row `6 \times 180^\circ = 1080^\circ` ✗. L2 point M = (3.667, 3), six spokes to the
  corners, six thin-outlined triangles (pale red tints). L3 the six angles at M glow red as a full ring, tag "not a corner".
  L4 row `1080^\circ - 360^\circ = 720^\circ` ✓ (green). L5 Figure E1 small: red chip "inside = 40°?" ✗, then
  `inside 140°` violet / `outside 40°` amber. L6 Figure E2 small with its labels (120° ×5, 150° ×2); red "sum ÷ n" ✗ and green
  pill "share equally only if all angles are equal". L7 a triangle and the 12-gon, each with amber turns gathered into a disc `360°`.
- **tips** Figure A: AB extended past B (dashed amber, to x = 12); amber sector at B between the extension (0°) and BC (135°).
  L1 that sector and the violet (A) + blue (C) arcs glow; row
  `\text{outside at }B = {\color{#7b61ff}\angle A} + {\color{#3c83f6}\angle C}`. L2 rows `\text{out} + {\color{#e8559a}\angle B} = 180^\circ`
  and `{\color{#7b61ff}\angle A} + {\color{#3c83f6}\angle C} + {\color{#e8559a}\angle B} = 180^\circ`, the pink ∠B in both glows
  (same corner) ⇒ match ✓. (verify.py: outside = 135° = A + C; don't print 135.)
  L3 card `\text{regular angle} = 180^\circ - \dfrac{360^\circ}{n}`. L4 small regular hexagon: amber `360^\circ \div 6 = 60^\circ`
  outside, violet `180^\circ - 60^\circ = 120^\circ` inside ("six" is not spoken but the hexagon is named: show `÷ 6`, it's the n).
- **summary** (the screenshot frame): one clean card: Figure A with its three pieces on the green line (small), Figure F's fan
  (small), the amber 360° disc (small); formulas `\angle A + \angle B + \angle C = 180^\circ`, `(n - 2) \times 180^\circ`,
  `\text{outside sum} = 360^\circ`, pill "regular: each = sum ÷ n". L4 three mini reminders "9-gon: 140° two ways",
  "7-gon: guess big", "Q and R: outside angles". Last line =
  `<SignOff start={at(scene, 4, 0.6)} text="Now go turn some corners!" />` (`at` is 0-based: line 5).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Why Always` / `180°?` (96 px; check the 560 px column), figure: Figure A's
ghost triangle with its three corner pieces (violet, blue, pink) lined up on the glowing green line (the intro's end state),
big. `(n − 2) × 180°` may appear small under it. Never an example's answer (no 140, 5, 12).

## Meta
Written: `videos/2026-11-12-angle-sums/meta.json` (add the chapter list from `tts.py` into the description where marked
`<chapters>`; keep the rest). Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-angle-sums <sec>`.

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Suggested lines (≈ 35 s; same voice rules, verify with `--check`):
- **hook** (≈ 3 s) L1 "AMC eight formula! Why do a triangle's three angles always add up to one hundred eighty?"
  Frame 0: Figure A (≈ 95 px/unit) with its three coloured corner sectors, centred; card `∠A + ∠B + ∠C = 180°` above at y ≈ 385.
- **proof** (15–18 s) L1 "Tear off the corners, and they make a straight line. But why?" (the three pieces fly to the
  line, whoosh). L2 "Draw a line through the top, parallel to the bottom. The Z shapes copy both bottom corners." (half-turn
  copies, as proof-tri L3–L4). L3 "Three corners on one straight line: one hundred eighty, every time!" (green glow, zoom 1.3).
  L4 "A hexagon fans into four triangles. Four times one hundred eighty: seven hundred twenty!" (Figure F fan, triangles
  tint one by one with `SFX.click`, row `4 × 180° = 720°`).
- **use** (≈ 8 s) Figure E1. L1 "A regular nine-sided polygon? Its outside turns share three hundred sixty: forty each."
  (row `360° ÷ 9 = 40°`). L2 "So each inside angle is one hundred eighty minus forty: one hundred forty!" (answer chip
  `140°` pops on "forty!", riser 31 frames before, chime at line end).
- **reveal** (≈ 5 s) L1 "Save this for the AMC 8! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; last frame = frame 0's triangle with its corner sectors + card, same place (clean loop).
Every number in the short comes from the long video (180, 4, 720, 9, 360, 40, 140), checked in verify.py.
