# Build brief: 2026-12-14-half-circle-on-leg

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-823` (difficulty 5). Answer **6** (choice B,
`correct_index` 1). Variant (AC = 12, BC = 9, AB = 15, half circle on BC) answer **4**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (same topic, not the same problem): `2026-11-29-inner-circle-knows` (equal tangent pieces in a right triangle)
and `2026-11-19-two-circles-right-triangle`. Keep visuals different from them (no incircle-with-three-touch-points
diagram as the main figure). The hinted nearest video `2026-10-31-bisector-parallel-zh` is unrelated (isosceles bisector).

Bank prompt (verbatim on the question card): "Right triangle \(ABC\) has a right angle at \(C\), \(AC = 12\), \(BC = 16\)
and \(AB = 20\). A semicircle has its diameter on \(BC\), with one end at \(C\), and its arc touches \(AB\), as shown. What
is the radius of the semicircle?"
Choices (in this order): A 4, B 6, C 8, D 10, E 12.

Hook pattern: **direct challenge** ("Talia bets you can't find this half circle's radius. Prove her wrong!"). No size
claim, no method named, no choice ruled out. Talia is only in the hook (and the Thumb); no figure of her needed, a small
"Talia's challenge" pill is enough.

## Global rules
- Never show 6 as the radius, a ✓ on choice B, "r = 6", "OB = 10", "TB = 8", "AT = 12", the point T, the radius OT or the
  segment AO before the pause card ends. Before `sol1-pythag` L7 ("Six!") never show 6 or r = 6 anywhere (the row
  `32r = 192` is the last row before it; the reveal row `r = 6` appears ON L7, chime at the END of L7).
- Variant: never show 4, "r = 4", "TB = 3" or "OB = 5" before `variant-answer`. `variant-answer` L5 ("Four!") is the reveal,
  chime at the end of the line. The variant and try2 cards show only the variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row, never a chained equation
  (`(16 − r)² = r² + 64` and `256 − 32r + r² = r² + 64` are separate rows). Use `\dfrac` for fractions (never `\tfrac`).
- Segment names in KaTeX as \(AC\), \(AB\) etc.; points A, B, C, O, T as 48 px+ labels outside the figure lines.
- Colours: triangle `#333333`, half circle (arc + diameter) secondary `#7b61ff`, radius / center O primary `#0cc281`,
  equal tangent pieces both in primary `#0cc281` with matching tick marks, leftover TB piece `#7b61ff` dashed highlight,
  traps `#ef4343`, correct `#21c45d`. Right-angle marks as small squares.
- The arc is the UPPER half of the circle (inside the triangle). Never draw the lower half.

## Figures (two drawings of the same triangle)

**Figure P (pre-pause, intro → try1): OFF SCALE on purpose.** The true shape is 12 : 16 (BC longer). Draw it TALL and
NARROW, AC : BC drawn = 330 : 130 (verify.py `DRAW_MAIN`; any ratio ≥ 2.25 passes). At true scale every ruler (AC, BC,
AB, sums, perimeter, area) points the eye at 6; with this shape the BC ruler reads ~7.7 (nearest 8) and every other ruler
~2.3–4.7 (nearest 4), never 6. Coordinates (left half of the frame):
- C = (300, 800), A = (300, 173), B = (547, 800). Right-angle square at C.
- Half circle: center O = (419, 800), radius 119 px, upper half only, diameter from C (300) to (538, 800).
  (Arc ends 9 px short of B: keep B's label below-right so it doesn't collide.) The arc touches AB near (530, 756):
  do NOT mark that point before the pause.
- Labels: "12" left of AC (x ≈ 250, y ≈ 490), "16" under BC (x ≈ 423, y ≈ 850), "20" right of AB (x ≈ 470, y ≈ 470).
- Small grey tag under the figure: "not drawn to scale".

