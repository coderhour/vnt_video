# Build brief: 2026-12-21-square-on-tangent

AMC 8-style explainer (app-first), question `amc_practice_amc8_geometry_template:c1-774` (difficulty 5). Answer **64**
(choice C, index 2). Variant (radius 17, rectangle on a tangent line, top corners on the circle, twice as tall as wide)
answer **512**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for the algebra lines. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-16-square-in-semicircle`** (square in a half circle, base on the diameter, radius 5). Same topic,
different problem (here the centre is NOT on the base). Keep visuals different: no half circle, no mirror/flip trick, no
"Is it 5 by 5?" framing, and a different palette accent for the square (purple, see below).

Bank prompt (verbatim on the question card): "A circle has radius \(5\). A square has its bottom side on a line that
touches the circle at one point, and its two top corners on the circle. What is the area of the shaded square?"
Choices (in this order, lettered A–E): 25, 50, 64, 80, 100.

Hook pattern: **direct challenge** ("Can you find the area of Tessa's square from just the radius?"). Tessa is only in
the hook (the bank prompt names nobody). No size claim, no choice ruled out, no method named.

## The figure (rigid: drawn to scale, unavoidable)
The radius fixes the square (side / radius = 8/5 for every drawing that obeys the prompt; asserted in verify.py), so it
can't be drawn off-scale (precedent: 2026-12-14-three-arcs-leaves, accepted). Mitigation before the pause:
- The only label is "5" on ONE radius drawn steeply up-left at about 112° (measured from +x, counter-clockwise, y up:
  tip = O + 250·(cos112°, −sin112°) px ≈ O + (−94, −232)). NOT 150° like the bank SVG: the top-left corner sits at ≈143°,
  so 150° would read as the radius-to-corner construction. It must not go to a top corner or the touch point.
- No ticks, grid, side labels, side lengths, dimension arrows or measuring marks anywhere before sol1.

Units: r = 5 units = 250 px (50 px/unit).
- **Big (intro / question / asked / try1)**: O = (960, 430); circle r = 250; tangent line y = 680 from x = 620 to 1300;
  touch point T = (960, 680); square x 760..1160, y 280..680 (top corners (760, 280), (1160, 280): 200 across, 150 up from
  O → 250 ✓). Note the square's sides cross the circle at (760, 580) / (1160, 580) — that's correct, draw it as is.
- **Solution layout (sol1, sol2, traps)**: figure left, O = (520, 420), same r = 250: line y = 670 (x 180..860),
  T = (520, 670), square x 320..720, y 270..670, top-right corner P = (720, 270), point Q = (520, 270) (top-side midpoint).
  Equations/table on the right, x ≥ 920, longest row ends before x ≈ 1880.
- Colors: circle outline `#333333` 4 px; tangent line `#333333`; square fill pale purple `#7b61ff` at 18 % with a
  `#7b61ff` outline; radii and the right triangle in brand green `#0cc281`; traps red `#ef4343`; correct `#21c45d`.

## Global rules
- Never show 64, 8 (as the side), 4 (as half side), "3-4-5", a ✓ on the 64 chip before sol1-test L4/L5/L7 as noted below.
  The side 8 first appears in sol1-test L4; 64 in sol1-test L7 (its own line; chime at the END of that line).
- Pre-pause scenes (intro, question, asked, try1) show only the figure, the "5" label, the prompt card and the choices.
  No right triangle, no centre dot label "O" needed (a small centre dot is fine, as in the bank SVG).
- Full question card AND the five-choice row on screen by ~8 s (card + choices appear on question L1).
- Never show the variant's answer 512, its 8 / 16 / 32 / 15, before variant-answer. The variant and try2 cards show only the
  variant question and its figure (no labels but "17").
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Use `\dfrac` if any fraction (never `\tfrac`). One equation per row; never chain
  false equalities (e.g. write `6 − 5 = 1` and `3² + 1² = 10` as separate rows).
- Answer reveals (sol1-test L7, variant-answer L7): chime at the END of the line; the answer line shows ONLY the answer.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the big figure (circle, tangent line, purple square, centre dot, radius up-left labelled "5"). A "Tessa's square"
name tag near the square, and a "?" badge on the square ("Area = ?"). Numbers: 5.

