# Build brief: 2026-12-24-three-equal-from-a

Question `amc_practice_amc8_mixed_template:c1-621` (level 4). Answer **125** (third choice, index 2). Variant answer **100**.
Parent: none (NEAR). Isosceles tick marks and angle arcs: style of `2026-12-21-one-cut-two-isosceles` (helpers only, never its numbers).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y = 860, maths >= 48 px.
Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, soft tick on both pauses.
Show each number when it is spoken, never before.

Prompt (verbatim): "\(AB = AC = AD\), and \(\angle BAD = 110^\circ\). What is the measure of \(\angle BCD\)?" (with the bank figure)
Choices, in order: 55, 110, 125, 135, 145 (degrees). Points use letters A to D, so show the choices as five chips WITHOUT letters; none is ever called "choice C".

## Figure
Segments AB, AC, AD from A (one tick each), then BC and CD. A at the top, px (500, 200), radius 560. Labels outside the shape.
- Before the pause OFF-scale, tag "not to scale": D (916, 575), C (616, 748), B (84, 575). Drawn angle BCD measures 132 (nearest choice is 135, not the answer).
- From sol1-split L0 morph to exact: D (959, 521), C (616, 748), B (41, 521).
- Variant before its answer, off-scale: D (875, 616), C (597, 751), B (125, 616); drawn BAD 84, BCD 138. From variant-answer L0 exact: D (929, 560), C (597, 751), B (71, 560).
Colours: left triangle ABC blue, right triangle ACD orange; angle BCD purple. Working goes at x > 1040.

## Not on screen too early
- 125, or a tick on its chip: not before sol1-add L3. 250 not before sol1-add L2.
- Before the pause: no base-angle arcs, no triangle fills, no angle sizes except 110.
- Variant answer 100: not before variant-answer L2.

## Scenes
- **intro**: three equal segments shoot out of A, ticks pop on; a "?" at C. No numbers.
- **question**: L1 full prompt card and figure; L2 AB, AC, AD flash in turn, C glows; L3 arc 110 at A, then "?" arc at C; L4 the five chips one by one.
- **asked**: L0 big arc at A sweeps from AB to AD. L1 arc at C pulses; "not to scale" tag.
- **try1**: pause card.
- **sol1-split**: L0 AC highlighted, arcs x (left) and y (right) at A. L1 `x + y = 110`.
- **sol1-halves**: L0 fill ABC blue, equal arcs at B and C. L1 `180 - x`, split evenly into two. L2 left part of C labelled `(180 - x)/2`.
  L3 fill ACD orange, equal arcs at C and D. L4 right part labelled `(180 - y)/2`.
- **sol1-add**: L0 the two halves slide together into one bracket. L1 `180 + 180 = 360`, then `- (x + y)` becomes `- 110`. L2 `360 - 110 = 250`, then `250 / 2`.
  L3 `125` big, chip ticked. L4 x and y stay as "?".
- **sol2**: L0 outline ABCD, four corners glow. L1 the two triangles, `180 + 180 = 360`. L2 `B + C + D = 250`. L3 blue arc flies from B to the left part of C, orange from D to the right part.
  L4 `B + D = C`. L5 `C + C = 250`, `C = 125`. L6 tip card.
- **traps** (red cards): L0 55 = 110 / 2. L1 110 on the arc at A; a ghost parallelogram, struck. L2 test card `2 x C + 110 = 360`. L3 `270 + 110 = 380` cross. L4 `290 + 110 = 400` cross.
- **variant**: figure with ticks, 130 at C, "?" at A. **try2**: pause.
- **variant-answer**: L0 `B + D = 130`, `130 + 130 = 260`. L1 `360 - 260`. L2 `100` big.
- **recap**: L0 figure with matching base-angle arcs. L1 "Look for a total". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you soon!" />`.

## Traps in one line each
55 half of the top angle | 110 the top angle itself | 135 fails the 360 test (380) | 145 fails it by more (400). The bank gives no slip for 135 and 145, so the script only tests them.

## Thumb
Chip "AMC 8 Practice", hook **"What's the Bottom Angle?"**. Figure: the off-scale shape with ticks, 110 at A, big "?" at C. No triangle fills, no choices.
