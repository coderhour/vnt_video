# Builder brief: 2026-12-22-tetrahedron-sliding-edges

Question `amc_practice_amc10_mock_test_template:c2-091` (AMC 10, level 4). Answer **C, 40**. Variant answer **42**.
58 lines. Hook pattern: which is bigger / guess first. App-first (`"mp4": "pending"`): no full render.
Contract: `narration.json` + `verify.py` (run it: all checks pass). Don't change maths or meaning.

## 3D drawing convention (all scenes)
World axes: x to the right, y into the depth, z up. Oblique projection (one helper, used everywhere):
`screen(x,y,z) = (ox + s*x + 0.46*s*y, oy - 0.29*s*y - s*z)` with s = 56 px/unit (main figure, origin (560,700)) or s = 44 (hook, two figures).
Edges AB (green #0cc281, thick) and CD (purple #7b61ff, thick) are the two "sticks"; the other four edges are thin grey #333 lines;
hidden edges dashed. A faint floor grid under AB helps the depth read. Gap segment (the shortest distance, 5) = orange dashed with a small
right-angle mark at BOTH ends. Labels A B C D P at 48 px, never on top of a line. Keep the stage above y ≈ 860.

Key positions (all verified in verify.py):
- **Start** (hook left, solution 1 start, solution 2): A(0,0,0) B(6,0,0) C(2,-3,5) D(2,5,5); P(2,0,0) on AB, Q(2,0,5) on CD (gap PQ = 5).
  s=56, origin (560,700): A(560,700) B(896,700) C(595,469) D(801,339) P(672,700) Q(672,420).
- **Hook right**: same A, B; C(2,1,5) D(2,9,5) (CD slid 4 along its line). s=44, origin (1040,700): A(1040,700) B(1304,700) C(1148,467) D(1310,365).
  Hook left at s=44, origin (200,700): A(200,700) B(464,700) C(227,518) D(389,416).
  (D sits almost straight above B on screen in the right figure; nothing relies on it, but don't add a DB highlight.)
- **Easy spot** (end of solution 1): A(2,0,0) B(8,0,0) C(2,0,5) D(2,8,5). s=56, origin (560,700): A(672,700) B(1008,700) C(672,420) D(878,290).
  Right angle at A between AC and AB, right angle at C between AC and CD.
- PA = 2, PB = 4 (P is NOT the midpoint: don't label PA, PB with numbers; they stay letters, only "PA + PB = 6" is shown).

## Scenes
**intro** (L0–1, ≤ 8 s, figure from frame 0): two tetrahedra side by side (hook left / hook right), AB identical, CD shifted.
Above them "Left or right?" with "L" / "R" chips. L1: a ghost of CD slides from the left position to the right one along a dotted line
(the line of CD), arrow along it. Never show volumes or "=" here.

**question** (L0–5): question card on the right (KaTeX: AB = 6, CD = 8, AB ⟂ CD, distance 5, "Volume?"), start figure on the left (s≈48 so it fits).
L2: AB = 6 label on AB, CD = 8 on CD. L3: right-angle hint (small "⟂" between the two lines) + orange dashed gap PQ labelled 5.
L5: choice row (A) 20 (B) 32 (C) 40 (D) 48 (E) 80, KaTeX ≥ 48 px.

**asked** (L0–2): L0 shade the four faces lightly one by one (triangle base + apex), "4 corners" counter. L1: highlight only AB and CD,
the other edges fade to 30%. L2: pulse the gap 5 with its two right-angle marks; "Goal: volume" pill.

**try1**: pause card, `<Countdown seconds={5}>`, question + figure stay visible.

**sol1-slide** (chapter "Solution 1: Slide the edges"):
- L0: formula row `V = \tfrac13 \times \text{base area} \times \text{height}` (use \dfrac, ≥ 48 px).
- L1: C and D slide together along their line (keep CD = 8, a dotted extension of line CD shows the track) from s=-3 to s=1 and back;
  step it smoothly, it's always a valid tetrahedron. Left/right hook thumbnails can sit small in a corner.
- L2: shade triangle ACD (light purple); base CD highlighted.
- L3: draw the distance from A to line CD (thin dashed, right-angle mark) and keep it while CD slides: it doesn't change. (Its length is √29; don't show a number.)
- L4: show the plane through A and line CD as a faint translucent quadrilateral; "same area" tick.
- L5: B's height to that plane: thin dashed perpendicular from B to the plane, label "h", unchanged while CD slides.
- L6: the one strong motion beat: "L = R" stamp in green with a soft chime at the END of the line.

**sol1-easy** (L0–4): L0 A and B slide along AB's line (same treatment). L1 animate from Start to Easy spot: first CD slides so C sits at Q(2,0,5),
then AB slides so A sits at P(2,0,0) (two steps, each along its own line). L2: the gap segment with right-angle marks at both ends.
L3: the gap now runs A→C, label 5 on AC. L4: right-angle marks at A (AC ⟂ AB) and at C (AC ⟂ CD), both glow.

**sol1-volume** (L0–5): L0 shade triangle ACD (vertical wall, right angle at C). L1: legs 5 (AC) and 8 (CD), row `\tfrac12 \times 5 \times 8 = 20`.
L2: AB glows, small right-angle marks at A against AC and against the CD direction; "sticks straight out". L3: label height 6 on AB.
L4: row `\tfrac13 \times 20 \times 6 = 40`. L5: answer chip "C · 40" (success #21c45d, chime at line end). No 40 on screen before L4.

**sol2-cut** (chapter "Solution 2: Slice it in two"), Start figure:
- L0: tetrahedron outline, a knife icon / "2 pyramids" pill.
- L1: the cutting plane x = 2: a translucent vertical rectangle containing line CD, standing across AB. Right-angle mark where it meets AB.
- L2: small row "CD ⟂ AB" ticks.
- L3: point P at (2,0,0) appears with label P.

**sol2-slice** (L0–2): L0 shade triangle PCD (orange tint), base CD = 8. L1: gap PQ dashed from P up to Q on CD, right-angle marks at P (with AB) and Q (with CD),
label 5. L2: row `\tfrac12 \times 8 \times 5 = 20` (Q lies between C and D: the slice is not a right triangle, PQ is its height).

**sol2-sum** (L0–5): L0 top pyramid A-PCD tinted green, segment PA highlighted (it is perpendicular to the slice). L1 bottom pyramid B-PCD tinted
purple, PB highlighted. L2: row `\tfrac13\cdot20\cdot PA + \tfrac13\cdot20\cdot PB`. L3: `PA + PB = 6` → `\tfrac13 \times 20 \times 6 = 40`.
L4: pattern row `\tfrac16 \times 6 \times 8 \times 5` (6, 8, 5 coloured like AB, CD, gap). L5: rule card `V = \tfrac16 \times AB \times CD \times \text{gap}` with "if AB ⟂ CD".

**traps** (chapter "Common traps"), one red (#ef4343) trap card per line, sums on the card:
- L0: A 20 = `\tfrac12 \times 8 \times 5` "slice area, not a volume" (area icon).
- L1: B 32 = `\tfrac16 \times 6 \times 8 \times 4` with the 4 crossed and "gap is 5".
- L2: D 48 = `6 \times 8` "no gap, no ⅙".
- L3–4: E 80 = `\tfrac13 \times 6 \times 8 \times 5`; on L4 show `\tfrac13 \times \tfrac12 = \tfrac16` with the missing ½ in red.
- The correct C 40 stays as a small green chip in a corner.

**variant** (chapter "Your turn: a variant"): new card: AB = 4, CD = 9, AB ⟂ CD, distance 7, "Volume?". Small Easy-spot-style figure
A(0,0,0) B(4,0,0) C(0,0,7) D(0,9,7) or reuse the start drawing with new labels (verify.py checks every placement gives 42).
**try2**: pause card `<Countdown seconds={5}>`.
**variant-answer**: L0 `\tfrac16 \times 4 \times 9 \times 7`, L1 `4 \times 9 = 36`, `36 \times 7 = 252`, L2 `252 \div 6 = 42` (chime at line end). No 42 before L2.

**recap** (chapter "Recap"): L0 small slide animation (CD gliding, volume meter fixed), L1 two icons "slide" / "slice", L2 rule card again,
L3 `<SignOff start={at(scene, 3, 0.1)} text="You have got this!" />`.

## Global rules
- Never show 40 (or "= 40") before sol1-volume L4; never a volume readout during any slide animation.
- Never show 42 before variant-answer L2.
- The hook never shows "equal"; the L = R reveal is sol1-slide L6.
- Spoken "A B" = on screen AB etc.; every number spoken is on screen at that moment.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Which Is Bigger?"** (shares no word with the title).
Figure: the two hook tetrahedra side by side, big, AB green and CD purple, labels 6 and 8 on the sticks, a dashed 5 gap on each,
a "?" between them. No answer, no "=", no choices.
Title: "Edges 6 and 8, Five Apart: Volume? | AMC 10 Tetrahedron".
Pairs considered: (1) "Slide One Edge, Same Volume? | AMC 10 Geometry" / "Left or Right?"; (2) "Is It 80? Tetrahedron Trap | AMC 10 3D Geometry" / "Slide It?";
(3) "Tetrahedron Volume From Two Edges | AMC 10 Geometry" / "Which Is Bigger?"; (4) "Two Sticks, 6 and 8: Find the Volume | AMC 10 Geometry" / "Bigger One?";
(5) chosen. It won over (1) because its numbers from the problem pull the click and "Tetrahedron" passes the query test ("AMC 10 tetrahedron volume").
