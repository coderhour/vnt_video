# Builder brief: 2026-12-25-hexagon-rolls-six-times

Question `amc_practice_amc10_geometry_template:c2-009` (AMC 10, level 4). **Answer: (8 + 4√3)π/3 = choice C** (≈ 15.63).

Prompt: Regular hexagon \(ABCDEF\) has side length \(2\) and stands on a line with side \(AB\) on the line and \(A\) to the left of \(B\). It rolls to the right along the line without slipping, turning about the right end of the side that is on the line each time, until it has rolled six times and stands on the line in the same way again. What is the length of the path that point \(A\) travels?

Choices: A (8+2√3)π/3, B (6+4√3)π/3, C (8+4√3)π/3, D (10+4√3)π/3, E (12+4√3)π/3.
Core trick: each roll turns the hexagon 60° about a vertex, so A's path is arcs of (π/3) × distance from A to the pivot: 2, 2√3, 4, 2√3, 2, 0.
Variant: square, side 4, rolls four times, follow bottom left corner P → **(4 + 2√2)π** (≈ 21.45).
`verify.py` really rolls both shapes (no formula) and checks every number and the figure table. 59 lines (0-based per scene below); `caption_digits` + `captions` set.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the tts.py chapter lines.
Hook pattern: **surprise** (six rolls, five moves), paid off at sol1-rest L3. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Nearest video: `2026-11-01-rolling-square` (square around a square, mixed quarter and half turns, variant = its center). Different figure, distances and second solution: not a duplicate.

## Title + thumb hook (5 pairs)
1. **"Hexagon Rolls 6 Times: How Far Does A Go? | AMC 10 Geometry" + "Count the Arcs!"** (chosen)
2. "6 Rolls, Only 5 Moves? | AMC 10 Rolling Hexagon" + "Which One Is Zero?"
3. "Follow One Corner of a Rolling Hexagon | AMC 10 Geometry" + "How Far?"
4. "A Hexagon Tumbles: Trace Corner A | AMC 10 Arc Length" + "Not a Straight Path!"
5. "Rolling Hexagon Path Length | AMC 10 Geometry" + "5 Arcs or 6?"
Pair 1 beats 2: it states the whole puzzle and has the search words (hexagon, rolls), and pair 2's thumb points straight at trap D.

## Colors
Hexagon outline green #0cc281 with a pale fill. Corner A, its dot and its path: purple #7b61ff (the voice says "the purple one"). Pivot dot + its distance line to A: amber.
Red only on trap cards. Text and labels ≥ 48 px.

## Figures (math coords, y up, line = y 0)
**WIDE stage** (all six rolls): px = (190 + 110x, 760 − 110y). Hexagon spans x −1…15 → px 80…1840. Top of the path y = 4 → py 320. Equation rows go in y 130–300.
Vertex labels only on the hexagon that is live now. Pivot letters go under the line (y ≈ 800).
| after roll | pivot used, px | distance to A | A, math | A, px | arc about the pivot (math angle, clockwise) |
|---|---|---|---|---|---|
| start | – | – | (0, 0) | (190,760) | – |
| 1 | B (410,760) | 2 | (1, √3) | (300,569) | 180° → 120° |
| 2 | C (630,760) | 2√3 | (4, 2√3) | (630,379) | 150° → 90° |
| 3 | D (850,760) | 4 | (8, 2√3) | (1070,379) | 120° → 60° |
| 4 | E (1070,760) | 2√3 | (11, √3) | (1400,569) | 90° → 30° |
| 5 | F (1290,760) | 2 | (12, 0) | (1510,760) | 60° → 0° |
| 6 | A (1510,760) | 0 | (12, 0) | (1510,760) | none |
Start hexagon px: A (190,760) B (410,760) C (520,569) D (410,379) E (190,379) F (80,569).

**CLOSE-UP** (upright, not rolled): px = (250 + 130x, 740 − 130y). A (250,740) B (510,740) C (640,515) D (510,290) E (250,290) F (120,515), center O (380,515),
midpoint of AC: M (445,627). After roll 1 it reaches px 900. Right panel x 980–1880.
**STICK**: 48 px per unit, length 8 + 4√3 ≈ 14.93 units = 717 px. Fixed end (1100,780), tip starts at (383,780) and ends at (742,159). Clockwise, 60°. Panel x 1180–1880.
**VARIANT** (square, side 4): px = (160 + 80x, 760 − 80y). Start square x 0…4. Pivots x = 4, 8, 12, 16 on the line.
P: (160,760) → (480,440) → (1120,440) → (1440,760) → stays. Arcs of radius 4, 4√2, 4, each 90°: 180→90, 135→45, 90→0. Top y = 4√2 → py 307. End square x 16…20 → px 1440…1760.

Every roll is a rigid clockwise rotation about its pivot (0 → 60°, or 0 → 90°). Never slide the shape, never tween corner positions.

## Never show X before line Y
- A's trail (any arc): not in intro, question, asked or try1. Roll the hexagon with the A dot only. First arc: sol1-turn L0. Whole path at once: sol1-sum L0.
- 60°: sol1-turn L2. π/3 outside the choices: sol1-arc L1. 2√3 as a distance: sol1-roll2 L4. 4: sol1-roll3 L1. Zero: sol1-rest L2.
- No numeric length readout or running total while it rolls. (8 + 4√3)π/3 highlighted: sol1-sum L1 (plain choice text before that is fine).
- Variant: no arcs, 90°, 4√2 or zero before their variant-answer line.