**Figure S (post-pause, all solution and trap scenes): TRUE SCALE, 30 px per unit.**
- C = (200, 780), A = (200, 420), B = (680, 780).
- O = (380, 780), r = 180 px, upper half circle from C to (560, 780).
- Touch point T = (488, 636) (AT = 12 units = 360 px from A along AB; TB = 240 px).
- Equation / note panel on the right: x 800–1880, y 140–840.
At the start of `sol1-tangents`, morph Figure P into Figure S (vertices slide, ~0.8 s). After the pause this is fine.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: Figure P, centred-left, with labels 12, 16, 20. The half circle draws itself (arc from C) in the first 0.6 s.
A pill top-left "Talia's challenge" fades in; a "radius = ?" chip to the right of the figure (O is not named yet). Numbers: none spoken; 12/16/20 labels are part of the figure (fine).

### question, 6 lines
The question card (verbatim prompt) appears on the right (x 760–1860) at the START of the scene (≈ 4 s), and the
answer-choice row (A 4 · B 6 · C 8 · D 10 · E 12, chips ≥ 48 px) appears under it by ≈ 8 s (before L5 is spoken is
fine; it must be on screen by ~8 s). Highlight sweep per line:
- L1: highlight "right angle at C"; pulse the right-angle square at C.
- L2: highlight "AC = 12, BC = 16, AB = 20"; pulse each label as it's said.
- L3: highlight "diameter on BC, one end at C" and "arc touches AB"; glow the diameter, then the arc.
- L4: highlight "radius"; the "radius = ?" chip pulses.
- L5: choice chips pulse in turn A–E as read.
- L6 ("Hi, I'm Vantee."): nothing new.

### asked, 1 line
Right panel "What we know" (replace the card, keep choices row small at the bottom-right):
- "center on BC" (dot on the diameter, unlabelled, pulsing at O's drawn spot), "arc touches AB" (small glow on AB, no
  point), "find: radius". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, Figure P + prompt card + choice chips visible, calm.

### sol1-tangents (chapter "Solution 1: Equal tangents"), 6 lines
Figure S (morph at scene start).
- L1: dot + label O at (380, 780); radius r drawn from O straight up to (380, 600) in green with label "r".
- L2: AC glows; right-angle square at C pulses; a small note "AC ⟂ diameter → touches only at C". Numbers: none.
- L3: point T appears at (488, 636) with a small pop; label "T".
- L4: both pieces AC and AT light up green with single tick marks. Panel row: "tangents from A are equal".
- L5: panel row `AT = AC = 12`; label "12" on AT. Numbers: 12.
- L6: TB highlighted purple; panel row `TB = 20 − 12 = 8`; label "8" on TB. Numbers: 20, 12, 8.

### sol1-pythag, 8 lines
Figure S stays; triangle OTB fills pale purple.
- L1: draw radius OT (green) from O (380, 780) to T (488, 636); right-angle square at T. Numbers: none.
- L2: labels on triangle OTB: "r" on OT, "8" on TB, "16 − r" under OB (O to B). Numbers: 8, 16.
- L3: row `(16 − r)² = r² + 8²`, then `= r² + 64` as its own row. Numbers: 16, 64.
- L4: row `256 − 32r + r² = r² + 64`. Numbers: 256, 32.
- L5: both `r²` struck in red (`\cancel` both); then row `256 − 32r = 64` and then row `32r = 192`. Numbers: 192
  (64 and 256 already on screen).
- L6: arrow "÷ 32" next to `32r = 192`; NO result yet.
- L7 ("Six!"): row `r = 6` in success green, big; choice B chip ✓ (green), confetti-light; chime at END of the line.
  Label on OT changes to "6".
- L8: OB label becomes "10"; row `6² + 8² = 100 = 10²`? NO chained equation: two rows `6² + 8² = 100` and `10² = 100`.
  Numbers: 6, 8, 10.

### sol2 (chapter "Solution 2: Split the area"), 7 lines
Fresh Figure S (OT drawn, labels AC 12, AB 20, BC 16 back; drop the r² rows).
- L1: segment AO draws in; triangle ACO fills pale green, triangle AOB fills pale purple.
- L2: green triangle: label legs 12 and r; row `\dfrac{1}{2} × 12 × r = 6r`. Numbers: 12, 6.
- L3: purple triangle: base AB (20) and height OT (r, right-angle square at T); row `\dfrac{1}{2} × 20 × r = 10r`.
  Numbers: 20, 10.
