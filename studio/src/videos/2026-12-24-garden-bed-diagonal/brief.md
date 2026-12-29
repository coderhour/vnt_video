# Build brief: 2026-12-24-garden-bed-diagonal
AMC 8-style, `amc_practice_amc8_mixed_template:c1-765` (Level 4). Answer **20** (choice C, index 2). Variant (9, 21, 10, 10) answer **17**.
NEAR `2026-12-14-trapezoid-diagonal-corner`. Its trapezoid is the same shape (25, 15, 15, top 7) but it GIVES the right angle at the diagonal and asks the area. Its
trapezoid drawing helpers may be reused; do NOT show a right angle between diagonal and leg here (true, but never mentioned).
Prompt (verbatim): "A garden bed is a trapezoid with parallel sides of \(7\) and \(25\) feet. Its other two sides are each \(15\) feet. How long is a diagonal of the bed, in feet?"
Choices: (A) 12, (B) 16, (C) 20, (D) 24, (E) 25.

## Must not be on screen early (lines are 1-based per scene)
- 9 (end width): not before sol1-ends L4. 12 as the height: sol1-height L3. 16 as the across part: sol1-diagonal L2. 20 as a result / ✓ on C: sol1-diagonal L6.
- Before the pause: labels 7, 25, 15, 15 only, diagonal = a plain string with "?"; no heights.
- Variant: 6, 8, 15 only on their lines in variant-answer; 17 not before L5.

## Figure (units, y up; long side at the bottom)
- OFF-scale (intro … try1): bottom (0,0)–(25,0), top (6,14)–(19,14), string from (0,0) to (19,14). Tag "Not drawn to scale". verify.py checks every ruler misses 20.
- TRUE (from sol1-ends L1): bottom (0,0)–(25,0), top (9,12)–(16,12); feet of the heights at (9,0) and (16,0). 32 px per unit (solution 2: 28).
- Variant OFF-scale: bottom (0,0)–(21,0), top (4,14)–(17,14); true shape from variant-answer L1: top (6,8)–(15,8).
- Garden look: soft green fill, a few flowers inside; string violet `#7b61ff`; heights dashed green `#0cc281`.

## Scenes
- intro: the string is pulled from corner to corner; both ends get a small peg.
- question: figure left, card right, choice row by L2. L3 flash the 7 and 25 (parallel ticks), then both 15s. L4 choices pop, "?" on the string.
- asked: L1 string pulses; L2 a faint "height ?" chip beside the figure, tag pulses.
- try1: pause card, Countdown 5, question + choices visible.
- sol1-ends: L1 morph to true shape, string hidden; L2 two dashed heights drop, rectangle shaded, label 7 on the ground; L3 `25 − 7 = 18`; L4 both ends flash together, `18 ÷ 2 = 9`, label 9 twice.
- sol1-height: left end shaded, 15 and 9 labelled; L2 `15² = 225`, `9² = 81`; L3 `225 − 81 = 144`, label 12.
- sol1-diagonal: L1 string returns (0,0)→(16,12); L2 brackets 9 and 7 on the ground join into 16; L3 12 on the right-hand height; L4 `12² = 144`, `256 + 144 = 400`; L5 `? × ? = 400`; L6 **20**, ✓ on C, chime at line end.
- sol2: small triangle (0,0),(9,0),(9,12) green; big triangle (0,0),(16,0),(16,12) violet, pulled apart side by side. L3 the equal heights flash, labelled "same" (no 12).
  L4 `16² − 9²`; L5 `256 − 81 = 175`; L6 `15² = 225`, `225 + 175 = 400`; L7 `20 × 20 = 400`, 20 on the big long side; L8 "Use it when" chip.
- traps: A = the height; B = the across bracket; E = the bottom side; D: `24² = 576`, `576 > 400` (no invented slip).
- variant / try2: card + off-scale figure, no choices.
- variant-answer: `21 − 9 = 12`, 6 | 6; `10² − 6² = 64`, 8; `6 + 9 = 15`; `15² = 225`, `8² = 64`, `225 + 64 = 289`; `√289 = ` **17**.
- recap: L1 the trapezoid opens into rectangle + two triangles; L2 chips "how far across?" "how far up?"; L3 SignOff "Now go find a trapezoid around your house. Bye for now!"

## Thumb
Chip "AMC 8 Practice", hook **"Corner to Corner?"**: off-scale bed, labels 7, 25, 15, 15, violet string with "?". No heights, no 20.
