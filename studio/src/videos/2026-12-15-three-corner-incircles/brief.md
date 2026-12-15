# Build brief: 2026-12-15-three-corner-incircles

AMC 10-style explainer (app-first, `"mp4": "pending"`), question `amc_practice_amc10_geometry_template:c1-299` (difficulty 5).
Answer **14/3** (choice E, index 4). Variant (sides 7, 15, 20, same construction) answer **2**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; the `captions` map gives the on-screen text. Line numbers below are 1-based within
each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different.** `2026-12-01-touch-point-triangle` (c1-298: 13-14-15 incircle, tangent pieces, corner
triangles, touch-point triangle area) and `2026-12-15-two-centers-one-apart` (c1-297, 13-14-15 incircle/circumcircle) are the same
topic, not the same problem. Don't reuse their figure styling: here the corner triangles are TINTED copies (one color each) with
their own small circles, and the big circle is a soft outline.

Bank prompt (verbatim on the question card): "A triangle has side lengths \(13\), \(20\), and \(21\). Three lines are drawn
tangent to its inscribed circle, one parallel to each side. Each line cuts off a small triangle at a corner. What is the sum of
the radii of the inscribed circles of the three small triangles?"
Choices (this order): A 7/9, B 14/9, C 7/3, D 28/9, E 14/3 (render with `\dfrac`, ≥ 48 px).

Hook pattern: **surprise claim**, a true, checkable fact that sounds unlikely: the lopsided 13-20-21 triangle has a whole-number
area (126, proved in sol1-radius L2: "Whole, as promised!"). It names no method for the radii, makes no size claim, rules out no choice.
Character: **Ophelia** (only in the intro line; "her puzzle" in question L2).

## Global rules
- **The answer equals the big circle's radius.** Never show or say r, "14/3", "28/3", "radius = area / s", or 126 before
  sol1-radius (126 first in sol1-radius L2, 126/27 in L3, **14/3 only on L4 "Fourteen over three!"**, with a ✓ on choice E and a chime
  at the END of L4). The intro/question/asked/try1 scenes show no area value, no radius, no tangent pieces (6, 7, 14), no 27.
