# Build brief: 2026-12-14-small-ball-crate

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-810` (difficulty 5). Answer **4** (choice C,
index 2). Variant (box 27 wide, 24 tall, big radius 12) answer **3**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A box is \(25\) wide and \(18\) tall. A circle with radius \(9\) touches
the left, top and bottom sides. A smaller circle touches the bottom side, the right side and the big circle, as shown.
What is the radius of the smaller circle?"
Choices (in this order, lettered A–E): 2, 3, 4, 6, 7.

Hook pattern: **real-world setup** (one story line, then the question): "Wolf squeezes a ball into the last corner of
his crate. What's its radius?" No size claim, no choice ruled out, no method named.

**Near-twins (keep visuals different, space them when publishing):**
- `2026-12-01-coins-jammed-box`: two equal coins in opposite corners of an 18×16 box. Its Solution 2 was "test the
  choices" with a plain triangle. Here, Solution 1 is a squeeze (gap vs overlap) with the circles visibly separating or
  overlapping. Don't reuse its box-spin or its colours for the triangle.
- `2026-11-29-circle-in-the-gap`: circles of radius 4 and 9 on one line. It expanded `(9+r)² − (9−r)²` as algebra. Here
  the same fact is shown as an **area picture** (a square frame cut into 4 strips, pinwheel style). Don't show the
  expanded algebra.

- `2026-11-11-pythagorean-theorem`: has a radius 4 and 9 touching-circles example with a 5-12-13 triangle. Different
  setup; don't copy its figure style.

## Global rules
- Never show 4 as the answer, a ✓ on choice C, the numbers 12 / 5 / 13 as triangle sides, "144 = 36 × 4", or the
  true-scale figure before sol1-test L6 ("Four!"). The squeeze lines (L1–L5) may show 13, 6, 205, 144 (as 12²), 10, 3,
  109, 225, because they are spoken there.
- Never show the variant answer 3, "9-12-15" or "48 × 3" before variant-answer L4 ("Three!"). The variant and try2
  cards show only the variant question (no choices).
- Shown == said. The numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (none planned).
  Never `\tfrac`. Never chain equations (`16 − 4 = 12 = …`): one equation per row.
- Write the unknown as italic *r* in secondary `#7b61ff` everywhere (figure label, equations). On screen write "36r",
  "48r" (no space), even where the caption shows "36 r".
- Answer reveals (sol1-test L6, variant-answer L4): chime at the END of the line, strong motion beat.
- Traps use error red `#ef4343`, the correct answer success `#21c45d`. "Gap" = red dashed segment between the circles;
  "overlap" = red shaded lens.

## Figure (OFF-SCALE before the reveal, a hard rule)
The bank SVG is exactly to scale (r = 4 reads off the 18 side). Redraw it **wider** so the small circle looks like ~6:
box **30.8 × 18 units**, small circle radius **6.5 units**, still tangent to the bottom, the right side and the big circle
(`verify.py` checks: measured with the 18, the 9 or the 25 as a ruler, the small radius reads 6.5 / 6.5 / 5.3, nearest
choice 6, never 4).
Scale 26 px/unit, box top-left (560, 200):
- Box: x 560 → 1360.7 (800.7 px wide), y 200 → 668 (468 tall). Stroke #333, 4 px.
- Big circle: center (794, 434), radius 234. Stroke #333.
- Small circle: center (1191.7, 499.0), radius 169. Stroke `#0cc281`, pale green fill.
- Labels: "25" under the bottom side (centered, y ≈ 715), "18" right of the right side (x ≈ 1385), "9" on a radius drawn
  from the big center to the left wall. Small radius labelled *r* (purple) once asked mentions it.
