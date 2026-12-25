# Builder brief: 2026-12-25-square-folds-around-ball

Question id: `amc_practice_amc10_geometry_template:c3-007` (AMC 10, level 4)
Prompt: In square \(ABCD\) of side length \(24\), let \(M\) be the midpoint of \(\overline{BC}\) and \(N\) be the midpoint of \(\overline{CD}\). The three right triangles \(ABM\), \(MCN\), and \(ADN\) are folded up along \(\overline{AM}\), \(\overline{MN}\), and \(\overline{NA}\) until vertices \(B\), \(C\), and \(D\) meet at a single point \(P\), forming tetrahedron \(PAMN\). What is the radius of the sphere inscribed in tetrahedron \(PAMN\)?
Core trick: the paper folds into a corner tetrahedron 24, 12, 12, and its surface area is just the square, 576, so r = 3V/S = 3.

Choices A 3, B 4, C 6, D 8, E 9. Answer **A, 3**. Variant, side 40 → **5**. `verify.py` folds the paper numerically, finds the ball by search, and prints the figure coordinates.
Hook: which is bigger / guess first (assigned): the ball's width (6) or half the side (12). Paid off in `traps` L0–L1. Line numbers are 0-based within a scene.
Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.
Not a duplicate: `2026-12-25-ball-in-2-4-6-corner` (corner 2, 4, 6 given directly, slanted face by Pythagoras for areas). It shares the four-pyramid split; its projection helper can be reused.
Don't publish next to it or `2026-12-25-ball-in-equal-edge-pyramid`.

## Packaging
Title: "Fold a Square Around a Ball: How Big? | AMC 10 Geometry" (55). Thumb hook: **"Snug Fit?"**
Pairs considered (title hook / thumb hook):
1. Fold a Square Around a Ball: How Big? / Snug Fit? (chosen; no "Folds" in the thumb, the title has "Fold")
2. Ball or Half the Side: Which Is Wider? / Paper Pyramid!
3. 3 Folds, 1 Ball: Find the Radius / What Fits Inside?
4. A Paper Pyramid Hides a Ball / Find Its Radius
5. 24 by 24 Paper, One Snug Ball / How Big Is It?
1 beats 2 because the fold is something a viewer can picture at once, while 2 needs the problem first.
Searches: "AMC 10 sphere inscribed in tetrahedron", "folded square tetrahedron radius", "tetrahedron volume surface area".

## Global rules (never show X before Y)
- The ball's radius is `r` until sol1-solve L1. 3 appears before that only as an un-highlighted choice. In particular no 3 in coordinates or labels, and no "6" for the ball's width before traps L1.
- Never hint that the surface is the square (no "576" for the surface, no "surface = paper") before sol1-paper L1. The intro and question folds show the fold only.
- K appears only from sol2-slice L1. The answer to the intro guess only at traps L1.
- Variant: no 200, 8000, 1600 or 5 before the line that says it.
- Choices are always round chips with a letter; the corners A, B, C, D are plain dark letters on the figure (they clash).
- Colours, the same on the flat paper, on the solid and in equations: triangle MCN = floor orange, ABM = wall blue, ADN = wall purple `#7b61ff`, AMN = slanted face teal outline with a very light fill,
  ball and r green `#0cc281`; traps red `#ef4343`; correct `#21c45d`. Maths ≥ 48 px, `\dfrac` for fractions. Everything above y ≈ 860.
- If a line is reworded for TTS, move its key in `narration.json` `"captions"` too.