- Before the pause, do NOT draw the three small incircles (they'd show the sum visually). Show the corner triangles tinted, each
  with a small "r = ?" dot/question mark inside. Small circles appear first in sol1-scale L4.
- Never show the variant answer 2 (or "42/21 = 2") before variant-answer L4 ("Two!", chime at end). try2/variant cards show only
  the variant question, no choices.
- Don't letter the vertices A/B/C (collides with "Choice B"). Name corners by the side across ("corner across from 21" = top).
- Every spoken result stays on screen ≥ 2 s. Shown == said: the numbers listed per line are the NEW numbers for that line.
- Use `1/2` or `\dfrac` in KaTeX, never `\tfrac`. Never chain equations (`12 − 28/3 = 8/3` on one row, `8/3 ÷ 12 = 2/9` on the next).
- Traps in error red `#ef4343`; correct in success `#21c45d`. Corner colors: top corner (across 21) primary `#0cc281`; lower-left
  corner (across 20) secondary `#7b61ff`; lower-right corner (across 13) amber `#f5a524`.

## Figures
**Pre-pause figure (OFF-scale, intro → try1).** Triangle px: top T(800,500), left L(380,760), right R(1500,760). Labels: TL = "13",
TR = "20", LR = "21". Incircle center (813.6, 636.6), radius 123.4. verify.py checks that measuring r against any label gives 3.25,
3.3 or 2.31 (never nearest 14/3), and no angle is near 90°. Scale this whole figure as a unit if needed (keep proportions). The three
cut lines: parallel to each side, tangent to the circle on the far side from that side (compute from the incircle: offset the side's
line by 2r toward the opposite corner). Tint the three corner triangles.

**Post-pause figure (true scale, sol1 onward).** Units: L(0,0), R(21,0), T(5,12); incenter (7, 14/3), r = 14/3. At 60 px/unit with
L at px (330,800): T(630,80), R(1590,800), I(750,520), r 280 px. That's too tall next to equations: use 36 px/unit (scale 0.6),
placed on the left (e.g. L at (120, 760)), equations on the right (x ≥ 1000). Corner triangles (homothety from the corner, scale k):
- top (across 21): k = 6/27 = 2/9; cut points on TL and TR at y = 28/3 units; small center = T + k(I − T), radius 28/27 units.
- lower-left (across 20): k = 7/27; small radius 98/81 units.
- lower-right (across 13): k = 14/27; small radius 196/81 units.
(At 60 px/unit verify.py printed: top cut (563,240)-(843,240), small center (656.7,177.8) r 62.2; left cut (407.8,613.3)-(656.7,800),
center (438.9,727.4) r 72.6; right cut (1092.2,426.7)-(936.7,800), center (1154.4,654.8) r 145.2. Multiply offsets by 0.6 for 36 px/unit.)
Tangent pieces: from the top corner 6 along each side, lower-left 7, lower-right 14 (touch points: on LR at 7 from L; on TL at 6 from T;
on TR at 6 from T).

## Scenes
### intro (chapter "The question" at 0:00), 1 line, ≤ 6 s
Frame 0: off-scale triangle with labels 13, 20, 21 (big, center). On "whole-number area" a pill "Area = whole number?" pops
(no value). No circle yet is fine; the incircle can fade in at the end.

### question, 6 lines (full question card AND the choice row on screen by ~8 s)
L1 ("Hi, I'm Vantee."): figure shrinks to the left (scale ~0.7); the full prompt card + the 5-choice row appear on the right at the
start of L1 (both visible by ~8 s). L2: incircle draws in. L3: the three cut lines draw one by one, corner triangles tint.
L4: "r = ?" marks in the three corners. L5–L6: choice chips pulse A, B, C then D, E as read.

### asked, 2 lines
L1: highlight each tinted corner with its "?" dot. L2: "r₁ + r₂ + r₃ = ?" row; one cut line glows where it touches the big circle,
on the side facing its corner.

### try1 (pause, hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question card + choices still visible.

### sol1-pieces (chapter "Solution 1: tangent pieces"), 4 lines — switch to the true-scale figure
L1: from one corner, the two tangent segments flash in the same color with equal tick marks. L2: "13 + 20 + 21 = 54" then
"54 / 2 = 27" (two rows). L3: label pieces at each corner: "27 − 21 = 6" (top), "27 − 20 = 7" (lower left), "27 − 13 = 14" (lower right),
the pieces get labels 6, 7, 14 on the figure. L4: three check rows "6 + 7 = 13", "6 + 14 = 20", "7 + 14 = 21", each side flashes.

### sol1-perimeter, 4 lines
L1: zoom/highlight the top corner triangle (green). L2: the cut line's two ends: from each end, the piece along the side and the piece
along the cut line (to its touch point) flash equal. L3: animate the two cut-line pieces swinging/sliding onto the sides so the small
perimeter becomes "6 + 6"; row "2 × 6 = 12". L4: rows "2 × 7 = 14" (lower-left, purple) and "2 × 14 = 28" (lower-right, amber).

### sol1-scale, 4 lines
L1: "same angles" arcs on the top corner triangle and the big one (parallel cut). L2: rows "12/54, 14/54, 28/54" (`\dfrac`).
L3: "12 + 14 + 28 = 54" → "scales add to 1" (green). L4: NOW the three small circles draw in; a bar of three colored segments (their
radii, to scale) slides to sit exactly along the big circle's radius (no number on it). Hold 1.0.

### sol1-radius, 4 lines
L1: "Area = √(27 × 6 × 7 × 14)". L2: "= √15876" next row, "= 126" next row (separate rows, no chain), pill "whole number ✓". L3: "Area =
r × 27" row, then "r₁ + r₂ + r₃ = r = 126/27". L4: "= 14/3" big in green, choice E chip ✓, chime at end of the line.

### sol2 (chapter "Solution 2: heights"), 5 lines
L1: true figure, base 21 highlighted. L2: dashed height from top: "h = 2 × 126 / 21 = 12" (one equation), then "diameter = 28/3" with
the vertical diameter drawn. L3: top triangle height bracket: "12 − 28/3 = 8/3" row, "(8/3) ÷ 12 = 2/9" row. L4: "2/9 = 6/27" row, and a ✓
beside the sol1 top-corner piece 6 (27 − 21 = 6, so its scale was 6/27). L5: two small cards "one corner → heights", "all three
→ tangent pieces".

### traps (chapter "Common traps"), 6 lines
Choice chips row on top; each line marks its chip red with the story row.
L1: B: "(r₁ + r₂ + r₃) ÷ 3 = 14/9" ("averaging"). L2: C: "126 ÷ 54 = 7/3" (whole perimeter, not 27). L3: A: "7/3 ÷ 3 = 7/9".
L4: D: three copies of the top (green) small circle placed in all three corners. L5: "2/9 × 14/3 = 28/27" row, "3 × 28/27 = 28/9" row.
L6: the real three circles (different sizes) replace the copies; scales 6/27, 7/27, 14/27 under them.

### variant (chapter "Your turn: sides 7, 15, 20"), 2 lines
New, off-scale-ish obtuse triangle labelled 7, 15, 20 with incircle and the three tinted corners, "r = ?" marks, no small circles
(any honest shape is fine; it's an obtuse triangle, 7² + 15² < 20²). Card: "Sides 7, 15, 20. Sum of the three small radii?"

### try2 (pause, hold 5), variant question only.

### variant-answer (chapter "Sides 7, 15, 20: the answer"), 4 lines
L1: "42 / 2 = 21", "√(21 × 14 × 6 × 1)". L2: "= √1764", "= 42". L3: "r₁ + r₂ + r₃ = r = 42/21". L4: "= 2" green, chime at end.

### recap (chapter "Recap"), 3 lines
L1: the three corner perimeters 12 + 14 + 28 merging into 54; "scales add to 1". L2: "r₁ + r₂ + r₃ = r" for every triangle (show it
on a second, different triangle shape, no numbers). L3: `<SignOff start={at(scene, 2, 0.1)} text="Draw any triangle tonight, trim its three corners, and compare the circles. See you around!" />`

## Packaging
Title + thumb-hook pairs (≤ 60 chars):
1. **Cut 3 Corners Off: Add the Incircle Radii | AMC 10 Geometry** (59) / thumb **"Tiny + Tiny + Tiny?"** ← picked
2. Cut Off 3 Corners: Sum of the Inradii? | AMC 10 Geometry (56) / "Three Baby Circles?"
3. Snip 3 Corners: Sum of 3 Incircle Radii | AMC 10 Geometry (57) / "Add the Little Ones?"
4. 13, 20, 21 Triangle: Three Corner Circles | AMC 10 Geometry (59) / "How Big, All Together?"
5. Ophelia's Triangle Loses 3 Corners | AMC 10 Geometry (52) / "Tiny Circles, Total?"
Picked 1 over 2: "Incircle" is what parents/kids search ("AMC 10 incircle problem"); "inradii" is rarer. Thumb shares no word with the title.
Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice"): hook "Tiny + Tiny + Tiny?" at 96 px; the off-scale triangle with the big circle,
three tinted corners each with a small circle outline and a "?" (no numbers besides 13, 20, 21 labels optional; no answer, no choices).
