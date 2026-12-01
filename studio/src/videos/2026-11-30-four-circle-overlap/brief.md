# Build brief: 2026-11-30-four-circle-overlap

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c2-026` (difficulty 5). Answer **36 + 12π − 36√3**
(choice C, index 2), about 11.35. Variant (equilateral triangle side 6, radius-6 disks at its corners = Reuleaux triangle)
answer **18π − 18√3** (about 25.37; not a main-question choice). `narration.json` (59 lines) and `verify.py` are the contract:
don't change maths or meaning (reword only for TTS, and list every reworded line). `caption_digits` is on, plus `captions`
overrides for every line with roots/π/degrees. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
App-first: meta.json has `"mp4": "pending"` (no full render).

Bank prompt (verbatim on the question card; the bank has NO figure, draw it): "A square has side length \(6\). Four circular
disks of radius \(6\) have their centers at the four vertices of the square. What is the area of the region that lies inside
all four disks?" Choices (A–E, this order): A 12π − 36, B 72 − 36√3, C 36 + 12π − 36√3, D 72 + 24π − 72√3, E 36√3 − 36.

Hook pattern: **trap-first** (as assigned). Trap = choice B, 72 − 36√3: the straight-edged tilted square only, missing the
four curved caps. No invented statistic. Duplicate check: no existing video uses this problem; `2026-11-30-obtuse-lens`
(rectangle, obtuse-angle lens) and `2026-10-30-half-circle-petals` (AMC 8 half-circle petals) are different problems.
Sign-off: "You have got this!" (`<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`).

## Global rules
- Never show 36 + 12π − 36√3 as a result, a ✓ on C, or "≈ 11.35" before sol1-total L2. Chime at the END of sol1-total L2
  and variant-answer L5.
- The value 72 − 36√3 appears as the SQUARE's area at sol1-square L7 (fine: it's choice B, said aloud); badge it
  "square only, not done" in amber/red, not green.
- Never show the variant answer 18π − 18√3 before variant-answer L5. variant / try2 show only the variant question + figure.
- Pre-pause scenes (intro..try1): no tilted square, no corner points, no 30°/60°, no caps. Just the square, the four
  quarter arcs and the shaded region.
- Shown == said. Numbers ≥ 48 px, KaTeX ≥ 56 px, rows end before x ≈ 1880, stage above y ≈ 860. Captions ≤ 2 lines.
- Colours: square + labels text `#333333`; arcs of circle A in primary `#0cc281` when featured, other arcs grey `#9aa0a6`;
  region fill primary at ~25 %; tilted square stroke secondary `#7b61ff`; caps error/amber `#ef4343` fill ~45 % when they
  are the subject (sol1-caps, traps); dart (sol2) secondary fill ~35 %; equilateral triangles dashed purple.

## Figure (maths coordinates, y UP; flip y for screen)
Square A(0,0) bottom-left, B(6,0), C(6,6), D(0,6) (labels go counter-clockwise from bottom-left; "A B" is the bottom side,
"A D" the left side). Suggested mapping: px_x = 120 + 110·x, px_y = 780 − 110·y (square spans px 120..780 both ways;
right panel for rows at x ≥ 880).
- Disks: draw each disk only as its quarter arc INSIDE the square (circle A: arc from B(6,0) to D(0,6), radius 6 = 660 px,
  centred at A px (120,780)). Full circles are far too big; never draw them.
- Region corners: PT = (3, 3√3) = (3, 5.196) px (450, 208); PR = (3√3, 3) = (5.196, 3) px (692, 450);
  PB = (3, 6 − 3√3) = (3, 0.804) px (450, 692); PL = (0.804, 3) px (208, 450). Center O = (3,3) px (450,450).
  PT = circles A∩B; PR = A∩D; PB = C∩D; PL = B∩C.
- Region boundary: arc of circle A from PR (30°) to PT (60°) (top-right edge); circle B from PT to PL (top-left);
  circle C from PL to PB (bottom-left); circle D from PB to PR (bottom-right). Each edge bulges OUTWARD past the chord by
  6 − 6cos15° ≈ 0.204 units (≈ 22 px): visible but thin, so on sol1-caps outline the featured cap thickly and add a
  small ×3 zoom inset of it (e.g. box x 1380–1840, y 80–330) with a leader line.