### question, 4 lines
Figure shrinks/slides to the right (O ≈ (1400, 430), scale 0.8); the prompt card appears left on L1, WITH the choice row
(A 25, B 50, C 64, D 80, E 100) under it, so both are on screen by ~5–8 s.
- L2: highlight "radius 5" and "a line that touches the circle at one point" (pulse the tangent line). Numbers: 5.
- L3: highlight "bottom side on a line" and "two top corners on the circle"; two small dots pulse on the top corners.
  Numbers: 2.
- L4: the five choice chips pulse in turn as said. Numbers: 25, 50, 64, 80, 100.

### asked, 2 lines
"What we know / What we want" panel.
- L1: rows "Know: radius = 5" and "Want: the square's side → area". Numbers: 5.
- L2: the tangent line glows; a label "tangent: touches at one point" with a small arrow to T. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-center (chapter "Solution 1: a hidden right triangle"), 4 lines
Figure in the solution layout.
- L1: label the centre O and the touch point T (small dots + letters). No numbers.
- L2: draw the radius O→T in green, a right-angle mark at T, label "5". Numbers: 5.
- L3: the square's top side glows as "chord" (parallel marks on the top side and the tangent line justify the right
  angle at Q); a dashed vertical line from O up through Q with a right-angle mark at Q,
  and two equal tick marks on the halves of the top side. No numbers.
- L4: extend the dashed line from the top side down to T (the whole middle line of the square); the square's left and right
  halves flash in turn. No numbers.

### sol1-triangle, 3 lines
- L1: draw the radius O→P (top-right corner) in green, label "5". Numbers: 5.
- L2: draw P→Q (horizontal) and shade triangle O Q P pale green; right-angle mark at Q. No numbers.
- L3: label P Q "½ side" (use `\dfrac{1}{2}` side or the words "half the side") and O Q "side − 5" (a bracket T→Q "side"
  and T→O "5" helps: show them). Numbers: 5.

### sol1-test, 7 lines
Right panel: a small table with columns "half side | side | upright leg | legs² added" and a target "= 25?" header.
- L1: table header + target pill "legs² added = 25". Numbers: 25.
- L2: row: half side 3, side 6, upright `6 − 5 = 1`. In the figure, a ghost square of side 6 (half 3) with its corner dot.
  Numbers: 3, 6, 5, 1.
- L3: in that row `3² + 1² = 10` with a red "≠ 25"; the ghost corner shows INSIDE the circle (red dot). Numbers: 3, 1, 10, 25.
- L4: row: half side 4, side 8, upright `8 − 5 = 3`. Ghost square becomes the real square. Numbers: 4, 8, 5, 3.
- L5: `4² + 3² = 16 + 9`, next row `= 25` green ✓; the corner dot on the circle turns green. Numbers: 4, 3, 16, 9, 25.
- L6: triangle O Q P labelled 4 (flat), 3 (upright), 5 (slanted) with a "3-4-5" tag; row `area = 8 × 8`. Numbers: 3, 4, 5, 8.
- L7: big `64`; choice chip C (64) turns green with ✓. Strong motion beat, chime at line end. Numbers: 64.

### sol2 (chapter "Solution 2: one equation"), 6 lines
Figure stays left with the triangle; legs relabelled `x` (flat) and `2x − 5` (upright), slanted 5.
- L1: relabel the legs. Numbers: 2, 5.
- L2: row `x^2 + (2x - 5)^2 = 25`. Numbers: 2, 5, 25.
- L3: row `5x^2 - 20x + 25 = 25` (the x² and 4x² can briefly merge into 5x² as it builds). Numbers: 5, 20, 25.
- L4: both 25s strike out together (cancel animation, not a red strike of a true equation), row `5x^2 = 20x`.
  Numbers: 25, 5, 20.
