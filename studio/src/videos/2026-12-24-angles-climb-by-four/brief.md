# Builder brief: 2026-12-24-angles-climb-by-four

Question `amc_practice_amc10_mixed_template:c1-907`: the interior angles of a convex polygon are whole numbers of degrees that form an arithmetic sequence with common difference 4°. How many different numbers of sides are possible?
Choices: (A) 6 (B) 7 (C) 8 (D) 9 (E) 12. Answer **C, 8** (n = 3, 4, 5, 6, 8, 9, 10, 12). Variant: step 8° → **6** (n = 3, 4, 5, 6, 8, 9). `verify.py` asserts every number below.
Hook pattern: surprise (6 angles can, 7 never can), paid off on sol1-avg L5. Sign-off "Happy solving!".
Nearest videos (not duplicates; one end angle is given and n is solved for): `2026-11-18-polygon-angles-step-5`, `2026-11-29-angles-from-160-down`.

## Title + thumb hook pairs
1. **"6 Sides Work, 7 Never Do. Why? | AMC 10 Polygon Angles" + "+4° Each Corner"** (chosen)
2. "Which Polygons Climb by 4°? | AMC 10 Polygon Angles" + "7 Never Can!"
3. "The Polygon With a Negative Turn | AMC 10 Geometry" + "15 Sides? Nope!"
4. "Whole Angles, Steps of 4 | AMC 10 Polygon Angles" + "How Many Fit?"
5. "Don't Forget the Triangle! | AMC 10 Polygon Angles" + "Think It's 7?"
Pair 1 beats the runner-up (2): the title alone is a puzzle with numbers from the problem, and the thumb adds the missing rule.

## Visual language
- Interior angle = purple `#7b61ff`, turn (exterior angle) = orange `#f59e0b`, average = green `#0cc281` dashed line with tag "average". Bad = `#ef4343`, good = `#21c45d`. Maths ≥ 48 px, all above y ≈ 860.
- **Hexagon** (exact angles, clockwise, px offsets from its center, y down). Corner → interior angle:
  (153, -246) 110°, (259, 46) 114°, (53, 246) 118°, (-200, 164) 122°, (-259, -74) 126°, (-115, -246) 130°. Scale the whole figure uniformly if needed; never nudge one corner.
- **Triangle**: (226, -195) 56°, (-36, 195) 60°, (-226, -195) 64°.
- **12-gon**: (108, -233) 128°, (240, -64) 132°, (206, 129) 136°, (64, 233) 140°, (-95, 222) 144°, (-202, 131) 148°, (-240, 14) 152°, (-222, -91) 156°, (-172, -165) 160°, (-113, -208) 164°, (-60, -227) 168°, (-20, -233) 172°.
  Other shapes: use `polygon()` in verify.py (port it to TSX). Do not draw a 7-, 14- or 15-sided figure with angle values: none exists.
- **Turn line** (sol1-min, variant-answer): horizontal axis at y = 520, one orange dot (36 px) per turn. Step 4: x = 160 + (v + 10) × 22 for v from -10 to 60 (0 at x = 380). Step 8: x = 160 + (v + 10) × 17.5 for v from -10 to 80 (0 at x = 335).
  Zero is a thick vertical line, the zone left of it is tinted red ("not convex"). Label only the ends, the average and 0; 12+ dot labels at 48 px do not fit.
- **List strip** (from sol1-answer): chips 3 4 5 6 8 9 10 12 in a row.

## Scenes
**intro**: from frame 0, the hexagon at left (center 560, 470) with all six angle labels; `+4°` arrows hop corner to corner in order from 110° to 130° on L0. On "seven" a card at right "7 sides" gets a red ✗ (card only, no figure). L1 both stay, a "?" card pulses.

**question**: the full question card is up from L0. L1 marks "whole numbers"; L2 marks "common difference 4°"; L3 marks "How many different numbers of sides", then the five choices.

**asked**: hexagon at left. L0 row `110°, 114°, 118°, 122°, 126°, 130°` with +4 arcs. L1 "convex: every angle < 180°"; a small dented shape with a red ✗. L2 "6 sides ✓" goes into an empty box titled "side counts that work", followed by "?". Do not show the number of slots.

**try1** (pause, hold 5): question card and choices, `<Countdown seconds={5}>`.

**sol1-turn**: hexagon. L0 a small arrow walks clockwise along the edges, turning at each corner; each side is extended a little past its corner. L1 zoom on the 110° corner: straight line split `110° + 70° = 180°`.
L2 two rows: inside `110 114 118 122 126 130` (+4), turns `70 66 62 58 54 50` (-4). L3 the six orange wedges fly together into one full circle, `turns add to 360°`; under it `70 + 66 + 62 + 58 + 54 + 50 = 360`.

**sol1-avg**: L0 `average turn = \dfrac{360}{n}`. L1 five evenly spaced dots 64°, 68°, 72°, 76°, 80°; the green line goes through 72; `360 ÷ 5 = 72`.
L2 four dots, green line in the gap between the middle two, arrows "2°" each way (numbers still hidden). L3 label them 84°, 88°, 92°, 96°, and the line 90; `360 ÷ 4 = 90`.
L4 rule card "whole turns → 360/n is whole → n divides 360". L5 `360 ÷ 7 = 51.4…` red ✗; call back the "7 sides" card from the intro.