- Tilted square PT-PR-PB-PL is genuinely a 45°-rotated square (diagonals vertical/horizontal, perpendicular for real:
  not a coincidence of the drawing). Diagonal PT–PB vertical on x = 3, length 6√3 − 6 ≈ 4.39.
- Equilateral triangle A-B-PT (dashed purple), height 3√3 dropped from PT to (3,0) on AB. Equilateral triangle A-D-PR.
  Equilateral triangle D-C-PB on the top side pointing down (height 3√3 from (3,6) down to PB).
- Featured cap (sol1-caps, sol2): sector of circle A between rays A→PR (30°) and A→PT (60°), radius 6. Triangle A-PR-PT
  inside it: sides 6, 6, 30° at A; its height from PT onto line A-PR is 3 (drop it, right-angle mark).
- Dart (sol2): A-PR-O-PT. Triangle A-O-PT: base O→PT on x = 3 (vertical, length 3√3 − 3 ≈ 2.196); height = horizontal
  distance from A to the line x = 3, i.e. 3 (draw it as a dashed horizontal segment from A(0,0) to (3,0), the foot of
  the extended base line, labelled "3"). Triangle A-O-PR is its mirror image in line AO.
  O lies on A's side of chord PT-PR, so slice = sector − dart (the sector minus dart is the region piece O-PR-arc-PT).
- Bounding box (traps L4): x 0.804..5.196, y 0.804..5.196 (px 208..692), dashed; region touches it only at its 4 corners.

## Scenes
**intro** (2 lines, chapter "The question"): figure from frame 0: square A B C D, four quarter arcs, region shaded green.
L1: big red trap card "72 − 36√3 ?" with a red ✗ on "It's wrong." L2: briefly sweep a highlight along the four curved
edges (hint that the curvy part matters) — do NOT draw the tilted square.
**question** (6): question card (prompt verbatim) left/top, figure right (or keep figure left and card right).
L2: pulse side 6 label on AB and a radius-6 arrow from A along its arc. L3: pulse the shaded region. L4–L6: choice chips
A–E appear as read (KaTeX), A+B on L4, C on L5, D+E on L6. L1 "Hi, I'm Vantee." — no extra visual.
**asked** (2): L1: highlight disk A's arc and lightly shade the part of the square OUTSIDE disk A (near C, red tint), then
fade. L2: region glows; label "inside ALL four".
**try1** (pause, hold 5): `<Countdown seconds={5}>`, question + figure visible, chips visible.

**sol1-corners** (5, chapter "Solution 1: a square plus four caps"): L1: labels A, B, C, D pop in order. L2: arcs of A and B
highlighted; dot at PT. L3: dashed equilateral triangle A-B-PT with "6" on all three sides. L4: height from PT to (3,0),
right-angle mark, rows: `h = √(36 − 9) = 3√3`. L5: dots PR, PB, PL appear one by one (with their faint triangles), then
connect PT-PR-PB-PL in purple: "tilted square".
**sol1-square** (7): L1: label "3√3" on the vertical from AB up to PT. L2: dashed triangle D-C-PB pointing down, "3√3" from
top side down to PB. L3: label "6 − 3√3" from AB up to PB. L4: vertical diagonal PT–PB highlighted, row
`d = 3√3 − (6 − 3√3) = 6√3 − 6`. L5: split the square along that diagonal into two triangles (two fills), row
`Area = d² / 2` (each triangle: base d, height d/2). L6: row `(6√3 − 6)² = 144 − 72√3`. L7: row
`½(144 − 72√3) = 72 − 36√3` with an amber badge "B — square only, not done!".
**sol1-caps** (8): L1: four caps flash red; then focus the top-right cap, its arc highlighted in green as "circle A" with a
radius line from A. Zoom inset of the cap. L2: ray A→PT, angle mark "60°" from AB (re-show triangle A-B-PT faint).
L3: triangle A-D-PR faint, angle "60°" at A from AD, then "30°" from AB to ray A→PR. L4: angle at A between the rays
labelled "30°", row `60° − 30° = 30°`. L5: sector A-PR-arc-PT filled, row `30°/360° = 1/12`, `36π/12 = 3π`. L6: triangle
A-PR-PT outlined inside the sector. L7: height from PT perpendicular to A-PR, labelled 3, right-angle mark; row
`½ × 6 × 3 = 9`. L8: row `cap = 3π − 9`.
**sol1-total** (2): L1: four caps light up together, row `4(3π − 9) = 12π − 36`. L2: square + caps fill together, row
`72 − 36√3 + 12π − 36 = 36 + 12π − 36√3`, ✓ on chip C, green answer badge, chime at end of line.

