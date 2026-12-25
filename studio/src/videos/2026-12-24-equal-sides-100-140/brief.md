# Builder brief: 2026-12-24-equal-sides-100-140

Question `amc_practice_amc10_geometry_template:c5-087` (AMC 10, level 4): convex quadrilateral ABCD, AB = BC = CD, angle ABC = 100°,
angle BCD = 140°. Find angle CDA. Choices A 40°, B 45°, C 50°, D 60°, E 70°. Answer **50° (C)**. Variant (110°, 130°): **55°**.
`verify.py` asserts every angle, both constructions, the 240° rule, the pixel coordinates below and caption lengths.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **trap-first**. Sign-off: `<SignOff start={at('recap', 3, 0.1)} text="Now go try the variant again without me!" />`.
`caption_digits: true` + `captions` map are already in narration.json (a reworded line needs its map key changed too).
Duplicate check: nearest is `2026-12-01-equal-sides-crossing` (same three equal sides, but asks where the diagonals cross; no added triangle).
meta.json description has a `CHAPTERS` placeholder line: replace it with the lines tts.py prints.

## Title + thumb hook (5 pairs considered)
1. **"3 Equal Sides, 100° and 140°: Find D | AMC 10 Geometry" (54) + thumb "Is It 60°?"** <- chosen
2. "One Hidden Triangle Cracks It | AMC 10 Geometry" + "Is It 60°?"
3. "Split 120° Between Two Corners? | AMC 10 Geometry" + "Not Even!"
4. "The Fourth Angle Isn't 60° | AMC 10 Geometry" + "Fair Split?"
5. "Three Equal Sides, One Mystery Angle | AMC 10 Geometry" + "What's D?"
Pair 1 beats pair 2: it carries the problem's own numbers (searchable) and does not give the method away.

## Figure (absolute px, y DOWN, side = 400 px; TO SCALE, do not "tidy" it)
- A (160.5, 306.1), B (230, 700), C (630, 700), D (936.4, 442.9).
- E (430, 353.6): top of the equilateral triangle on BC. It lies exactly ON AD.
- F (560.5, 306.1): fourth corner of rhombus ABCF. It is OUTSIDE the quadrilateral, about 70 px above AD.
- E and F are different points and never appear together: E only in solution 1, F only in solution 2.
- Labels: A up-left, B down-left, C down-right, D right, E above AD, F above. Angle labels >= 48 px: use arcs of radius 45-60 with the
  number further inside the angle. Where a wedge is too thin (the two 10° ones in triangle AFD), put the number outside with a leader line.
- The three equal sides carry one tick mark each, from the question on. Side AD is plain (no tick; it is longer).
- Right panel for equations x 1040-1880. Stage above y = 860.
- Variant figure (same scale): A (93.2, 324.1), B (230, 700), C (630, 700), D (887.1, 393.6), E (430, 353.6), again on AD.
- Colors: given shape dark outline, equal sides green `#0cc281`; equilateral triangle light purple fill; left triangle ABE light green;
  right triangle ECD light amber; angle at D purple `#7b61ff` "?"; traps red.

## Global rules
- 50° never appears as the angle at D before `sol1-line` line 3 (choice pills excepted). In `sol1-right` line 2 the two 50° labels sit in
  triangle ECD: keep D's big "?" on screen, and don't light up choice C.
- No E, F or helper lines before `sol1-build` (intro included); no "70°" at A before `sol1-left` line 3.
- Until `sol1-line` line 2, mark E's position on AD with a small "?" (it looks on the side, not yet proved); then swap it for a check.
- No 240° before `recap` line 1. Variant: 55° not before `variant-sol` line 1, and not as D's answer before line 3.
- Spoken = shown; KaTeX rows end before x = 1880. Chime at the END of the reveal lines.

## Scenes (line numbers from 0)
**intro** (figure from frame 0, with 100°, 140° and "?" at D). L0: "60°" pops at D, then a red strike. L1: the three equal sides pulse
one after another; ticks appear.