**sol1-min**: turn line, step 4.
- L0 the zero line and the red zone appear, "every turn > 0". L1 `360 ÷ 12 = 30`, green line at 30. L2 dots at 8, 12, …, 52 (unlabeled so far), eleven +4 arcs counted, `11 × 4 = 44` over the full width.
- L3 half bracket `44 ÷ 2 = 22` to the left of 30, `30 − 22 = 8°`, dot 8 turns green, "12 sides ✓". Show the 12-gon small at top right.
- L4 new dots: `360 ÷ 15 = 24`, `14 × 4 = 56`, spread around 24. L5 `56 ÷ 2 = 28`, `24 − 28 = −4°`, the dot at -4 lands in the red zone, "15 sides ✗".
- L6 `18, 20, 24, …` greyed out with ✗; two tags "average ↓" and "spread ↑".

**sol1-answer**: L0 table, one row per divisor, columns `n | average | − half the spread | smallest turn`:
3: 120 − 4 = 116; 4: 90 − 6 = 84; 5: 72 − 8 = 64; 6: 60 − 10 = 50; 8: 45 − 14 = 31; 9: 40 − 16 = 24; 10: 36 − 18 = 18; 12: 30 − 22 = 8. All ✓. (Two columns of four rows fit at 48 px.)
L1 the n values fly into the list strip as each is said. L2 each chip pulses in turn, count slot empty. L3 **8** reveal (`Answer`, chime at the END of the line), choice C turns green.

**sol2**: bars, baseline y = 790, scale 9 px per degree, bar width 70, gap 10; 12 bars from x = 160, right panel from x ≥ 1180.
- L0 the 12 bars 8°, 12°, …, 52°. L1 bottom 8° of every bar = orange "smallest turn"; the rest = purple stairs 0, 4, 8, …, 44.
- L2 orange fades out, stairs only, a 13th stair (48): `0 + 4 + 8 + … + 48 = 312`, "312 < 360 ✓". L3 a 14th stair (52, red): `312 + 52 = 364`, "364 > 360 ✗", tag "n ≤ 13". (13 and 14 bars: narrow them to width 58, gap 8.)
- L4 back to 12 stairs: 0 pairs with 44, 4 with 40, …; the tall one gives its extra to the short one. L5 all stairs are 22 high; `half of 4(n − 1) = 2(n − 1)`.
- L6 orange blocks come back under them: twelve equal bars of 30; `n × (whole number) = 360`, so "n divides 360". L7 list strip 3 4 5 6 8 9 10 12, with 7, 11, 13 greyed; "8 ✓". L8 tip card "Pick this to find the biggest shape first."

**traps** (one red card per wrong choice):
- L0 A 6: chips `3 4 5 6 8 9`, then `10 12` in red "missed". L1 B 7: chip 3 in red "missed". L2 the triangle with 56°, 60°, 64° and `56 + 60 + 64 = 180` ✓.
- L3 D 9: chip 2 in red + the eight good chips; two sides that lie on top of each other, "not a polygon". L4 same card: chip 15 in red, "smallest turn −4°".
- L5 E 12: chip 12 circled "most sides", then "count the chips" under the strip.

**variant**: card "The interior angles of a convex polygon are whole numbers of degrees that form an arithmetic sequence with common difference 8°. How many different numbers of sides are possible?" L0 marks 8°.
**try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.

**variant-answer**: turn line, step 8.
- L0 four dots 78°, 86°, 94°, 102°, green line at 90, arrows "4°" each way; "n still divides 360".
- L1 `360 ÷ 9 = 40`, `8 × 8 = 64`. L2 `64 ÷ 2 = 32`, `40 − 32 = 8°` ✓, dots 8, 16, …, 72, "9 sides ✓".
- L3 `360 ÷ 10 = 36`, `9 × 8 = 72`. L4 `72 ÷ 2 = 36`, `36 − 36 = 0°`, the dot sits exactly on the zero line; a flat 180° corner sketch, "10 sides ✗".
- L5 strip 3 4 5 6 8 9 (10 and 12 greyed), count slot empty. L6 **6** reveal + chime at the end of the line.

**recap**: L0 evenly spaced dots balance on a green pivot `360/n`. L1 two check cards: "even step: 360/n is whole" and "smallest turn > 0". L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Global rules
- The answer 8 is not shown as a count, and choice C is not tinted or enlarged, before sol1-answer L3. "8" before that line is only the turn 8° (always with the degree sign) or the side count n = 8 in the table and strip.
- The full list of side counts appears first on sol1-answer. No "n of 8" progress or eight empty slots earlier.
- The variant's count 6 and its list never appear before variant-answer L5–L6.
- Never say or write "n divides 360" as a rule for every step: it holds because the step is even (an odd step allows a half-degree average).
- Never label the bar heights in sol2 as inside angles: they are turns.
- Every spoken number is on screen on its line. Captions stay at 2 lines.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"+4° Each Corner"** at 96 px (lines "+4° Each", "Corner"; "+4°" in secondary purple). Figure: the hexagon above, scaled to fit about 560 px, thick outline, only three corner labels, 110°, 114°, 118° (big), and "?" at the next corner. No choice row, no answer, no list of side counts.
