# Build brief: 2026-12-14-coin-band-triangle

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-769` (difficulty 5). Answer **24 + 4π**
(choice D, index 3). Variant (coin radius 2 around the outside of a square with side 5) answer **80 + 16π**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for π / × / ° lines. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (topic only): `2026-11-18-disc-rolls-in-square`** (disc rolls INSIDE a square, area by subtraction) and
`2026-12-01-coin-around-half-disk` (center path length). Keep visuals different: no subtraction/"missed patches" look, no
square; our signature visuals are the three coloured corner wedges sliding together into one circle, and the paint-roller
track along the center path.

Bank prompt (verbatim on the question card): "A coin with radius \(1\) rolls all the way around the outside of a triangle
with sides \(3\), \(4\) and \(5\), always touching it. What is the area of the shaded region the coin passes over?"
Choices (in this order, lettered A–E): \(24\), \(24 + \pi\), \(36\), \(24 + 4\pi\), \(48 + 4\pi\).

Hook pattern: **trap-first** ("Nell says this rolling coin covers twenty-four square units. Spot her mistake!"). The trap
(24, choice A) is not next to the answer (D), the line makes no size claim beyond the trap and names no method.

## Global rules
- Never show 24 + 4π, a ✓ on choice D, "4π" or "one whole circle" before the pre-reveal scenes: "4π" first appears in
  sol1-total L1, the ✓ / reveal on sol1-total L3. Wedge angles summing to 360° first in sol1-corners L7.
- Pre-pause scenes (intro, question, asked, try1) show NO strip widths, no "2", no wedge shading in colours, no circle of
  radius 2, no center path. Only the triangle, its labels 3 / 4 / 5, the coin (label "r = 1" allowed once in question L2),
  and the grey track.
- Variant: never show 80, 16π, "4 wide" or the quarter circles before variant-answer. variant / try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` if any fraction (never `\tfrac`). No chained false equations: write
  `3 × 180° = 540°` and `540° − 180° = 360°` as two rows.
- Answer reveals (sol1-total L3, variant-answer L5): chime at the END of the line. Traps in error red `#ef4343`, the
  correct answer in success `#21c45d`.
- Colours: triangle white fill, dark stroke `#333333`; track grey `#d9d9d9`; coin `#0cc281` outline with pale green fill;
  center path dashed `#7b61ff`; three corner wedges amber `#f5a623`, purple `#7b61ff`, teal `#0cc281` (after the pause only).

## The figure (redrawn OFF-SCALE: the bank SVG is to scale, don't use it)
Figure-local coords (y down), right angle at O = (0, 0); P = (320, 0) (bottom leg, label "4"); Q = (0, −210) (left leg,
label "3"); hypotenuse PQ label "5". Drawn leg ratio 320 : 210 = 1.52 (not 4 : 3) and coin radius **45 px** (track 90 px
wide). verify.py checks: measured with any side, the coin, or the triangle's area as a ruler, the drawn track lands nearest
choice A or E, never C/D. Keep these proportions for every pre-pause frame. Place the figure group at translate(800, 560)
when alone (scale 1.2 is fine), at translate(560, 560) when an equation panel is on the right (x ≥ 1000).
- Track (outer edge 90 px out):
  `M 0 90 L 320 90 A 90 90 0 0 0 369.4 -75.2 L 49.4 -285.2 A 90 90 0 0 0 -90 -210 L -90 0 A 90 90 0 0 0 0 90 Z`
  then the triangle drawn on top in white.
- Coin center path (45 px out, used in sol2):
  `M 0 45 L 320 45 A 45 45 0 0 0 344.7 -37.6 L 24.7 -247.6 A 45 45 0 0 0 -45 -210 L -45 0 A 45 45 0 0 0 0 45 Z`
- Strip rectangles (sol1): bottom `(0,0)-(320,90)`; left `(-90,-210)-(0,0)`; hypotenuse: the quad
  P, Q, (49.4,−285.2), (369.4,−75.2).
