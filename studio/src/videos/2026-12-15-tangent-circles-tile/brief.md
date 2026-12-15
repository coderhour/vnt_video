# Build brief: 2026-12-15-tangent-circles-tile

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c2-050` (difficulty 5). Answer **81** (choice D,
index 3). Variant (same circles, square side 24) answer **324**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
Near-twin by wording: `2026-11-15-square-midpoints-quad` (square + inner quadrilateral, but a different problem: paths to
midpoints). Keep visuals different: no garden paths, no grid walk. Also related topic: `2026-11-19-power-of-a-point`
(formula video), whose tangent/secant visual we do not copy.

Bank prompt (verbatim on the question card): "Square \(ABCD\) has side length \(12\). For each side of the square, draw the
circle that passes through the two endpoints of that side and is tangent to the opposite side. The circles for two
neighboring sides meet at their shared corner and at one other point. What is the area of the quadrilateral whose four
vertices are these other points?"
Choices (in this order): (A) 36, (B) 64, (C) 72, (D) 81, (E) 100.

Hook pattern: **real-world setup** with the assigned name Xenia (one story line, then the question). No size claim, no
method named, no choice ruled out.

## Global rules
- Full question card (prompt + figure) AND the choice row on screen by ~8 s: the card comes in on question L1
  ("Hi, I'm Vantee."), the choice row is visible (dimmed) from question L1 too and lights up per value on L6.
- **Never show before sol1-square L4:** 81, a ✓ on D, the side 9, the inner square shaded/filled, "9 × 9". The side "9"
  first appears in sol1-square L3, the area 81 only in L4 (chime at the END of L4).
- **Before the pause (intro, question, asked, try1) the figure is deliberately partial (off-scale rule):** draw the square
  and ONLY circle AB (accurate). No center dot, no radius line, no diagonals, no tangency dot, no crossing points, no inner
  quadrilateral. The other three circles appear only as a "× 4" badge / an icon (see intro). Reason: the four circles drawn
  to scale would show the inner square at 3/4 of the side and let a kid read off 81. verify.py checks that no drawn length
  (12, 7.5, 4.5, 3) used as a ruler lands nearest 81.
- **Circle AB re-crosses sides AD and BC at height 9** ((0, 9) and (12, 9) are on it, and 9 × 9 = 81): in intro, question,
  asked, try1 and the variant card put NO dot, tick, label or highlight where circle AB meets the left or right side.
- After the pause, everything is drawn to scale (coordinates below).
- Never show the variant answer 324, "x = 3" or the variant side 18 before variant-answer L2/L3/L4 as listed.
  The variant/try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the new numbers for that line; nothing else new appears. Every spoken
  result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions, never `\tfrac`.
  One equation per row; never chain false equalities.
- Halves on screen: use decimals consistently (`4.5`, `7.5`, `1.5`, `10.5`); the voice says "four and a half", the
  caption shows "4 and a half", which is fine.
- Trap cards use error red `#ef4343`; correct things success `#21c45d`. Circles: AB teal `#0cc281`, BC violet `#7b61ff`,
  CD amber `#f5a524`, DA sky `#3b9eff` (stroke 5 px, no fill or a 6 % fill). Crossing points: dark `#333` dots r = 10.

## Figure coordinates (math units, A = (0,0), y up) and screen mapping
Scale 40 px per unit. Screen x = 320 + 40·X, screen y = 720 − 40·Y. (Circles stick out 3 units past each side, so the
whole figure spans X, Y from −3 to 15 → screen x 200…920, y 120…840.)
- A (0,0) → (320,720); B (12,0) → (800,720); C (12,12) → (800,240); D (0,12) → (320,240). Labels outside the corners, 48 px.
- Circle AB: center (6, 4.5) → (560,540), r = 7.5 → 300 px. Tangent to CD at M (6,12) → (560,240).
- Circle BC: center (7.5, 6) → (620,480), r 300. Tangent to DA at (0,6) → (320,480).
- Circle CD: center (6, 7.5) → (560,420), r 300. Tangent to AB at (6,0) → (560,720).
- Circle DA: center (4.5, 6) → (500,480), r 300. Tangent to BC at (12,6) → (800,480).
- Second crossings (verified): AB∩BC = P (1.5, 10.5) → (380,300) near D, on BD; BC∩CD = (1.5,1.5) → (380,660) near A,
  on AC; CD∩DA = (10.5,1.5) → (740,660) near B, on BD; DA∩AB = (10.5,10.5) → (740,300) near C, on AC.
