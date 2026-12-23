# Build brief: 2026-12-21-circle-over-corner-arcs

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-775` (difficulty 5). Answer **144 − 34π**
(choice B, index 1); key step: top circle radius **r = 4**. Variant (24 × 12 rectangle, quarter circles radius 12) answer
**288 − 81π** (r = 3).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with caption overrides for every π / equation line. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twins (keep visuals and wording different; publish spaced apart): `2026-12-14-three-arcs-leaves` (arcs in a 12 × 6
box, overlap area), `2026-12-14-small-ball-crate` and `2026-11-29-circle-in-the-gap` (same key idea: centre distance = sum
of radii + Pythagoras), `2026-12-21-square-on-tangent` (today, circle + right triangle), `2026-12-15-circle-wedged-at-c` (AMC 10 tangent circle
in a square). SAT videos checked: none has tangent circles. Our differentiator: the
"two sides add to 18 → 6-8-10" route (Solution 2).

Bank prompt (verbatim on the question card): "A square has side \(12\). Quarter circles with radius \(6\) are drawn at its
two bottom corners. A circle touches both quarter circles and the top side of the square. What is the area of the shaded
region?"
Choices (in this order, with letters A–E): \(144 - 36\pi\), \(144 - 34\pi\), \(144 - 27\pi\), \(144 - 25\pi\), \(144 - 16\pi\).

Hook pattern: **number prompt** (assigned), worded "How big is Kurt's top circle? Lock in a radius first!"
(10 words; no "guess"). It asks for the radius, which is no answer choice, makes no size claim and names no method.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (both appear on question L1, "Hi, I'm Vantee.").
- Never show 4 (as a radius), "r = 4", 8, 10, 6-8-10, 18 (as a sum), 9π, 18π, 16π, 34π, or a ✓ on choice B before
  sol1-pythag L6 / sol1-area L3 as listed below. Pre-pause scenes (intro, question, asked, try1) show only 12, 6, 6, 144
  (asked L1) and the five choices.
- **No radius segment of the top circle before the pause** (a purple "?" inside it / an "r = ?" chip is fine).
- Variant: never show 3 (as r), 9, 15, 81π, 288 − 81π, or 9-12-15 before variant-answer. The variant + try2 cards show
  only the variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
  Use `\dfrac` for fractions (never `\tfrac`). No chained false equations: one `=` claim per row as written below.
- Colors: quarter circles white with dark outline, top circle white with violet `#7b61ff` outline, shaded region light grey
  `#d9d9d9`; the right triangle in green `#0cc281`; traps red `#ef4343`; correct answer green `#21c45d`.
- Answer reveals (sol1-area L3, variant-answer L6): chime at the END of the line, strong motion beat.

## The figure: OFF-SCALE before the reveal (hard rule)
The bank SVG is exactly to scale (r = 4 reads off the 6). Redraw it **11.7% taller** so the radius doesn't read as 4:
- Units: width 12, **drawn height 13.4**. Quarter circles radius 6 centred at the bottom corners (they meet at the bottom
  midpoint). Top circle drawn radius **4.628**, centre (6, 8.772) in units (y up), tangent to the top edge and to both arcs
  (verify.py: the drawn radius rounds to 5, and the area read off it lands nearest choice A, never B).
- Scale 40 px/unit: 480 × 536 px. Labels: **"12" above the TOP edge** (a dimension line), **"6" "6" under the two bottom
  halves**. **No label on a vertical side** (a vertical 12 would act as a ruler).
- Intro/question position: bottom-left corner at (300, 820) → square x 300–780, y 284–820. Question card + choices on the
  right (x 860–1860).
- **Return to true scale on sol1-pythag L6** ("The radius is four!"): animate the height 13.4 → 12 (top edge slides down,
  top circle shrinks to r = 4 with centre (6, 8), the triangle follows). From then on true scale (480 × 480 px).
- Points (units, y up; L/R/C/T are builder-only names, NEVER shown as letters: "C" would clash with the Choice C chip):
  corner L = (0,0), corner R = (12,0), centre C = (6, 12 − r), touch point T on segment LC at distance 6 from L.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the off-scale figure, big, labels 12 / 6 / 6, shaded region grey. A purple "?" inside the top circle and a pill
"Kurt's square" above it. On "Lock in a radius": a chip "r = ?" pops next to the top circle. Numbers: 12, 6 (labels).