**sol2** (9, chapter "Solution 2: four pizza slices"): L1: dot O (center), segments O→PT, O→PR, O→PB, O→PL split the region
into 4 matching pieces (alternate two tints). L2: highlight top-right piece; show the 30° sector from A (pizza slice,
light fill) and the dart A-PR-O-PT (purple). L3: label "3π" on the slice; dart splits along A-O into two triangles.
L4: base O→PT on x = 3 highlighted, labelled "3√3 − 3" (O at height 3, PT at 3√3). L5: extend the base line x = 3 down dashed to (3,0) and label A→(3,0) "3" (from
A across to that base). L6: row `½ × 3 × (3√3 − 3)`; mirror triangle A-O-PR flashes
(mirror line A-O). L7: rows `dart = 9√3 − 9`, `piece = 3π − 9√3 + 9`. L8: four pieces pulse, row
`4(3π − 9√3 + 9) = 36 + 12π − 36√3`, "Same answer!". L9: tip card "Matching slices around a center → cut from the center".

**traps** (6, chapter "Common traps"): trap cards with the sums:
L1: card B "72 − 36√3 = tilted square only" (square shaded, caps shown missing, red ✗).
L2: card A "12π − 36 = 4 caps only" (caps shaded, square empty, ✗).
L3: card D "72 + 24π − 72√3 = square + 4 caps with 60° (6π − 9√3 each)" — show a fat 60° cap overlay in red to show it's
wrong, ✗. L4: dashed bounding box around the region, side "6√3 − 6". L5: row `(6√3 − 6)² = 144 − 72√3 < 20`.
L6: chips "D > 22" and "E > 26" both with ✗ (too big to fit). Don't show ≈ 22.69 / 26.35 / 19.29 decimals unless said.
**variant** (2, chapter "Your turn: three disks"): equilateral triangle P(0,0), Q(6,0), R(3, 3√3) (use the same 110 px/unit,
origin px (130,780)); three 60° arcs (each arc from one corner, between the other two corners) and the Reuleaux region
shaded. Text "side 6, radius 6". L2: question "Area inside all three disks?".
**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant figure + question.
**variant-answer** (5, chapter "Three disks: the answer"): L1: triangle outlined purple, three caps red. L2: row
`√3/4 × 36 = 9√3`. L3: label "6" on a side and on a radius (same length) → "60°" at the centre corner. L4: rows
`36π/6 = 6π`, `cap = 6π − 9√3` (sector 60° shaded then triangle removed). L5: row
`9√3 + 3(6π − 9√3) = 9√3 + 18π − 27√3 = 18π − 18√3`, green badge, chime at end.
**recap** (3, chapter "Recap"): L1: main figure: tilted square (purple) + four caps (red) assembling into the region; text
"polygon on the arc ends + caps". L2: "cap = sector − triangle", angle from equilateral triangles. L3: SignOff
"You have got this!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): "Just a Square?" with "Square?" in red `#ef4343`. Title is "Where Do 4 Circles All
Overlap? | AMC 10 Geometry Area" — no shared key word. Figure big on the right: square with the four quarter arcs (each a
different tint: green, purple, amber, blue), the region shaded green, a dashed purple tilted square inside it so the thin
curved caps read as "extra". No numbers, no answer, no choices.

## Trap / check numbers (from verify.py)
A 12π − 36 ≈ 1.70 (caps only); B 72 − 36√3 ≈ 9.65 (square only); C ≈ 11.35 (answer); D 72 + 24π − 72√3 ≈ 22.69 (60° caps);
E 36√3 − 36 ≈ 26.35; bounding box 144 − 72√3 ≈ 19.29. Cap 3π − 9 ≈ 0.42; one sol2 piece 3π − 9√3 + 9 ≈ 2.84.
