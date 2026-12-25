# Build brief: 2026-12-24-polygon-unequal-angles
AMC 8-style, `amc_practice_amc8_geometry_template:c1-132`. Answer **26** (choice C, index 2). Variant (all angles under 160°) answer **13**.
Parent (reuse its scenes): `2026-11-30-angles-under-170` (AMC 10-style, cap 170°, answer 18). Here the only cap is 180° (convex). Change every "AMC 10" to "AMC 8".
Prompt (verbatim): "A convex polygon has interior angles that are all whole numbers of degrees, and no two are equal. What is the greatest number of sides it can have?"
Choices: A 20, B 25, C 26, D 27, E 36. Lines below are 1-based within the scene.

## Global rules
- Remove every "< 170°" tag, 169, 168, 151, 152, 143, 3060, 3040, 2880, 2889, 11…29, 37 and the 18-gon: all untrue here.
- 26 (outside the choice row), the ✓ on C, the 145 fix's label "26" and Figure B only from sol1-26 L8. sol1-26 L1–L7 show "n = ?", "one side fewer than 27", never 26.
- No "exterior", turn, (n − 2) × 180, 1 + 2 + 3 or 360 before the pause.
- Variant answer 13, the 21…33 chips and 42 only in variant-answer; "13 sides" only at its L5. No choices on the variant card.
- Colours: interior = `#0cc281`, turns = `#7b61ff`, traps = `#ef4343`, correct = `#21c45d`.
- **Figure A** (example 12-gon): keep the parent's vertices. Green arcs at the corners, no angle values, no side count, no "< 170°" tag.
  It is "a polygon like this", not the answer; the question has no lengths, so nothing can be measured off it.
- **Figure B** (the answer 26-gon, screen px, box 1100–1800 × 170–800, checked in verify.py; many corners are nearly flat, so put a dot on every vertex):
  `(1347,800) (1427,800) (1506,799) (1577,764) (1646,726) (1694,665) (1736,600) (1751,527) (1758,452) (1740,381) (1712,313) (1665,258) (1609,213)
  (1544,184) (1474,170) (1402,174) (1332,192) (1270,230) (1214,278) (1176,342) (1146,412) (1142,489) (1146,566) (1179,637) (1218,706) (1281,754)`
  Interior angles in that order: 145,179,155,177,157,175,159,173,161,171,163,169,165,167,166,168,164,170,162,172,160,174,158,176,156,178.
  The 145° corner (turn 35) is vertex (1347,800): highlight it.

## Scenes
- **intro** (1 line): Figure A from frame 0, corners get green arcs one by one; tags "whole degrees", "all different". Replaces the parent's "> 20 / < 20" pills.
- **question**: parent card with this prompt. L2 highlight "whole numbers of degrees", L3 "no two are equal" and "greatest number of sides", L4 pulse A–E as read.
- **asked** (1 line): parent L1 (dented pentagon ✗, convex ✓, tag "every angle < 180°"), plus rows "whole", "all different", "most sides: n = ?".
- **try1**: parent pause card, Countdown 5.
- **sol1-sum**: L1–L4 as in the parent. L5 chips 179°, 178°, … (replaces the parent's 169°, 168°, 167°).
- **sol1-27** (parent `sol1-19`): L1 `n = 27: 25 × 180 = 4500`. L2 strip 179, 178, …, 153, bracket "27 angles". L3 `(179 + 153) ÷ 2 = 166`, `27 × 166 = 4482`.
  L4 bars 4500 vs 4482, red gap "18 short", stamp "27 ✗". L5–L6 table n = 27, 28, 29: target 4500, 4680, 4860; biggest 4482, 4634, 4785; gap 18, 46, 75.
- **sol1-26** (parent `sol1-18`): L1 `24 × 180 = 4320`. L2 strip 179, …, 154. L3 `179 + 154 = 333`. L4 `13 × 333 = 4329`, overflow "+9" in purple.
  L5 chip 154 → 145. L6 three ticks "whole / all different / < 180°", total `= 4320 ✓`. L7 empty box. L8 **26**, ✓ on C, chime at line end, then Figure B.
- **sol2**: L1–L3 as in the parent (Figure A walk, `turn = 180° − interior`, dial to 360°). L4 purple chips 1, 2, 3, … (replaces the parent's "turn ≥ 11" rows).
  L5 chips 1…27, `(1 + 27) ÷ 2 = 14`, `27 × 14 = 378 > 360` ✗. L6 chips 1…26, `1 + 26 = 27`, `13 × 27 = 351`. L7 `360 − 351 = 9`, chip 26 → 35, sum `= 360 ✓`.
  L8 Figure B with turn arcs, the 35 turn highlighted. L9 pill "counting sides → use turns".
- **traps** (one card per line):
  - L1 **A 20**: `1 + 2 + … + 20 = 210`, "150 to spare" may NOT be shown (not said); tag "works, but not the most".
  - L2 **B 25**: `2 + 3 + … + 26 = 350` → 25 turns; then chip 1 added, "turn of 1 = angle of 179°".
  - L3 **D 27**: `1 + … + 27 = 378 > 360`, the last chip flagged red.
  - L4 **E 36**: `360 ÷ 10 = 36`, 36 equal turns; stamp "all angles equal ✗".
- **variant** / **try2**: as in the parent (its card is already right: under 160°), Countdown 5.
- **variant-answer**: L1, L2, L4 as in the parent. L3 chip 34 drops out, `385 − 34 = 351` over chips 21…33; drop the parent's `13 × 27`. L4 `33 + 9 = 42`, empty box. L5 **13**, chime.
- **recap**: as in the parent, with Figure B here instead of the 18-gon. L3 SignOff "Now go try the variant again without me!".

## Traps in one line each
A works but isn't the most; B starts the turns at 2; D doesn't step back after passing 360; E uses 36 equal turns of 10°.

## Thumb
Chip "AMC 8 Practice", hook **"One More Corner?"**. Figure A big on the right with green corner arcs. No "< 170°" tag, no side count, no answer, never Figure B.
Title: "All Angles Different: How Many Sides? | AMC 8 Geometry".
