# Builder brief: 2026-12-25-angles-equal-steps

Question id: `amc_practice_amc10_mock_test_template:c1-269` (AMC 10, level 4)

Prompt: The interior angles of a convex polygon, measured in degrees, are all integers and form an arithmetic sequence with a nonzero common difference. What is the greatest possible number of sides?

Choices A 16, B 18, C 20, D 24, E 26. **Answer 18 (B)**: turns 3, 5, …, 37; interior angles 143, 145, …, 177 (the only 18-sided solution).
Core trick: the turns (exterior angles) also climb in equal steps and add to 360. The common difference is FREE, and step 2, not step 1, gives the most sides.
Variant: every interior angle is also a multiple of 5 → **9** (turns 20, 25, …, 60; interior 120, 125, …, 160).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below; `--coords` prints the figures. Hook pattern: **real-world setup** (castle wall).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Captions: `caption_digits` is on, with overrides under `captions`; if you reword a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Nearest videos (related, not duplicates): `2026-12-25-angles-in-a-row-26` (step fixed at 1, answer 16; its VARIANT, consecutive odd angles, has the same 18-sided shape as our answer, so don't play the two back to back),
`2026-12-24-angles-climb-by-four` (step fixed at 4, counts the side counts). Here the step is free.

## Title + thumb hook
1. **"Angles in Equal Steps: How Many Sides? | AMC 10 Polygons" + "Max Corners?"** (chosen)
2. "16 or 18? The Most Sides a Polygon Can Have | AMC 10" + "Equal Steps!"
3. "The Smallest Step Trap: Polygon Angles | AMC 10 Geometry" + "Max Sides?"
4. "Can You Build a Wall With Climbing Angles? | AMC 10" + "How Far?"
5. "A Polygon Whose Angles Climb Evenly | AMC 10 Geometry" + "Keep Going?"
Pair 1 beats the runner-up (2): it states the whole puzzle in the first 38 characters without narrowing the choices to two.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: interior angle purple `#7b61ff`, turn orange `#f59e0b`, left over / added degrees teal, answer green `#21c45d`, red `#ef4343` only for ✗ and traps.
- **Never show 360, turns, or 180 − angle before `sol1-turn`** (the "< 180°" tag in `asked[2]` is fine).
- **Never show 18 as the answer, the turns 3 to 37, 143 / 177, the 18-gon or a lit B before `sol1-win`**: the +2 lifts at [1], turns and 18-gon at [2], interior angles at [3], B lit at [4]. "18 turns, 324" as a limit in `sol1-steps[3]` is fine. The plain choice row is fine.
- **Never show 9 sides, 15 each or 20 to 60 for the variant before `variant-a[3]`**; the chip 9 only at [4].
- Never draw a 20-, 24- or 26-gon with angle values: no such polygon exists.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Figures (px offsets from the centre, y DOWN, corners clockwise, "turn/interior"; checked: convex, closed, turns within 1° after rounding)
All three have every side touching one circle. Scale uniformly; never nudge one corner. Interior = 180 − turn.
**Hexagon** (step 10): (202, -220) 85/95; (227, 72) 45/135; (78, 249) 65/115; (-168, 183) 55/125; (-230, 10) 35/145; (-169, -220) 75/105.
The angles are out of order around the shape on purpose: they can sit in any order. Say so with a small tag "any order around the shape is fine" in `asked[0]`.

**18-gon** (step 2): (87, -260) 37/143; (162, -204) 3/177; (230, -146) 35/145; (255, -52) 7/173; (268, 35) 31/149; (230, 125) 11/169; (181, 197) 27/153; (96, 244) 15/165; (12, 265) 23/157;
(-84, 250) 19/161; (-165, 207) 21/159; (-222, 141) 17/163; (-261, 53) 25/155; (-259, -34) 13/167; (-236, -128) 29/151; (-176, -192) 9/171; (-99, -252) 33/147; (-11, -260) 5/175.
Turn labels sit OUTSIDE on a circle of radius ≈ 355; centre it at Y ≈ 460. It looks almost round, and the 3° corner looks almost flat: put a dot on every corner so 18 can be counted.

**Nonagon** (variant, step 5): (133, -230) 60/120; (225, -71) 25/155; (238, 87) 50/130; (111, 214) 35/145; (-43, 241) 40/140; (-198, 152) 45/135; (-238, 0) 30/150; (-191, -175) 55/125; (-41, -230) 20/160.

**Turn wedge**: extend the arriving side a little past the corner; the turn is the angle between that extension and the next side. Interior + turn = the straight line.

**Bar run** (sol1-steps, sol1-share, sol1-win, variant-a): one orange bar per turn, standing on Y = 780, 8 px per degree, pitch 40 px (width 32) from X = 160. The right panel starts at X = 1260.
Tallest bar 46 (368 px). In the variant use 6 px per degree (tallest 60). Teal blocks on top = added degrees. Label only the first few and the last bar.
A budget meter above the bars fills toward "360°".

## Scenes
**intro** (≤ 8 s). Frame 0: the hexagon drawn as a castle wall seen from above (thick stone outline, a small round tower on every corner), no numbers.
- line 0: towers pop up around the wall. line 1: staircase icon with equal steps beside it, and "corners = ?".

**question**: the FULL question card (prompt text) and choice row A–E are up from line 0, hexagon outline beside them without numbers.
- line 0 highlights "all integers" (tag "integers = whole numbers"), line 1 "arithmetic sequence" then "nonzero common difference", line 2 underlines "greatest possible number of sides"; line 3 nothing new.

**asked**: hexagon with interior labels.
- line 0: labels fly into the sorted row 95°, 105°, 115°, 125°, 135°, 145° with equal hops. line 1: "+10" on every hop; tag "step ≠ 0".
- line 2: small dented shape with a red ✗, "every angle < 180°". line 3: a step dial "+1, +2, +3, …" and the goal pill "most sides = ?".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-turn** (chapter): hexagon.
- line 0: an arrow walks clockwise along the sides and turns at each corner, leaving orange wedges.
- line 1: zoom on the 145° corner: 145° + 35° = 180° on the straight line.
- line 2: two rows: inside 95, 105, 115, 125, 135, 145 ; turns 85, 75, 65, 55, 45, 35 with +10 / −10 hops.
- line 3: the six wedges slide together into one full circle: 35 + 45 + 55 + 65 + 75 + 85 = 360. Pill "turns add to 360°". line 4: pill "every turn ≥ 1°".

**sol1-steps**: bar run + a small table on the right, columns "step", "smallest total", "most turns".
- line 0: empty 360 meter, arrows "start small" (first bar) and "small step" (between bars).
- line 1: bars 1, 2, 3 … 26 grow; arcs join 1–26, 2–25 …; 13 × 27. line 2: = 351 ; + 27 = 378 > 360 ✗ ; table row "1 | 351 | 26".
- line 3: new bars 1, 3, 5 … 35, bracket "18 turns"; arcs 1–35, 3–33 …; 9 × 36. line 4: = 324 ; + 37 = 361 ✗ ; row "2 | 324 | 18".
- line 5: bars 1, 4, 7 … 46, 16 of them: 8 × 47 = 376 > 360 ✗ ; row "3 | 330 | 15". line 6: row "4, 5, … | even fewer" ; steps 1 and 2 stay lit, the others grey out.
- Header the last column "at most": these are limits, not answers.

**sol1-share**: the step-1 bars.
- line 0: 360 − 351 = 9, nine teal blocks in a tray "left over: 9".
- line 1: every bar tries to lift by the same dashed block, "+1 for everyone". line 2: only 9 of the 26 outlines fill: 9 < 26 ✗.
- line 3: table "sides | left over | extra": 25 | 35 | 10 ✗ ; 24 | 60 | 12 ✗ (25 × 1 + 10, 24 × 2 + 12).
- line 4: rows drop in: 23 | 84 | 15 ; 22 | 107 | 19 ; 21 | 129 | 3 ; 20 | 150 | 10 ; 19 | 170 | 18, all ✗. Pill "step 1: 18 sides at most".

**sol1-win**: the step-2 bars.
- line 0: 360 − 324 = 36, 36 teal blocks. line 1: 36 ÷ 18 = 2 ✓, every bar lifts by 2 (aha beat).
- line 2: ends labelled 3 and 37 ; 3 + 5 + … + 37 = 9 × 40 = 360 ✓ ; the 18-gon draws itself at right with its turns.
- line 3: 180 − 37 = 143, 180 − 3 = 177, all < 180 ✓. line 4: chip **18 · B**, light confetti, chime at the END.

**sol2-pairs** (chapter)
- line 0: "n sides, n turns". line 1: general cells: top row "smallest, …, largest", bottom row the same backward; + step arrows on top, − step below.
- line 2: every column box lights with the same tag; 360 + 360 = 720 ; "n × column total = 720" (working for "n divides 720").
- line 3: strip 26 … 18 (26 = limit from step 1): 24, 20 and 18 light up; 720 = 24 × 30 = 20 × 36 = 18 × 40; 26, 25, 23, 22, 21, 19 grey.

**sol2-test**: a number line of turns with the average as a balance point; one card per side count.
- line 0: 360 ÷ 24 = 15, marker midway between two dots tagged "12th" and "13th" turn. line 1: dots at 14.5 and 15.5, both red ✗.
- line 2: dots at 14 and 16 ; 24 turns = 23 steps ; 23 × 2 = 46. line 3: half of 46 is 23 ; 15 − 23 = −8 < 0 ✗.
- line 4: 360 ÷ 20 = 18 ; step ≥ 2 for the same reason (17.5 and 18.5 ✗). line 5: 19 × 2 = 38 ; 38 ÷ 2 = 19 ; 18 − 19 = −1 ✗ "so close".
- line 6: 360 ÷ 18 = 20 ; 17 × 2 = 34 ; 34 ÷ 2 = 17 ; 20 − 17 = 3 ✓ ; chip 18 · B, chime at the END. line 7: tip card "few numbers to test → use the average".

**traps** (chapter): choice row on top, B green. One card at a time.
- line 0, A 16: 15 + 16 + … + 30 = 360 ✓ (step 1), but 16 < 18. Small working: 17 leaves 207, 3 extra ✗ ; 18 leaves 189, 9 extra ✗.
- line 1, C 20: −1 + 1 + 3 + … + 37 = 360 but the first turn is −1 ; 180 − (−1) = 181° ✗, small dented corner.
- line 2, D 24: 3.5 + 4.5 + … + 26.5 = 360, "3½ is not a whole number" ✗. line 3, E 26: 1 + 2 + … + 26 = 351, 9 short ✗.

**variant-q** (chapter): new card "Same rules, but every interior angle is also a multiple of 5°. What is the greatest possible number of sides?" No side counts.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: bar run, step 5.
- line 0: 180 = 36 × 5 ; "smallest start 5, smallest step 5". line 1: 5 + 10 + … + 55 = 330, 11 bars ; + 60 = 390 ✗.
- line 2: 360 − 330 = 30, but 11 × 5 = 55 ✗ ; 10 turns: 360 − 275 = 85, 85 ÷ 10 is not whole ✗.
- line 3: 9 turns: 360 − 225 = 135 ; 135 ÷ 9 = 15 ✓ (a multiple of 5) ; bars lift to 20, 25, …, 60 ; the nonagon draws itself, inside 120° to 160°.
- line 4: step 10: 5 + 15 + … + 75 = 320, 8 turns ; + 85 = 405 ✗ ; chip **9**, chime at the END. No choice letter.

**recap** (chapter)
- line 0: the 18-gon, wedges sliding into a full circle, 360°. line 1: "step 1 → 16 sides" beside "step 2 → 18 sides" (green). line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Max **Corners?**" ("Corners?" in red, 96 px).
Figure, big: the hexagon as the castle wall with towers and only its six interior labels (95° to 145°). No turns, no 360, no 18, no choice row.

Query test: "greatest number of sides convex polygon arithmetic sequence", "AMC 10 polygon interior angles problem", "exterior angles add to 360": covered by the title and the first description lines.