- L4: row `6r + 10r = 16r`. Numbers: 16.
- L5: row `\dfrac{1}{2} × 12 × 16 = 96` with the whole triangle outlined. Numbers: 96.
- L6: row `16r = 96` then `r = 6` (green). Numbers: 6.
- L7: pill "Use it when the radius is a height in two triangles".

### traps (chapter "Common traps"), 7 lines
Five small trap cards in red as each is discussed (B 6 stays green ✓ on the choice row at top).
- L1: card "C · 8 = TB": highlight TB in red on Figure S. Note "tangent length, not a radius".
- L2: ghost a red dashed half circle with center (440, 780) (the midpoint of BC), radius 240 px; it visibly crosses AB.
  Note "covers all of BC → cuts through AB". Numbers: 8.
- L3: card "E · 12 = AC": AC in red. "a tangent piece".
- L4: card "D · 10 = 20 ÷ 2". Numbers: 10, 20.
- L5: small inset: the circle through A, B, C (center at the midpoint of AB, radius 10 units), red. Note "circle through all
  three corners". Numbers: none new.
- L6: card "A · 4": inset the circle touching all three sides (center (4,4) units → (320, 660), radius 120 px) in red
  dashed, with three tiny touch dots. Numbers: 4.
- L7: our half circle (purple, r 180 px) next to it; note "a different circle; ours has its center on BC". Numbers: none.

### variant (chapter "Your turn"), 2 lines
Variant Figure V-P (OFF SCALE; the true shape has AC taller than BC, draw it SHORT and WIDE): C = (240, 760),
A = (240, 565), B = (780, 760); half circle center (377, 760), radius 137 px, upper half. Labels 12 (AC), 9 (BC),
15 (AB). "not drawn to scale" tag. (verify.py `DRAW_VAR`: the BC ruler reads ~2.3, the AC ruler ~8.4.)
- L1: labels pop as read. Numbers: 12, 9, 15.
- L2: card "radius = ?". No choices.

### try2 (pause, hold 5)
Countdown 5, Figure V-P + variant card.

### variant-answer, 6 lines
Morph to true scale (30 px/unit): C = (240, 780), A = (240, 420), B = (510, 780); O = (360, 780), r = 120 px;
T = (456, 708).
- L1: point T, AT green with ticks = AC green; rows `AT = 12`, `TB = 15 − 12 = 3`. Numbers: 12, 15, 3.
- L2: radius OT + right-angle square at T; labels r, 3, "9 − r"; row `(9 − r)² = r² + 9`. Numbers: 9.
- L3: rows `81 − 18r = 9`, then `18r = 72`. Numbers: 81, 18, 72.
- L4: arrow "÷ 18", no result.
- L5 ("Four!"): row `r = 4` green, chime at the end.
- L6: OB label "5"; a pill "3 · 4 · 5". Numbers: 5, 3, 4.

### recap (chapter "Recap"), 3 lines
- L1: big card: Figure S small, AC and AT in matching green with ticks: "Tangent pieces from one point are equal".
- L2: triangle OTB fills purple with right-angle square: "leftover piece + radius → right triangle".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Until the next triangle!" />`.
  Spoken: "Sketch a half circle in a right triangle and hunt for the touch point. Until the next triangle!"

## Thumb (SKILL §7)
Hook text (2–5 words, not the title's words): **"Prove Talia Wrong"**. Figure P style (tall, off-scale) big on the left,
half circle glowing purple, "r = ?" chip on the radius spot, labels 12 / 16 / 20. Marker "AMC 8 Practice". No answer,
no 6, no T point.

## Title + thumb hook options
1. Half Circle Touches the Hypotenuse: Radius? | AMC 8 Geometry  ·  thumb "Prove Talia Wrong"  ← picked
2. 12-16-20 Triangle, Hidden Half Circle: Radius? | AMC 8 Geometry  ·  thumb "Just Touching"
3. Semicircle on a Leg: How Big Is It? | AMC 8 Geometry  ·  thumb "Bet You Can't"
4. A Half Circle Kisses Side AB: Find r | AMC 8 Geometry  ·  thumb "Size It Up"
5. Semicircle Inside a Right Triangle | AMC 8 Geometry  ·  thumb "r = ?"
