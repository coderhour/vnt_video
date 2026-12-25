# Builder brief: 2026-12-25-lamp-over-ball-shadow

Question `amc_practice_amc10_geometry_template:c5-146` (AMC 10, level 4)

> A ball of radius 3 rests on a flat table. A small lamp L hangs 8 above the table, directly above the center of the ball. What is the area of the ball's shadow on the table?

Choices: A 9π, B 225π/16, C 16π, D 576π/25, E 36π. Answer **36π, choice E** (index 4), shadow radius x = 6.
Core trick: the light ray that just touches the ball is a tangent (right angle with the radius, 3-4-5), then similar triangles down to the table.
Variant: ball radius 4, lamp 9 above the table → x = 12, **144π** (3-4-5 again, with 3 and 4 swapped).
`verify.py` asserts every number below. Hook pattern: **which is bigger / guess first** (ball 6 wide, shadow 12 wide; resolved in sol1-similar L6).
Sign-off: `<SignOff text="You have got this!" />`.
Not duplicates: `2026-11-18-lamp-shadow-walk`, `2026-11-29-two-lamps-shadows` (a person's shadow, no ball, no tangent).

Title: "Lamp Above a Ball: How Big Is the Shadow? | AMC 10 Geometry". **Thumb hook: "Think It's 9π?"**
Pairs considered (title hook → thumb hook):
1. Lamp Above a Ball: How Big Is the Shadow? → Think It's 9π? (chosen)
2. A Ball's Shadow: It's Not 9π! → Wider Than You Think?
3. Radius-3 Ball, Lamp at 8: Find the Shadow → Same Size?
4. One Lamp, One Ball, One Hidden Triangle → How Big?
5. Is the Shadow as Big as the Ball? → Guess First!
1 beat 2 because it carries all the search words (lamp, ball, shadow, geometry), and the thumb still names the trap.

## Figures (maths coordinates, y up, table is y = 0; stage above y ≈ 860 px)
- **Cross-section (main, both solutions, traps B–D):** L(0,8), center O(0,3), circle radius 3, spot below the lamp D(0,0), touching point
  T(2.4, 4.8), shadow's edge E(6,0). Mirror ray: T'(−2.4, 4.8), E'(−6,0). Lengths LO = 5, OT = 3, LT = 4, LD = 8, DE = TE = x.
  T must be exactly on both the circle and the line L–E. T is above the ball's middle (4.8 > 3): never put it at the side (3,3).
  Suggested scale 80 px per unit, D at (540, 800) px → L at y = 160, E at x = 1020; equation panel from x ≈ 1100.
- **3D view (intro, question, asked, try1, thumb):** same coordinates with the ball as a shaded circle of radius 3 centered (0,3) and circles on
  the table drawn as ellipses with squash 0.28 around D (shadow rx = 6, ry = 1.68). Lamp = small bulb at L on a thin cord.
- **Variant:** L(0,9), O(0,4), radius 4, T(2.4, 7.2), E(12,0). LO = 5, OT = 4, LT = 3. It is 12 wide to the right: draw the full ball but
  only the right-hand ray (60 px per unit, D at x ≈ 320 px → E at 1040).
- Always the same scale in x and y. On screen write O, T, D, E only if a label helps; the voice says "the center", "the touching point",
  "the spot right below the lamp", "the shadow's edge". Choice letters D and E also exist, so prefer NO point labels D and E on figures.

Colours: x / shadow = purple `#7b61ff`, ball radius 3 = green `#0cc281`, light rays = warm yellow/orange, traps red `#ef4343`, correct `#21c45d`.
"Angle at the lamp" = the same small coloured arc in both triangles.

## Global rules (never show X before Y)
- **The shadow's true edge is not drawn before sol1-slice L2.** In intro, question, asked and try1 the shadow is a soft blur around the contact
  point that fades out with no edge, plus a "?" pill. In `asked` L1–L2 a dashed circle labelled x may appear, drawn at a neutral radius
  of 4.4 ("not to scale" tag), never at 6, 3, 4, 3.75 or 4.8.
- No table ruler, grid or tick marks (from sol1-slice on, the figure is to scale and a grid would give 6 away). Edge label stays `x`.
- x = 6 not before sol1-similar L4; 36π only as an un-highlighted choice before sol1-similar L5; "12 wide" not before sol1-similar L6.
- The 4 on L–T appears at sol1-tangent L3, not earlier. The 5 at L1.
- Variant: no 3 on the ray before variant-a L1, no x = 12 or 144π before L3.
- Every spoken number is on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px). Line numbers count from 0.

## Scenes
1. **intro** (1 line). From frame 0: 3D view, lamp lit, ball, blurry edgeless shadow. Width bar under the ball on "the ball"; a "?" bar with
   open, dashed ends on "its shadow". No numbers. Pill "Which is wider?".
2. **question** (6 lines). Full question card up from the first frame, text left, 3D view right. L0: label radius 3. L1: height bracket 8 from table
   to L, dashed vertical through the center. L2: "area of the shadow = ?" highlight. L3: chips A 9π, B 225π/16, C 16π. L4: chips D 576π/25, E 36π. L5: name line, calm.
