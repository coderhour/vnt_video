# Build brief: 2026-11-29-polygon-angle-ratio

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-133` (difficulty 5). Answer **42** (choice D,
index 3). Variant (ratio 2 : 3) answer **20**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (two caption overrides in `captions`). Line numbers below are 1-based within
each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "The interior angles of two regular polygons are in the ratio \(3:4\). What is
the greatest number of sides the polygon with the larger angle can have?"
Choices (in this order, lettered A–E): (A) 10, (B) 18, (C) 24, (D) 42, (E) 48.

Hook pattern: **surprise / claim** ("A square's corner is three quarters of a hexagon's. What's the biggest pair like
that?"). Not trap-first (the bank's trap 48 sits next to the answer 42). It names no method and rules out no choice
(the square–hexagon pair has 6 sides, not a choice).

Related video (not the same problem): `2026-11-15-polygons-around-point` (c1-131: triangle + two polygons around a point,
also features a 7-gon and 42-gon and a factor trick). Keep this one's visuals distinct: corner/turn wedges and a table,
not polygons around a point.

## Global rules
- **Full question card AND the 5-choice row on screen by ~8 s** (the intro is one line, ~5 s; bring both in at the start of
  `question` L1, "Hi, I'm Vantee.", and highlight on L2–L4).
- Never show 42, "7 sides" as a result, `60/7`, `1200/7`, the factored equation, or a ✓ on choice D before sol1-seven L5.
  sol1-seven L4 (the lead-in) shows only the question row `360 ÷ 60/7 = ?`; the `= 42` and the ✓ come on L5.
- Never show the variant answer 20, "pentagon" as the variant pick, 162 or the turn 18 before variant-answer L3/L4.
  The variant and try2 cards show only the variant question (no choices). `20` appears only on variant-answer L4.
- Pre-pause scenes (intro, question, asked, try1) must not show any polygon with 7, 10, 18, 24, 42 or 48 sides, nor the
  numbers 135, 180, 8 (octagon), or any table. Only the square and the hexagon (90°, 120°) and the choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Angles: "corner" = interior angle (draw as a green `#0cc281` arc inside the polygon); "turn" = exterior angle (draw as
  a purple `#7b61ff` arc outside, between the extended side and the next side). Use these two colours consistently.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions (`\dfrac{900}{7}`).