## Scenes
- **intro** (WIDE, hexagon on the line from frame 0, purple A dot): L0 it rolls all six times, quickly, with two counters "rolls 1…6" and "A moves 1…5"; during roll 6 the A dot pulses in place. L1 "How far?" over the figure.
- **question**: prompt card (KaTeX) + small start hexagon with labels A–F and side "2". L1 one slow roll with the pivot dot (no trail), L2 the end position ghosted at the right with "after 6 rolls".
  L3–L5 choices A–E light up as read; keep the common "× π/3" visible. L6 name line.
- **asked** (WIDE): L0 A pulses purple; L1 amber dot on B with the tag "pivot", hexagon tips a little; L2 B stays still while the rest tilts, "total distance of A = ?".
- **try1**: PauseCard, Countdown 5, question visible.
- **sol1-turn** (CLOSE-UP): L0 roll 1 with A's first arc drawn (radius A–B); L1 back to start, 120° mark at B inside the hexagon (between BA and BC);
  L2 the line runs on past B: 180° = 120° + 60°, 60° wedge between BC and the line on the right, row "180° − 120° = 60°"; L3 side BC drops through the wedge onto the line, tag "every roll: 60°".
- **sol1-arc** (figure as at the end of roll 1): L0 rows "60° = 1/6 of a circle", "circle = 2πr"; L1 "arc = 2πr ÷ 6 = r × π/3", r marked on the amber line; L2 A–B glows "2", row "roll 1: 2 × π/3".
  Start a running table "roll | pivot | distance" that stays through sol1-sum (table px x 1200–1880 in close-ups, a strip at y 130–300 in WIDE).
- **sol1-roll2**: L0 WIDE, roll 2 with its arc, amber line A–C with "?"; L1 CLOSE-UP upright hexagon (tag "same hexagon, standing still"), triangle ABC shaded, "2", "2", 120° at B;
  L2 cut B–M, right angle at M, 60° at B in each half, 30° at A and C, hypotenuse 2; L3 "1" on BM, "√3" on AM; L4 AM + MC = "2√3" on AC, row "roll 2: 2√3 × π/3".
- **sol1-roll3**: L0 WIDE, roll 3 with its arc, amber line A–D; L1 CLOSE-UP, six triangles around O appear, "2" on AO and on OD, then "4"; table row "roll 3: 4".
- **sol1-rest**: L0 CLOSE-UP, long diagonal A–D dashed as the fold line, the F–E half flips onto the B–C half, F lands on B and E on C; L1 WIDE, rolls 4 and 5 with their arcs, rows "2√3" and "2";
  L2 roll 6: hexagon turns about A, A dot pulses, row "roll 6: 0"; L3 the five arcs count 1–5 (callback to the hook).
- **sol1-sum** (WIDE, full path glowing): L0 "2 + 4 + 2 = 8", "2√3 + 2√3 = 4√3"; L1 "(8 + 4√3) × π/3", Answer badge C, chime at the END of the line. Big beat of the video.
- **sol2-fan** (CLOSE-UP): L0 clean hexagon with a crossed-out roll arrow; L1 lines A→B, A→C, A→D, A→E, A→F grow one at a time; L2 each lights up with its length, in that order. Labels beside the lines, not on the crossing at A.
- **sol2-stick** (STICK): L0 the five lines slide out of the fan and join end to end, order 2, 2√3, 4, 2√3, 2, joints marked; L1 "8 + 4√3" under it, then the 60° swing;
  L2 the tip's arc traced, "(8 + 4√3) × π/3", check mark; L3 tip card "Same angle every time? Add the distances first."
- **traps** (red cards, the row of six distances with the wrong part marked):
  L0 A: "2 + 2√3 + 4 + 2 = 8 + 2√3", the missing 2√3 as a dashed gap; L1 B: "2√3 + 4 + 2√3 + 2 = 6 + 4√3", a missing 2 dashed; L2 pivot checklist B C D E F A, six ticks;
  L3 D: "2 + 2√3 + 4 + 2√3 + 2 + 2 = 10 + 4√3", last 2 in red; L4 that 2 becomes 0, hexagon turning about A;
  L5 E: "2 + 2√3 + 4 + 4 + 2√3 + 2 = 12 + 4√3", second 4 in red; L6 CLOSE-UP inset with only A–D lit.
- **variant** (VARIANT stage): L0 square, side "4", purple P at the bottom left; L1 one roll without a trail, "× 4"; L2 "path of P = ?".
- **try2**: PauseCard, Countdown 5, variant visible.
- **variant-answer**: L0 "180° − 90° = 90°" wedge at the first pivot, first roll; L1 "2πr ÷ 4 = r × π/2"; L2 rolls 1–3 with arcs, "4", "4√2" (small "4² + 4² = 32, √32 = 4√2"), "4";
  L3 roll 4, P pulses, "0"; L4 "4 + 4√2 + 4 + 0 = 8 + 4√2", "(8 + 4√2) × π/2", Answer "(4 + 2√2)π" (chime at the line end).
- **recap** (WIDE path): L0 the hexagon rolls once more along its trail; L1 three chips "turn", "distance to each pivot", "add the arcs"; L2 SignOff.

## Thumb
ThumbFrame, chip "AMC 10 Practice", hook **"Count the Arcs!"** (96 px, "Arcs" in purple). Figure, big: green hexagon on a thick line with a large purple dot "A" at the bottom left, one pale rolled
ghost to its right (after roll 1), a thick curved arrow for the roll and only ONE purple dashed arc (A about B) ending in "?". No distances, no full path, no choices.
