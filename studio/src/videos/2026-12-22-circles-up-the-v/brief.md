# Builder brief: 2026-12-22-circles-up-the-v

Question `amc_practice_amc10_mixed_template:c1-720` (AMC 10, level 4). Three circles stacked in the V of y = 2|x|, each tangent
to both lines and to the next; bottom radius 1. Answer **(7+3√5)/2, choice C** (index 2). Variant: lines y = ±(4/3)x,
bottom radius 1, three circles → **16**. `verify.py` asserts everything below (radii found by bisection with no formula,
both solutions, every trap, variant). 60 narration lines (the limit: do not add any). No "Hi, I'm Vantee." line (optional, dropped for length).
Hook pattern: **surprise** ("Stretch this picture from the corner just right, and each circle lands on the next.").
Sign-off: "Happy solving!" → `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Title: "3 Circles Stacked in a V: Top Radius? | AMC 10 Geometry". **Thumb hook: "Starts at 1…"**
Nearest existing video (not a duplicate): `2026-12-15-spheres-stacked-in-cone` (3D spheres + infinite volume sum). Don't copy its look.

Letters: the middle radius is **m** (spoken "m"), a general radius is **r**. Never use R (sounds like r).

## Figures (maths coordinates, y up, corner O at the origin; flip y for the screen)
- **Main V:** lines y = 2x and y = −2x from O(0,0) up to y = 24 (ends (±12, 24)). Scale ≈ 32 px/unit so it fits above y ≈ 860
  (bottom circle radius ≈ 32 px; that's fine, it is the "1").
  - bottom: center (0, 2.236) r 1, lowest point 1.236, highest 3.236, right touch point (0.894, 1.789)
  - middle: center (0, 5.854) r 2.618, lowest 3.236, highest 8.472, right touch point (2.342, 4.683)
  - top:    center (0, 15.326) r 6.854, lowest 8.472, highest 22.180, right touch point (6.130, 12.261)
  General: center (0, √5·r), touch point (2r/√5, 4r/√5). Corner half-angle = 26.57° (not a nice angle, nothing looks accidentally special).
  Consecutive circles touch ON the y-axis (3.236 and 8.472). Label "y = 2x" / "y = −2x" at the line tops, bottom radius "1" (green).
- **Slope triangle (inset, NOT on the main V):** O(0,0), Q(0,2), P(1,2), right angle at Q, drawn big (~150 px/unit) in a side panel.
  Drawn on the main V at true scale P(1,2) sits 0.03 outside the bottom circle and turns into a tangle, so keep it separate.
  Colours: across side QP = 1 **orange** (the side facing the corner angle), slanted side OP = √5 **purple** (longest), up side OQ = 2 grey.
  Mark the corner angle at O (small arc, same arc colour used again in triangle OTC).
- **Triangle O–T–C (sol1-tangent):** use the TOP circle as "any circle", others dimmed, label its radius "r" (never a value):
  C(0, 15.326), T(6.130, 12.261), right-angle mark at T, CT = r **orange**, OC (along the y-axis) **purple**, same corner arc at O.
  Note the orientation differs from the slope triangle (the longest side is on the line there, on the y-axis here): match by colour,
  never by position.
- **Variant V:** lines y = ±(4/3)x up to y = 44 (ends (±33, 44)), scale ≈ 17 px/unit. Circles: (0, 5/3) r 1; (0, 20/3) r 4;
  (0, 80/3) r 16 (top at 42.67). Top-circle touch point (12.8, 17.07). Slope-triangle inset: (0,0), (0,4), (3,4): across 3 orange, up 4 grey,
  slanted 5 purple.

Colours: Vantee green `#0cc281` for the given radius 1, purple `#7b61ff` for longest sides / √5, orange for the facing side / radius r,
traps red `#ef4343`, correct answer success `#21c45d`.

## Global rules
- Never show (3+√5)/2 as a result before sol1-clean line 3; never show 14+6√5 or (7+3√5)/2 as a result, or highlight choice C,
  before sol1-zoom line 5 (chime at the END of that line). The choice row may be on screen un-highlighted from the question scene.
- No radius values on the middle/top circles (only "?" or "m") until they're derived. The thumb and intro show no values except the "1".
- Variant: never show 5, 5/3, 2/3, 8/3, 4 or 16 before the matching variant-a line (5 on line 1, 5/3 line 2, 2/3 and 8/3 line 3, ×4 line 4, 16 line 5). "12" appears only on line 6, struck red.
- Every number spoken is on screen at that moment; KaTeX `\dfrac`, ≥ 48 px; one idea per row; rows end before x ≈ 1880.

## Scenes
- **intro** (2 lines, figure from frame 0): the main V with the three circles, bottom labelled "1", top "?". Line 1: a ghost copy of the
  bottom circle scales up from O (a dilation centered at O: the ghost stays tangent to both lines the whole way, so the tween is valid)
  and lands exactly on the middle circle; then a ghost of the middle lands on the top. Faint rays from O through the touch points. No numbers.
  Line 2: "×?" pill next to the stack.