- Answer reveals (sol1-seven L5, variant-answer L4): chime at the END of the line; strong motion beat.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- No figures here use lengths, so the off-scale rule has nothing to measure; just draw every polygon regular and exact
  (they're about angles, and the angles must look right).

## TTS notes
- sol2 uses the letters a and b mid-line ("number of sides a, and the big one's b", "eight over a"). If `--check` hears
  "a" as the article and drops it or merges it, reword minimally (e.g. "call it a, the letter a") and list it.
- "nine hundred over seven", "twelve hundred over seven", "sixty over seven" must keep "over seven".

## Shared visuals
- **Corner + turn wedge**: at one vertex of a regular polygon, extend one side as a dashed line; green arc = corner,
  purple arc = turn; a small "180" bracket spanning both on the straight line (only once 180 is said).
- **Table** (sol1-table onward), columns: `small polygon | corner | × 4/3 = big corner | big turn | 360 ÷ turn`.
  Rows for 3, 4, 5, 6, 7 sides (each with a small regular-polygon icon). Fill a row exactly on its line.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a square (center (620, 430), side 260) and a regular hexagon (center (1240, 430), circumradius 170, flat top),
each with its green corner arc at one vertex (NO degree labels: 90/120 aren't said until sol1-turn L3), and between
them a `¾` chip that pops on "three quarters". Numbers on screen: ¾ only. A "?" polygon outline (a faint 16-gon, circumradius 150, at (1650, 430))
fades in on "What's the biggest pair". No choices yet.

### question, 4 lines
Figures (square, hexagon; drop the 16-gon) shrink to a top strip (scale 0.5, y ≈ 150). Prompt card + choice row appear on L1 (by ~6 s).
- L2: highlight "regular polygons" and "ratio 3:4". Numbers: 3, 4.
- L3: highlight "greatest number of sides" and "the larger angle".
- L4: the five choice chips pulse one by one as said: 10, 18, 24, 42, 48 (with letters A–E).

### asked, 2 lines
- L1: on the strip's square and hexagon, tick marks on equal sides and the green corner arcs pulse. Pill "interior angle =
  corner inside".
- L2: two bars: a 3-block bar labelled "small corner" and a 4-block bar labelled "big corner" (blocks equal width).
  Pill "goal: most sides for the 4-part polygon". Numbers: 3, 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-turn (chapter "Solution 1: corners and turns"), 3 lines
- L1: a regular pentagon (center (700, 470), circumradius 200); a small arrow walks around it, turning at each vertex
  (purple turn arcs appear one by one), then the five purple arcs fly to a center point and form a full circle labelled
  `360°`. Numbers: 360. (No pentagon numbers yet; the pentagon is unlabeled.)
- L2: row `turn = 360/n`; at one vertex the corner + turn wedge with the dashed extension, "straight line" label
  (no 180 yet). Numbers: 360, n.
- L3: square and hexagon side by side, each wedge labelled: square `turn 90°, corner 90°`, hexagon `turn 60°, corner 120°`,
  then the chip `90 : 120 = 3 : 4` (ties back to the hook). Numbers: 90, 60, 120, 3, 4.

### sol1-limit, 3 lines
- L1: row `small corner = 3/4 × big corner`; a protractor-style half circle shows the big corner arc growing toward a
  flat line, stopping short; label `big corner < 180°`. Numbers: 3/4 (said "three quarters"), 180.
- L2: row `3/4 × 180 = 135`; a regular octagon icon with its corner labelled `135°`. Numbers: 3/4, 180, 135.
- L3: row `small polygon: fewer than 8 sides`; five icons (triangle … heptagon) labelled 3, 4, 5, 6, 7 line up as the
  table's first column. Numbers: 8, 3, 7 (the 4/5/6 icon labels are acceptable as "three up to seven").

### sol1-table, 5 lines
Table on the stage (see Shared visuals), header on L1. Each row fills on its line:
- L1: header only. Numbers: 4/3.
- L2: triangle: `60 | 80 | 100 | 360 ÷ 100` → red ✗ "not whole". Numbers: 60, 80, 100, 360.
- L3: square: `90 | 120 | 60 | 6` → green; small hexagon icon. Numbers: 90, 120, 60, 6.
- L4: pentagon: `108 | 144 | 36 | 10`. Numbers: 108, 144, 36, 10.
- L5: hexagon: `120 | 160 | 20 | 18`. Numbers: 120, 160, 20, 18.

### sol1-seven, 6 lines
- L1: arrows down the table: corner column ↑, turn column ↓, sides column ↑; the heptagon row (7) highlights, empty.
  Numbers: 7.
- L2: heptagon row corner cell: `180 − 360/7 = 900/7`. Numbers: 180, 360, 7, 900.
- L3: big corner cell `4/3 × 900/7 = 1200/7`, then turn cell `180 − 1200/7 = 60/7`. Numbers: 4/3, 1200, 7, 180, 60.
- L4: sides cell shows `360 ÷ 60/7 = ?` (no answer). Numbers: 360, 60, 7.
- L5: `?` → **42** (green, big pop); choice D chip turns green with ✓. Chime at line end. Numbers: 42.
- L6: working row `360 ÷ 60 = 6`, `6 × 7 = 42`; "Choice D" label. Numbers: 360, 60, 6, 7, 42.

### sol2 (chapter "Solution 2: the factor trick"), 7 lines
Equation rows stacked on the right half; small and big polygon icons labelled `a sides` / `b sides` on the left.
- L1: the two icons with `a` and `b` (purple italic letters). 
- L2: row `4(180 − 360/a) = 3(180 − 360/b)`. Numbers: 180, 360, 4, 3.
- L3: row `4 − 8/a = 3 − 6/b` then `1 = 8/a − 6/b`. Numbers: 180 (the divisor, as a small "÷ 180" tag), 1, 8, 6.
- L4: rows `ab = 8b − 6a`, `8b − ab − 6a = 0`, then `+ 48` on both sides (tag "+ 48"). Numbers: 48.
- L5: big row `(8 − a)(b + 6) = 48` (aha beat). Numbers: 8, 6, 48.
- L6: factor row `1 × 48`: `8 − a = 1 → a = 7`, `b + 6 = 48 → b = 42` (42 green). Numbers: 48, 7, 6, 42.
- L7: a factor table appears under it: `1 × 48 → b = 42`, `2 × 24 → b = 18` (rows for 3 × 16 and 4 × 12 appear faded with
  "…" only, no numbers in them; "and more"). Numbers: 1, 48, 2, 24 (the b = 42 / 18 cells may show: 42 and 18 were said
  earlier — keep them as faded known results).

### traps (chapter "Common traps"), 5 lines
Trap cards on the choice chips, one at a time; red for the wrong value.
- L1: chip 48 (E): card `b + 6 = 48 → b = 42`, with "48 = b + 6, not b" in red. Numbers: 48, 6.
- L2: chip 24 (C): card `2 × 24 → b + 6 = 24 → b = 18`, "24 = b + 6, not b". Numbers: 24, 2, 6 (18 known).
- L3: chips 18 (B) and 10 (A): hexagon → 18, pentagon → 10 (table rows flash). Numbers: 18, 10.
- L4: those two chips get a "stopped too early" tag; the heptagon row → 42 glows. Numbers: 7.
- L5: octagon icon: `4/3 × 135 = 180` → flat line drawn, red ✗ "not a polygon". Numbers: 180 (135 and 4/3 shown were
  said earlier in sol1-limit; OK as a recall).

### variant (chapter "Your turn: a 2 to 3 ratio"), 2 lines
Card with the variant question: "The interior angles of two regular polygons are in the ratio 2 : 3. What is the greatest
number of sides the polygon with the larger angle can have?" No choices. Numbers: 2, 3.

### try2 (pause, hold 5)
Same pause card with the variant question.

### variant-answer (chapter "2 to 3 ratio: the answer"), 4 lines
- L1: row `2/3 × 180 = 120` + hexagon icon `120°`: "small corner < 120". Numbers: 2/3, 180, 120.
- L2: pentagon icon, corner `108°`. Numbers: 108.
- L3: rows `3/2 × 108 = 162`, `turn = 180 − 162 = 18`, then `360 ÷ 18 = ?`. Numbers: 3/2, 108, 162, 18, 360.
  (180 is in the row as working; fine since it was said on L1.)
- L4: `?` → **20** sides, green pop, chime at end. Numbers: 20.

### recap (chapter "Recap"), 3 lines
- L1: the corner + turn wedge with `corner + turn = 180`, arrow "smaller turn → more sides". Numbers: 180.
- L2: row `ratio → whole-number sides → push the small polygon up` (three pills).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Grab a protractor and hunt for more corner pairs. Have a great day!" />`

## Thumbnail (`Thumb`, SKILL §7)
Chip "AMC 8 Practice". Hook (96 px): **"Biggest Partner?"**. Figure: a regular square (left) and a regular hexagon
(middle) with green corner arcs and a `3 : 4` chip between them, then an arrow to a big faint 16-gon with a large "?"
inside (16 sides: not a choice, not 20, not a real 3 : 4 partner, so it leaks nothing). No answer, no choices, no captions.

## Title + thumb options (picked: 1)
1. "Angles in a 3:4 Ratio: Most Sides? | AMC 8 Polygon Angles" + "Biggest Partner?"  ← picked
2. "Interior Angles 3:4: How Many Sides, Max? | AMC 8 Polygon Angles" + "Square… Then?" (64 chars, too long)
3. "Two Polygons, Angles 3:4. How Big? | AMC 8 Geometry" + "Stretch the Corner?"
4. "3:4 Corners: How Big Can It Get? | AMC 8 Polygon Angles" + "Find the Partner"
5. "Which Polygons Have Angles 3:4? | AMC 8 Geometry" + "Greatest Sides?"
Picked 1 over 4: it has "angles", "ratio" and "sides", the words a parent searching "polygon interior angles ratio 3:4"
types; "polygon angles" at the end covers "AMC 8 polygon angles".
