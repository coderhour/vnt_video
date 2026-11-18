# Build brief: 2026-11-12-inscribed-angle

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-inscribed-angle"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (63 lines, ≈ 8:15) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene. Every working row's result appears on the word where it is SPOKEN, not at the row start.
TTS: "Thales" must be THAY-leez (/ˈθeɪ.liːz/); if `--check`/listening shows otherwise, add it to `PRONOUNCE` in `tts.py`.

## Colours (one per quantity, whole video, figures AND KaTeX)
- **inscribed angle** (its arc mark at the corner on the circle, its number) = primary green `C.primary` #0cc281. Its two chords: ink, 4 px.
- **central angle** (arc mark at O, its number), the centre dot O and every radius = violet `C.violet` #7b61ff.
- **the arc** an angle opens onto = amber `C.amber` #f59f0a, drawn ON the circle as a 10 px stroke over the 4 px grey circle.
- **x** (and 2x) = blue `C.blue` #3c83f6; **y** (and 2y) = pink #e64980 (local token, add a dark-mode variant). Arc marks for
  x/y are filled wedges at 30 % with a 3 px stroke; labels sit just outside the wedge.
- diameters: dashed ink 3 px (Thales' diameter and Ex 3's new diameter turn solid violet when named).
- Right-angle marks: small squares, primary green. Traps red `C.red` #ef4343; correct answers success `C.green`.
- KaTeX formula card: `{\color{#0cc281}\angle ACB} = \tfrac12\,{\color{#7b61ff}\angle AOB}`, under it small amber "same arc AB".

## Figure F: the circle (intro, says, proof1, proof2, summary, Thumb, short) — THE key visual, build it exactly
Maths coords, y up, centre O = (0, 0), radius 5 units, 70 px/unit (radius 350 px), centre at screen (560, 470) → circle spans
y 120..820. Rows/cards in the right panel (x ≥ 1000). Points by angle (degrees, counter-clockwise from +x), all from verify.py:
A = 220° (−3.830, −3.214), B = 330° (4.330, −2.500), C = 110° (−1.710, 4.698), D = 290° (1.710, −4.698) (D = opposite C).
Arc AB (not containing C) = 110°: the short arc from 220° to 330° across the bottom. Labels A, B, C, D, O ≥ 48 px, outside the circle.

- **intro** (frame 0 on screen, no fade-in): circle, A, B, the amber arc AB, chords from a moving point P to A and B, and the
  green angle mark at P with a live readout `55°` (computed from the real geometry, it really is constant). L1: P slides along
  the TOP arc from 160° to 40°, then back to 110° (it never enters the bottom arc AB), ≈ 4 s, easing; the readout pulses on
  "never changes" but stays 55°. P is renamed C once it rests at 110°. L2: title pill "The Inscribed Angle Theorem" (≥ 72 px).
- **says** L1 violet radii OA, OB draw, violet arc mark at O, chip "central angle" by O (NO number yet). L2 green chords CA, CB
  pulse, chip "inscribed angle" by C. L3 the amber arc AB glows; two thin arrows (one from each angle mark) point to it; chip
  "same arc AB". L4 formula card (≥ 96 px) built term by term. L5 `110°` appears in the violet mark on "one hundred ten"; row
  `110° ÷ 2 = 55°` with 55 on "fifty-five", and the green readout `55°` flashes. L6 two pills in turn: `corner ON the circle`
  (on "ON the circle"; C gets a ring) and `the far arc, away from the corner` (amber arc glows; the top arc briefly shows a
  grey "not this one" tag).
- **proof1** (numbers 110/55 fade out at L1; the proof uses letters only — never show 35 or 20):
  - L1 dashed line from C through O to D draws (≈ 25 frames), D labelled; chip "diameter".
  - L2 radii OA and OC flash violet together; tick marks (one tick each) on OA and OC. Triangle AOC gets a pale blue tint.
  - L3 blue wedges at A (angle OAC) and at C (angle OCA), both labelled `x`.
  - L4 violet wedge at O inside triangle AOC (angle AOC), label `180° − 2x` on "minus two x".
  - L5 the whole line C–O–D glows (label `180°` along it); the remaining angle AOD at O (between OA and OD, outside triangle
    AOC) fills blue, label `2x` on "two x". Row `\angle AOD = 180° - (180° - 2x) = 2x`.
  - L6 mirror on the right: ticks on OB and OC (two ticks), pale pink tint on BOC, pink wedges `y` at B and at C on "y",
    then pink wedge `2y` at O (angle BOD) on "two y". No new row needed beyond `\angle BOD = 2y`.
  - L7 rows `\angle ACB = x + y` (green, the two wedges at C glow together) and `\angle AOB = 2x + 2y` (violet; the two wedges at O glow).
  - L8 row `2x + 2y = 2(x + y)` → boxed `\angle ACB = \tfrac12 \angle AOB` — strong motion beat, soft chime at line end.
  - L9 inset (right panel, radius ≈ 150 px): same A, B, but the corner C₂ at 0° (5, 0), D₂ at 180°; O lies OUTSIDE angle AC₂B.
    Blue wedge x = angle AC₂D₂, pink wedge y = angle BC₂D₂; rows `\angle AC_2B = y - x`, `\angle AOB = 2y - 2x` (on "subtract").
