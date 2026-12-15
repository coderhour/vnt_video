# Build brief: 2026-12-15-right-triangles-on-65-circle

AMC 10-style explainer (app-first: `"mp4": "pending"` in meta.json, do NOT render video.mp4), question
`amc_practice_amc10_geometry_template:c2-027` (difficulty 5). Answer **612** (choice B, index 1). Variant: x² + y² = 625 → **180**.
`narration.json` (60 lines, `caption_digits` on) and `verify.py` are the contract: don't change maths or meaning (reword only
for TTS, and list every reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. Reference code shapes:
`2026-10-29-triangle-in-square` (maths plane, y up, right panel of Tex rows), `2026-10-30-circles-through-grid-points`.

Bank prompt (verbatim on the question card): "Let C be the circle x² + y² = 4225. How many right triangles have all three
vertices on C at points with integer coordinates?" Choices: A 306, B 612, C 648, D 1224, E 4900.

Hook pattern: **trap-first** (as assigned): "The tempting answer here is 1224. It's wrong."
Title: "How Many Right Triangles on This Circle? | AMC 10 Geometry". **Thumb hook: "Think It's 1224?"**
(5 pairs weighed: "How Many Right Triangles on x²+y²=4225?" / "Think It's 1224?" (no "circle" search word);
"Right Triangles on One Circle: Not 1224!" / "Counted Twice?" (hints the halving, so the answer); "Not 1224! Right Triangles
on a Circle" / "Grid Dots Only"; "36 Dots on a Circle: How Many Right Triangles?" (64 chars, and gives away the 36);
"Right Triangles in a Circle: The Double-Count Trap" (68 chars, spoils). The chosen one has both search words "right triangles"
+ "circle" in 58 chars and the thumb carries the trap number with no shared word.)
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />` on recap L3.

## Figure: maths plane, y UP, one scale for the main circle
Units → px: **4.6 px/unit**, centre O at screen (560, 450): screenX = 560 + 4.6x, screenY = 450 − 4.6y. Radius 65 → 299 px
(circle spans y 151…749, x 261…859). Right panel for Tex rows / lists: x 1000…1880. Light axes through O (x from 220 to 900,
y from 120 to 780), no tick labels except where a point is named.

The 36 lattice points (verify.py asserts the list). Top-right quarter, counter-clockwise:
(65,0) (63,16) (60,25) (56,33) (52,39) (39,52) (33,56) (25,60) (16,63) (0,65); the rest are the quarter turns
(x,y) → (−y,x) and sign flips. Smallest angular gap ≈ 6.4° (≈ 33 px of arc): dots r = 8, no labels on dots except the
one being talked about (label outside the circle, ≥ 48 px).

Demo right triangle (used in intro, sol1-thales, thumb): A = (63,16), B = (−63,−16) (opposite ends of a diameter),
C = (−33,56) (right angle; CA·CB = 96·(−30) + (−40)(−72) = 0). Rectangle 4th corner D = (33,−56).
Not misleading: the rectangle is 104 × 78 (not a square), AB is not horizontal/vertical, angle at C is the only right angle.
Screen: A (850, 376), B (270, 524), C (408, 192), D (712, 708).

## Global "never show before" rules
- **612**: only as a plain chip in the choice row (question L4, try1) until **sol1-count L6**. No highlight on choice B before then.
- **36** (number of points) not before **sol1-points L6**; the counter steps 8 → 32 → 36 there. Before sol1-points the circle
  shows only the one example point (65, 0) (question/asked/try1) or the demo triangle's 3 corners (intro): no dots to count
  during the pause.
- **18** diameters not before sol1-count L2; **34** not before sol1-count L3.
- Variant: **20** not before variant-answer L2, **180** not before variant-answer L5; the try2 card shows the circle with no dots.
- Any stepping animation (third corner going round, diameters being drawn) steps dot to dot, never a smooth tween along the arc.

## Scenes

**intro** (≤ 8 s). Frame 0: circle + axes + demo triangle A B C (green edges, right-angle square at C, AB drawn through O).
Right panel: big "1224" (red). L1 "…It's wrong": red strike across 1224 on "wrong". L2: small "?" pill "How do we count?" — no
other number.

**question** (card up by ~8 s). L1 name line. L2: Tex "x^2 + y^2 = 4225" on the panel, the circle with only point (65, 0)
marked (label "(65, 0)" right of it at x≈ 880). L3: full prompt card text. L4: choice row A 306 · B 612 · C 648 · D 1224 · E 4900
(≥ 48 px, plain, no highlight).

**asked**. L1: Tex "4225 = 65^2 \Rightarrow r = 65" and a radius line O → (65,0) labelled 65. L2: pulse the dot (65, 0),
Mark sweep on "whole-number points" in a goal card. L3: goal card "Count right triangles, corners on grid points on the circle".

**try1** (pause, hold 5, `<Countdown seconds={5}>`): question card + choice row still visible, circle with the one point.

**sol1-thales** (chapter "Solution 1: the long side is a diameter"). Uses demo A, B, C on the circle (all 36 dots still hidden).
- L1: draw triangle A B C, right-angle square at C.
- L2: draw D = (33,−56) and the rectangle A C B D (dashed sides C→A→D→B→C; i.e. sides CA, AD, DB, BC). Diagonals AB and CD
  drawn, crossing point M highlighted.
- L3: four equal tick marks on MA, MB, MC, MD (half-diagonals). M sits exactly on O.
- L4: AB turns green and gets the label "diameter". Pill "Right angle on a circle → long side is a diameter".
- L5: reverse direction: clear the rectangle; keep diameter AB and C.
- L6: draw radius OC. Tick marks on OA, OB, OC (three equal radii). Shade triangle OAC (light green) and OBC (light purple).
- L7: angle labels: "a" at A and at C (inside OCA), "b" at B and at C (inside OCB); panel Tex "a + b + (a + b) = 180^\circ".
- L8: Tex "2(a+b) = 180^\circ \Rightarrow a + b = 90^\circ"; right-angle square at C flashes green.

**sol1-points**. Panel: an 8 × 8 grid of the numbers 1…64 (cell ≥ 48 px digits, e.g. 100 × 80 px cells from x 1040, y 140; keep
the grid above y 800).
- L1: title "Make a list" on the panel.
- L2: Tex "4225 - a^2 = \square ?" above the grid; a highlight steps cell by cell (fast, ~4 cells per frame-group; deterministic).
- L3: the 8 hits turn green as each is named: 16, 25, 33, 39, 52, 56, 60, 63. Each hit also drops its point (a, b) onto the
  circle in the top-right quarter: (16,63) (25,60) (33,56) (39,52) (52,39) (56,33) (60,25) (63,16).
- L4: replace the grid by Tex "16^2 + 63^2 = 256 + 3969 = 4225" and highlight the point (16, 63) (label outside the circle).
- L5: counter "8" then rotate a ghost copy of the 8 green dots by 90°, 180°, 270° (each lands on dots; one quarter turn per beat,
  ghosts stay); counter 8 → 16 → 24 → 32.
- L6: the 4 axis points (±65,0), (0,±65) pop in purple; counter "32 + 4 = 36".

**sol1-count**.
- L1: one diameter at a time through O joining opposite dots (start with (63,16)–(−63,−16)); then the rest draw in one by one,
  faint ghosts, ×n counter. Dots on an axis pair with the opposite axis dot.
- L2: Tex "36 \div 2 = 18" (counter reaches 18 here).
- L3: fade all diameters but A B (= (63,16)–(−63,−16)); the third corner steps dot to dot round the circle (skipping A and B),
  each stop draws faint triangle edges + right-angle square, counter 1…34. Panel "34 = 36 − 2".
- L4: card "1 right triangle → 1 long side → 1 diameter" (no double count).
- L5: Tex "18 \times 34 =".
- L6: Answer reveal "= 612" (chime at the END of the line), choice B lights green. Confetti optional.

**sol2-primes** (chapter "Solution 2: prime shortcut and corner count"). Panel Tex rows, one idea per row:
- L2 "4225 = 5^2 \times 13^2"; L3 "5 = 4 \cdot 1 + 1,\; 13 = 4 \cdot 3 + 1" (Mark sweep on "+1");
- L4 "(2+1)(2+1) = 3 \times 3 = 9";
- L5 "4 \times 3 \times 3 = 36". Figure on L5: highlight the 9 dots of one quarter turn: (65,0) through (16,63) (the 8 green +
  (65,0); NOT (0,65)), then rotate a ghost copy 3 times (quarter turns) → 36. Circle dots all visible this scene.

**sol2-corner**.
- L1: pick P = (−33,56) (= C, top-left), big highlight + label "P".
- L2: show the 18 diameters faint; the one through P, P–(33,−56), turns red with a cross.
- L3: counter "18 − 1 = 17"; step through a few diameters (dot-to-dot, not all 17 needed, but the counter must step to 17
  with each one's triangle flashed at P with a right-angle square at P).
- L4: card "1 triangle → 1 right angle → counted once".
- L5: Tex "36 \times 17 = 612" (612 green, already revealed).
- L6: pill "Huge circle? Use the prime shortcut."

**traps** (chapter "Common traps"). Four red trap cards, each with its sum; use the main circle beside them.
- L1–2 Choice D: "36 × 34 = 1224". Visual: the same triangle drawn twice, once as "start at A" and once as "start at B"
  (two arrows along the same diameter, labels "from A", "from B"), red "×2". Card bottom line "1224 ÷ 2 = 612" in small grey is
  NOT needed; don't add it.
- L3–4 Choice C: "18 × 36 = 648". Visual: diameter A B and the third corner sliding onto B (step: last stop = B): the triangle
  collapses into the segment (red), label "a line, not a triangle".
- L5–6 Choice A: "18 × 17 = 306". Visual: diameter A B; shade the half on one side, 17 dots counted there; then on L6 the other
  half lights too: "17 + 17 = 34".
- L7–8 Choice E: "50 × 98 = 4900" from "100 points"; L8 Tex "4 \times 5 \times 5 = 100" struck red next to
  "4 \times 3 \times 3 = 36" green, with "exponent 2 → 2 + 1 = 3".

**variant** (chapter "Your turn: a variant"). New circle, scale **12 px/unit**, centre (560, 450), radius 25 → 300 px.
L1: Tex "x^2 + y^2 = 625". L2: the question text. No dots on the circle.

**try2** (pause, hold 5, `<Countdown seconds={5}>`): variant question visible, no dots.

**variant-answer**.
- L1: Tex "625 = 25^2 = 5^4".
- L2: Tex "5 = 4 \cdot 1 + 1:\; 4 \times (4+1) = 20".
- L3: drop the 4 top-right points (7,24) (15,20) (20,15) (24,7) as named (labels on the panel list, not on the circle).
- L4: rotate copies → 16, then the axis points (±25,0), (0,±25) → 20; Tex "20 \div 2 = 10" diameters.
- L5: Tex "10 \times 18 = 180", answer reveal (chime at line end).

**recap** (chapter "Recap"). L1: card "Right angle on a circle → its long side is a diameter" (with the demo triangle small).
L2: second card "Count diameters × third corners" + "Grid points: list or 4 × (e+1)(e+1)…". Do NOT write the rule as a general
formula without its condition; if shown, add "(primes of the form 4k + 1)". L3: SignOff.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook "Think It's 1224?" at 96 px, "1224" in red `#ef4343`, rest `#333`. Figure (right half, big): the
circle with all 36 lattice dots (r ≈ 9 px at thumb scale) and the demo right triangle A B C (green edges, right-angle square at C,
AB through the centre). Small label "x² + y² = 4225" under the circle (≥ 40 px). No answer, no choices, no captions.
Check at scale 0.25 that the dots read as a ring and the hook is legible.

## Wrong-choice stories (from verify.py)
D 1224 = 36 × 34 (each diameter counted from both ends) · C 648 = 18 × 36 (third corner may be an endpoint) ·
A 306 = 18 × 17 (only one side of the diameter; each side has exactly 17 points, asserted) · E 4900 = 50 × 98 with
100 = 4 × 5 × 5 points (5 per prime instead of 3).