## Figures
**Flat paper**, y up: A(0, 0), B(24, 0), C(24, 24), D(0, 24), M(24, 12), N(12, 24). Creases AM, MN, NA dashed. K(18, 18), square's centre O(12, 12) (never lettered).
Areas for checking only, never on screen: ABM 144, ADN 144, MCN 72, AMN 216.
**Solid**, P at the origin: M(12, 0, 0), N(0, 12, 0), A(0, 0, 24), K(6, 6, 0), ball center (3, 3, 3).
Touching points: floor (3, 3, 0), wall PAM (3, 0, 3), wall PAN (0, 3, 3), slanted (5, 5, 4).
True orthographic view, so the ball is a TRUE circle. Azimuth a, elevation e = 22°: `X = −x sin a + y cos a`, `Y = −sin e (x cos a + y sin a) + z cos e` (Y up). Never place points by eye.
- *Front view*, a = 35°: P(0, 0), M(−6.883, −3.682), N(9.830, −2.578), A(0, 22.252), center (0.737, 1.216), radius 3. P is BEHIND the slanted face: AM, MN, NA solid; PA, PM, PN dashed.
  The slanted touching point (1.228, 1.100) looks close to the ball's middle because we look almost straight at that face; show right angles on a lifted-out piece.
- *Side view*, a = −10° (for the slice): P(0, 0), M(2.084, −4.427), N(11.818, 0.781), A(0, 22.252), K(6.951, −1.823), center (3.475, 1.870). Only PN is hidden (dashed); PA, PM, AM, MN, NA solid.
  The slice PAK is nearly edge-on in the front view (K at (1.473, −3.130)): turn from 35° to −10° before showing it.
About 26 px per unit on a full-height figure. Fill faces lightly so that the ball shows through. Right-angle marks at P: three small projected parallelograms.
**Fold animation**: a real 3D hinge about each crease, AMN fixed, same projection helper. Flaps ABM and ADN turn 131.81° about AM and NA, flap MCN turns 109.47° about MN (all from flat, same progress 0 → 1);
B, C, D meet exactly at the end. Then rotate the whole solid onto floor PMN. Don't fake it with 2D scaling. Letters B, C, D merge into P on landing.
**Slice, true size**: P(0, 0), A(0, 24), K(8.485, 0), right angle at P. Ball circle: center (4.243, 3), radius 3. It touches PK at (4.243, 0) and AK at (7.071, 4.000), but NOT PA: a gap of 1.243 stays visible. Never draw it touching PA.
**From above** (floor): P(0, 0), M(12, 0), N(0, 12), center (3, 3): r × r square at P, diagonal on PK.

## Scenes
**intro**: flat paper with creases from frame 0. L0: it folds up; the ball fades in, seen through the faces. L1: two bars on "ball" and "half the side", both blurred at the ends with "?" (no true lengths), "Guess now!" pill.
**question**: full question card with the five choice chips from the first frame, flat paper right. L0: labels A–D, 24 on AB; M, N pop with equal ticks on BC and CD. L1: creases glow in turn, the three flaps fold, B, C, D → P.
L2: the four faces pulse, count 1 to 4. L3: ball in, touching points glow, "radius = ?". L4: chips pulse in turn. L5: name line, calm.
**asked** L0: small flat paper → solid. L1: radius segment labelled r to one face, then to another.
**try1**: pause, `<Countdown seconds={5}>`, question, figure and choices visible.

**sol1-corner** L0: flat paper, square corner marks at B, C, D. L1: fold; the three marks ride along and meet at P. L2: PA traced blue/purple "24" together with AB and AD on a small flat copy; PM, PN "12" together with BM, MC, CN, ND ticks.
**sol1-volume** L0: solid stands on PMN (front view), floor lifted out flat: `\dfrac12 \cdot 12 \cdot 12 = 72`. L1: right-angle marks PA–PM and PA–PN, height 24. L2: `\text{volume} = \dfrac13 \cdot 72 \cdot 24 = 576`. Keep "volume = 576" as a slot on the right.
**sol1-split** L0: four segments from the center to P, A, M, N, one by one. L1: the four small pyramids drift apart in their face colours, count 1 to 4. L2: turn one piece so its face lies flat, the radius drops from the tip with a right-angle mark, `height = r`; then r on all four.
L3: pieces slide back; `\text{volume} = \dfrac13 \cdot r \cdot \text{surface area}`.
**sol1-paper** (the strong motion beat) L0: slot "surface = ? + ? + ? + ?" in the four colours. L1: the solid UNFOLDS into the coloured square (reverse of the fold); the four "?" merge into one square. L2: side labels, `24 \cdot 24 = 576`.
L3: the two 576s side by side, tag "just luck: side = 24". No example with side 40 (it spoils the variant).
**sol1-solve** L0: `576 = \dfrac13 \cdot r \cdot 576`. L1: `\dfrac13 \cdot r = 1`, `r = 3` after the pause; choice A green, chime at the END of the line.

