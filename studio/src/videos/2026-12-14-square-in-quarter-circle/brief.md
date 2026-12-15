# Build brief: 2026-12-14-square-in-quarter-circle

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-766` (difficulty 5). Answer **25π − 40**
(choice B, index 1). Variant (same picture, radius 20) answer **100π − 160**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-16-square-in-semicircle`** (square in a half circle, same 1-by-2 right triangle inside). Keep the
visuals different: no mirror/full-circle trick, no upright square on a diameter look; here the hero visuals are the
quarter-turned corner triangle (sol1) and the little-square grid (sol2). Space the two apart when publishing.

Bank prompt (verbatim on the question card): "A square sits inside a quarter circle with radius \(10\). One corner is on
each straight edge and the other two corners are on the arc, as shown. What is the area of the shaded region?"
Choices (in this order): A \(25\pi - 50\), B \(25\pi - 40\), C \(25\pi - 32\), D \(25\pi - 20\), E \(100\pi - 40\).

Hook pattern: **guess-first / which is bigger** ("Alma's square, or the shaded part around it: which is bigger? Guess
first!"). It makes no size claim and rules out no choice. The hook is answered in sol1-answer L4–L5 (square 40 vs shaded
just over 38: the square wins). Alma is a hook character only; she has no figure of her own (a small name tag "Alma's
square" pointing at the square in intro is enough).

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (show the card + choices from question L1, while "Hi, I'm
  Vantee." plays; the voice reads them on L2–L5).
- Never show 25π − 40 as the answer, a ✓ on B, "x² = 20", "40" or "5x²" before their lines (x² = 20 first in sol1-pyth L2,
  40 first in sol1-pyth L4, the ✓ on B in sol1-answer L3). The pre-pause scenes show no x, no y, no grid, no triangles.
- Never show the variant's 80, 160 or 100π − 160 before variant-answer. The variant card has no choices.
- Shown == said: numbers listed per line are the full set of new numbers for that line.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` / `1/4` for fractions (never `\tfrac`). One equation per row, no chained
  equations (write `(2x)² + x² = 10²` and then `5x² = 100` as separate rows).
- Letters x, y and O italic. x in primary `#0cc281`, y in secondary `#7b61ff` (so "x equals y" reads as two colors merging
  into one: after sol1-equal L2 every y label turns into a green x).
- Shaded region fill: light grey-green `#cfeee0` (the "shaded part"), square white with a dark `#333333` outline. Trap
  cards red `#ef4343`, correct green `#21c45d`.
- Answer reveals (sol1-answer L3, variant-answer L4): chime at the END of the line, one strong motion beat.

## The figure

**Figure P (pre-pause: intro, question, asked, try1, thumb): OFF-SCALE, stretched vertically by 1.2.** The bank SVG is to
scale (radius 180, square corners at 180/√5): don't use it. Figure-local coords, y up (flip when drawing), O = (0, 0):
- Bottom edge O → (400, 0), labelled "10" under its middle. Left edge O → (0, 480), NO label.
- Arc: quarter ELLIPSE from (400, 0) to (0, 480) (rx 400, ry 480). Shade the region inside it.
- Square (drawn as a slightly fat diamond): (179, 0), (358, 215), (179, 429), (0, 215) — white, dark outline. The two far
  corners lie exactly on the ellipse.
- "O" label below-left of O. Small grey tag under the figure: "not drawn to scale".
- verify.py checks: with the "10" edge as a ruler the drawn square reads 48 (nearest A) and the shaded part 46 (nearest C);
  with the left edge as "10" they read 33 / 32 (nearest C / A). Never B. Keep these proportions on every pre-pause frame.
- Placement: O at (620, 840) on screen (so the top is at y ≈ 360), question card on the right (x 1000–1880).

**Figure S (post-pause, all solution / trap scenes): TRUE SCALE.** R = 420 px, O at (520, 830) on screen (y down):
- Edges O → (940, 830) labelled "10", O → (520, 410). Quarter circle arc, shaded.
- x = 420/√5 = 187.8 px. Square corners (screen): bottom P = (707.8, 830), right Rt = (895.7, 642.2),
  top T = (707.8, 454.3), left Q = (520, 642.2).
- Equations on the right panel (x from 1060 to 1880).
- The sol1-turn L1–L4 beats use a GENERAL, lopsided version first (x ≠ y), so "x equals y" is a discovery: draw it with
  P = (757, 830) (x = 237 px), Q = (520, 690) (y = 140 px), Rt = (897, 593), T = (660, 453), and the arc drawn faintly
  (this lopsided square does NOT touch the arc: draw the arc dashed/faint during sol1-turn, solid again on sol1-equal L1,
  when the square morphs to the true one in sol1-equal L2). Label x on O→P, y on O→Q.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: Figure P big, center-left. A small pill "Alma's square" with an arrow to the square; the shaded part gently
pulses, then the square pulses (which is bigger?). A "Guess first!" pill pops on "Guess first". Numbers: 10 (the label).

### question, 5 lines
Figure P slides to its spot (O at (620, 840)); question card on the right appears on L1 with the A–E choice row under it,
so the full question + choices are on screen by ~8 s.
- L2: highlight "quarter circle with radius 10"; the "10" label flashes. Numbers: 10.
- L3: highlight "one corner on each straight edge" (dots on the bottom and left corners) and "two corners on the arc"
  (dots on the two far corners). No numbers.
- L4: highlight "area of the shaded region"; the shading brightens. No numbers.
- L5: each choice chip brightens as it is read. Numbers: 25π − 50, 25π − 40, 25π − 32, 25π − 20, 100π − 40.

### asked, 2 lines
- L1: a small row under the figure: `shaded = quarter circle − square` (the square lifts out of the figure and back).
- L2: "quarter circle ✓" in green, "square = ?" in purple. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, Figure P + question card + choices still visible, calm.

### sol1-turn (chapter "Solution 1: one distance, then Pythagoras"), 4 lines
Switch to Figure S style, lopsided general version (see above).
- L1: x brace on O→P (green), y brace on O→Q (purple). Letters only, no numbers.
- L2: the corner triangle O-P-Q fills light purple; its long side QP glows as "one side of the square".
- L3 (aha beat): a copy of the corner triangle lifts, turns a quarter turn, and slides into place under the right corner
  Rt: right angle at F = (Rt.x, 830), leg P→F along the floor = y long, leg F→Rt straight up = x tall, hypotenuse P→Rt =
  a square side. Snap + soft click on "A perfect fit!". Then a second copy tucks against the left edge under T: right
  angle at G = (520, T.y), leg Q→G straight up = x tall, leg G→T across = y long.
- L4: walking arrows from O: "x + y" across then "x" up to Rt; then "y" across and "x + y" up to T. Labels:
  `Rt: (x + y) across, x up`, `T: y across, (x + y) up`. Letters only.

### sol1-equal, 3 lines
- L1: arc turns solid; two dashed radii O→Rt and O→T, each labelled 10. Numbers: 10.
- L2: the two big right triangles (O, foot, corner) highlighted side by side: both have hypotenuse 10 and long leg x + y
  (same color brace). Short legs x and y glow, then the row `x = y`. The lopsided square morphs smoothly into the true
  square (both far corners slide onto the arc) and every y label turns into a green x. Numbers: none new.
- L3: on the true figure: arrows "2x" across, "x" up to Rt, radius "10". Numbers: 2, 10.

### sol1-pyth, 4 lines
Right panel rows, one per beat (no chains):
- L1: right triangle O-(2x, 0)-Rt highlighted; row `(2x)² + x² = 10²`. Numbers: 2, 10.
- L2: rows `4x² + x² = 5x²`, then `5x² = 100`, then `x² = 20` (box it). Numbers: 4, 5, 100, 20.
- L3: the corner triangle O-P-Q glows: legs x and x, long side = square's side `s`. Row `s² = x² + x²`.
- L4: two rows: `s² = 20 + 20`, then `square = 40`. The square fills light green with "40" inside it. Numbers: 20, 40.

### sol1-answer, 5 lines
- L1: row `quarter circle = 1/4 × π × 10² = 25π` (use `\dfrac{1}{4}`; may be split into two rows). Numbers: 1/4, 10, 25π.
- L2: row `shaded = 25π − 40` builds as "quarter circle − square" first, the numbers dropping in at the end of the line
  (no ✓ yet).
- L3: big result `25π − 40`; the choice row slides back in and B turns green with ✓ (strong beat, chime at line end).
  Numbers: 25π − 40.
- L4: "Alma's question" card: `25π` → "just over 78" (no decimals on screen). Numbers: 25π, 78.
- L5: two bars: square `40` (green) vs shaded "just over 38" (grey-green), square's bar a hair taller; a small crown on
  the square. Numbers: 38, 40.

### sol2 (chapter "Solution 2: the grid trick"), 7 lines
True figure S. A grid of x-by-x cells (thin lines, cell = 187.8 px) over the box from O to (2x, 2x).
- L1: grid fades in, one cell outlined and labelled "x by x". No numbers.
- L2: the 2-by-2 block outlined in bold; the square's four corners blink at the midpoints of the block's four sides.
  Numbers: 2.
- L3: the four corner triangles of the block (outside the square) slide out one by one, each tagged "1/2"; rows
  `4 cells − 2 cells`, then `square = 2 cells`. Numbers: 4, 2 (and the 1/2 tags).
- L4: the radius O→Rt with its triangle: 2 cells across, 1 cell up. Numbers: 2, 1.
- L5: rows `10² = 4 cells + 1 cell`, then `5 cells = 100`. Five cells light up. Numbers: 10, 4, 1, 5, 100.
- L6: rows `1 cell = 20`, then `square = 2 × 20`, then `square = 40` with the square glowing. Numbers: 20, 2, 40.
- L7: "When to use it" pill: "Tilted square on a grid? Count little squares." No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed. The
true figure S stays on the left.
- L1 (E, 100π − 40): a full circle ghosts around the quarter circle, then the row `π × 10² = 100π` struck (it's the
  whole circle); the quarter re-highlights. Numbers: 100π − 40.
- L2 (D, 25π − 20): card value `25π − 20`, then the red row "square = x² ?" (show `x²` only, no "= 20": the line
  says no other number). Numbers: 25π − 20.
- L3: on the figure the leg x (green, along the floor O→P) vs the slanted side PQ (dark): tag "side is longer than x".
- L4 (A, 25π − 50): a dashed diagonal of the square stretched to length 10 (label "10?") and the row "diagonal = 10 →
  square = 50". Numbers: 25π − 50, 10, 50.
- L5: a ghost square with x = 5 drawn (corner at 10 across, 5 up) poking OUT past the arc, the corner dot red outside the
  arc. Numbers: 5, 10.
- L6 (C, 25π − 32): row "square = 32 → x = 4"; a ghost corner at 8 across, 4 up. Numbers: 25π − 32, 4, 8.
- L7: row `8² + 4² = 80` with "≠ 100" in red; the ghost corner dot sits inside the arc, short of it. Numbers: 8, 4, 80,
  100.
(verify.py checks every number here: 25π − x² = D, diagonal 10 → 50, x = 5 → 125 > 100, x = 4 → 80 < 100.)

### variant (chapter "Your turn: radius twenty"), 2 lines
New Figure P-style (off-scale, stretched 1.2 vertically, same proportions as Figure P) with the bottom label "20". Card:
"Same picture, radius 20. What is the area of the shaded region?" Numbers: 20. No choices, no grid.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Radius twenty: the answer"), 4 lines
True-scale figure (same as S, label "20"), grid of cells.
- L1: rows `5 cells = 20² = 400`, `1 cell = 80`. Numbers: 5, 20, 400, 80.
- L2: rows `square = 2 × 80`, then `square = 160`. Numbers: 2, 160.
- L3: row `quarter circle = 1/4 × 400π = 100π`. Numbers: 1/4, 400π, 100π.
- L4: big result `100π − 160` in green (chime at line end). Numbers: 100π − 160.

### recap (chapter "Recap"), 2 lines
- L1: card "Name one short distance → Pythagoras on the corner at the arc." Small figure S with x braces. No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Try the grid trick!" />`.

## TTS notes
- "x" and "y" are spoken letters; if `--check` hears "ex"/"why" fine. If it drops "x" in "two x, all squared", reword
  minimally ("two times x, all squared") and list the change. No line starts with a bare letter.
- "O" is spoken "oh"; if it is heard as zero, say "the center O".

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Pick a Side!"**. Figure P (off-scale) big on the left: the square outlined in
purple with a "?" inside, the shaded part in green with a "?" inside, label 10. Never 40, 25π − 40 or 38; no choice row.

## Title + thumb hook options
1. `Square vs. Leftover in a Quarter Circle | AMC 8 Geometry` (56) + "Pick a Side!" ← picked
2. `Square in a Quarter Circle: Which Wins? | AMC 8 Geometry` (56) + "Square or Shaded?" (repeats "Square")
3. `Tilted Square, Radius 10: Shaded Area? | AMC 8 Geometry` (55) + "Guess the Winner"
4. `Radius 10 Quarter Circle: Shaded Area? | AMC 8 Geometry` (55) + "Bigger or Smaller?"
5. `A Square Leans in a Quarter Circle | AMC 8 Geometry` (51) + "Which Is Bigger?"
Pick 1 over 2: it states the "which is bigger" contest in the title itself ("vs. Leftover"), keeps "square" + "quarter
circle" search words, and the thumb words don't repeat the title's.
Query test: "square inside quarter circle" (title), "AMC 8 shaded area" (description line 1), "AMC 8 geometry" (title).

## meta.json
Written: `videos/2026-12-14-square-in-quarter-circle/meta.json` (builder adds the chapter lines to the description).


## Update (fixer)
Hook is now: "This square leans in a quarter circle. How much is shaded?" (no contest, no 'Guess first!'); sol1-answer ends with a numeric check line (25π just over 78, shaded just over 38), no bars. Title: `Tilted Square, Radius 10: Shaded Area? | AMC 8 Geometry`; thumb hook "What's Left Over?" (square outline plain ink, only the shaded-part "?"). Supersedes the 'which is bigger' / 'Pick a Side!' text above.
