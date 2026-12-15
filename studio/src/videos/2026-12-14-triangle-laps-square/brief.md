# Build brief: 2026-12-14-triangle-laps-square

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-176` (difficulty 5). Answer **3** (second choice,
index 1). Variant (a square rolls clockwise around an equilateral triangle, same side) answer **4**.
`narration.json` (48 lines) and `verify.py` are the contract (verify.py simulates the real rolling with coordinates and checks
every spoken number): don't change maths or meaning; reword only for TTS and list every reworded line. `caption_digits` is on.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down), stage above y ≈ 860.

**Near-twin: `2026-11-29-triangle-tips-around-square`** (same setup, it asks the total degrees for ONE trip = 840).
Keep visuals different: that video led with an angle-split arrow. Here the hero visual is the **three colored corners**
and a roll counter; the angle split appears only in Solution 2, drawn smaller and in a different layout (side panel).

Bank prompt (verbatim on the question card): "An equilateral triangle and a square have the same side length. The triangle
starts on top of the square, with one side on the square's top side. It rolls clockwise around the outside of the square,
each time turning about a corner of the square until one of its sides lies flat on the next side of the square. How many
full trips around the square does it make before every corner of the triangle is back where it started?"
Choices (in this order): 2, 3, 4, 6, 12.

Hook pattern: **surprise claim** ("After one full trip around the square, Pilar's triangle isn't back home yet!"). It only rules
out 1, which isn't a choice; no method named, no size claim. Pilar appears only in the intro (no avatar needed; a small name
tag "Pilar's triangle" is fine).

## Letter rule
Choices are lettered A–E on screen as usual, but the narration never says "choice B" etc. The triangle's corners are named
by COLOR, never by letter (no A/B/C labels on the figure).

## Colors
- Triangle corners (filled dots r≈16 on the vertices + a matching wedge tint inside each corner):
  **green `#0cc281`** = starts top-left, **purple `#7b61ff`** = starts top-right, **orange `#f59e0b`** = starts as the apex.
- Square: stroke `#333333`, fill pale grey `#f1f3f5`. Triangle: stroke `#333333`, fill white with 10% grey.
- Error `#ef4343` for traps, success `#21c45d` for correct.

## Figure coordinates (shared)
Square side 240, centered at (960, 470): TL (840,350), TR (1080,350), BR (1080,590), BL (840,590).
Start triangle: green (840,350), purple (1080,350), orange apex (960,142.2) (height 240·√3/2 ≈ 207.8).
One roll = rotate the whole triangle **210° clockwise on screen** about the current pivot corner of the square, eased
(the rolling motion itself is a real, valid motion; no teleporting). After each roll a side lies flat on the next square side.
Roll sequence (pivot → corner that lands on the next square corner), verified in verify.py:
1. pivot purple @TR → orange lands on BR; 2. pivot orange @BR → green lands on BL; 3. pivot green @BL → purple lands on TL;
4. pivot purple @TL → orange lands on TR (end of trip 1: top side = purple left, orange right, green apex).
Trip 2 ends with orange @TL, green @TR; trip 3 ends with green @TL, purple @TR = home.
Leave a faint ghost (15% opacity) of each landed position; show a small "start" dashed outline of the starting triangle with
colored ghost dots so "home" is checkable. Triangle outside positions reach x 632–1288, y 142–798: fits.
**No lengths are labelled anywhere** (none matter), so there is no to-scale concern. The figure is exact.

## Global rules
- Never show **3** as an answer, "3 trips", "12 rolls", a ✓ on the 3 chip, before **sol1-pattern L6** ("Three!").
- Before the pause (intro, question, asked, try1): no rolling animation past the first trip, no roll counter, no 210/840/120,
  no "×3 / ×4" patterns. The intro may show ONE trip (it is the claim itself), but no counter and no numbers.
- Variant: never show 4 (as answer), 630, 270, 540, 810, 1080 before variant-answer; variant/try2 cards show only the
  variant question (no choices). Variant answer **4** first appears on variant-answer L5 ("Four!").