**question**: full question card on the right by ~8 s, including the word "convex". L0: the shape traces, then AB, BC, CD light up with ticks.
L1: arcs "100°" at B, "140°" at C on their words. L2: "?" at D. L3: five choice pills pop on their numbers. L4: name line, calm.

**asked**: L0: "AB = BC = CD" chip, two given arcs glow. L1: "360° − 100° − 140° = 120°", A and D glow, "A + D = 120°". L2: "A = ?" and "D = ?".

**try1**: pause card, `<Countdown seconds={5}>`, question + figure + choices visible.

**sol1-build**: L0: BE and CE draw themselves up from B and C. L1: label E; ticks on BE and CE. L2: 60° in all three corners of BCE.
L3: zoom ring on E over AD with "?".

**sol1-left**: L0: at B the 100° arc splits into 60° + 40°; "100° − 60° = 40°". L1: triangle ABE fills green, ticks on BA and BE, matching empty arcs
at A and at E. L2: "180° − 40° = 140°". L3: "140° ÷ 2 = 70°"; 70° lands in both arcs.

**sol1-right**: L0: at C 140° splits into 60° + 80°; "140° − 60° = 80°". L1: triangle ECD fills amber, ticks on CE and CD, matching arcs at E and D.
L2: "180° − 80° = 100°", "100° ÷ 2 = 50°"; 50° in both arcs.

**sol1-line**: L0: the three wedges at E glow in order 70°, 60°, 50°. L1: "70° + 60° + 50° = 180°"; a straight bar sweeps through E along AD
(the strong motion beat). L2: "?" at E turns into a check; A-E-D drawn as one bold line. L3: triangle's 50° at D merges into the "?"; badge "50° · C", chime.

**sol2-slide**: figure reset (no E). L0: a copy of BC slides along BA in parallel, from B-C to A-F; dashed traces from C to F. L1: label F. L2: rhombus
ABCF fills light purple, four ticks. L3: 100° at B and at F pulse together. L4: "180° − 100° = 80°" in the angle BCF.

**sol2-equal**: L0: at C 140° splits into 80° + 60°. L1: triangle CDF fills amber, ticks on CF, CD, FD; 60° in all three corners. The 60° at D is angle
CDF, bigger than D's own angle: its arc runs from DC past DA to DF. L2: FA and FD glow, ticks.

**sol2-thin**: L0: at F "100° + 60° = 160°". L1: triangle AFD red-tinted; "180° − 160° = 20°", "20° ÷ 2 = 10°", leader lines to the thin angles at A and D.
Zoom inset recommended. L2: at D: whole arc 60°, thin 10° peels off, "60° − 10° = 50°", check + soft chime. L3: two mini pictures side by side (triangle / slide).

**traps** (one card per line, figure beside). L0 D: "120° ÷ 2 = 60°" with a red cross. L1: 100° at B vs 140° at C pulse, "≠".
L2 E: "angle A = 70°", arc at A. L3 A: "100° − 60° = 40°", wedge ABE at B. L4 B: "45°?" with an eye icon; no protractor reading.

**variant**: variant figure, three ticks. L0: equal sides pulse. L1: 110° at B, 130° at C, "?" at D; no E yet.

**try2**: pause card, `<Countdown seconds={5}>`, variant figure + text visible.

**variant-sol**: L0: triangle BCE draws in; "110° − 60° = 50°", "(180° − 50°) ÷ 2 = 65°". L1: "130° − 60° = 70°", "(180° − 70°) ÷ 2 = 55°".
L2: "65° + 60° + 55° = 180°", straight bar through E. L3: "55°" at D, green badge, chime at end.

**recap**: L0: figure with the hidden triangle, "Equal sides in a row → build an equilateral triangle". L1: "100° + 140° = 240°" and "110° + 130° = 240°".
L2: straight bar through E with a check. L3: SignOff card.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook **"Is It 60°?"** in red (96 px). Figure big: thick quadrilateral, three green sides with ticks,
"100°" and "140°" labels, large purple "?" at D. No E, no helper lines, no 50°, no choices.
