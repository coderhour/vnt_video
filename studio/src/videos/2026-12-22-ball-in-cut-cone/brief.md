# Builder brief: 2026-12-22-ball-in-cut-cone

Question `amc_practice_amc10_geometry_template:c2-006` (AMC 10, level 4). Frustum with face radii 4 (top) and 9 (bottom),
a ball touching both faces and the slanted side. Answer **532π, choice D** (index 3). Variant: radii 2 and 8 → **224π**.
`verify.py` asserts everything below (brute-force height by bisection, slicing volume, both solutions, all traps, variant).
59 narration lines. Hook pattern: **which is bigger / guess first** (ball's width vs the slanted side; answer: slanted side 13 > 12).
Sign-off: "Now go try the variant again without me!" → `<SignOff text="Now go try the variant again without me!" />`.
Title: "Cut-Off Cone With a Ball Inside: Volume? | AMC 10 Geometry". **Thumb hook: "Which Is Longer?"**

## Figures (maths coordinates, y up; scale to fit the stage above y ≈ 860 px)
- **Cross-section (main question):** trapezoid A(-9,0) B(9,0) C(4,12) D(-4,12) (D top-left, C top-right).
  Circle center O(0,6), r = 6. Touch points: bottom T_b(0,0), top T_t(0,12), right slant P(72/13, 108/13) ≈ (5.538, 8.308),
  left slant P'(-5.538, 8.308). Base angle = atan(12/5) ≈ 67.4° (not a "nice" angle, no accidental symmetry). Drawn to scale the
  slant (13) is only a little longer than the diameter (12): keep it to scale, it is the hook's honest answer.
  Foot of the drop from C: F(4,0); right triangle F(4,0)–B(9,0)–C(4,12), legs 5 and 12, hypotenuse 13.
- **3D view (intro, question, thumb):** frustum as two ellipses (bottom radius 9, top radius 4, height 12, ellipse squash ≈ 0.3)
  joined by the two outer slant lines; a shaded ball (radius 6, center mid-height) inside, drawn semi-transparent glass solid so the
  ball shows. The ball's outline must touch both slant lines and both face ellipses' centers visually.
- **Whole cone (sol2):** extend AD and BC to apex Q(0, 108/5) = (0, 21.6). Small cone = triangle D–C–Q (height 48/5 = 9.6), big cone
  = A–B–Q (height 108/5). Scale the figure down so Q fits.
- **Variant section:** trapezoid (-8,0) (8,0) (2,8) (-2,8), circle center (0,4) r 4, slant touch point (3.2, 6.4); drop foot (2,0),
  legs 6 and 8, hypotenuse 10. Do NOT show 10, 6, 8 (height) or 224 before the matching variant-a line.

Colours: top radius 4 = green `#0cc281`, bottom radius 9 = purple `#7b61ff`, tangent segments keep their end's colour,
height / right triangle = orange, traps red `#ef4343`, correct answer success `#21c45d`.

## Global rules
- Never show 12 (height / ball width), 13 (slant), or 6 (ball radius) before sol1-tangent line 6 / sol1-height lines.
  The hook shows only "?" on the two compared lengths.
- Never show 532π highlighted / the answer badge before sol1-volume line 5 ("Five hundred thirty-two pi, choice D!"). The choice row
  is fine in the question scene, un-highlighted.
- 133, the formula numbers, and 48/5, 108/5 appear only on their own lines.
- Every spoken number is on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px).

## Scenes
1. **intro** (2 lines, "The question" 0:00). 3D frustum + ball on screen from frame 0. Line 0: subtle glow on the ball. Line 1:
   purple double arrow on the ball's vertical diameter labelled "ball's width ?", orange highlight on the right slant line labelled
   "slanted side ?"; a small "Which is longer?" pill. No numbers.
2. **question** (7 lines). Full question card by ~8 s: prompt text left (or top), 3D figure right with labels r = 4 (top face, green)
   and r = 9 (bottom face, purple) appearing on line 2 ("radii four and nine"). Line 3 sweeps the ball's contact (top, bottom, the
   ring on the slant: draw the touching ring as a thin ellipse around the ball where it meets the slant). Lines 5–6: choice row
   A 266π, B 388π, C 507π, D 532π, E 676π (first three on line 5, last two on line 6).
3. **asked** (1 line). Mark highlights: "r = 4, R = 9" ✓ known, "height h = ?" red question mark beside the 3D figure, ball glow = "the clue".
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question + figure still visible.
5. **sol1-slice** ("Solution 1: equal tangents"). Line 0: a vertical plane slices the 3D figure, morph/cross-fade to the 2D trapezoid +
   circle. Line 1: highlight all four tangencies (dots at T_t, T_b, P, P'). Line 2: top side labelled 4 + 4 = 8 (two green halves
   D–T_t, T_t–C), bottom 9 + 9 = 18 (two purple halves A–T_b, T_b–B).