### question, 7 lines
L1: figure stays left; the full prompt card and the A–E choice row appear on the right (by ~5 s).
- L2: highlight "side 12". Numbers: 12. L3: highlight "radius 6" and the two arcs pulse. Numbers: 6.
- L4: highlight "touches both quarter circles and the top side"; the 3 touch points blink on the figure (two arc touch
  points + the top touch point); then highlight "area of the shaded region" and the grey region pulses.
- L5–L7: each choice chip glows as it is read (A, B / C, D / E). Numbers: the choices.

### asked, 2 lines
"What we know" panel on the right (card shrinks).
- L1: row `12 × 12 = 144`; the three white pieces get a soft white glow, a label "take these away". Numbers: 12, 144.
- L2: two quarter circles get a dark check "known (radius 6)"; the top circle gets "r = ?" in purple. Numbers: 6.

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, figure + prompt + choice row still visible.

### sol1-center (chapter "Solution 1: the Pythagorean theorem"), 4 lines
Figure (still off-scale) center-left, equation panel right.
- L1: a short vertical purple segment from the top touch point down to C, labelled *r*; dot at C. Numbers: none new.
- L2: a dashed vertical middle line; a horizontal green segment from the left corner L along the bottom to under C,
  labelled 6. Numbers: 6.
- L3: a green vertical segment from (6,0) up to C, labelled `12 − r`; panel row `height = 12 − r`. Numbers: 12.
- L4: segment L→C in green, passing through T (dot at T); split it: L→T dark "6", T→C purple "*r*"; panel row
  `center to center = 6 + r`. Numbers: 6.

### sol1-pythag, 6 lines
- L1: the right triangle (L, (6,0), C) fills light green; right-angle mark at (6,0); leg labels 6 and `12 − r`, slanted side
  `6 + r`. Numbers: 6, 12.
- L2: panel row `6^2 + (12 - r)^2 = (6 + r)^2`. Numbers: 6, 12.
- L3: row `36 + 144 - 24r + r^2` (left side, with a bracket "left"). Numbers: 36, 144, 24.
- L4: row `36 + 12r + r^2` (bracket "right"); then the full row `36 + 144 - 24r + r^2 = 36 + 12r + r^2`. Numbers: 36, 12.
- L5: in that row, `36` and `r^2` cross out on BOTH sides together (`\cancel` every cancelled term); new row
  `144 - 24r = 12r`. Numbers: 36, 144, 24, 12.
- L6: row `36r = 144`, then row `r = 4` (two rows, not chained). Then the figure morphs to true scale (see above); the
  triangle keeps its symbolic labels (no 8 / 10 yet). Badge "r = 4" by the top circle. Numbers: 24, 36, 144, 4.

### sol1-area, 3 lines
True-scale figure left, panel right.
- L1: each quarter circle flashes with label `36\pi \div 4 = 9\pi`; top circle label `4^2\pi = 16\pi`.
  Numbers: 36π, 4, 9π, 16π.
- L2: row `144 - 9\pi - 9\pi - 16\pi` builds term by term as each piece lifts out of the square (no total yet). Numbers: 144.
- L3: the row completes `= 144 - 34\pi`; choice B chip turns green with a ✓ (strong beat; chime at line end).
  Numbers: 144, 34π.

### sol2 (chapter "Solution 2: two sides that add to 18"), 7 lines
True-scale figure with the green triangle, panel right.
- L1: the two changing sides glow (leg `12 − r`, slanted `6 + r`); row `(12 - r) + (6 + r)`. Numbers: 12, 6.
- L2: the two `r` terms cancel (`\cancel` both) → `= 18`. Numbers: 18.
- L3: card "leg 6, other two sides add to 18". Numbers: 6, 18.
- L4: a small 3-4-5 triangle grows ×2 into 6-8-10 and lands on our triangle; rows `6, 8, 10 = 2 × (3, 4, 5)` and
  `8 + 10 = 18`. Numbers: 6, 8, 10, 3, 4, 5, 18.
