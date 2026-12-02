# Build brief: 2026-12-01-bee-tags-both-axes

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-491` (difficulty 5). Answer **15** (choice C,
index 2). Variant (hummingbird A(2, 7) → y-axis → x-axis → B(3, 5)) answer **13**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for coordinates, primes (A′, B′) and squares.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A bee flies in straight lines from \(A(4, 7)\) to a point on the
\(y\)-axis, then to a point on the \(x\)-axis, and then to \(B(5, 5)\). What is the shortest total distance it can fly?"
Choices (in this order): A 12, B 13, C 15, D 16, E 21.

Hook pattern: **real-world setup / question** ("This bee must tag both axes before it lands. What's its shortest
flight?"). No size claim, no method named (no "mirror", "reflect", "flip", "straight line"), no choice ruled out.

## Global rules
- The full question card AND the five-choice row must be on screen by ~8 s (question L2–L4; the choice row slides in on
  question L4 at the latest, and the card itself lands on question L1).
- Never show 15, a ✓ on the 15 chip, A′/B′, any reflected point, the straight line A′B′, "9 across"/"12 down", 225 or √
  before **sol1-length L4** ("Fifteen!"). The pre-pause scenes (intro, question, asked, try1) show no mirror, no flip,
  no reflected point and no length at all.
- Never show the variant's answer 13 (or 169, "5 across") before **variant-answer L5** ("Thirteen!"). Hide the main
  question's choice row from the variant scene on (13 is one of its chips). Variant / try2 cards show only the variant
  question, no choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\sqrt{}`; if a fraction is
  ever needed use `\dfrac` (none should be). Never chain false equations: write `9² + 12² = 81 + 144` and `81 + 144 = 225`
  as separate rows (or one true chain `9² + 12² = 81 + 144 = 225`, which is true).
- No touch-point coordinates on screen (P = (0, 5/3), Q = (5/4, 0) are never said): label them just P and Q.
- Answer reveals (sol1-length L4, variant-answer L5): chime at the END of the line; strong motion beat on the green ✓.
- Trap cards use error red `#ef4343`; correct path/answer success `#21c45d`. Mirror lines (axes acting as mirrors) in
  secondary `#7b61ff`; reflected points A′, B′ in purple, hollow dots; real A, B solid primary `#0cc281`.

