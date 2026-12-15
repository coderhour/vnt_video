# Builder brief: 2026-12-15-two-centers-one-apart

Question `amc_practice_amc10_geometry_template:c1-297` (AMC 10, level 5): triangle 13-14-15, distance between the incenter I
and the circumcenter O. Answer **√65/8 (choice A)**, about 1.008: just MORE than 1 unit. Choices: A √65/8, B √65/4,
C 3√65/8, D √65/2, E √65. `verify.py` asserts everything below (run it). 60 lines. App-first: `"mp4": "pending"`, no full render.

Title: "13-14-15: Incenter to Circumcenter? | AMC 10 Geometry". **Thumb hook: "More Than 1 Apart?"**
(5 pairs weighed: "Incenter vs Circumcenter: How Close?" / "Over 1 Unit?"; "How Far From Incenter to Circumcenter?" / "13-14-15: Guess!";
"Two Circle Centers, One Tiny Gap" / "Closer Than 1?"; "13-14-15 Triangle: Incenter to Circumcenter" (61 chars, too long).
The chosen one wins: the problem's numbers + both search words, under 60, and the thumb asks the guess-first question with no shared word.)
Hook pattern: which is bigger / guess first ("more than one unit apart, or less?"), paid off on L36.
Sign-off `<SignOff text="You have got this!" />` on L60.

## Figure (maths plane, y UP) — one scale for the whole video
Units → px: 40 px/unit, origin (0,0) at screen (180, 610): screenX = 180 + 40x, screenY = 610 − 40y. Figure stays left
(x ≤ ~790), equation rows on a right panel (x ≈ 900–1860), everything above y ≈ 860.
- B (0,0) → (180,610); C (14,0) → (740,610); A (5,12) → (380,130). Sides: AB = 13, BC = 14, CA = 15.
- Foot of the height H (5,0) → (380,610). Height 12. Splits BC into 5 (B–H) and 9 (H–C).
- Incenter I (6,4) → (420,450); incircle radius 4 (160 px), green #0cc281. Touch points: BC (6,0); AB (30/13, 72/13) ≈ (2.31,5.54);
  CA (9.2,6.4). Tangent lengths: B 6, C 8, A 7.
- Circumcenter O (7, 33/8) → (460, 445); circumcircle radius 65/8 (325 px), purple #7b61ff: spans screen x 135–785, y 120–770 (fits).
- Midpoint of BC (7,0) → (460,610). Midpoint of CA M (19/2, 6) → (560,370) (trap D only).
- Do-not-mislead checks: O is only 1/8 unit (5 px) ABOVE I and 1 unit (40 px) RIGHT of I. Draw them exactly; do not exaggerate
  the vertical gap. The triangle is acute (O inside), NOT right-angled: never draw a right-angle mark at a corner (only at H, for the height).
  Draw the incircle tangent to all three sides and the circumcircle exactly through A, B, C.
- Gap zoom (sol1-distance, thumb): a magnifier circle (×6) around I–O, showing a 1-across, 1/8-up right triangle.

## Global rules
- Never show √65/8, "≈ 1.008", "> 1", or any distance readout before L35/L36 (the verdict "just MORE than one" lands on L36; Answer chime at END of L36).
- No 1-unit ruler next to the gap before L33. O's coordinates (7, 33/8) not before L31; y = 33/8 not before L31.
- Euler formula not before L38; R = 65/8 not before L41. Trap stories not before the traps scene.
- Variant: O2 = (4,3) not before L56; √5 not before L57.
- Fractions with `\dfrac`, ≥ 48 px. Choice chips use KaTeX (`\dfrac{\sqrt{65}}{8}` …).

## Scenes
**intro** (L1–2, chapter "The question"): figure from frame 0: triangle with side labels 13 (AB), 14 (BC), 15 (CA), incircle green,
circumcircle purple, dots I and O. L1: the two circles draw in, I and O pulse (no labels needed beyond "I", "O").
L2: magnifier pops over the I–O gap; a pill "more than 1 unit, or less?" with "Guess now!".

**question** (L3–8): L3 name line. L4–6: question card (prompt in KaTeX) next to the figure, full card up by ~8 s; highlight
13/14/15 on L4, the incircle on "inscribed circle" (L5), the circumcircle on "through its vertices" (L6). L7–8: choice chips A–E
light up one by one as read.

**asked** (L9–10): L9 incircle glows, its three touch points tick, label I. L10 circumcircle glows, A/B/C ticks, label O, a dashed
segment I–O with a "?" label.

**try1** (L11): pause card, `<Countdown seconds={5}>` (hold 5), question still visible.

**sol1-setup** (L12–16, chapter "Solution 1: put it on a grid"): grid fades in under the triangle (axes, light unit lines).
L13 B (0,0), C (14,0) coordinate labels. L14 height from A drops to H, base labels 5 and 9. L15 the two right triangles tint
(left 5-12-13, right 9-12-15), right-angle mark at H, height label 12. L16 A label (5, 12); right panel row
`\text{Area} = \tfrac12 \cdot 14 \cdot 12 = 84` (use \dfrac).

**sol1-incenter** (L17–24): L17 I with segments to A, B, C: three slices in three tints. L18 the radius r drawn from I perpendicular
to each side (right-angle marks). L19 row `\tfrac12 r(13+14+15) = 21r`. L20 row `21r = 84 \Rightarrow r = 4`; a "4 up" marker.
L21 the six tangent segments, pairs equal in colour per corner. L22 labels x (from B, both sides), 14 − x (from C), 13 − x (from A).
L23 row `(13-x)+(14-x) = 15`, then `27 - 2x = 15 \Rightarrow x = 6`. L24 touch point (6,0), I labelled (6, 4).

**sol1-circum** (L25–31): L25 dashed OB and OC equal (tick marks). L26 perpendicular bisector of BC: vertical dashed line x = 7
through (7,0), label "x = 7". L27 O slides ONLY along x = 7 with a "y" height label; dashed OA. L28 right triangle B–(7,0)–O with legs
7 and y; row `OB^2 = 7^2 + y^2`. L29 right triangle A–(7,12)–O: legs 2 across, 12 − y down; row `OA^2 = 2^2 + (12-y)^2`.
L30 rows `49 + y^2 = 4 + 144 - 24y + y^2` (show the expansion row; strike BOTH y² terms) → `24y = 99`.
L31 `y = \dfrac{99}{24} = \dfrac{33}{8}`; O labelled (7, 33/8).

**sol1-distance** (L32–36): L32 both points with coordinates. L33 magnifier on the gap: right triangle with legs "1" across and
"1/8" up; side note `4 = \dfrac{32}{8}`. L34 row `d^2 = 1^2 + \left(\dfrac18\right)^2 = 1 + \dfrac{1}{64}`. L35 `= \dfrac{65}{64}`,
`d = \dfrac{\sqrt{65}}{8}`. L36 `\sqrt{65} > \sqrt{64} = 8` so `d > 1`; the hook pill returns answered "just MORE than 1";
Answer badge "A  √65/8" (the one strong motion beat), chime at the END of the line.

**sol2** (L37–45, chapter "Solution 2: Euler's shortcut"): L38 big formula card `OI^2 = R^2 - 2Rr`. L39 R drawn as a purple
radius O→A, r as a green radius I→(6,0), "r = 4". L40 `R = \dfrac{abc}{4\cdot\text{Area}}`. L41 `R = \dfrac{13\cdot14\cdot15}{4\cdot84}
= \dfrac{2730}{336} = \dfrac{65}{8}`. L42 `R^2 = \dfrac{4225}{64}`. L43 `2Rr = 2\cdot\dfrac{65}{8}\cdot4 = 65 = \dfrac{4160}{64}`.
L44 `OI^2 = \dfrac{4225-4160}{64} = \dfrac{65}{64}`, `OI = \dfrac{\sqrt{65}}{8}` ✓ (green check). L45 two small cards:
"Shortcut: know R and r" vs "Grid: works without it".

**traps** (L46–50, chapter "Common traps"): red trap cards (#ef4343).
L46 the 1-across / 1/8-up triangle again; choice chips with decimals B ≈ 2.0, C ≈ 3.0, D ≈ 4.0 struck out "too far".
L47 card E: `\sqrt{2Rr} = \sqrt{65} \approx 8.06` with `R^2` crossed out of `R^2 - 2Rr`.
L48 card D: a fake O at M (19/2, 6) (red dot on CA's midpoint); dashed I→M with legs 3.5 across, 2 up:
`3.5^2 + 2^2 = 12.25 + 4 = \dfrac{65}{4}` → `\dfrac{\sqrt{65}}{2}`.
L49 a dashed red circle centred at M through A and C (radius 7.5) visibly MISSES B (MB ≈ 11.2); caption-side note "only in right triangles".
L50 card B: `\left(\dfrac{65}{4}\right)^2 - 2\cdot\dfrac{65}{4}\cdot 8 = \dfrac{65}{16}` → `\dfrac{\sqrt{65}}{4}`, "2R and 2r: doubled".
(C is covered by L46: three times the true distance, about 3.)

**variant** (L51–52, chapter "Your turn: a variant"): new small figure: right triangle B2 (0,0), A2 (0,6), C2 (8,0), right-angle
mark at B2, labels 6, 8, 10. Same 40 px/unit scale is fine (fits). Question text on the right.
**try2** (L53): pause card, `<Countdown seconds={5}>` (hold 5).
**variant-answer** (L54–57): L54 axes on the legs. L55 rows `\text{Area} = 24`, `s = 12`, `r = \dfrac{24}{12} = 2`; incircle radius 2,
I2 = (2, 2). L56 O2 at the midpoint of the hypotenuse (4, 3), circle radius 5 through all three corners. L57 legs 2 across, 1 up,
`d = \sqrt{2^2+1^2} = \sqrt5`; small Euler check `5^2 - 2\cdot5\cdot2 = 5` ✓.

**recap** (L58–60, chapter "Recap"): L58 two cards: "I: equally far from the 3 sides" (green) / "O: equally far from the 3 corners"
(purple). L59 "grid → each center → Pythagoras". L60 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "More Than 1 Apart?" at 96 px (the "1" in red). Figure big: the 13-14-15 triangle with side labels
13 / 14 / 15, green incircle, purple circumcircle, dots I and O, a magnifier circle on the I–O gap with a "?" on the dashed segment.
No answer, no decimals, no choice row.
