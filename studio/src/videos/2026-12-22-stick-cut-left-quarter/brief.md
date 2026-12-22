# Builder brief: 2026-12-22-stick-cut-left-quarter

Question `amc_practice_amc10_counting_template:c1-975` (AMC 10, level 5). Answer **1/8, choice B**.
Choices: A 1/16, B 1/8, C 3/16, D 1/4, E 1/2. `verify.py` asserts every number below (runs ~4 s).
Hook pattern: trap-first (the famous broken-stick answer 1/4 = choice D). Sign-off "Keep exploring!" (`SignOff text="Keep exploring!"` on the last recap line).
Title: "Think It's 1/4? The Broken Stick Twist | AMC 10 Probability" (59 chars). Thumb hook: **"Triangle Odds?"** (no word shared with the title).
Title pairs considered: (1) chosen / "Triangle Odds?"; (2) "Broken Stick, One Cut Stuck Left" / "Make a Triangle?";
(3) "The Broken Stick Puzzle With a Twist" / "Not the Classic!"; (4) "Can 3 Stick Pieces Make a Triangle?" / "Left Quarter Cut";
(5) "One Cut Near the End: Triangle Odds?" / "Think It's 1/4?". (1) beat (2): it leads with the real trap number and "Broken Stick" is the exact search phrase.
Overlap note: 2026-12-21-stick-triangle-tenth and 2026-12-22-stick-nine-tiny-piece use the x-y TRIANGLE (both cuts free) picture.
This video is different: the first cut is restricted, so the picture is a TALL RECTANGLE [0,1/4]x[0,1], and solution 1 is a
"sliding window" average. Keep that look; don't reuse their triangle diagram.

Variables: first cut **x** (in [0,1/4]), second cut **y** (in [0,1]). Spoken "x", "y"; on screen italic KaTeX x, y.
All fractions on screen as `\dfrac` (≥ 48 px). Spoken "one over four" etc.