## Figure: the coordinate grid (redraw; don't use the bank SVG as-is)
The bank SVG is a 0..8 first-quadrant grid. It must stay TRUE to the coordinates (it's a coordinate problem), so no
off-scale distortion; instead, nothing measurable is labelled before the pause (no lengths, no path lengths, no
reflected points). The only pre-pause path is a deliberately roundabout **sample guess** (checked in verify.py: length
≈ 20.1, nearest choice 21, never 15).

Two views (same helper, a `u` px-per-unit and an origin pixel):
- **Close view** (intro, question, asked, try1): x −1..9, y −1..9, `u = 80`, origin at px (300, 800) → (9, 9) at
  (1020, 80). Question card + choices on the right, x 1080–1880.
- **Wide view** (all solution scenes): x −6..8, y −8..8, `u = 48`, origin at px (430, 450) → x from 142 to 814,
  y from 66 to 834. Equations/rows on the right, x 900–1880. Animate the zoom from close to wide at sol1-mirror L1.
Grid: light grey lines every unit, axes darker (2.5 px) with arrowheads, axis names "x" and "y". No tick numbers by
default: label ONLY the ticks spoken in that line (see below), at ≥ 48 px.
Points: A(4, 7), B(5, 5) as solid green dots with 56 px labels "A" and "B". Coordinates shown as text `A(4, 7)`,
`B(5, 5)` only when said.
Check: A and B are not on a common horizontal/vertical line, nothing forms an accidental right angle with the axes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: close view, A and B labelled (no coordinate text yet), a small bee icon at A. On "tag both axes" the bee flies
the grey dashed **sample guess** A → (0, 8) → (7, 0) → B (a tiny flash where it touches each axis). No lengths.
A "Shortest flight?" pill fades in on the question. Numbers: none.

### question, 4 lines
Question card slides in on the right on L1 ("Hi, I'm Vantee."), so the full prompt is visible by ~3–5 s.
- L2: highlight `A(4, 7)` in the card; label `(4, 7)` beside A on the grid. Numbers: 4, 7.
- L3: highlight "y-axis", "x-axis", `B(5, 5)`: the y-axis then the x-axis pulse (in that order), label `(5, 5)` by B.
  Numbers: 5, 5.
- L4: the choice chips A–E slide in, one per value as said: 12, 13, 15, 16, 21 (letters A–E on the chips are fine here:
  the narration says "point A" but never "choice A"). Numbers: 12, 13, 15, 16, 21.

### asked, 2 lines
- L1: the sample path (grey dashed) splits into three coloured legs, numbered ①②③ (A → y-axis, y-axis → x-axis,
  x-axis → B). Small "3 legs" tag. Numbers: 3.
- L2: the two touch points become draggable-looking handles that slide along their axes (step through 2–3 positions;
  the legs stretch; no lengths). Goal pill: "make leg ① + leg ② + leg ③ as small as possible". Numbers: 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, close view + card + choices still visible, calm.

### sol1-mirror (chapter "Solution 1: two mirrors"), 6 lines
Zoom to the wide view. Remove the sample path.
- L1: both axes turn purple with a mirror shimmer. Numbers: none.
- L2: A flips across the y-axis (a dashed purple connector A ↔ A′, perpendicular to the y-axis, with a small right-angle
  mark); A′ hollow purple dot at (−4, 7), label `A′(−4, 7)`. Numbers: −4, 7.
- L3: a point P on the y-axis (choose (0, 3) for this illustration); segments PA and PA′ drawn; then P slides to (0, 5)
  and (0, 1), the two segments staying mirror twins. Numbers: none.
- L4: tick marks on PA and PA′ ("same length") and row `AP = A′P`. Numbers: none.
- L5: B flips across the x-axis to B′(5, −5), hollow purple, label `B′(5, −5)`. Numbers: 5, −5.
- L6: point Q on the x-axis (illustrate at (3, 0)), segments QB and QB′ with tick marks, row `QB = QB′`. Numbers: none.

### sol1-straight, 4 lines
- L1: a bent example path A′ → P → Q → B′ (P (0, 3), Q (3, 0)) in purple, beside the bee's real path A → P → Q → B in
  green; row `AP + PQ + QB = A′P + PQ + QB′`. Numbers: none.
- L2: a pull-tight animation: the bent purple path straightens into the segment A′B′ (the "two points" are A′ and B′;
  no number on screen).
- L3: draw A′B′ solid green; flash where it crosses the y-axis (label P) and then the x-axis (label Q), in that order.
  Numbers: none.
- L4: the bee's real best path A → P → Q → B appears in green (A′P mirrored back to AP, QB′ back to QB). Numbers: none.

### sol1-length, 5 lines
- L1: right-triangle legs on A′B′: horizontal from x = −4 to x = 5, label `9`; vertical from y = 7 to y = −5, label `12`.
  Tick labels −4, 5 on the x-axis and 7, −5 on the y-axis appear now. Numbers: −4, 5, 9, 7, −5, 12.
- L2: rows `9² + 12² = 81 + 144` and `81 + 144 = 225`. Numbers: 9, 12, 81, 144, 225.
- L3: row `√225 = ?` (no answer yet). Numbers: 225.
- L4: `= 15` lands, A′B′ labelled `15`, the 15 chip turns green with a ✓ (strong beat, chime at line end). Numbers: 15.
- L5: a small 3-4-5 triangle beside the 9-12-15 one, `×3` arrow. Numbers: 9, 12, 15, 3, 4, 5, 3.

### sol2 (chapter "Solution 2: flip A twice"), 5 lines
Wide view, clear the sol1 marks except A and B.
- L1: tag "flip A twice, keep B". Numbers: none.
- L2: A → (−4, 7) (dashed purple, label `(−4, 7)`), then → (−4, −7) across the x-axis (label `A″(−4, −7)`). Numbers: −4, 7, −4, −7.
- L3: unfold animation: the bee's bent path A → P → Q → B unfolds piece by piece (leg AP flips across the y-axis, then
  the first two legs flip across the x-axis) into a straight line A″ → B. Numbers: none.
- L4: straight green segment A″B with legs `9` across (x −4 to 5) and `12` up (y −7 to 5); label `15`. Numbers: −4, −7,
  5, 5, 9, 12, 15.