6. **sol1-tangent**. Line 0: side card "Tangents from one point are equal" with a tiny generic example (point outside a circle, two
   equal segments, tick marks). Line 1: dot at T_t = centre of top face. Line 2: segment C–T_t green, label 4. Line 3: segment C–P green
   with the same tick mark, label 4. Line 4: B–T_b and B–P purple, label 9 each, double tick marks. Line 5: slant C–B labelled
   4 + 9 = 13 (row `CB = 4 + 9 = 13`).
7. **sol1-height**. Line 0: dashed orange drop C→F(4,0), right-angle mark at F, shade triangle F–B–C. Line 1: FB labelled
   9 − 4 = 5, hypotenuse 13. Line 2: rows `5² + h² = 13²`, `h = 12` (or the 5-12-13 triple chip `(5, 12, 13)`); height label 12.
   Line 3: vertical diameter T_b–T_t = 12 (purple double arrow) overlaps the height: "ball's width = height = 12". Line 4: side-by-side
   bars "ball 12" vs "slant 13", the slant bar wins (green check). This resolves the hook.
8. **sol1-volume**. Line 1: formula `V = \dfrac{\pi h}{3}(R^2 + Rr + r^2)`. Line 2: substituted `9^2 + 9\cdot4 + 4^2`
   shown as `16 + 36 + 81 = 133` (spoken order 16, 36, 81: write it in that order). Line 3: `\dfrac{12}{3} = 4`, `4 \cdot 133\pi`.
   Line 4: Answer reveal `532π`, choice D lights green, chime at END of line 4.
9. **sol2** ("Solution 2: put the tip back"). Line 0: trapezoid returns. Line 1: extend both slants (dashed) to apex Q; shade small cone
   D–C–Q light, big cone A–B–Q outline; label "big − small". Line 2: on the right slant, a step arrow "up 12, radius −5"
   (from B to C: radius 9 → 4). Line 3: "radius −4 more: `\dfrac45 \cdot 12 = \dfrac{48}{5}`" small-cone height label.
   Line 4: big-cone height `\dfrac95 \cdot 12 = \dfrac{108}{5}` (check: 12 + 48/5 = 108/5, may show as a side note). Line 5: `V = \dfrac13\pi r^2 h`.
   Lines 6–7: `\dfrac13 \cdot 81 \cdot \dfrac{108}{5}\pi = \dfrac{2916\pi}{5}`. Lines 8–9: `\dfrac13 \cdot 16 \cdot \dfrac{48}{5}\pi = \dfrac{256\pi}{5}`.
   Line 10: `\dfrac{2916\pi}{5} - \dfrac{256\pi}{5} = \dfrac{2660\pi}{5} = 532\pi` ✓ (green). Line 11: chip "Forgot the formula? Rebuild the shape."
   Keep each KaTeX row one idea, ending before x ≈ 1880.
10. **traps** ("Common traps"). One red card per wrong choice, each with its sum:
    - A 266π: `\dfrac{6\pi}{3}\cdot133 = 266\pi` ("h = 6 ✗, ball's radius"); line 1 flips to the figure: radius 6 vs full width 12 ✓.
    - B 388π: `\dfrac{12\pi}{3}(81 + 16) = 4\cdot97\pi = 388\pi`, with the missing `4\cdot9` struck in red.
    - C 507π: `\pi\left(\dfrac{13}{2}\right)^2\cdot 12 = 507\pi` (say "six and a half"; show `6\tfrac12 = \dfrac{13}{2}`); line 4: a cylinder
      of radius 6½ over the trapezoid: the bottom strip outside the cylinder (gain) vs the top strip inside it (loss) with "gain > loss",
      plus `507 < 532` "too small". Area-is-r² claim is exact: (6.5+d)² + (6.5−d)² > 2·6.5².
    - E 676π: `\dfrac{12\pi}{3}(4+9)^2 = 4\cdot169\pi = 676\pi`; line 6: `(4+9)^2 = 16 + 2\cdot36 + 81` vs `16 + 36 + 81`, the extra 36 in red.
11. **variant-q** ("Your turn: a variant"): 3D frustum, radii 2 (top) and 8 (bottom), ball inside, "Volume = ?".
12. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant still visible.
13. **variant-a**. Line 0: 2D trapezoid of the variant, tangent labels 2,2 and 8,8, slant `2 + 8 = 10`. Line 1: drop, leg 8 − 2 = 6,
    `(6, 8, 10)`, h = 8. Line 2: `4 + 16 + 64 = 84`. Line 3: `\dfrac{8}{3}\cdot 84\pi`. Line 4: reveal `224π` (chime at end of line).
14. **recap** ("Recap"). Line 0: trapezoid with slant = r + R highlighted (green 4 + purple 9 segments). Line 1: icons/rows
    "tangents → right triangle → height → volume". Line 2: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Which Is Longer?"** at 96 px; the big 3D frustum + glossy ball (radii labels 4 and 9 allowed), purple
double arrow across the ball (width) and an orange highlighted slanted side, each with a "?". No 12, 13, no 532, no choices, no captions.
Title shares no words with the hook (title: "Cut-Off Cone With a Ball Inside: Volume?").
