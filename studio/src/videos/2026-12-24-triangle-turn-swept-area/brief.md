# Builder brief: 2026-12-24-triangle-turn-swept-area

Question `amc_practice_amc10_geometry_template:c2-063` (AMC 10, level 4): an equilateral triangle, side 6, is turned 60° about its center;
area swept out? A 9√3+2π, B 6√3+6π, C 9√3+6π, D 12π, E 12√3+6π. **Answer: 6√3 + 6π (choice B).**
Variant: corners on a circle of radius 6, turned 60° → **18√3 + 18π**.
`verify.py` checks every number and figure point below. 58 lines (line numbers here are 0-based per scene), `caption_digits` + `captions` overrides set.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. meta.json description has a `CHAPTERS` placeholder: replace it with the tts.py chapter lines.
Hook pattern: **which is bigger / guess first** (pays off in sol1-guess: LESS than double). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Nearest videos: `2026-11-30-turned-hexagon-overlap` and `2026-12-24-two-turned-squares` (overlap / union of TWO positions). No swept area of a turning polygon exists: not a duplicate.

## Title + thumb hook (5 pairs)
1. **"Turn a Triangle 60°: What Area Is Swept? | AMC 10 Geometry" + "A Full Circle?"** (chosen)
2. "A Triangle Sweeps Out How Much? | AMC 10 Geometry" + "More Than Double?"
3. "Spinning Triangle, Wet Paint: The Area? | AMC 10 Geometry" + "Not 12π!"
4. "Think It Paints a Circle? | AMC 10 Swept Area" + "Look Again!"
5. "Side 6, Turned 60°: How Much Paint? | AMC 10 Geometry" + "Star or Circle?"
Pair 1 beats 2: it has the search words (triangle, area, swept) and the thumb names a real trap (choice D).