- **question** (3 lines): full question card + figure + 5 choices (A (3+√5)/2, B 3+√5, C (7+3√5)/2, D 5+2√5, E 9+4√5) up by ~8 s.
  Line 1 highlight both lines' labels; line 2 pulse the tangency points (4 line touches visible per circle pair + 2 axis touch points);
  line 3 green "1", red "?" on the top circle.
- **asked** (1 line): two given chips "y = ±2x", "bottom r = 1"; goal chip "top radius = ?".
- **try1** (pause, hold 5): `<Countdown seconds={5}>`, question still visible.
- **sol1-slope** (4): L1 dashed y-axis through all centers (mirror tick marks to show symmetry). L2 inset slope triangle builds: "1 across"
  then "2 up". L3 right-angle mark at Q, legs labelled 1, 2. L4 row √(1² + 2²) = √5 on OP.
- **sol1-tangent** (6): L1 radius CT drawn on the top circle + right-angle mark at T. L2 triangle O–T–C fills lightly. L3 corner arc at O
  appears in BOTH triangles (same colour). L4 in the inset: QP "1" orange, OP "√5" purple, pulse. L5 CT "r" orange. L6 OC "√5·r" purple;
  a row "center height = √5 · r" stays pinned top-right for the rest of solution 1 and solution 2.
- **sol1-middle** (7): back to all three circles. L1 tick on y-axis at the bottom center "√5". L2 middle radius label "m", center tick "√5·m".
  L3 brace from bottom center to middle center split at the axis touch point: "1" + "m" = "m + 1". L4 same brace labelled "√5·m − √5".
  L5 row `√5·m − √5 = m + 1`. L6 rows `√5·m − m = √5 + 1` then `(√5 − 1)·m = √5 + 1`. L7 row `m = \dfrac{√5+1}{√5−1}`.
- **sol1-clean** (4): L1 row ×(√5+1)/(√5+1). L2 top: (√5+1)² = 5 + 2√5 + 1 = 6 + 2√5; bottom: (√5−1)(√5+1) = 5 − 1 = 4 → (6+2√5)/4.
  L3 m = (3+√5)/2 (boxed, on the middle circle). L4 "≈ 2.62" small grey + "×m" arrow from bottom circle to middle circle.
- **sol1-zoom** (5): L1 dilation from O by m (ghost bottom → middle). L2 lines glow "stay put"; second ghost middle → top; arrows "×m", "×m".
  L3 row top = m². L4 rows (3+√5)² = 9 + 6√5 + 5 = 14 + 6√5, then ÷ 4 → (14+6√5)/4. L5 ÷2 → (7+3√5)/2, choice C turns green, Answer badge, chime at line end.
- **sol2** (9): L1 zoom the camera onto the y-axis (vertical number line beside the V). L2 one generic circle: center tick √5·r.
  L3 lowest point dot (√5 − 1)·r. L4 highest point dot (√5 + 1)·r. L5 both centers on the axis → touch point dot on the axis between
  bottom and middle. L6 "top of bottom = bottom of middle" arrow at that dot. L7 row (√5 + 1)·1 = (√5 − 1)·m. L8 m = (√5+1)/(√5−1)
  with a "same m!" tag + "×m, ×m" arrows → m². L9 card "Pick it when the touch points line up on one line".
- **traps** (6), cards in red, each with its sum:
  A (3+√5)/2 ≈ 2.62 → arrow to the MIDDLE circle "one step early".
  B 3+√5 = 2 × (3+√5)/2 (L2), L3 "×2 ≠ ×m" struck.
  D 5+2√5 = (3+√5)/2 + (7+3√5)/2 = (10+4√5)/2 (L4); L5 brace between the middle and top centers (that length IS k + k², verify.py).
  E 9+4√5 = (7+3√5)/2 × (3+√5)/2 = (36+16√5)/4 (L6), faint dashed 4th circle / "×m one too many" arrow above the top.
- **variant-q** (2): variant V with three circles, bottom "1", top "?". Show "y = (4/3)x", "y = −(4/3)x" (spoken "four thirds x").
- **try2** (pause, hold 5): countdown 5.
- **variant-a** (6): L1 inset 3 across, 4 up, 5 slanted. L2 "center = (5/3)·r". L3 low (2/3)·r, high (8/3)·r. L4 (8/3)·1 = (2/3)·m → m = 4.
  L5 4 × 4 = 16 (green, chime at end). L6 red struck "4 × 3 = 12" card.
- **recap** (3): L1 the main stack with "×m ×m" arrows: "Same factor every step". L2 "one touching pair → factor → use it once per step".
  L3 SignOff "Happy solving!".

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; hook **"Starts at 1…"** at 96 px; figure: the main V big on the right with the three circles, the bottom circle
filled green with "1", the top circle with a big red "?", faint "×?" arrows between circles. No answer, no choices, no captions.
Title shares no word with the hook (title: Circles, Stacked, V, Top, Radius).