- The figure can scale down / slide left (it's 800 px wide) to make room for the equation panel on the right; keep
  proportions.

**True-scale figure** (only from sol1-test L6 on): animate the morph on "Four!" (box width shrinks, small circle shrinks
into the corner, all tangencies held each frame: interpolate r from 6.5 to 4 and compute W = 9 + r + 6√r). End state at
26 px/unit: box 560→1210 × 200→668, big center (794, 434) r 234, small center (1106, 564) r 104. Small leftmost point
x = 17 units (px 1002) sits left of the line x = 18 (px 1028): used in traps L4.

Centers triangle (used from sol1-centers on): big center B, small center S (lower than B), corner point P = (S.x, B.y):
level with B, directly above S. Legs: BP (across, horizontal), PS (up, vertical); hypotenuse BS through the touching
point. Right-angle box at P.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the off-scale figure, big, centered (labels 25, 18, 9 visible; the small circle has a "?" on its radius).
A small crate-wood texture / tag "Wolf's crate" in the top-left is fine; no ball shading needed. Numbers on screen: 25,
18, 9 (the labels; they're read in the next scene within ~3 s). No choices yet.

### question, 5 lines (full card + choice row on screen by ~8 s)
On L1 ("Hi, I'm Vantee.") the figure slides left (scale ~0.75) and the FULL prompt card appears on the right AND the
choice row (A 2, B 3, C 4, D 6, E 7) appears under it at the same time, so both are on screen by ~8 s.
- L2: highlight "25 wide and 18 tall" in the card; the 25 and 18 labels pulse.
- L3: highlight "radius 9 … left, top and bottom"; three small tick marks where the big circle touches those sides.
- L4: highlight the smaller-circle sentence; ticks where the small circle touches bottom, right side and the big circle.
- L5: highlight the question; each choice chip pulses as it's said.

### asked, 2 lines
- L1: a vertical double arrow beside the big circle, top to bottom ("fills top to bottom", 18 = 9 + 9 not written, only
  the arrow). The small circle glows ("in the corner"). No new numbers.
- L2: draw the small radius (center to floor) labelled *r* in purple. Panel row: "Find *r*".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-centers (chapter "Solution 1: connect the centers"), 3 lines
Figure center stage (off-scale), equation panel on the right.
- L1: dots at both centers; the segment BS draws between them, passing through the touching point (a small dot there).
- L2: split BS into two coloured parts: B→touch point "9" (dark), touch point→S "*r*" (purple). Panel row:
  `BS = 9 + r`. Numbers: 9.
- L3: from B: horizontal dimension "9" to the left wall, vertical "9" to the floor. From S: "*r*" to the right wall,
  "*r*" to the floor. Numbers: 9.

### sol1-triangle, 3 lines
- L1: draw P and the legs BP and PS (dashed), right-angle box at P; triangle tinted pale purple. Along the bottom wall
  show the 25 split as 9 | across | *r*. Panel row: `across = 25 − 9 − r`. Numbers: 25, 9.
- L2: row `across = 16 − r`; then label PS and the row `up = 9 − r`. Numbers: 16, 9.
- L3: big row `(16 − r)² + (9 − r)² = (9 + r)²`, each term coloured like its side. Numbers: none new (the squares).

### sol1-test, 8 lines (the squeeze)
Keep the off-scale main figure. For each test, show a schematic: the small circle nudged slightly away from the big
one (r = 3: a red dashed gap along BS) or pushed into it (r = 6: a red overlap lens), staying in its corner. Don't
redraw the box at true width before L6.
- L1: chip "*r* = 3" (choice B chip glows). Sides: across 13, up 6, slanted 12. Numbers: 3, 13, 6, 12.
- L2: rows `13² + 6² = 205` and `12² = 144`. Numbers: 13, 6, 205, 12, 144.
- L3: red dashed gap between the circles; `205 > 144` with tag "gap: too small"; choice B gets a small "too small" tag.
  Numbers: 3.
- L4: chip "*r* = 6" (choice D glows). Sides across 10, up 3, slanted 15; rows `10² + 3² = 109`, `15² = 225`.
  Numbers: 6, 10, 3, 15, 109, 225.
- L5: red lens overlap; `109 < 225`, tag "overlap: too big" on D. Then a bracket over the choice row from B to D with
  only C inside it. Numbers: 6.
- L6: "4!" Choice C turns green ✓, the figure MORPHS to true scale (see Figure). Chime at line end. Numbers: 4.
- L7: triangle sides labelled 12 (across), 5 (up), 13 (slanted). Numbers: 12, 5, 13.
- L8: row `144 + 25 = 169`, then `13² = 169` on its own row (two rows, not chained). Numbers: 144, 25, 169, 13.

### sol2 (chapter "Solution 2: the square shortcut"), 8 lines
True-scale figure small at top-left; the main visual is an area picture on the right.
- L1: row `slanted² − up² = across²`. No numbers.
- L2: a big square labelled side "9 + *r*" (pale purple), and centred inside it a square "9 − *r*" (white).
  Numbers: 9.
- L3: the frame between them splits into 4 congruent strips in a pinwheel, each labelled "9" by "*r*"; they slide out and
  line up; rows `(9 + r)² − (9 − r)² = frame`, `frame = 4 × 9r` and `4 × 9r = 36r` (three rows).
  Numbers: 4, 9, 36.
- L4: row `(16 − r)² = 36r`. Numbers: 16, 36.
- L5: tag on the left side "whole number squared"; arrow to `36r` "perfect square too". Numbers: 36.
- L6: a column `36 × 2 = 72`, `36 × 3 = 108`, `36 × 4 = 144`, `36 × 6 = 216`, `36 × 7 = 252`, one per spoken value.
  Numbers: 36, 2, 3, 4, 6, 7, 72, 108, 144, 216, 252.
- L7: 144 row turns green with `= 12²`; the others grey out. Separate row `16 − 4 = 12`. Numbers: 144, 12, 16, 4.
- L8: a card "Both circles on the same floor? Use the frame." Numbers: none.

### traps (chapter "Common traps"), 5 lines
Choice row across the top; each wrong chip gets its card.
- L1: chip A (2) red; mini figure with a WIDER red gap than the r = 3 one (place r = 2 in the corner). Numbers: 2, 3.
- L2: chip E (7) red; mini figure with a BIGGER red lens than r = 6. Numbers: 7, 6.
- L3: true-scale figure: shade the leftover strip right of the big circle (x 18 → 25 units, px 1028 → 1210) in pale red,
  bracket "25 − 18 = 7". Numbers: 25, 18, 7.
- L4: show the true small circle crossing the strip's left edge (a dashed vertical line at x = 18 units; the circle's left
  part pokes past it, highlighted). No new numbers (don't write 17: it isn't spoken).
- L5: row `across = 16` struck through in red, the correct `16 − r` beside it in green. Numbers: 16.

### variant (chapter "Your turn: a taller crate"), 3 lines
New figure, OFF-SCALE (the variant's answer must not read off it): box 38.9 × 24 units, big radius 12, small radius
drawn at 7.7 units, tangent to the bottom, right and big circle (W = R + r + 2√(Rr); `verify.py` checks the rulers: the
small radius reads 7.7 / 5.3 with the 24 / 27 ruler, never near 3). Scale to fit (~20 px/unit). Labels 27, 24, 12.
- L1: card "Box: 27 wide, 24 tall". Numbers: 27, 24.
- L2: "big circle radius 12". Numbers: 12.
- L3: small circle "?" Numbers: none.

### try2 (pause, hold 5)
Variant card + figure, countdown 5. No choices.

### variant-answer (chapter "The taller crate: the answer"), 5 lines
- L1: rows `across = 27 − 12 − r`, `across = 15 − r`. Numbers: 27, 12, 15.
- L2: frame picture again with sides "12 + *r*" and "12 − *r*": 4 strips "12 by *r*", row `4 × 12r = 48r`, then
  `(15 − r)² = 48r`. Numbers: 4, 12, 48, 15.
- L3: tag "whole *r*? then 48*r* is a perfect square: test the first one, then check". Numbers: 48.
- L4: "3!" big green; figure morphs to true proportions (box 27 × 24, big r 12, small r 3). Chime at line end.
  Numbers: 3.
- L5: rows `15 − 3 = 12`, `12² = 144`, `48 × 3 = 144` (three rows). Numbers: 15, 3, 12, 144, 48.

### recap (chapter "Recap"), 3 lines
- L1: true-scale main figure, centers joined, the line split "9 + *r*". Card "Touching circles: centers are the radii
  added apart". Numbers: 9 only if shown on the line (it's on the figure; fine).
- L2: the right triangle appears with across / up / slanted; card "Pythagoras finishes it".
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Next time two circles squeeze into a box, connect their centers. Happy packing!" />`

## TTS notes
- "r" stays lowercase mid-sentence; no line starts with a bare letter. If `--check` hears "are" for r and the line breaks,
  reword minimally ("the radius r") and list it.
- "Pythagoras" must be pronounced fully.
- Sign-off has no hyphen.

## Thumb (SKILL §7)
`Thumb` on `ThumbFrame`: chip "AMC 8 Practice", hook **"Fits Just Right?"** (96 px; the trap isn't the hook here), the
OFF-SCALE figure big (box, big circle r 9, small circle with a purple "?" radius, labels 25 and 18). Never 4, no choice
row, no captions.

## Title + thumb pairs (pick: #1)
1. "Circle Squeezed in a 25×18 Box: Radius? | AMC 8 Geometry" (56) / thumb "Fits Just Right?"  ← picked
2. "Ball in the Crate's Last Corner: Radius? | AMC 8 Geometry" (57) / "25 × 18. Find r!"
3. "Radius 9, Then a Tiny Corner Circle: r? | AMC 8 Geometry" (56) / "How Small?"
4. "How Big Is the Circle in the Corner? | AMC 8 Geometry" (53) / "Squeeze It In?"
5. "25×18 Box, Two Touching Circles: Find r | AMC 8 Geometry" (56) / "Corner Circle?"
#1 beats #2: it carries the problem's numbers and "Box" (what a parent searches: "circle in a box radius"), while "crate"
only exists in the hook story. Queries: "AMC 8 circle in rectangle radius", "two touching circles in a box",
"tangent circles Pythagorean theorem": circle / box / radius / touching / Pythagorean are in the title or description
lines 1–3.