**sol2-slice** L0: side view; the plane PAK sweeps in, the two halves mirror each other. L1: flat paper, diagonal AC draws, K at the crossing with MN, equal ticks MK, KN. L2: `AC = 24\sqrt2`; the 12 × 12 square with corners C, M, N and the paper's centre outlines, its diagonal on AC: `12\sqrt2`.
L3: K in the middle of the little square: `CK = 6\sqrt2`, `AK = 24\sqrt2 - 6\sqrt2 = 18\sqrt2`. L4: fold, C → P; the slice lifts out at true size with labels 24, `6\sqrt2`, `18\sqrt2`, right-angle mark at P.
**sol2-center** L0: ball circle in the slice; r to PK and r to AK, both with right-angle marks; note "MN is at a right angle to the slice". L1: gap to PA with "?"; inset from above: r to PM and r to PN. L2: r × r square, diagonal `r\sqrt2` along PK; the same length moves into the slice as the distance to PA.
**sol2-solve** L0: lines from the center to P, A, K; three triangles tinted. L1: `18\sqrt2 \cdot r` (on AK), `6\sqrt2 \cdot r` (on PK). L2: `24 \cdot r\sqrt2` (on PA); row `18r\sqrt2 + 6r\sqrt2 + 24r\sqrt2 = 48r\sqrt2`. L3: whole slice `24 \cdot 6\sqrt2 = 144\sqrt2`.
L4: `48r\sqrt2 = 144\sqrt2`, then `48r = 144`, `r = 3`, A badge, chime at the end. L5: two cards: "matching halves → slice", "flat paper known → unfold".

**traps**: L0: from above, wall PAM as the line y = 0, N twelve away, bracket 12, dot at N ("just one point"). L1: the two intro bars return, now sharp: ball `2r < 12`, half the side `12`; `r < 6`; chips C (6), D (8), E (9) get red crosses.
L2: C: floor drawn as the full 12 × 12 square, `\dfrac13 \cdot 144 \cdot 24 = 1152`, `1152 = \dfrac13 \cdot r \cdot 576`, `r = 6`. L3: D: `24 \div 3 = 8`, then all four faces pulse.
L4: E: one third of the paper shaded, `576 \div 3 = 192`, `576 = \dfrac13 \cdot r \cdot 192`, `r = 9`. L5: B: `576 = \dfrac14 \cdot r \cdot 576`, `r = 4`; the `\dfrac14` struck, `\dfrac13` in green.
**variant**: flat paper, side 40, creases, midpoint ticks. **try2**: pause, `<Countdown seconds={5}>`, the paper, the solid with its ball, "radius = ?".
**variant-solve** L0: 20, 20 on the half sides, `\dfrac12 \cdot 20 \cdot 20 = 200`. L1: height 40, `\dfrac13 \cdot 200 \cdot 40 = \dfrac13 \cdot 8000` (leave it as a product). L2: unfold, `40 \cdot 40 = 1600`.
L3: `\dfrac13 \cdot 8000 = \dfrac13 \cdot r \cdot 1600`, both `\dfrac13` struck. L4: `r = \dfrac{8000}{1600} = 5`, chime at the end.
**recap** L0: solid with the four center lines, `\text{volume} = \dfrac13 \cdot r \cdot \text{surface area}`. L1: solid unfolds to the coloured square. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Snug Fit?" at 96 px, "Fit?" in red. Figure: the paper caught mid-fold (progress about 0.6) with dashed creases, label 24, and the green ball sitting on it.
One plain paper colour: no four-colour faces (they hint at the surface trick), no 576, no r = 3, no choices.