- L5: "When to use it" pill: "a path bounces off several walls → flip once per wall". Numbers: none.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its value; the voiced card at full opacity, the others dimmed. Keep the
wide grid at the left for the pictures.
- L1: green "floor" card: "straight line A′B′ = 15 → no flight is shorter". Numbers: 15.
- L2 (12): only the vertical leg 7 → −5 highlighted red, row `7 − (−5) = 12`, the "9 across" leg greyed with "forgot".
  Numbers: 12, 7, −5, 9.
- L3–L4 (13): A slides (not flips) onto the y-axis at (0, 7) (red arrow, label `(0, 7)`); then a red segment
  (0, 7) → B′ with legs `5` and `12`, row `√(5² + 12²) = 13`; then the missing leg A → (0, 7) flashes with label `4`,
  tag "lost!". Numbers L3: 13, 0, 7. L4: 5, 12, 13, 4.
- L5–L6 (21): row `4 + 7 + 5 + 5 = 21`; then a red staircase walk along the grid lines A → (0, 7) → (0, 0) → (5, 0) → B
  with the arrows left, down, right, up. Numbers L5: 21, 4, 7, 5, 5. L6: none.
- L7 (16): row `16 > 15` with "longer than our flight". Numbers: 16, 15.
- L8 (the corner): path A → (0, 0) → B in red dashed; row `√65 + √50` and a tag `just over 15` (do NOT show 15.13 or a
  decimal). Numbers: 65, 50, 15.
(verify.py checks every number here: 7 − (−5) = 12; (0,7)→(5,−5) is 13; 4+7+5+5 = 21; √65 + √50 ≈ 15.13.)

### variant (chapter "Your turn: the hummingbird"), 2 lines
Hide the main choices. New close-view grid (same helper) with a hummingbird icon, A(2, 7) and B(3, 5).
- L1: label `(2, 7)` at the start point. Numbers: 2, 7.
- L2: y-axis then x-axis pulse; label `(3, 5)`; pill "How short?". Numbers: 3, 5.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "The hummingbird: the answer"), 5 lines
Wide view.
- L1: start → (−2, 7), end → (3, −5), dashed purple flips, labels. Numbers: −2, 7, 3, −5.
- L2: segment (−2, 7)–(3, −5) with legs `5` across and `12` down. Numbers: −2, 3, 5, 7, −5, 12.
- L3: rows `5² + 12² = 25 + 144` and `25 + 144 = 169`. Numbers: 5, 12, 25, 144, 169.
- L4: `√169 = ?`. Numbers: 169.
- L5: `= 13`, green "13" badge, chime at line end. Numbers: 13.

### recap (chapter "Recap"), 3 lines
- L1: card "A path must touch a line? Flip one end across that line." Mini picture: a point, a line, its mirror point.
  No numbers.
- L2: card "Bent path → straight line, and straight is shortest." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy flying!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Far to Fly?"**. Figure: the close-view grid, big, with A and B labelled
(coordinates `(4, 7)`, `(5, 5)`), a bee icon at A, the y-axis and x-axis glowing, and a grey dashed "?" path touching
both axes. Never 15, no reflected points, no straight line A′B′, no choice row.

## Title + thumb pairs (≤ 60 chars, hook first)
1. `Bee Touches Both Axes: Shortest Path? | AMC 8 Geometry` (54) + "How Far to Fly?"  ← picked
2. `Bee From (4,7) to (5,5) via Both Axes? | AMC 8 Geometry` (55) + "Shortest Flight?"
3. `A Bee Must Touch Both Axes: How Far? | AMC 8 Geometry` (53) + "Y-Axis, Then X-Axis?"
4. `Shortest Path Touching Both Axes? | AMC 8 Coordinate Geometry` (61, too long) + "Fly Like a Bee?"
5. `The Bee's Shortest Flight Past Both Axes | AMC 8 Geometry` (57) + "Tag, Tag, Land?"
#1 beats #2: "Shortest Path" and "Both Axes" are the words a parent types ("shortest path touching both axes"), and the
coordinates in #2 read as noise at feed size.

## meta.json
Written at `videos/2026-12-01-bee-tags-both-axes/meta.json` (title, description without chapters, pinned_comment,
`"mp4": "pending"`). The builder appends the chapter lines from tts.py and "Sound effects: Freesound (CC0)." if SFX are used.
