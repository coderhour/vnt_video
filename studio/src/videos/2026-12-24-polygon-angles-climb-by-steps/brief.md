# Build brief: 2026-12-24-polygon-angles-climb-by-steps
AMC 8-style, `amc_practice_amc8_geometry_template:c1-136`. Answer **12 sides** (choice C, index 2; angles 128°…172°). Variant (steps of 6°) answer **10 sides** (angles 117°…171°).
Parent (reuse its outside-angle, walk and triangle scenes): `2026-11-18-polygon-angles-step-5`. There: first angle 120°, step 5°, one answer. Here: step 4°, the first angle is FREE, whole numbers, greatest n.
Prompt (verbatim): "The interior angles of a convex polygon are all whole numbers of degrees. Listed from smallest to largest, each angle is 4° more than the one before. What is the greatest number of sides the polygon can have?"
Choices: A 9, B 10, C 12, D 13, E 14. Lines are 1-based within the scene.

## Global rules
- Remove every parent number: 120, 125, 130, "+5", 60/55/50, 16, 25, 1260, the 9-gon and its labels.
- **Before the pause and in the Thumb: Figure A only**, the parent's OPEN chain (4 sides, dashed fade), OFF-scale, same-size arcs, "+4°" between neighbours, no angle values, never closed, no countable corners.
- **Figure A2** for sol1, sol1-walk and sol2 L2–L3 (concept figure): a plain convex 6-gon labelled "n sides", no angle values. Never a 12-gon before the reveal.
- **Figure B** (the answer 12-gon, px, checked in verify.py), only from sol1-fit L6: `(1266,699) (1389,699) (1504,682) (1603,646) (1681,590) (1733,513) (1750,415) (1712,298) (1589,194) (1383,180) (1191,320) (1150,550)`.
  Inside angles in that order: 128, 172, 168, 164, 160, 156, 152, 148, 144, 140, 136, 132 (turns 52, 8, 12, …, 48).
- 12 outside the choice row, ✓ on C, 128, 172: only from sol1-fit L6. sol1-fit L4–L5 say "one fewer than 13", chips without a count.
- Variant answer 10 only at variant-answer L5; L3 shows "one fewer than 11".
- Inside angles `#0cc281`, turns `#7b61ff`, extras amber `#f59e0b`, traps `#ef4343`, correct `#21c45d`. Math ≥ 48 px, no decimals.

## Key visual: the turns as stacked bars
One bar per turn, side by side: equal purple base (the smallest turn, "?") + amber extra 0, 4, 8, …. Total tag "all bars = 360°". It carries sol1-extras, sol1-fit and variant-answer.

## Scenes
- **intro**: Figure A from frame 0, corners open one by one, "+4°" tags, then "How long?" (the last side is a dashed fade, no count).
- **question**: card. L2 highlight "whole numbers of degrees" and "convex". L3 "4° more". L4 "greatest number of sides". L5 chips A–E as read.
- **asked**: L1 parent's convex ✓ / dented ✗ pair, "< 180°". L2 "1 side ↔ 1 angle"; "smallest angle = ?" with "we choose it!".
- **try1**: pause card, Countdown 5.
- **sol1**: L1–L3 as in the parent on A2 (dashed extension, outside arc, `inside + outside = 180°`). L4 two rows of dots with arrows "+4°" (inside) and "−4°" (outside), no values.
- **sol1-walk**: as in the parent, on A2; dial fills to 360°.
- **sol1-extras**: L1 bars, extras 0, 4, 8, …. L2 base "> 0°", "extras < 360°". L3 `13 × 4 = 52`, strip 0 … 52. L4 `(0 + 52) ÷ 2 = 26`, `14 × 26 = 364 > 360` ✗, "more turns: worse".
- **sol1-fit**: L1 strip 0 … 48, `13 × 24 = 312`. L2 `360 − 312 = 48`. L3 `\dfrac{48}{13}` "not whole" ✗. L4 strip 0 … 44, average 22, sum 264 (multiplier hidden). L5 `360 − 264 = 96`, purple bases all fill to 8°.
  L6 **12**, ✓ on C, chime at line end; Figure B draws.
- **sol1-check**: Figure B; L1 smallest and largest corners labelled (turn 8° ↔ 172°, turn 52° ↔ 128°). L2 ticks "whole", "< 180°", "closes up".
- **sol2**: L1 chips 14, 13, 12 in a queue. L2–L3 as in the parent (fan of triangles on A2, `(n − 2) × 180°`). L4 `12 × 180 = 2160`, "average a bit over 154°". L5 line with average in the middle, ±26, right end past a red 180° wall.
  L6 `11 × 180 = 1980`, 13 dots, the 7th = average, `\dfrac{1980}{13}` "not whole" ✗. L7 `10 × 180 = 1800`, `1800 ÷ 12 = 150`, ends 128 and 172 ✓. L8 pill "test one choice fast".
- **traps**: L1 D 13 "convex ✓, whole ✗". L2 E 14 `364 − 360 = 4 too much`, bar past the 360 mark. L3 A 9 (turns 24, 28, …) and B 10 (turns 18, 22, …), both "works ✓" but NOT green-answer styling. Lists come with "nine turns" / "ten turns", first box fills on the spoken start; card stays until L4 "leave". L4 `11 × 20 = 220`, `360 − 220 = 140`, `\dfrac{140}{11}`  ✗, then a ladder 9 ✓ 10 ✓ 11 ✗ 12 ✓ with the climber stopped at 10.
- **variant / try2**: Figure A with "+6°", card text only, no choices.
- **variant-answer**: bars again. L1 0 … 66, `12 × 33 = 396` ✗, "more turns: worse". L2 0 … 60, `11 × 30 = 330`, 30 left ✗. L3 0 … 54, sum 270, 90 left, bases 9°. L4 empty box. L5 **10**, chime.
- **recap**: L1 bars, amber lifted off. L2 bases equal, "> 0" and "whole". L3 SignOff "Happy strolling!".

## Traps in one line each
A, B: work, but not the greatest. D: convex but not whole. E: extras alone make 364.

## Thumb
Chip "AMC 8 Practice", hook **"How Many Corners?"** ("Corners?" in red). Figure A big (open chain, "+4°" tags). NOT the parent's "16" or its 120/125/130 labels, no closed polygon, no count.
Title: "Angles Climb by 4°: Most Sides? | AMC 8 Polygon Angles".