- Corner wedges (sol1-corners): at O the quarter disc between (0,90) and (−90,0) (90°, the right angle); at P the wedge
  from (320,90) to (369.4,−75.2); at Q the wedge from (49.4,−285.2) to (−90,−210). Radius 90 = the coin's full width.
- Coin: circle r = 45 whose center rides the center path. Rolling animation: move the center along the path at constant
  speed, rotate a tick mark on the coin so it visibly rolls; the grey track "paints in" behind it (stroke-dash reveal of a
  90-px-wide stroke, or clip by progress).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure, big (scale 1.3, centered), triangle with 3/4/5 labels, coin at the bottom-left start, already
rolling and painting the grey track. A red speech chip "Nell: 24" pops in on "twenty-four" next to a small "Nell" name tag
(no avatar art needed; a simple pill). "Spot her mistake!" pill on the last words. Numbers: 24.

### question, 5 lines — full card AND choice row on screen by ~8 s
Figure shrinks to the left (translate(560,560), scale 1); the prompt card fades in on the right on L1 ("Hi, I'm Vantee.")
with the A–E choice row under it immediately (full question + choices visible by ~8 s, before they're read).
- L2: highlight "coin with radius 1" and "outside"; a small "r = 1" tag on the coin. Numbers: 1, 8 (the "AMC 8" chip).
- L3: highlight "all the way around" and "always touching"; the coin does one more slow lap. Numbers: 3, 4, 5.
- L4: highlight "area of the shaded region"; the track pulses grey.
- L5: choice chips light up one by one as read. Numbers: 24, 24 + π, 36, 24 + 4π, 48 + 4π.

### asked, 2 lines
- L1: a tiny car icon (or just the coin) runs the lap again; caption only. Numbers: none.
- L2: the grey track gets a soft outline glow, label "area = ?". Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure + question card + choices still visible, calm.

### sol1-strips (chapter "Solution 1: strips and corners"), 5 lines
Figure left, equation panel right.
- L1: the track fades to a light outline; the three strip pieces lift out slightly in grey with gaps at the corners.
- L2: on the bottom strip a dimension arrow across its width labelled "2", and the coin shown standing in the strip with
  its diameter drawn; row `width = 2 × radius = 2`. Numbers: 2.
- L3: each strip labelled `3 × 2`, `4 × 2`, `5 × 2` as said. Numbers: 3, 2, 4, 5.
- L4: rows `6 + 8 + 10 = 24`, then the red "Nell: 24" chip slides next to it. Numbers: 6, 8, 10, 24.
- L5: the three corner gaps blink (outline only, no colour fill yet). Numbers: none.

### sol1-corners, 7 lines
Zoom on one corner (P) at ~1.6×, then back out.
- L1: coin pivots on vertex P, sweeping the amber wedge (fill grows as the coin swings). Numbers: none.
- L2: radius arrow from P to the wedge's arc labelled "2" (coin's far edge), and a ghost red "1" crossed out next to a
  short arrow to the coin's center. Numbers: 2, 1.
- L3: full-turn ring around P labelled 360°. Numbers: 360.
- L4: mark the triangle's angle at P and the two right-angle squares where the strips meet the sides. Numbers: none.
- L5: label the wedge `180° − angle`. Numbers: 180.
- L6: zoom out; all three wedges (amber, purple, teal) fill; rows `3 × 180° = 540°` and, on the second half of the line,
  `540° − 180° = 360°` (two rows). Numbers: 3, 180, 540, 180.
- L7: the three wedges slide out of their corners and snap together into one disc of radius 2 (the aha motion beat),
  label "360°". Numbers: 360.

### sol1-total, 3 lines (hold 1.2)
- L1: under the disc: `π × 2 × 2 = 4π`. Numbers: 2, 4π.
- L2: row `strips + circle` with the strip group and the disc side by side. No total yet.
- L3: `24 + 4π` in green, chime at end, choice D chip ✓ (green). Numbers: 24 + 4π.

