# Build brief: 2026-12-28-altitude-15-20-circle-centers

Question `amc_practice_amc10_mock_test_template:c1-581` (level 4). Answer **B = 5√2** (index 1). Variant (legs 45 and 60) answer **15√2**.
Parent: `2026-11-30-altitude-twin-incircles` (radii 6 and 8 given). Its Composition.tsx has the figure, squares, rotation and diagonals to adapt.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line.

Prompt (verbatim): "In right triangle \(ABC\) shown, the right angle is at \(C\), \(AC=15\), \(BC=20\), and \(CD\) is the altitude to \(AB\). What is the distance between the centers of the circles inscribed in triangles \(ACD\) and \(BCD\)?"
Choices: A \(4\sqrt{2}\), B \(5\sqrt{2}\), C \(3\sqrt{6}\), D \(5\sqrt{3}\), E \(7\sqrt{2}\).

## What differs from the parent (check for leftovers)
- **Left and right are swapped.** Here the flat figure has **A on the RIGHT, B on the LEFT**: the small green circle (ACD) is right of CD, the big
  purple one (BCD) left. The bank figure (A top, C bottom left, B bottom right) turns into it without a mirror flip. Never copy the parent's coordinates.
- The legs are given, the radii are NOT: `sol1-sides` and `sol1-radii` are new. No radius tag before sol1-radii.
- Radii 3 and 4, gaps 7 and 1, answer choice B. All trap stories except the idea of "root two" are new. The parent's r = 10 circle is not used.
- Variant is by legs (45, 60), not radii 5 and 12.

## Figures (exactly to scale, 32 px per unit; `verify.py` prints them)
| point | fig 1 (bank orientation) | fig 2 (flat, C on top) |
|---|---|---|
| A | (200, 240) | (900, 700) |
| B | (840, 720) | (100, 700) |
| C | (200, 720) | (612, 316) |
| D | (430.4, 412.8) | (612, 700) |
| I1, small, r 96 px, green `#0cc281` | (296, 432) | (708, 604) |
| I2, big, r 128 px, purple `#7b61ff` | (456, 592) | (484, 572) |

Real lengths: AB 25, CD 12, AD 9, BD 16. Fig 1 -> fig 2 = a pure rotation of 143.13 degrees clockwise on screen, same scale; labels stay upright.
Fig 1: right-angle marks at C and D, tags 15 (left of AC) and 20 (under BC). Labels: A above, B right, C below left, D up right.
Fig 2: labels A right of (900, 700), B left of (100, 700), C above, D under AB. Tags 15 on AC (right slope), 20 on BC (left slope).
Fig 2 small square: D, (708,700), I1, (612,604). Big square: D, (484,700), I2, (612,572). Touching points: small (708,700), (612,604) and
(784.8,546.4) on AC. Equation rows on a right panel, x 1000 to 1880.

## Not on screen too early
- Pre-pause scenes: no radii, squares, 25 / 12 / 9 / 16, no 7 or 1. The centers, circles and a dashed "?" line are fine. 5√2 only in the choice row.
- sol1-radii: 3 not before L7, 4 not before L8. sol1-dist: 50 not before L5; 5√2 and the tick on B not before L6.
- variant / try2: tags 45, 60 and "?" only. 15√2 not before variant-answer L4.

## Scenes
- **intro**: fig 1 from frame 0 with 15, 20, both circles, center dots, dashed gap line with "?".
- **question**: card with prompt and choices on the right by L0. L1 mark at C. L2 tags 15, 20, then CD and its mark at D. L3 circle in ACD (green wash), then in BCD (purple wash). L4 gap line pulses. L5-L6 choices as read.
- **asked**: L0 the two small triangles tint. L1 circles pulse, then "distance = ?".
- **try1**: countdown, card and fig 1 visible.
- **sol1-sides**: circles fade to faint. L0 rotate fig 1 to fig 2. L1 `15 = 3 × 5`, `20 = 4 × 5`, `AB = 5 × 5 = 25`, tag 25 under AB. L2 legs AC and BC light up, `15 × 20 = 300`, then AB and CD light up, `25 × CD = 300`. L3 `CD = 300/25 = 12`, tag on CD.
  L4 triangle ACD lights up, `12 = 4 × 3`, `15 = 5 × 3`, `AD = 3 × 3 = 9`. L5 `25 − 9 = 16`, tag on DB. Split AB's 25 into a brace below the 9 and 16.