## Figure (math coords, y up; O = (0,0)); px = (500 + 100x, 450 − 100y). To scale. Right panel x 1000–1880.
The turn is COUNTERCLOCKWISE on screen. √3 ≈ 1.732, 2√3 ≈ 3.464.
| pt | what | math | px |
|---|---|---|---|
| A, B, C | start corners (top, bottom left, bottom right) | (0, 2√3), (−3, −√3), (3, −√3) | (500,104) (200,623) (800,623) |
| A', B', C' | end corners (A→A', B→B', C→C') | (−3, √3), (0, −2√3), (3, √3) | (200,277) (500,796) (800,277) |
| NL, NR, NU | star notches that stay visible (no corner passes) | (−2, 0), (1, −√3), (1, √3) | (300,450) (600,623) (600,277) |
| hidden notches | rounded off by the slices | (−1, √3), (−1, −√3), (2, 0) | (400,277) (400,623) (700,450) |
| M | middle of side AB (on ray OA') | (−1.5, √3/2) | (350,363) |
| circle | radius 2√3 | center O | r = 346.4 px |
- Slices (sectors, 60° each): directions 90→150 (A→A'), 210→270 (B→B'), 330→390 (C→C').
- Open wedges: 150→210 (left, between A' and B), 270→330 (B' and C), 30→90 (C' and A).
- **Swept region outline**: A –arc→ A' – NL – B –arc→ B' – NR – C –arc→ C' – NU – A. It is a pinwheel, not a circle and not a star.
- Star outline: A (400,277) A' NL B (400,623) B' NR C (700,450) C' NU.
- 12 small triangles, side 2: 6 around O (O + neighboring notches) + 6 tips (corner + its two notches).
- One star wedge = kite O A' NL B (two halves of tips + two halves of inner triangles = 2 small triangles).
- Fin on side AB: A –arc→ A' – NL – A. Pieces: slice OAA' minus right triangle O A M (right angle at M; OM = √3, AM = 3) plus tip triangle A' M NL
  (right angle at M, A'M = √3, M–NL = 1).
- Reach of the triangle in direction θ of the left wedge (150–210°) after a turn of t degrees: √3 / cos(θ − 150° − t). Valid for t 0–60; smallest at t = θ − 150.
- Any turning animation is a rigid rotation about O of 0→60°, never a scale or a tween of corner positions.
- Colors: start triangle green #0cc281, end triangle purple #7b61ff, slices amber fill, star wedges light purple, swept paint pale green. Red #ef4343 only on traps.
- Labels ≥ 48 px (A at top, O just right of the center with a dot; label corners only when the voice needs them). Stage above y = 860: B' at y 796, so put nothing below it.

## Never show X before line Y
- The finished swept outline (pinwheel) and the arcs: not in intro, question, asked or try1. Turn the triangle there WITHOUT leaving a trail; show only a dotted start outline,
  the moving triangle and a "?" (asked L0 may paint a trail for the first ~15° of the turn only). First arc: sol1-slices L0. Full region: sol1-answer.
- "less / more" verdict: sol1-guess L2. 18√3: sol1-guess L0.
- 2√3 as a distance: sol1-corner L3. 12π and 6π: sol1-slices L2, L3. Star: sol1-star L0. 12√3: L2, 6√3: L3.
- 6√3 + 6π highlighted: sol1-answer (plain choice text in the question card is fine).
- Fin values: 2π sol2-fin L0, 3√3/2 L2, √3/2 L3, 2π − √3 sol2-total L0. Variant numbers only on their variant-answer line.

## Scenes
- **intro** (figure from frame 0): start triangle, dot at O; L0 it turns 60° with a curved arrow; L1 two chips "MORE than double" / "LESS than double" + "?".
- **question**: prompt card (KaTeX) + smaller figure with side label 6, a 60° arc arrow; L2–L4 choices A–E light up as read; L5 name line.
- **asked**: L0 brush the first ~15° of paint, then fade it; L1 highlight 6, 60°, O in turn, "painted area = ?".
- **try1**: PauseCard, Countdown 5, question visible.
- **sol1-corner**: L0 dashed O–A with "?"; L1 segment to the middle of side AB (M), shade right triangle O A M, right-angle mark at M, 30° at A, 60° at O;
  L2 "3" on AM (row "6 ÷ 2 = 3"), "√3" on OM (row "3 ÷ √3 = √3"); L3 "2√3" on OA, then the same length dashed to B and C.
- **sol1-slices**: L0 triangle turns; segment O–A paints slice A→A'; L1 the full circle dashed, triangle turning inside it, corners on it; L2 row "π(2√3)² = 12π";
  L3 all three slices, a "60° × 3 = 180°" row, then "½ × 12π = 6π".
- **sol1-gaps**: L0 the three open wedges glow with "?"; L1 zoom/dim to the left wedge, ONE ray at direction 170° out to the circle, with a dot at the triangle's reach on that ray;
  L2 turn slowly t 0→60 with the dot driven by the reach formula (falls until t = 20, then grows; right panel: a small live bar of the reach, no numbers), and the middle M of the side marked so it is seen crossing the ray at t = 20;
  L3 freeze both outlines (start green, end purple) in the wedge, the dot at the farther one.
- **sol1-star**: L0 full start + end triangles, star outline thick; L1 tick marks on one side at its thirds (2, 2, 2), then the 12 small triangles appear with a counter 1→12;
  L2 one small triangle "side 2", row "√3/4 × 2² = √3", then "12 × √3 = 12√3"; L3 six rays from O to the tips cut 6 kites, light up the 3 open ones, "12√3 ÷ 2 = 6√3".
- **sol1-answer**: the slices + the three kites join into the pinwheel, rows "6√3 + 6π"; Answer badge "B" (chime at line end). Big beat of the video.
- **sol1-guess**: L0 the start triangle with its 9 small triangles counted, "9√3", "2 × 9√3 = 18√3"; L1 rows "6√3 + 6π ? 18√3" → "6π ? 12√3";
  L2 "π < 2√3" with small "3.14… < 3.46…", chip "LESS" turns green.
- **sol2-start**: L0 clean start triangle; L1 "9√3" on it, three fins fill amber one by one around it.
- **sol2-fin** (enlarge the upper-left part ~1.6×, keep O, A, A', M, NL in frame): L0 slice O A A', "6π ÷ 3 = 2π"; L1 triangle O A M shaded; inset: big triangle cut into 6 equal right triangles by
  lines from O to corners and side middles; L2 row "9√3 ÷ 6 = 3√3/2", piece turns grey with "−"; L3 tip A' M NL pops in with "+ √3/2" (inset: small tip triangle of the star cut in half by line O–A').
- **sol2-total**: L0 rows "2π − 3√3/2 + √3/2 = 2π − √3", then "× 3 = 6π − 3√3"; L1 "9√3 + 6π − 3√3 = 6√3 + 6π" + full pinwheel; L2 tip card "Know the start? Add the new pieces."
- **traps** (red cards, sums shown): L0–1 "D: 12π ✗" circle filled red, the three open wedge gaps between circle and star hatched, "3 × 60° = 180°, not 360°";
  L2–3 "C: 9√3 + 6π ✗" triangle over the three slices, the overlap (three right triangles like O A M) darker with "×2" (don't claim that removing the overlap alone gives the answer: the tips are missing too);
  L4 "A: 9√3 + 2π ✗" with one slice drawn, two ghosted; L5–6 "E: 12√3 + 6π ✗" star + slices, row "≈ 39.6 > 12π ≈ 37.7".
- **variant**: new figure, circle radius 6 drawn, triangle inside (corners at 90°, 210°, 330°), label "6" on a radius, NO side label. px radius ≈ 330.
- **try2**: PauseCard, Countdown 5, variant visible.
- **variant-answer**: L0 "π × 6² = 36π", slices, "18π"; L1 height through O split "6" (corner to O) + "3" (O to side, half of 6: 30-60-90), then "9 ÷ √3 = 3√3" for half the side and "side = 6√3";
  L2 "½ × 6√3 × 9 = 27√3", "27√3 ÷ 9 = 3√3"; L3 three kites, "6 × 3√3 = 18√3"; L4 Answer "18√3 + 18π" (chime).
- **recap**: L0 six wedge rays over the pinwheel; L1 slices glow on "slice", star wedges glow on "start and end"; L2 SignOff.

## Thumb
ThumbFrame, chip "AMC 10 Practice", hook **"A Full Circle?"** (96 px, "Circle?" in red). Figure big on the right: solid green start triangle with "6" on one side, a faint purple end triangle,
a dashed red full circle around them and a thick curved arrow "60°". No filled pinwheel, no slices, no area values, no choices.