- Shown == said: numbers that appear per line = numbers spoken on that line; nothing else new.
- Reveal lines get their own line: sol1-pattern L6 "Three!" and variant-answer L5 "Four!": chime + success pulse at the END of the line.
- Numbers ≥ 48 px, KaTeX ≥ 56 px, `\dfrac` only (never `\tfrac`), no chained equations (one `=` per row).
- Full question card AND the choice row must be on screen by ~8 s: bring both in at the start of the `question` scene.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: square + triangle on top, big (scale 1.15 about the figure center), corners already colored. Name tag "Pilar's
triangle" near the triangle. During the line: the triangle rolls ONE trip (4 rolls, fast, ~0.9 s each), lands on top;
the dashed start outline shows purple/orange in the wrong spots; a red-outlined pill "Not home yet!" pops at the end.
No numbers on screen.

### question, 5 lines
Figure shrinks to the left (scale 0.75, center ≈ (480,500)), triangle reset to start. Prompt card on the right (x 900–1860)
appears on L1 together with the choice row (2, 3, 4, 6, 12) under it.
- L2: highlight "same side length"; tick marks on one square side and one triangle side.
- L3: highlight "rolls clockwise … turning about a corner": a curved clockwise arrow around the square; demo the FIRST roll
  only (purple pivot), then reset.
- L4: highlight "full trips" and "every corner … back where it started".
- L5: choice chips pulse in order as said.

### asked, 2 lines
- L1: the three corner dots grow and get color words beside them: "green", "purple", "orange"; green's spot TL and purple's TR
  get small "start" rings.
- L2: a "home" checklist chip: "every color in its start spot" + "end of a whole trip" (trip = back on the top side).

### try1 (pause, hold 5)
`<PauseCard>` with `<Countdown seconds={5}>`; prompt card + choices still visible.

### sol1-roll (chapter "Solution 1: follow the colors"), 5 lines
Figure center stage (scale 1.1). Roll counter chip top-right "rolls: 0" counting up with each roll (numbers on screen = 1–4:
they are not spoken; show the counter as dots, 4 empty circles filling, instead of digits, to keep shown == said).
Each square corner gets a small badge showing the color that landed there (a colored dot outside the corner).
- L1: badges area appears; green badge at TL (start), purple at TR.
- L2: roll 1 (pivot purple, orange lands BR). Orange badge at BR.
- L3: roll 2 (green lands BL), roll 3 (purple lands TL). Badges update.
- L4: roll 4 (orange lands TR). "1 trip" chip appears (the word "one" is spoken; show "1 trip").
- L5: zoom the top side: purple left, orange right vs. dashed start (green, purple). Red "Not home!" stamp.

### sol1-pattern, 7 lines
Right panel: a horizontal strip of roll slots (squares) labelled with color dots, and under it the square-corner names.
- L1: strip fills: green, purple, orange, green, purple, orange, … (6 dots + "…"). No numbers.
- L2: bracket every 3 colors labelled "3"; a second row of corner labels TL TR BR BL TL … bracketed every "4".
- L3: text row "home: rolls = multiple of 3 and of 4". Numbers: 3, 4.
- L4: chips 4, 8, 12 (trip ends) appear; 4 and 8 get a grey ✗ "not × 3", 12 gets a purple ring. Numbers: 4, 8, 12, 3.
- L5: row `12 ÷ 4 = ?` (no answer yet). Numbers: 12, 4.
- L6: `= 3` lands, "3 trips" in success green, chime; the 3 chip in the choice row (small, bottom) gets ✓.
- L7: figure fast-forwards trips 2 and 3 (8 rolls, quick): after trip 2 freeze briefly with orange top-left badge; after trip 3
  green sits top-left, dashed start outline lights up green ✓. Numbers: 2, 3 ("trip 2", "trip 3" labels).

### sol2 (chapter "Solution 2: count the turning"), 10 lines
Layout differs from the near-twin: figure left (scale 0.8), a ZOOMED corner panel on the right (the TR corner, 3× zoom).
A white arrow painted along the triangle's base (from green toward purple).
- L1: arrow appears on the triangle.
- L2: zoom panel: full circle around the corner point, "360°".
- L3: square wedge 90° (grey) and triangle wedge 60° (triangle tint) fill in. Numbers: 90, 60.
- L4: the open wedge sweeps (purple tint) with row `360 − 90 − 60 = 210°`. Numbers: 360, 90, 60, 210.
- L5: row `4 × 210 = 840°`; left figure does one quick trip while a dial counts. Numbers: 4, 210, 840.
- L6: row `840 = 720 + 120` and two full-turn icons + a 120° wedge. Numbers: 840, 720, 120 (say "two full spins": show "2 spins").
- L7: the triangle turns 120° about its own center in place (ghost before/after): same outline, colors shifted one place
  (arrows from each color to its new spot).