- **sol1-radii**: L0 both right-angle marks at D. L1 zoom on ACD (enlarging the figure evenly is fine), circle back in full, `radius = x`, sides DA and DC glow. L2 radii to (708,700) and (612,604) with right-angle marks. L3 the x by x square fills in.
  L4 tags `9 − x` from (708,700) to A, `12 − x` from (612,604) to C. L5 the pair from A matches (same color, to (784.8,546.4)), then the pair from C. L6 the two pieces lie along AC: `(9 − x) + (12 − x) = 21 − 2x`. L7 `21 − 2x = 15`, `2x = 6`, `x = 3`, radius tag 3.
  L8 zoom back, big square fills in, `12 + 16 − 20 = 8`, `8 ÷ 2 = 4`, radius tag 4.
- **sol1-dist**: L0 dot at D, "home base". L1 arrows under AB: D to 708 "3 right", D to 484 "4 left". L2 `3 + 4 = 7`. L3 height tags 3 and 4, `4 − 3 = 1`. L4 right triangle I1 (708,604), (484,604), I2 (484,572): legs 7 and 1. L5 `7² + 1² = 49 + 1 = 50`. L6 `√50 = √25 · √2 = 5√2`, B ticks.
- **sol2**: clear the 7-by-1 triangle. L0 squares pulse. L1 diagonals D-I1, D-I2. L2 45° tags. L3 `45° + 45° = 90°`, right-angle mark at D. L4 `√(3² + 3²) = √18 = 3√2` on D-I1. L5 `4√2` on D-I2, triangle D, I1, I2 fills. L6 side card: 3-4-5, each side × √2, with the longest side still "?". L7 `5√2`, B ticks. L8 tip chip "two diagonals, one right angle".
- **traps** (fig 2, one card per choice): L0 A, D-I2 red `4√2`, then I1-I2 dashed "what we want". L1 E, `√(7² + 7²) = √98 = 7√2`, ghost small center mirrored below AB at (708,796), dot and dashed line only, no ghost circle. L2 ghost leaves, `4 − 3 = 1, not 4 + 3 = 7`.
  L3 C, ACD fills red, `½ · 9 · 12 = 54`, `√54 = 3√6`. L4 D, `3√3, 4√3 → 5√3` crossed, beside a square with diagonal `side × √2`.
- **variant**: fig 1 again (same shape, so the same picture) with tags 45 and 60 and "?". **try2**: countdown.
- **variant-answer**: L0 fig 2, `15 → 45`, `20 → 60`, "× 3". L1 `12 × 3 = 36`, `9 × 3 = 27`, `16 × 3 = 48` as tags. L2 `3 × 3 = 9`, `4 × 3 = 12`, `9 + 12 = 21`, `12 − 9 = 3`. L3 `21² + 3² = 441 + 9 = 450`. L4 `450 = 225 × 2`, `15√2`, then `3 × 5√2` as the check.
- **recap**: L0 small circle's two radii. L1 the square lights up at D. L2 `<SignOff start={at(recap, 2, 0.6)} text="Keep exploring!" />` (after "the rest is Pythagoras").

## Traps in one line each
A 4√2: D to the big center · C 3√6: √54, the area of ACD · D 5√3: diagonals 3√3 and 4√3 · E 7√2: heights added, 7 across and 7 up.

## Thumb
Chip "AMC 10 Practice", hook **"Center to Center?"** (last word red). Figure: fig 1 with 15, 20, both circles, center dots and the dashed line with "?". No squares, no radii.

## As built
- Composition.tsx follows the scene plan. Differences: no zoom in sol1-radii (figure is already large enough); in sol1-sides the 25/9/16 tags sit under AB instead of a brace; traps panel is one card per choice (A, E + height gap, C, D); try1/try2 show a compact question (the countdown ring needs the room); Thumb hook "Center to Center?" with legs 15 and 20.
- After review: fig 1 (intro to try1, variant, try2, thumb) is a real right triangle drawn OFF scale, legs 390 and 640 px, so a ruler never lands on B
  (asserted in verify.py; this replaces the fig 1 column above). It turns 148.64 degrees and morphs into the to-scale fig 2. The "?" sits inside the big circle.
  Choice row at y 650 in sol1-dist / sol2. AB's 25 is a dimension line under the figure. Both squares stay on screen at the end of sol1-radii.
