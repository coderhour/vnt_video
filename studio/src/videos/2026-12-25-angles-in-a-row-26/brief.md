# Builder brief: 2026-12-25-angles-in-a-row-26

Question id: `amc_practice_amc10_mixed_template:c1-905` (AMC 10, level 4)

Prompt: The interior angles of a convex polygon are consecutive whole numbers of degrees. What is the largest possible number of sides?

Choices A 9, B 15, C 16, D 25, E 26. **Answer 16 (C)**: turns 15° to 30°, interior angles 150° to 165°. (All possible side counts: 3, 5, 9, 15, 16.)
Core trick: the turns (exterior angles) are consecutive positive whole numbers adding to 360; after 1 + … + n the leftover must split evenly among the n turns.
Variant: consecutive ODD angles → **18** (turns 3° to 37°, interior 143° to 177°).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below (`--coords` prints the figures, `--captions` the captions). Hook pattern: **trap-first** (choice E, 26).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Captions: `caption_digits` is on, with overrides under `captions`; if you reword a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Nearest videos (related, not duplicates): `2026-12-24-angles-climb-by-four` (step 4, counts the side counts; there n must divide 360, here the winner 16 does NOT),
`2026-11-30-angles-under-170` (different angles with a cap, not consecutive), `2026-11-17-consecutive-sum-150` (AMC 8, the bare number version, no polygon).

## Title + thumb hook
1. **"Consecutive Angles, Most Sides? Not 26! | AMC 10 Polygons" + "9° Left Over!"** (chosen)
2. "Think It's 26 Sides? | AMC 10 Polygon Angles" + "9 Short!"
3. "Polygon Angles Go Up by 1: How Far? | AMC 10 Geometry" + "26 Fails!"
4. "A Polygon With Angles in a Row | AMC 10 Geometry" + "Max Sides?"
5. "26 Turns Can't Share 9 Degrees | AMC 10 Polygon Angles" + "Share It Fair!"
Pair 1 beats the runner-up (5): the title states the whole puzzle and the trap, and the thumb adds a new clue instead of the method.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: interior angle purple `#7b61ff`, turn orange `#f59e0b`, leftover / added degrees teal, answer green `#21c45d`, red `#ef4343` only for ✗ and traps.
- **Never show 16 as the answer, the turns 15 to 30, the 16-gon or a highlighted C before `sol1-list`** (16 and its row from [3], turns, angles and 16-gon at [5], C lit at [6]). The plain choice row is fine.
- **Never show that 9 or 15 sides also work before `sol2-solve[3]` / `traps[0]`.**
- **Never show 18, 3 to 37 or 143 to 177 for the variant before `variant-a`**: 18 as a count at [1], 361 at [2], the limit at [3], the final turns at [4].
- Never draw a 25- or 26-gon with angle values, and never label a figure with a run that doesn't add to 360: no such polygon exists.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Figures (px offsets from the centre, y DOWN, corners in clockwise order; checked: exact turns, convex, closed)
**Pentagon** (corner: turn / interior): (142, -225) 70/110, (241, 48) 73/107, (6, 225) 71/109, (-241, 58) 74/106, (-150, -225) 72/108.
It looks almost regular and it is NOT: always show the angle labels when it is about the angles. Going around, the angles are out of order on purpose ("they can sit in any order").

**16-gon** (turn at each corner): (42, -254) 15, (141, -227) 28, (216, -157) 21, (261, -64) 26, (261, 40) 17, (230, 141) 30, (153, 213) 20, (56, 254) 25, (-49, 250) 16,
(-148, 218) 27, (-221, 145) 22, (-261, 50) 24, (-259, -51) 18, (-226, -147) 29, (-152, -214) 19, (-59, -254) 23. Interior = 180 − turn.
Scale uniformly; never nudge one corner. Turn labels sit OUTSIDE on a circle of radius ≈ 355 (about 139 px apart at that radius, enough for "28°" at 48 px); centre it at Y ≈ 460.

**Turn wedge**: extend the arriving side a little past the corner; the turn is the angle between that extension and the next side. Interior + turn = the straight line.

**Bar run** (sol1-cap, sol1-share, sol1-list): one orange bar per turn, baseline Y = 780, 8 px per degree, bar pitch 40 px (width 32) from X = 160. 26 bars end at X ≈ 1192; the right panel starts at X = 1260.
The tallest bar ever drawn is 35 (280 px, `sol1-share[0]`). Teal blocks on top = added degrees. Label only the first and last bars.

## Scenes
**intro** (≤ 8 s). Frame 0: big "26 sides?" beside the unlabelled bar run 1 to 26, with a "360°" goal line on a filling meter.
- line 0: red ✗ on 26. line 1: the meter stops just short, tag "9° short". Don't explain yet.

**question**: the FULL question card and choice row A–E are up from line 0; pentagon beside it, no numbers on it.
- line 0 highlights "convex", then "consecutive whole numbers"; line 1 underlines "largest possible number of sides"; line 2 sweeps the choices; line 3 nothing new.

**asked**: pentagon with interior labels.
- line 0: the labels fly into a sorted row 106°, 107°, 108°, 109°, 110° with +1 hops. line 1: small dented shape with a red ✗, "every angle < 180°". line 2: "5 sides ✓", goal pill "most sides = ?".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-turn** (chapter): pentagon.
- line 0: an arrow walks clockwise along the sides and turns at each corner, leaving orange wedges.
- line 1: zoom on the 110° corner: 110° + 70° = 180° on the straight line.
- line 2: two rows: inside 106, 107, 108, 109, 110 ; turns 74, 73, 72, 71, 70 with +1 / −1 hops.
- line 3: the five wedges slide together into one full circle: 70 + 71 + 72 + 73 + 74 = 360. Pill "turns add to 360°".
- line 4: pill "every turn ≥ 1°".