## Global figure: the stick (used in intro, question, asked, sol1, traps, variant)
Horizontal stick, length 1 = 1400 px: from px 260 (value 0) to 1660 (value 1), at y ≈ 330, ~28 px thick, warm wood/tan fill.
Tick labels below at 0, 1/4, 1/2, 3/4, 1 → px 260, 610, 960, 1310, 1660 (fractions in dfrac, 48 px).
"Left quarter" zone [0,1/4] = px 260–610: light purple band (#7b61ff, ~25% alpha) behind/over the stick, label "first cut here".
Cut marks: vertical dashed lines (x purple #7b61ff, y green #0cc281) with small labels x / y above.
Pieces after cutting: colour each piece separately with its length label above it.

## Global rules
- Never show an answer badge / highlight choice B before sol1-average line 6 ("The answer is one over eight. That's choice B!").
  (Line 3 of sol1-average does say "window is one over eight" at x = 1/8: show that only as the window length, not as the answer.)
- Never show 1/6 before variant-answer line 3.
- The good triangle in sol2 must not be drawn before sol2-region line 2.
- Every spoken number/expression is on screen at that moment.

## Scenes
**intro** (stick from frame 0, left quarter shaded, two dashed cut marks at x=0.15, y=0.6).
- L0: big red trap card "1/4 ?" (dfrac 1/4 with a red strike or red "trap" pill) beside "famous broken stick answer".
- L1: the purple left-quarter band pulses; the x cut mark jiggles inside it.

**question**: question card text (top) + stick figure. L0 stick, L1 left-quarter band + x mark slides randomly inside [0,1/4] (discrete steps OK),
L2 y mark anywhere, L3 the three pieces rise and a small triangle outline with "?" appears to the right. Choices row A–E visible (any time from L3). L4 name line (no extra visual).
Example cut positions (x=0.15, y=0.6 → pieces 0.15, 0.45, 0.40) are a valid triangle; don't label their lengths numerically.

**asked**: L0 highlight "within 1/4 of the left end" and "anywhere" in the question text (Mark sweep). L1 highlight "form a triangle".

**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-rule** (chapter): three bars (pieces) and a triangle. L0: longest bar red, the other two laid end to end beside it, show "longest < other two".
L1: KaTeX row: other two = 1 − L. L2: rows `L < 1 - L` → `2L < 1` → `L < \dfrac12` (put the middle row on screen; don't skip it).
L3: rule card (green border): "every piece < 1/2".

**sol1-left**: stick again. L0: x mark at 0.15 inside the band, label "0 ≤ x ≤ 1/4". L1: y mark at 0.08 (left of x).
L2: right piece from x to 1 coloured red, bracket label "1 − x ≥ 3/4". L3: red "✗ no triangle" stamp.

**sol1-window**: x = 0.15 (px 470). L0: y moves to the right of x. L1: label the three pieces x | y − x | 1 − y above the stick.
L2: left piece green check, "x ≤ 1/4 < 1/2". L3: right-piece condition `1 - y < \dfrac12 \Rightarrow y > \dfrac12`; shade [1/2,1] lightly; tick at 1/2 (px 960).
L4: middle-piece condition `y - x < \dfrac12 \Rightarrow y < x + \dfrac12`; mark x + 1/2 = 0.65 (px 1170).
L5: green window bracket from 1/2 (px 960) to x+1/2 (px 1170). L6: bracket label "length = x"; also show x's own length (px 260–470) copied/slid up onto the window to show they match (same 210 px).

**sol1-average**: L0: KaTeX `P(\text{triangle}\mid x) = x` (stick length 1, so window length = chance).
L1: x mark steps to 0 (window collapses to nothing, label 0) then to 1/4 (px 610; window 960–1310, label 1/4). L2: x at 1/8 (px 435; window 960–1135, label 1/8).
Side mini-graph (right half, below the stick, above y 860): horizontal axis x from 0 to 1/4, vertical "window" 0 to 1/4, equal scale, a straight line from (0,0) to (1/4,1/4);
the three points appear with L1/L2. L3: shade the x-axis 0..1/4 uniformly ("equally likely"). L4: mark the middle point (1/8, 1/8) and the dashed average line at 1/8.
L5: answer badge "1/8" + choice B highlighted green, chime at end of line.

**sol2-setup** (chapter): tall rectangle, equal scale: x across 0..1/4, y up 0..1; each 1/4 = 180 px.
Rect px: left 860, right 1040, bottom 820 (y=0), top 100 (y=1). y labels at left: 0 (820), 1/4 (640), 1/2 (460), 3/4 (280), 1 (100); x labels below: 0 (860), 1/4 (1040).
L1: x axis draws, L2: y axis draws, L3: a few seeded random dots sprinkle inside (deterministic), caption "each dot = one pair of cuts".
Keep the stick figure small on the left (optional) to link a dot to its two cuts.

**sol2-region**: L0: draw line y = 1/2 (px y 460) and line y = x + 1/2 from (860,460) to (1040,280) (it only lives in the rect for x in [0,1/4]).
L1: shade the good triangle green: vertices math (0,1/2), (1/4,1/2), (1/4,3/4) → px (860,460), (1040,460), (1040,280). Only now.
L2: horizontal dividers at 640, 460, 280 → four 180×180 squares. L3: each square's diagonal (bottom-left to top-right) draws → 8 equal triangles, counter "8".
L4: the green triangle pulses ("1 of 8"). L5: "1/8" result. L6: tip card "chance changes with the cut → area does the averaging".
Check: the green triangle is exactly the lower-right half of the square [0,1/4]×[1/2,3/4] and its hypotenuse is that square's diagonal = the line y = x + 1/2. ✓

**traps** (chapter): one card per wrong choice, red border, sum/working on the card:
- L0–L2: card D "1/4": "both cuts free → 1/4 (classic)"; then "biggest window: x = 1/4 → 1/4"; show the mini-graph's top point with "most x give less".
- L3–L4: card A "1/16": `\dfrac14 \times \dfrac14 = \dfrac1{16}`, strike the second 1/4 with label "given, not a chance".
- L5–L6: card E "1/2": rectangle with the band y > 1/2 shaded (half of it), then the part above the line y = x + 1/2 turns red ("middle piece too long").
- L7–L8: card C "3/16": `\left(\dfrac18 + \dfrac14\right) \div 2 = \dfrac3{16}`; on the mini-graph the stretch x in [0,1/8) flagged as "skipped, tiny windows".

**variant** (chapter): stick with band [0,1/3] (px 260–727), label "within 1/3". L1: y anywhere; triangle "?".
**try2**: pause card, `<Countdown seconds={5}>`, the variant still visible.
**variant-answer**: L0: y left of x → right piece red "1 − x ≥ 2/3". L1: window bracket [1/2, x+1/2] (x example 0.2 → px 960–1240), "length x".
L2: mini-graph line 0..1/3, middle point 1/6. L3: answer badge "1/6", chime at line end.

**recap** (chapter): three-step card: "1. Fix the first cut  2. Find the window  3. Average it". Last line: `<SignOff text="Keep exploring!" />`.

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 10 Practice"; hook "Triangle Odds?" (96 px, dark text, "?" in purple). Figure, big: the stick across the frame with the left quarter
shaded purple, a purple dashed cut inside that quarter with a small "?" tag, a green dashed cut further right, and beside/above it a triangle outline
formed by three coloured pieces with a "?" inside. No 1/8, no 1/4 numbers, no choices, no captions.
