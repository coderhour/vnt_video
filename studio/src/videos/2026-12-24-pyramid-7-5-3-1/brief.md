# Build brief: 2026-12-24-pyramid-7-5-3-1

Question `amc_practice_amc8_mock_test_template:c2-629` (level 5). Answer **35** (choice D, index 3). Variant (8, 6, 4, 2, centered) answer **56**.
Parent: `2026-11-16-painted-pyramid-cubes` (TWIN: 4, 3, 2, 1 lined up at the back left corner). `narration.json` and `verify.py` are the contract.
Line numbers are 1-based (`at()` is 0-based). Numbers ≥ 48 px, stage above y ≈ 860.

Prompt (verbatim): "A stepped pyramid of unit cubes sits on the floor. Its layers, from the bottom up, are \(7\) by \(7\), \(5\) by \(5\), \(3\) by \(3\) and \(1\) by \(1\), each centered on the one below, as shown. The whole outside of the pyramid is painted, except the bottom that rests on the floor. How many unit cubes have no paint?"
Choices: A 10, B 25, C 34, D 35, E 49.

## Big changes from the parent
- Layers are CENTERED, not corner-aligned. `pyr`: cube (a, b, z) with a, b from z to 6 − z (variant: z to 7 − z). Remove every "back left corner",
  "back wall", "left wall", "front row / right column" label and the corner alignment of `Plan` / `Roof`.
- `Iso` centres its picture with `height` = number of layers AND floor size 4: pass the 7-wide floor separately (floor polygon −0.6 … 7.6; recentre oy) and scale k down (≈ 1.9; bank projection
  is (a − b)·17.3, (a + b)·10 − 20·h, same shape). Front, right and top faces show; the back and left steps hide behind the pyramid.
- `Plan`: 7 × 7 grid (cell ≈ 78 px). `Roof` = dashed square of the next layer, centred, one cell in on ALL four sides. It covers the inner square exactly.
- Colours as in the parent: paint violet, clean cubes green, undecided grey, red only on trap cards.
- The figure is counted, not measured: equal cubes, drawn true.

## Not on screen too early
- Before the pause: no plan views, no counts per layer except the layer sizes and `49 + 25 + 9 + 1 = 84`, no green cubes.
- Counter: `25` at s1-layer1 L5, `+ 9` at s1-layer2 L2, `+ 1` at s1-top L1. `= 35` and ✓ on D only at s1-top L4.
- 49 as a count of painted cubes: not before s2 L3. Variant's 36, 16, 4: as spoken; 56 only at variant-answer L5.

## Scenes
- **intro** (1): grey pyramid at frame 0, tag "84 cubes"; paint sweeps over on "can of paint"; "?" on "how many stay clean".
- **question** (5): prompt card + choices from L1. L2 "4 layers". L3 size labels 7 × 7, 5 × 5, 3 × 3, 1 pop bottom to top. L4 arrows on two sides "centered", floor slab flashes "no paint below". L5 chips pulse.
- **asked** (3): L1 `49 + 25 + 9 + 1 = 84`. L2–L3 parent asked L2–L3.
- **try1**: parent pause.
- **s1-rule** (4): parent scene unchanged (single cube, five neighbours; one fades, "painted").
- As built, s1-layer1/2/top share one `Layer` component: plan on the left, on the right the painted pyramid (`Cut`) whose upper layers lift off, land as the roof, and lift again to show the green cubes.
- **s1-layer1** (5): 7 × 7 plan. L1 grid. L2 outer ring violet, ticks outward. L3 middle 5 × 5 outlined, `7 − 2 = 5`. L4 dashed 5 × 5 roof drops exactly on it. L5 it turns green, `5 × 5 = 25`, counter 25.
- **s1-layer2** (2): 5 × 5 plan, ring violet, 3 × 3 roof lands on the middle, green, `+ 9`.
- **s1-top** (4): L1 3 × 3 plan, ring violet, centre under a 1 × 1 roof turns green, `+ 1`. L2 the single top cube, "top painted". L3 `25 + 9 + 1`. L4 `= 35`, D ✓, chime at line END; the clean cubes shown as a green 5, 3, 1 pyramid inside the faded shell.
- **s2** (7), replaces parent's s2-tops + s2-walls: L1 `84 − painted = ?`. L2 plan from above, the 49 cells show stack heights by ring (1 outside, then 2, 3, 4 in the centre). L3 all 49 tops flash violet, "49 painted tops".
  L4 side view of the steps, "one cube out" arrows on both sides. L5 a cube with a roof, four side neighbours + roof ticked, "no paint gets in". L6 `84 − 49 = 35` ✓. L7 when-to-use pill.
- **traps** (6), parent cards:
  - L1 B 25: only the bottom layer green; `9 + 1 = 10` more light up above.
  - L2–L3 C 34: `25 + 9 = 34`, the centre cube of the 3 × 3 layer blinks "missed"; L3 its four neighbours + the top cube.
  - L4–L5 A 10: bottom layer painted from below, all crossed out, `9 + 1 = 10`; L5 bottom paint wiped away, its middle 25 turn green again.
  - L6 E 49: violet cubes "49 WITH paint", tag "opposite question". (As built: B shows all three plans; C also has the cut 3D pyramid and `34 + 1 = 35`.)
- **variant** (2): Iso of 8, 6, 4, 2 (centered, flat 2 × 2 top), size labels, question card. **try2**: parent pause.
- **variant-answer** (5): plans. L1 8 × 8 ring off, 6 × 6 green `36`. L2 6 × 6 → `16`, 4 × 4 → `4`. L3 2 × 2 top all violet. L4 `36 + 16 + 4`. L5 `= 56`, chime at END.
- **recap** (3): L1 parent rule card. L2 mini 7 × 7 plan: ring off, roof on. L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Any Left Clean?"** (last word red). Figure: this centered pyramid, visible faces violet, a paint drip and a big "?". No green cubes, no numbers.