- **proof2**:
  - L1 back to the main figure (clean: A, B, C, amber arc, green angle, no x/y). C slides along the top arc (110° → 60° → 160° → 110°),
    three faint ghost copies of the angle left behind, all with the same green mark; chip `same arc → same angle`.
  - L2 the figure morphs: B slides along the bottom arc to 40° (counter-clockwise through 0°, so A = 220° and B = 40° are opposite; the amber arc grows with it
    into the half circle 220° → 270° → 330° → 40°, the half NOT containing C); wait for it to land, THEN chord AB
    draws as a solid violet diameter through O; violet straight-angle mark `180°` at O on "one hundred eighty". C at 110°
    is still on the far half (check: 110° is between 40° and 220° going counter-clockwise) — keep it there.
  - L3 green right-angle square at C, row `180° ÷ 2 = 90°` (90 on "ninety"); C slides 110° → 70° → 160° with the square riding
    along; pill "Thales' theorem".
  - L4 tie-back card "Two isosceles triangles, hiding in every circle." (mini figure of the two tinted triangles). Hold 1.5 s.

## Example 1 (ex1, ex1-solve, traps L1–L2, short `use`): bank c1-446, redraw with these coords
Same scale/centre as Figure F. A = 100° (−0.868, 4.924), B = 215° (−4.096, −2.868), C = 315° (3.536, −3.536). Triangle ABC
ink 4 px, O dot violet. Arc BC not containing A (215° → 315°, bottom) is the one A opens onto.
- ex1 L1 triangle + circle + O, green wedge at A labelled `50°` on "fifty". L2 dashed segment OB and "?" at B (angle OBC; the wedge
  between BO and BC). No choices. Do NOT show 100, 80 or 40 before their lines.
- ex1-solve L1 amber arc BC glows; violet radii OB, OC; violet wedge at O (no number). L2 row `2 \times 50° = 100°`, 100 in the
  violet wedge on "one hundred". L3 ticks on OB and OC, triangle BOC pale violet tint, the two base angles get matching marks.
  L4 rows `180° - 100° = 80°` (80 on "eighty"), `80° \div 2 = 40°` — answer reveal: `40°` replaces the "?" on "forty", chime at END of line.

## Figure S: the star (ex2, try2, ex2-solve). Bank c1-053, redraw with these coords
Same circle (radius 5, 70 px/unit, centre (560, 470)). Nine UNEVEN points P0…P8 at 90°, 120°, 170°, 205°, 250°, 290°, 345°, 10°, 52°
(small arcs 30, 50, 35, 45, 40, 55, 25, 42, 38 — never print these). Star = the 9 chords Pi–P(i+2) (ink 4 px), tips at the points.
No point labels needed.
- ex2 L1 circle + nine dots pop in (uneven, visibly). L2 the nine chords draw one by one (≈ 8 frames each). L3 green wedges at all
  nine tips, "?" sum chip `sum = ?`. L4 choice chips 180°, 540°, 720°, 900°, 1260° (A–E). `try2` keeps exactly this screen + countdown:
  no arcs, no counts.
- ex2-solve L1 one tip, P0 (top, 90°), stays bright, the rest dim to 30 %; pill "on the circle → inscribed". L2 its two chords to
  P2 (170°) and P7 (10°) glow; the far arc P2 → P3 → … → P7 (through the bottom) glows amber. L3 the five small arcs in it light up
  one by one with a counter 1…5 (5 on "five"); chip `5 of 9 small arcs`. L4 back to all tips: ONE small arc (P4→P5, 250°–290°, bottom)
  glows blue, and the five tips whose far arc contains it light green one by one (P0, P1, P2, P8, P7 — the tips across the circle;
  verify.py checks the count is 5 for every arc). Counter `5 tips`. L5 row `5 \times 360° = 1800°` (1800 on "eight hundred").
  L6 row `1800° \div 2 = 900°` — answer reveal: chip 900° green, strong motion beat (all nine wedges flash), chime at END of line.
  L7 chip 1260° grey + tag `(9 − 2) × 180°` "a 9-gon's corners". L8 mini five-point star tag on chip 180°; chip 720° grey + tag
  `4 arcs`; chip 540° grey + tag `3 arcs`.

## Figure Q: crossed diagonals (ex3, try3, ex3-solve, traps L3). Bank c5-063, redraw with these coords
Centre O = (0, 0), radius 13 units, 26 px/unit (radius 338 px), centre at screen (560, 470). Points (degrees / coords from verify.py):
A = 200° (−12.216, −4.446), B = 334.76° (11.759, −5.543), C = 69.76° (4.497, 12.197), D = 115° (−5.494, 11.782).
Arcs: AB 134.76°, BC 95°, CD 45.24°, DA 85° (never print these). Diagonals AC and BD cross at P (right angle — true for these coords).
Quadrilateral ABCD ink 4 px, diagonals ink 3 px. CD labelled `10` (amber chord). Radius OC drawn violet with `13`.
- ex3 L1 circle, quad, radius OC `13`. L2 diagonals draw, green right-angle mark at P, `10` on CD on "ten", "?" on AB.
  L3 choice chips √69, 12, 24, 26, 2√194. Do NOT show any arc, the slide, 26 or 180 in ex3/try3.