### sol2 (chapter "Solution 2: follow the center"), 7 lines
Figure centered-left; the coin shrinks to its center dot plus a faint outline.
- L1: dashed purple center path appears as the dot travels; gap arrow "1" from a side to the path. Numbers: 1.
- L2: straight parts of the path highlight with `3 + 4 + 5 = 12`. Numbers: 3, 4, 5, 12.
- L3: the three arcs (radius 1, centred on the corners) highlight, then slide together into one small circle,
  `2π`. Numbers: 1, 2π.
- L4: `path = 12 + 2π`. Numbers: 12 + 2π.
- L5: a paint-roller (the coin seen as a 2-wide bar perpendicular to the path) rolls along the path, painting the track;
  label "width 2"; text "length × width". Numbers: 2.
- L6: `(12 + 2π) × 2 = 24 + 4π`, green ✓. Numbers: 12 + 2π, 2, 24 + 4π.
- L7: small pill "Pick it when you know the center's path". Numbers: none.

### traps (chapter "Common traps"), 6 lines
Choice cards in red, one at a time, each with a mini figure.
- L1: card A `24`: track with corner gaps empty (red outlines on the gaps). Numbers: 24.
- L2: card B `24 + π`: corner disc drawn with radius 1 (too small, red). Numbers: 24 + π, 1.
- L3: the same disc grows to radius 2 in green, label "2". Numbers: 2.
- L4: card C `36`: row `24 + 4 × 3 = 36` with the "3" in red where π should be, then on the second sentence `4π > 12`
  (no decimals anywhere). Numbers: 36, 3, 4π, 12 (24 and 4 in the row are the trap's own arithmetic).
- L5: card E `48 + 4π`: mini figure with strips drawn on BOTH sides of each edge (inner strips in red, overlapping into
  the triangle). Numbers: 48 + 4π.
- L6: `12 × 4 = 48`, then the inner red strips get a red ✗ ("never inside"). Numbers: 12, 4, 48.

### variant (chapter "Your turn: a bigger coin"), 2 lines
New figure: a square side 5 (draw 260 px side, label "5"), a coin of radius 2 drawn 70 px (off-scale; no track width
shown), rolling once around the outside, grey track painting in. Card text: "A coin with radius 2 rolls all the way
around the outside of a square with side 5. What is the area of the region it passes over?" Numbers: 2, 5.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Bigger coin: the answer"), 5 lines
- L1: width arrow "4" across the track; row `sides: 20` (no `4 × 5`, it isn't said), then `20 × 4 = 80`. Numbers: 4, 20, 80.
- L2: four quarter circles (radius 4) fill at the corners, then slide together into one disc. Numbers: 4.
- L3: `π × 4 × 4 = 16π`. Numbers: 4, 16π.
- L4: row `strips + circle`. No total.
- L5: `80 + 16π` green, chime at end. Numbers: 80 + 16π.

### recap (chapter "Recap"), 3 lines
- L1: the original figure with strips (grey) and wedges (3 colours) labelled "strips" and "corners".
- L2: wedges snap into a circle; text "no dents → one full circle, radius = coin's width".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep those coins rolling!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook **"Think It's 24?"** (the "24" in red, 96 px); the figure big: triangle with 3/4/5, grey track,
the coin on the hypotenuse, mid-roll. No answer, no circle-of-wedges, no choice row.

## Title + thumb pairs (picked #1)
1. "Coin Rolls Around a 3-4-5 Triangle: Area? | AMC 8 Geometry" + "Think It's 24?"  ← picked
2. "Think It's 24? Coin Around a Triangle | AMC 8 Geometry" + "Mind the Corners?"
3. "A Coin Circles a 3-4-5 Triangle: Shaded Area? | AMC 8 Geometry" (62, too long) + "Just 24?"
4. "Rolling Coin, 3-4-5 Triangle: How Much Area? | AMC 8 Geometry" (61) + "Nell Says 24"
5. "Coin Rolls Around a Triangle: What Area? | AMC 8 Geometry" + "3, 4, 5 and a Coin"
#1 beat #2: it carries the search words "coin rolls around triangle" and the concrete 3-4-5 up front, and the trap number
goes on the thumb instead of being repeated; #2's thumb "Mind the Corners?" names the method.