- L5: rows `12 - r = 8` and `r = 4`. Numbers: 12, 8, 4.
- L6: a ghost triangle with a bigger circle: slanted side stretches (arrow up), leg shrinks (arrow down), red "no match".
  No new numbers (don't label the ghost).
- L7: pill "When to use it: a leg + the slanted side = a number you know". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice chip; the figure (true scale) beside it shows the trap.
- L1 (E): only the top circle is lifted out; the two quarter circles flash red "forgot these!". Row `144 - 16\pi`.
  Numbers: 144, 16π.
- L2 (D): one quarter circle + the top circle lifted out; the other quarter circle flashes red. Row
  `9\pi + 16\pi = 25\pi`. Numbers: 144, 25π, 9π, 16π.
- L3 (C): a dashed red band from height 6 (the arcs' tops at the corners) to the top edge; a dashed red circle of
  diameter 6 inside it. No numbers except 6.
- L4: row `r = 3`, row `18\pi + 9\pi = 27\pi`; then the real circle's bottom point (height 4) highlighted below the
  dashed line with a label "height 4". Numbers: 3, 18π, 9π, 27π, 4.
- L5 (A): a red full circle of radius 6 ghosted over the square, row `\pi \times 6^2 = 36\pi`. Numbers: 144, 36π, 6.
- L6: rows `9\pi + 9\pi + 16\pi = 34\pi` (green) and `34\pi \ne 36\pi`. Numbers: 34π (9π, 16π already shown).

### variant (chapter "Your turn: a wider box"), 2 lines
New figure, OFF-SCALE: width 24 units, **drawn height 13.6** (real 12), quarter circles radius 12 at the bottom corners,
top circle drawn r = **3.612**, centre (12, 9.988), tangent to the top and both arcs (verify.py: rounds to 4, not 3).
Scale 25 px/unit → 600 × 340 px, centered. Labels: "24" above the top edge, "12" "12" under the bottom halves; no vertical
label; text "24 × 12 rectangle" on the card. Purple "?" in the top circle, no radius segment. In the true figure the
radius-12 arcs end exactly at the top corners; stretched to 13.6 they stop 1.6 units short of the top. That gap is
INTENTIONAL (off-scale): don't "fix" it; it closes at the variant-answer L3 morph.
- L1: Numbers: 24, 12, 12. L2: touch points blink, grey region pulses, "Shaded area?". No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Wider box: the answer"), 6 lines
Keep the off-scale figure until L3.
- L1: green triangle: leg 12 (bottom), leg `12 − r`, slanted `12 + r`. Numbers: 12.
- L2: rows `(12 - r) + (12 + r) = 24` and `9, 12, 15 = 3 × (3, 4, 5)`. Numbers: 12, 24, 9, 15, 3, 4, 5.
- L3: rows `12 - r = 9` and `r = 3`; figure morphs to true height 12 (r 3, centre (12, 9)). Numbers: 12, 9, 3.
- L4: labels `36\pi` on each quarter circle, `9\pi` on the top circle; row `36\pi + 36\pi + 9\pi` (no total yet).
  Numbers: 36π, 9π.
- L5: the three white pieces lift out of the rectangle; row `24 \times 12 - 36\pi - 36\pi - 9\pi` (no total). Numbers: 24, 12.
- L6: rows `= 288 - 81\pi` (big, green badge; chime at line end). Numbers: 288, 81π.

### recap (chapter "Recap"), 2 lines
- L1: card: two circles touching from outside, a segment joining centers through the touch point, labelled `R + r`; text
  "Touching from outside: centre to centre = sum of the radii". No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Draw a few touching circles of your own and measure them. Have a great week!" />`

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"What's Left Gray?"**. Figure: the OFF-SCALE square (big), grey shading, purple "?"
in the top circle, labels 12 / 6 / 6. Never 34π, no r = 4, no choice row.

## Title + thumb pairs (pick: #1)
1. "Circle on Two Quarter Circles: Shaded Area? | AMC 8 Geometry" (60) + "What's Left Gray?"
2. "Square, 2 Quarter Circles, 1 Circle: Area? | AMC 8 Geometry" (59) + "How Big Is the Top?"
3. "Circle Wedged Over Two Arcs: Shaded Area? | AMC 8 Geometry" (58) + "Lock In a Radius"
4. "12 Square, Two Corner Arcs, One Circle | AMC 8 Geometry" (55) + "Gray Part = ?"
5. "What Fits Above Two Quarter Circles? | AMC 8 Geometry" (53) + "Find the Gray"
#1 wins: "quarter circles" + "shaded area" are what a parent types; #2 reads too close to the existing
"Half Circle + 2 Quarter Circles: Overlap?", and #5 echoes "What Fits Under Touching Circles 4 and 9?".
Query test: "AMC 8 quarter circle shaded area", "circle tangent to two quarter circles", "AMC 8 geometry circle in square".