- Inner square: (380,300)–(740,300)–(740,660)–(380,660), side 360 px = 9 units.
- Right panel for equation rows: x 1000…1880.
No accidental coincidences to worry about: the inner square IS axis-aligned (true, not a drawing accident).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a "floor tile" look (the circles bulge 3 units OUTSIDE the tile: don't clip them to the square): the square ABCD (no letters yet) with a soft tile texture/fill, circle AB drawn by a compass
sweep (stroke draws on over ~1 s from A around to B), then a "× 4: one circle per side" badge and a big "?" in the middle
of the tile. A small name tag "Xenia's tile". Numbers on screen: 4. No other circles drawn.

### question, 6 lines
Figure shrinks to the left (keep the same partial figure: square + circle AB only, corner letters A B C D now shown, side
label "12" on AB); full prompt card on the right appears on L1, the choice row (A–E, dimmed) under it, so everything is up
by ~6–8 s.
- L2: highlight "side length 12" in the prompt; "12" label pulses. Numbers: 10 (only as "AMC 10-style" chip text), 12.
- L3: highlight "passes through the two endpoints… tangent to the opposite side"; circle AB's endpoints A, B pulse, the top
  side CD glows briefly. (No tangency dot.)
- L4: highlight "neighboring sides meet at their shared corner and at one other point".
- L5: highlight "area of the quadrilateral".
- L6: the choice chips light up one by one as each is said: 36, 64, 72, 81, 100.

### asked, 2 lines
- L1: a small zoom bubble at the top side of the partial figure: circle AB just touching CD, label "tangent = touches, never
  crosses". (A soft glow on the top side, no dot, no "6".) No numbers.
- L2: a "Goal" pill: "4 new crossing points → area of their shape". Numbers: 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + partial figure + choices still visible, calm.

### sol1-circle (chapter "Solution 1: coordinates and a fold"), 6 lines
Full-size coordinate figure on the left (square, axes through A), only circle AB for now.
- L1: axes appear; A labelled (0, 0), B (12, 0), D (0, 12). Numbers: 0, 12.
- L2: center dot O on the vertical dashed line x = 6 (perpendicular bisector of AB), equal-length tick marks on OA and OB.
  Row: "center above the middle: 6 across". Numbers: 6.
- L3: height k marked from AB up to O; radius from O up to M (6,12) labelled `12 − k`. Numbers: 12.
- L4: right triangle O–(6,0)–A shaded: legs 6 and k, hypotenuse OA (= radius). Row `6^2 + k^2 = (12-k)^2`. Numbers: 6, 12.
- L5: row `36 + k^2 = 144 - 24k + k^2` (the two `k^2` struck with \cancel, BOTH sides), then row `36 = 144 - 24k`.
  Numbers: 36, 144, 24.
- L6: rows `k = 4.5` and `r = 12 - 4.5 = 7.5` (as two rows: `r = 12 - 4.5` then `r = 7.5`). Labels on the figure:
  "4.5" on k, "7.5" on the radius. Numbers: 4.5, 7.5.

### sol1-fold, 4 lines
- L1: dashed diagonal BD appears; a "fold line" label. Numbers: none.
- L2: animate the fold: a translucent copy of the triangle ABD half flips over BD (3D flip or mirror sweep), A's label flies
  to C; the top side CD and the left side DA flash in turn (arrow "top ↔ left"). B and D get "stays" pins. No numbers.
- L3: circle AB's mirror sweeps over and lands exactly on circle BC, which now draws in violet. Numbers: none.
- L4: both crossings of the two circles get dots: B, and P on BD (P label). P pulses on the fold line. No coordinates yet.

### sol1-point, 4 lines
- L1: a point slides along BD (stepping, no numbers read off) and settles as a generic marker; label `(t, 12 - t)`. Then a
  dashed segment from it to center O, labelled `7.5`. Numbers: 12, 7.5.
- L2: rows `(t-6)^2 + (7.5-t)^2 = 7.5^2` then `2t^2 - 27t + 36 = 0`. (`7.5 − t` is the vertical gap: (12 − t) − 4.5; put a
  tiny note under the first row `(12 - t) - 4.5 = 7.5 - t`.) Numbers: 2, 27, 36 (and 6, 7.5, 12, 4.5 already shown).
- L3: B gets the tag "t = 12". Row `(t - 12)(2t - 3) = 0`. Numbers: 12, 2, 3.
- L4: row `t = 1.5`; P snaps to (380,300) with label `(1.5, 10.5)`; two small gap brackets "1.5" from P to the left side and
  from P to the top side. Numbers: 1.5 (10.5 in the label is 12 − 1.5, said as "in from the top"; fine to show).

### sol1-square, 4 lines
- L1: circles CD (amber) and DA (sky) draw in as the figure turns a quarter (rotate the four-circle set 90° about the
  center (560,480): AB→BC→CD→DA), and P's three copies appear at the other corners, each on its diagonal. No numbers.
- L2: all four points get the "1.5 / 1.5" gap brackets at their corners; connect them into a dashed square (not shaded).
  Numbers: 1.5.
- L3: along the top: bracket for the whole side "12", minus two "1.5" gaps → row `12 - 3 = 9`; side label "9" on the inner
  square. Then row `9 × 9`. Numbers: 12, 3, 9.
- L4: inner square fills green, big `= 81` and the D chip turns green with ✓ (strong motion beat), chime at line END.
  Numbers: 81.

### sol2 (chapter "Solution 2: the tangent secant rule"), 7 lines
Clean figure: square, circle AB only, diagonal BD, point P. No center, no radius (explicitly).
- L1: a "no center, no radius" pill; the center dot/radius from solution 1 are NOT shown. No numbers.
- L2: a dashed vertical mirror line x = 6 through the figure (left ↔ right symmetry), M dot at (560,240) where circle AB
  touches the top side; segment DM highlighted, label "6". Numbers: 6.
- L3: line from D to B drawn through the circle: dots at P and B, label P. No numbers.
- L4: row `DP × DB = DM^2` then `= 36` (two rows: `DP × DB = DM^2`, `DM^2 = 36`). Segment DP (thick) and DB (thin, longer)
  in two colors, DM in green. Numbers: 36.
- L5: P's gaps to the left side and top side both labelled x; small 45° right triangle at D shows `DP = x\sqrt{2}`; then
  `DB = 12\sqrt{2}`. Numbers: 2 (in √2), 12.
- L6: rows `x\sqrt{2} × 12\sqrt{2} = 24x`, then `24x = 36`, then `x = 1.5` (green "same point!" tag). Numbers: 24, 36, 1.5.
- L7: "When to use it" pill: "a circle touches a side + a line from that side's corner cuts the circle → tangent × tangent =
  whole × outside part" (text only, no numbers).

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice (voiced card full opacity, others dimmed), each beside a mini square of side 12.
- L1 (A, 36): mini square with points 3 in from each side (gap brackets "3", a "1/4 of 12" note), inner square side 6,
  row `6 × 6 = 36`; red tag "points too far in". Numbers: 36, 3, 6.
- L2 (C, 72): mini square with the 4 side midpoints joined (tilted square), row `144 ÷ 2 = 72`; tag "midpoints, not our
  points". Numbers: 72, 144.
- L3 (B 64, E 100): two mini squares with inner sides 8 and 10: rows `8 × 8 = 64`, `10 × 10 = 100`. Numbers: 64, 100, 8, 10.
- L4: gap brackets "2" and "1" on those two minis, then a green chip "ours: 1.5". Numbers: 2, 1, 1.5.

### variant (chapter "Your turn"), 2 lines
Variant card: a square labelled "24", circle AB only (same partial style as the question, so nothing measures the answer),
"× 4" badge. L1: Numbers: 4 (badge), 24. L2: "Area of the middle quadrilateral?" No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Your turn: the answer"), 4 lines
Variant figure (side 24, scale 20 px/unit so it fits: figure spans −6…30 units = 720 px; circle AB center (12, 9),
r 15 (a 9-12-15 triangle), M (12, 24), P (3, 21)). Circles overflow the square by 6 units: don't clip them.
- L1: DM highlighted, label "12"; rows `DP × DB = DM^2`, `DM^2 = 144`. Numbers: 12, 144.
- L2: rows `x\sqrt{2} × 24\sqrt{2} = 48x`, `48x = 144`, `x = 3`. Numbers: 2, 24, 48, 3.
- L3: all four points at gap 3, inner square dashed; rows `24 - 6 = 18`. Numbers: 24, 6, 18.
- L4: inner square fills green, badge `324` (chime at line END). Numbers: 324.

### recap (chapter "Recap"), 2 lines
- L1: card "A fold or a turn that swaps two circles keeps their crossings. Look for the symmetry first!" with a tiny icon
  of the BD fold. No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Compass time!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Where Do They Cross?"** (shares no word with the title). Figure: the square
with all FOUR circles in their four colors, big, drawn OFF-scale (radius 0.55 × side, centers moved so each circle still
passes through its two corners; tangency need not be exact in a thumbnail). No crossing dots, no inner shape, a purple "?"
in the middle. Never 81, no choice row.

## Titles considered (title | thumb hook)
1. Four Tangent Circles, One Square: Area? | AMC 10 Geometry — "Where Do They Cross?"  ← picked
2. 4 Circles Kiss a Square. What's Inside? | AMC 10 Geometry — "Find the Middle"
3. Xenia's Four-Circle Tile: The Middle Area | AMC 10 Geometry — "Circles Everywhere?"
4. Four Circles in a Square: The Hidden Area | AMC 10 Geometry — "Tangent Puzzle"
5. Circles Tangent to a Square: Find the Area | AMC 10 Geometry — "Where Do They Meet?"
Picked 1 over 2: it carries the search words "tangent circles", "square" and "area" in the hook itself and leaves room
under 60 chars; 2's "Kiss" is cute but loses "tangent".
Query test: "AMC 10 tangent circles square" / "circles inside a square area problem" / "circle through two corners of a
square tangent to the opposite side": key words in the title or the first description lines.

## meta.json
Written: `videos/2026-12-15-tangent-circles-tile/meta.json` (title, description without chapters: the builder adds the
chapter lines from tts.py before "Sound effects: Freesound (CC0)."; pinned_comment; created; question_id; posts; mp4 pending).