- L8: a turn dial fills 120 → 240 → 360 with "trip 1 / trip 2 / trip 3" ticks; at 360 a full-ring flash. Numbers: 120, 240, 360, 3.
- L9–L10: "When to use it" card: "angles easy → turn for one trip → wait for a full turn".

### traps (chapter "Common traps"), 6 lines
One card per wrong choice, red header chip with the value, the figure small on the left reusing the roll animation.
- L1: **12**: 12 roll dots grouped into 3 groups of 4 (`12 ÷ 4 = 3`). Numbers: 12, 4, 3.
- L2: **4**: the 4 square corners light up; one trip animates and ends "not home" (purple/orange swapped). Numbers: 4.
- L3–L4: **2**: "2 spins" (two full-turn icons, 720°) vs "trips"; the leftover 120° wedge and the one-place color shift. Numbers: 2, 120 (show "1 trip", "1 place").
- L5–L6: **6**: `3 × 2 = 6` in red; then a timeline of trips 1–6 with "home" flags at 3 and 6 (first home = 3). Numbers: 3, 2, 6.

### variant (chapter "Your turn: a square around a triangle"), 2 lines
Equilateral triangle, side 240, pointing DOWN so it has a horizontal top side: top side (840,380)–(1080,380), bottom apex
(960,587.8). The square sits on that top side: corners (840,140), (1080,140), (1080,380), (840,380). Square corners
colored: bottom-left green `#0cc281`, bottom-right purple `#7b61ff`, top-right orange `#f59e0b`, top-left blue `#3b82f6`.
Curved clockwise arrow around the triangle. One roll = 210° clockwise about the triangle corner (verified in verify.py).
- L1: shapes appear, tick marks on one side of each ("same side length"). L2: the question text card. No other numbers.

### try2 (pause, hold 5): question only, countdown 5.

### variant-answer (chapter "Square around a triangle: the answer"), 5 lines
- L1: zoom on one triangle corner: 360 circle, 60° (triangle) + 90° (square) wedges, row `360 − 60 − 90 = 210°`.
- L2: rows `3 × 210 = 630°` and `630 = 360 + 270`. Numbers: 3, 210, 630, 360, 270 ("one full spin": show "1 spin").
- L3: dial fills 270, 540, 810, 1080 (trip ticks without numbers). Numbers: 270, 540, 810, 1080.
- L4: row `1080 = 3 × 360` ("three full turns"); question mark for trips. Numbers: 1080, 3, 360.
- L5: "4 trips" in success green, chime; the square animates 4 quick trips, colors home.

### recap (chapter "Recap"), 3 lines
- L1: card: "turn for 1 trip → wait for whole turns". L2: card: "colors: first roll count that fits both patterns" with the
  3 and 4 brackets. L3: `<SignOff start={at(scene, 2, 0.1)} text="Roll a paper triangle around a coaster tonight, and watch the colors come home. Happy rolling!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Back Home Yet?"** (different words from the title). Figure: big square with the
triangle on top, three colored corners, a bold clockwise curved arrow around the square, faint ghosts of the triangle on the
right and bottom sides. No numbers, no answer, no choice row.

## Title / thumb pairs (picked #2)
1. "Rolling Triangle: When Is It Home? | AMC 8 Geometry" / "Colors Swapped?"
2. **"Triangle Laps a Square: How Many Trips? | AMC 8 Geometry" / "Back Home Yet?"**
3. "Every Corner Back Home: How Many Laps? | AMC 8 Geometry" / "One Lap Isn't Enough"
4. "Triangle Around a Square: Full Trips? | AMC 8 Geometry" / "Not Home Yet!"
5. "One Lap, Still Not Home? | AMC 8 Geometry" / "Count the Laps"
#2 beat #3: it names both shapes (the search words "triangle", "square") in the first 40 chars; #3 hides the shapes.