- ex3-solve L1 P labelled; triangle ABP pale tint; right-angle mark pulses. L2 green wedges at A (angle BAC) and B (angle ABD),
  row `\angle A + \angle B = 90°` (90 on "ninety"). L3 arc BC (blue, 10 px) glows as the A-wedge pulses; arc DA (blue) glows as the
  B-wedge pulses. L4 row `\text{arc } BC + \text{arc } AD = 2 \times 90° = 180°` (180 on "one hundred eighty"). L5 arcs AB and CD glow
  amber; row `\text{arc } AB + \text{arc } CD = 360° - 180° = 180°`.
  L6 STRONG MOTION BEAT: chord CD (amber, with its arc) rotates CLOCKWISE about O by 95° (≈ 45 frames, ease in-out, a rigid rotation:
  both ends stay on the circle the whole way) until C lands exactly on B; D lands at D′ = 20° (12.216, 4.446). Leave a faint
  ghost of the old CD; the `10` label rides along. L7 the amber arcs AB and BD′ glow together as one half circle; dashed A→D′ draws
  through O, turns solid violet, label `26` on "twenty-six" (`2 \times 13`). L8 green right-angle mark at B (between BA and BD′),
  pill "Thales". L9 row `AB^2 = 26^2 - 10^2 = 676 - 100` (676 on "six hundred seventy-six", 100 on "one hundred").
  L10 `= 576`, then `AB = 24` — answer reveal on "twenty-four": label 24 on AB, chip 24 green, chime at END of line.
  L11 chip 26 grey + tag "diameter"; chip √69 grey + tag `13^2 - 10^2`. L12 chip 12 grey + tag `13^2 - 5^2`: the perpendicular from O
  to CD's midpoint flashes (length 12); chip 2√194 grey + tag `26^2 + 10^2`.

## Traps, summary
- **traps** L1 Figure Ex 1 again (A at 100°, `50°`); A slides along the circle to A′ = 265° (−0.436, −4.981), on the short arc between
  B and C, the triangle redrawing as it moves. L2 the amber arc switches to the LONG arc BC (through the top), rows `360° - 100° = 260°`,
  `260° \div 2 = 130°` (130 on "one hundred thirty"), red ✗ over a ghost `50°`. L3 Figure F with a point Q inside the circle (at (0, −1))
  and another outside (at (0, 7.5)) both looking at A, B: red "≠ ½" tags, NO numbers. L4 a chord that misses the centre (dashed red,
  from 200° to 340°) with a corner on the top arc and a red "not 90°" tag (no number).
- **summary** (the screenshot frame): card with Figure F small (green inscribed angle, violet central angle, amber arc) + the formula
  card big + three bullets `same arc → same angle`, `diameter → 90°`, `corner ON the circle, far arc`. Last line =
  `<SignOff start={at(scene, 2, 0.6)} text="Keep exploring!" />` (start late so the card is readable first).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Why exactly` / `HALF?` (96 px; check the 560 px column), figure: Figure F big with the
green inscribed angle at C, the violet central angle at O and the amber arc AB, plus the two tinted isosceles triangles. The formula
card may appear small. Never an example's answer (no 40, 900, 24).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
- **hook** (~3 s) L1 "AMC ten formula! Why is this angle exactly half of this one?": frame 0 = Figure F big (radius ≈ 380 px) with the
  green angle at C and violet angle at O, the formula card above at y ≈ 385. No fade-in.
- **proof** (15–18 s) reuses proof1, re-laid out big; something changes every 2–3 s: diameter C→D draws (whoosh); triangle AOC tints,
  `x`, `x`; `180° − 2x`; straight line → `2x`; mirror `y`, `y`, `2y`; rows `x + y` vs `2x + 2y`; boxed `½` (zoom 1.3 and back).
- **use** (~8 s) = Example 1: triangle with `50°` at A → `100°` at O → `(180° − 100°) ÷ 2`; answer chip `40°` pops on "forty"
  (riser 31 frames before, chime at line end).
- **reveal** (~5 s) "Save this for the AMC 10! Which formula should I do next? Tell me below!" with `<CtaPill start={at(scene, 0)} />`;
  last frame returns to frame 0's figure (same place) for a clean loop.
Every number in the short comes from the long video (50, 100, 180, 80, 40; 55/110 optional), checked in verify.py.
Meta `short` block is already in `videos/2026-11-12-inscribed-angle/meta.json`.

## Meta
`videos/2026-11-12-inscribed-angle/meta.json` is written; add the chapter list from `tts.py` into the description (after the third
line, before the footer). Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-inscribed-angle <sec>` (step 7).