3. **asked** (3 lines). L0: light cone, hidden region dark but edgeless. L1: slow turn arrow around the vertical line, then the dashed circle.
   L2: radius label `x`, row `\text{area} = \pi x^2`.
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-slice** (6 lines). L0: a vertical plane cuts the 3D view, cross-fade to the cross-section (no rays yet). L1: a fan of rays from L: those that
   hit the ball stop at it, those that miss reach the table and light it. L2: sweep one ray outward from the ball, stop at L–T–E; mark the
   dark strip E'–E on the table, edge dot. L3: radius O–T (green) and right-angle mark at T. L4: dot T pulses; two other faint segments from O to the
   ray, both longer than O–T. L5: those two fade, O–T and the right-angle mark stay.
6. **sol1-tangent** (4 lines). L0: O–table = 3 (dashed vertical). L1: L–table = 8 bracket, row `8 − 3 = 5`, label 5 on L–O.
   L2: shade the small triangle L–T–O; 5 = longest side, 3 = leg O–T. L3: `5^2 − 3^2 = 25 − 9 = 16 = 4^2`, label 4 on L–T.
7. **sol1-similar** (7 lines). L0: shade / outline the big triangle L–(0,0)–E in a second colour, legs 8 and x. L1: same arc at L in both triangles, right-angle marks at T and
   at (0,0), pill "similar". L2: pull a copy of the small triangle out, rotated and flipped so its right angle sits bottom-left like the big one's; highlight 3 (across), 4 (beside).
   L3: same highlights on x and 8; row `\dfrac{x}{8} = \dfrac{3}{4}`. L4: `x = 8 \cdot \dfrac34 = 6`. L5: `\pi \cdot 6^2 = 36\pi`, choice E green, chime at the END of the line.
   L6: back to the 3D view with the true shadow ellipse (rx 6); width bars 6 and 12, `12 = 2 × 6`.
8. **sol2-tangents** (5 lines). Fresh cross-section, small triangle un-shaded, no 6. L0: contact point (0,0) pulses, right angle between the radius to it and the table.
   L1: from E, highlight the segments E–(0,0) and E–T in the same colour. L2: draw E–O dashed; flip triangle E–(0,0)–O over it onto E–T–O; equal-length ticks. L3: label x on the table, then x on T–E.
   L4: label 4 on L–T, with the mini 3-4-5 triangle.
9. **sol2-solve** (7 lines). L0: big triangle, sides `x`, `8`, `x + 4`. L1: `(x + 4)^2 = x^2 + 64` with a small `8^2 = 64`. L2: `x^2 + 8x + 16 = x^2 + 64`.
   L3: strike x² on BOTH sides, new row `8x + 16 = 64`. L4: `8x = 48`, `x = 6`, `\pi \cdot 6^2 = 36\pi`, chime at end of line. L5: chip "Ball on the table → equal tangents".
   L6: lift the ball off the table a little (radius 3, center at 4; no numbers, no ray needed): the table no longer touches it; chip "Ball floating → Solution 1".
10. **traps** (7 lines), one red card per wrong choice with its picture:
    - A (L0–1): L0 vertical parallel rays, shadow as wide as the ball, `\pi \cdot 3^2 = 9\pi`. L1 the parallel rays swing into rays from L, the shadow widens.
    - B (L2–3): L2 `5 \cdot \dfrac34 = \dfrac{15}{4}`, `\pi \left(\dfrac{15}{4}\right)^2 = \dfrac{225\pi}{16}`. L3 a level dashed line at the center's height: the ray crosses it at (3.75, 3), 5 below L, then goes on down to the table (8).
    - C (L4): `\pi \cdot 4^2 = 16\pi`, with the 4 lit on L–T, a slanted piece, not along the table.
    - D (L5–6): L5 wrong line L → (3,3) → (4.8, 0), `8 \cdot \dfrac35 = \dfrac{24}{5}`, `\pi \left(\dfrac{24}{5}\right)^2 = \dfrac{576\pi}{25}`.
      L6: the chunk of that line inside the ball turns red (from (24/17, 96/17) ≈ (1.41, 5.65) to (3, 3)); the true ray through T(2.4, 4.8) to (6, 0) in yellow. The chunk is up to 0.43 deep.
11. **variant-q** (1 line): new 3D view, radius 4, height 9, blurry edgeless shadow, "area of the shadow = ?".
12. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant visible.
13. **variant-a** (5 lines). L0: cross-section, `9 − 4 = 5`, small triangle with 5 and 4. L1: `25 − 16 = 9 = 3^2`, label 3 on the ray.
    L2: highlight 4 (across), 3 (beside), x and 9; `\dfrac{x}{9} = \dfrac{4}{3}`. L3: `x = 9 \cdot \dfrac43 = 12`, `\pi \cdot 12^2 = 144\pi`, chime at end of line.
    L4: the two small triangles side by side: across 3, beside 4 / across 4, beside 3, swap arrow.
14. **recap** (3 lines). L0: ball, ray, radius, right-angle mark. L1: big similar triangle grows from the small one. L2: `<SignOff start={at(scene, 2, 0.1)} …/>`.
    The chapter must last ≥ 10 s: raise `hold` if the voice comes out short.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Think It's 9π?"** at 96 px, "9π?" in red. Figure: the 3D view, big: glowing lamp, shaded ball with radius label 3, height label 8,
blurry edgeless shadow with a "?". No true shadow edge, no 6, no 36π, no choices, no captions.