**sol1-cap**: the bar run.
- line 0: goal row "? + ? + … + ? = 360, consecutive, as many as possible". line 1: bars 1, 2, 3 … 26 grow left to right.
- line 2: arcs join 1–26, 2–25, 3–24 …; 1 + 26 = 27, 13 pairs. line 3: 13 × 27 = 351 ; a grey 27th bar appears: 351 + 27 = 378 > 360 ✗, then leaves.
- line 4: "at most 26 sides" ; 360 − 351 = 9, nine teal blocks in a tray "left over: 9".

**sol1-share**
- line 0: all nine blocks land on the last bar: 26 → 35, the jump 25 → 35 flashes red "not consecutive". Blocks go back to the tray.
- line 1: every bar tries to lift by one teal block (dashed outlines on all 26), tag "+1 for everyone".
- line 2: only 9 of the 26 outlines fill: 9 < 26 ✗, "26 sides ✗". line 3: boxed test: "leftover ÷ number of turns = whole number?"

**sol1-list**: table, columns "sides", "1 + … + n", "left over", "each".
- line 0: 25 | 325 | 35 | 1 each, 10 extra ✗. line 1: 24 | 300 | 60 | 2 each, 12 extra ✗.
- line 2: rows 23 to 17 drop in quickly in a second column (compact: sides, left over, extra):
  23: 84, 15 extra; 22: 107, 19 extra; 21: 129, 3 extra; 20: 150, 10 extra; 19: 170, 18 extra; 18: 189, 9 extra; 17: 207, 3 extra. All ✗.
- line 3: table shrinks; 16 bars 1 to 16, arcs, 8 × 17 = 136. line 4: 360 − 136 = 224 ; 224 ÷ 16 = 14 ✓ ; each bar lifts by 14 (aha beat).
- line 5: ends labelled 15 and 30 ; 15 + 16 + … + 30 = 8 × 45 = 360 ✓ ; the 16-gon draws itself at right with its turns; row "inside angles 150°, 151°, …, 165°".
- line 6: chip **16 · C**, light confetti, chime at the END.

**sol2-pairs** (chapter): use GENERAL cells, not 15 to 30: top row "first, first + 1, …, last", bottom row the same backward.
- line 0: the two rows appear. line 1: +1 arrows on top, −1 below; the column boxes all light with the same tag "column total".
- line 2: 360 + 360 = 720 ; "sides × column total = 720". line 3: column total = first + last ; last = first + (sides − 1).
- line 4: column total = 2 × first + (sides − 1). Two mini cases: sides even → sides − 1 odd → total odd ; sides odd → sides − 1 even → total even. Boxed "one odd, one even".

**sol2-solve**
- line 0: 720 = 16 × 45. line 1: 16 = 2 × 2 × 2 × 2 slides whole into the "even" box, the "odd" box gets only a piece of 45.
- line 2: sides even: 16 ✓, 32 ✗ (more than 26) ; 720 ÷ 16 = 45, first = (45 − 15) ÷ 2 = 15 ✓ (small check row).
- line 3: sides odd: 3, 5, 9, 15 (45 greyed, more than 26) ; best 15. line 4: 16 > 15, chip 16 · C, chime at the END; tip card "big total → pair the ends".

**traps** (chapter): choice row on top, C green. One card at a time.
- line 0, A 9: 36 + 37 + … + 44 = 360 ✓ but 9 < 16. line 1, B 15: 17 + 18 + … + 31 = 360 ✓, 360 ÷ 15 = 24, but 15 < 16.
- line 2 (same card): 360 ÷ 16 = 22.5 = 22½, a marker between the turns 22 and 23 in 15 … 30.
- line 3, D 25: 2 + 3 + … + 26 = 350, 10 short ✗. line 4, E 26: 1 + 2 + … + 26 = 351, 9 short ✗.

**variant-q** (chapter): new card "The interior angles of a convex polygon are consecutive ODD numbers of degrees. What is the largest possible number of sides?" Small example strip "…, 105°, 107°, 109°, …" with +2 hops. No side counts.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**
- line 0: 180 − odd = odd ; turns 1, 3, 5, … line 1: 1 + 3 + … + 35, 18 turns, 9 × 36 = 324. line 2: 324 + 37 = 361 ✗ (1 too many).
- line 3: "at most 18" ; 360 − 324 = 36 ; 36 ÷ 18 = 2 ✓ ; every bar lifts by 2 (stays odd).
- line 4: 3 + 5 + … + 37 = 9 × 40 = 360 ✓ ; inside 143° to 177° ; chip **18**, chime at the END. No choice letter.

**recap** (chapter)
- line 0: the 16-gon, wedges sliding into a full circle, 360°. line 1: left "26 turns, 9° left ✗", right "16 turns, 224° left, 14° each ✓". line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "9° **Left Over!**" ("Left Over!" in red, 96 px).
Figure, big: a staircase of orange bars (the 1 to 26 run, unlabelled) with nine loose teal blocks floating above it and one large "?". No 16, no 26, no choice row.

Query test: "largest number of sides convex polygon consecutive angles", "AMC 10 polygon interior angles problem", "exterior angles sum 360 consecutive integers": covered by the title and the first description lines.