- L5: note "x > 0 (a real square)", "÷ 5x", then two rows: `x = 4` and `side = 8`. Numbers: 0, 5, 4, 8.
- L6: "When to use it" pill: "No neat triangle jumps out, or to prove there's just one." No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its choice letter + value; the voiced card full opacity, others dimmed.
Each card has a mini figure (circle + line, r ≈ 120 px) showing the wrong square/shape.
- L1 (A, 25): `5 × 5 = 25`; mini figure: a 5 by 5 square on the line (top at O's height), its top corners as red dots INSIDE
  the circle. Numbers: 25, 5.
- L2 (E, 100): `side = 10` (the diameter); mini legs 5 and 5 (`10 − 5 = 5`). Numbers: 100, 10, 5.
- L3: `5² + 5² = 50`, red "> 25"; mini corners outside the circle (red). Numbers: 5, 50, 25.
- L4 (B, 50): clear the `5² + 5² = 50` row first (don't let the two 50s mix). Mini figure: a square with all four corners on the circle, its diagonal drawn = diameter 10. Numbers: 50, 4, 10.
- L5: `10 × 10 ÷ 2 = 50` (one row), then the mini figure's bottom corners flash red with "on the line, not on the circle".
  Numbers: 10, 2, 50.
- L6 (D, 80): mini triangle from T to the top corner: legs "½ side" and "side", slanted side labelled "10" (red).
  Rows `(½ side)² + side² = 10²` and `side² = 80` (use `\dfrac{1}{2}`). Numbers: 80, 10.
- L7: the "10" label on that slanted line is struck red; the slanted line from O to P re-appears in green labelled "5".
  Numbers: 10, 5.
(All trap numbers are checked in verify.py.)

### variant (chapter "Your turn: a tall rectangle"), 2 lines
New figure, r = 17 units at 15 px/unit: O = (1300, 420), r = 255; tangent line y = 675; rectangle x 1180..1420, y 195..675
(top corners (±120, −225) from O → 255 ✓, at ≈62°/118°; also rigid, same mitigation: only the "17" label on a radius at
  about 155°, up-left, away from both corners).
- L1: circle + line + rectangle, "radius 17". Numbers: 17.
- L2: tag "height = 2 × width"; "Area = ?". Numbers: 2.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Tall rectangle: the answer"), 7 lines
Figure moves right (O ≈ (1400, 420)); equation rows on the left, x 80..1100.
- L1: legs labelled `x` (flat) and `4x − 17` (upright); width bracket `2x`, height bracket `4x`. Numbers: 2, 4, 17.
- L2: row `x^2 + (4x - 17)^2 = 17^2`. Numbers: 4, 17.
- L3: row `17x^2 = 17 × 8 × x` with a "17² cancels" note. Numbers: 17, 8.
- L4: rows `x = 8`, `width = 16`, `height = 32`. Numbers: 8, 16, 32.
- L5: rows `32 − 17 = 15`, then the triangle labelled 8, 15, 17 with a green "8-15-17" tag. Numbers: 32, 17, 15, 8.
- L6: row `area = 16 × 32`. Numbers: 16, 32.
- L7: big `512`, green badge; chime at line end. Numbers: 512.

### recap (chapter "Recap"), 3 lines
Clean figure (solution layout) with the middle line and triangle.
- L1: card "The radius to the touch point stands straight up, on the square's middle line." (dashed middle line pulses).
  No numbers.
- L2: card "A radius to a corner makes the right triangle that gives the side." (triangle O Q P pulses). No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Spot the hidden triangle. Take care!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"One Clue Only"** (title words not reused). Figure: the big circle + tangent line +
purple square, the radius labelled "5" (up-left), a big "?" on the square. Never 64 or 8, no choice row, no triangle.

## Title + thumb pairs (picked #1)
1. "Square on a Tangent Line, Radius 5: Area? | AMC 8 Geometry" (58) + "One Clue Only" ← picked: names the setup and
   the one given number; thumb echoes the hook's "just the radius" without repeating title words.
2. "Square on a Circle's Tangent Line: Area? | AMC 8 Geometry" (57) + "Only a 5?" (runner-up: loses the number).
3. "Radius 5 Circle, Square on Its Tangent: Area? | AMC 8 Geometry" (62, too long) + "Find the Side"
4. "Two Corners on a Radius 5 Circle: Square Area? | AMC 8 Geometry" (63, too long) + "One Number Given"
5. "Square on a Tangent, Radius 5: Find Its Area | AMC 8 Geometry" (61, too long) + "Just a Radius?"

## meta.json
Written at `videos/2026-12-21-square-on-tangent/meta.json` (title, description without chapters: builder adds the
chapter lines and "Sound effects: Freesound (CC0)." if used, pinned_comment, question_id, `"mp4": "pending"`).
