# Builder brief: 2026-12-25-ant-once-around-cone

Question `amc_practice_amc10_geometry_template:c5-055` (AMC 10-style, level 4)
Prompt: A cone has slant height \(6\) and base radius \(2\). Its tip is \(V\), point \(A\) is on the edge of its base, and \(M\) is the midpoint of \(\overline{VA}\). An ant walks on the curved surface from \(A\), goes once all the way around the cone, and stops at \(M\). What is the shortest possible length of its path?
Choices: A 3√3 | B 3√5 | **C 3√7 (correct)** | D 9 | E 6√3. Variant (slant 8, radius 2, M still the midpoint): **4√5**.
Core trick: unroll the cone into a 120° slice; the path is the straight line from A on one edge to the copy of M on the other edge.

`verify.py` asserts every number below (3D brute force on the real cone, without unrolling, for both cones). L0 = first line of a scene.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.
Hook pattern: which is bigger / guess first, as assigned; the guess is paid off at `sol1-back` L0. Sign-off: "Now go try the variant again without me!".
Related but different: `2026-12-15-ant-around-lampshade` (cut-off cone; there the straight line crosses the hole and the path must wrap around it. Here the line works, and the lesson is measuring it across 120°).

Title: "Ant Around a Cone: Shortest Path? | AMC 10 Geometry". **Thumb hook: "Over the Tip?"** It beat the runner-up because the title carries the search words (ant, cone, shortest path) and the thumb names the real trap (choice D) with no shared word.
Other pairs: "Shortest Loop Around a Cone? | AMC 10 Geometry" + "Think It's 9?" (runner-up; 9 means nothing before you see the cone); "Unroll the Cone, Find the Path | AMC 10 Geometry" + "Go Flat!" (gives the method away); "Once Around a Cone, Halfway Up | AMC 10 Geometry" + "How Short?"; "The Ant That Climbs Too High | AMC 10 Geometry" + "Why Not Stop?".

## Global rules
- Never show 3√7, √63 or 63, or highlight C, before the `sol1-measure` line that says it (L6, L7). The plain choices row on the question card is the one exception.
- No flat slice and no ant path before `sol1-unroll`. The intro may show only a vague "?" loop arrow, not the true path. The true 3D path first appears at `sol1-back` L1.
- No 120° before `sol1-unroll` L4; no H, 60° or 27 before their lines in `sol1-measure`.
- Variant: no slice, 90°, quarter, 80 or 4√5 before the `variant-answer` line that says it.
- The second copies are labelled A and M too (same colours, with a small tag "same point"). Never A′ or M′: the voice says "the other M".
- Colours: cone / slice = green `#0cc281` (light fill); path = purple `#7b61ff`, thick; helper lines V–H and A–H = orange, dashed; traps red `#ef4343`.
- All maths ≥ 48 px, stage above y = 860. Right-angle mark at H and, in the variant, at V. NO right-angle mark at V in the main problem.

## Figures (to scale)
**Flat slice** (maths plane, y up, V at the origin, radius 6, angles 0° to 120°):
V (0,0). Start edge at 120°: A (−3, 3√3) = (−3, 5.196), its M (−1.5, 2.598). End edge along the x axis: M (3,0), other A (6,0).
H (−3,0), directly below A and OUTSIDE the slice. Path = segment from A (−3, 5.196) to M (3,0).
VH = 3, AH = √27, HM = 6. Angle A–V–H = 60°, angle A–V–M = 120°.
Pixels: 100 px/unit, V at (430, 780) → H (130,780), A (130,260), end M (730,780), other A (1030,780), arc top (430,180). Equations from x ≈ 1120. Labels of V, H, M go below the baseline (about y = 830).
The path's closest point to V is F (9/7, 6√3/7) ≈ (1.286, 1.485), 1.96 from V (do not label it; it explains why the ant goes above M).

**3D cone** (seen slightly from above; base radius 2, height 4√2 ≈ 5.657): 110 px/unit. V at (430,150), base ellipse centre (430,772), rx 220, ry 45, so its lowest point is y ≈ 817. Back half of the base dashed.
A = leftmost base point (210,772), M = midpoint of V A = (320,461). Tags: 6 along the RIGHT side (whole slant), 2 on a dashed base radius.
A flat point at distance ρ from V and angle φ sits at turn θ = 3·(120° − φ), measured from A. Screen x = 430 − (110·ρ/3)·cos θ; y = 150 + 622·ρ/6 + (7.5·ρ)·sin θ. θ from 0° to 180° is the front (solid path), 180° to 360° the back (dashed path).
Generate the 3D path from the flat segment with this formula; do not draw it freehand. The ant is level with M at θ ≈ 65°, highest at θ ≈ 213°, and comes back DOWN to M at θ = 360°.
Unroll animation: cut line V–A flashes, cone fades or morphs into the slice opening from 0° to 120°. If the morph is hard, crossfade; never show a slice wider than 120°.

**Variant cone**: slant 8, radius 2, height 2√15 ≈ 7.746: 82 px/unit, same layout, so it is visibly taller and thinner. **Variant slice**: 0° to 90°, V (0,0), start edge up: A (0,8), M (0,4); end edge right: M (4,0), A (8,0). Path (0,8) to (4,0). About 78 px/unit.

## Scenes
**intro**: 3D cone, ant on A, M dot, from frame 0. L1 two small cards "over the tip" (arrow up to V and down to M) and "around the side" ("?" loop arrow, ending at M), "Which can be shorter?".
**question**: full question card with the choices row by about 8 s, cone on the left. L0 tags 6 and 2 pulse. L1 V, A, M pulse in turn. L2 the "?" loop arrow. L3 Mark "shortest". L4 name line, no wordmark.
**asked**: L0 V–A glows `6`, then V–M `3`. L1 the piece A–M glows `3`, then a red cross and chip "must go once around".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-unroll** (chapter "Solution 1: Unroll the cone"):
 L0 cut along V–A, unroll. L1 radius tag `6` with several spokes from V to the arc. L2 the base circle of a small cone and the slice's arc glow together: `2\pi \cdot 2 = 4\pi`. L3 dashed full circle of radius 6 in a small inset: `2\pi \cdot 6 = 12\pi`, `\dfrac{4\pi}{12\pi} = \dfrac13`. L4 `\dfrac13 \cdot 360^\circ = 120^\circ`, angle arc at V. L5 A and M dots land on both edges, tag "same point". L6 the start A and the end M pulse; the other two copies dim.
**sol1-line**: L0 purple straight line A to M draws; a faint wavy path beside it for contrast. L1 triangle A-V-M tinted, sides `6` and `3`, angle `120°`.
**sol1-measure** (figure left, rows right):
 L0 dashed line from V to the left. L1 A–H drops, H lands, right-angle mark. L2 `180^\circ - 120^\circ = 60^\circ` at V, on the H side. L3 ghost the mirror half: equilateral triangle with corners A, V and (−6,0), side 6 (at −170 px it is off screen: shift the figure right about 230 px for this line, or show it in an inset); VH tagged `3`. L4 `AH^2 = 6^2 - 3^2 = 36 - 9 = 27`. L5 big triangle A-H-M outlined, bottom bracket `3 + 3 = 6`. L6 `path^2 = 6^2 + 27 = 36 + 27 = 63`. L7 `\sqrt{63} = \sqrt{9 \cdot 7} = 3\sqrt7`, badge "C  3√7", chime at the END of the line.
**sol1-back**: L0 the two hook cards return: over the tip `6 + 3 = 9 = \sqrt{81}`, loop `\sqrt{63}`, Check on the loop. L1 the slice rolls back into the 3D cone; the ant walks the true path; a faint level line at M's height makes "higher than M" visible.
**sol2** (chapter "Solution 2: Squeeze the choices"), clean flat triangle without H:
 L0 `6`, `3`, `120°`. L1 A–V–M path in red beside the purple line, `path < 6 + 3 = 9`. L2 a second triangle with sides 6 and 3 and a right angle: `6^2 + 3^2 = 36 + 9 = 45`. L3 hinge: the side of length 6 swings from 90° to 120° about V, the far end stretches; `path^2 > 45`. No running readout. L4 `9^2 = 81`, number line with the open interval 45 to 81. L5 squares under the choices: `(3\sqrt3)^2 = 27`, `(3\sqrt5)^2 = 45`, `(3\sqrt7)^2 = 63`, `9^2 = 81`, `(6\sqrt3)^2 = 108`. L6 27, 45, 81 and 108 fade (45 and 81 are the ends, "strictly between"), 63 ticks, C. L7 card "Choices? Squeeze" / "No choices? Build the right triangle".
**traps** (chapter "Common traps"), one red card per choice with the slice beside it:
 L0 D: `6 + 3 = 9`, bent path A–V–M against the straight line. L1 B: `\sqrt{36 + 9} = \sqrt{45} = 3\sqrt5`, a crossed-out right-angle mark at V next to `120°`. L2 A: a separate triangle with sides 6, 3 and 60° has far side `\sqrt{27} = 3\sqrt3`; the 60° angle A–V–H next to the slice glows. L3 E: line from A to the OTHER A (6,0), `\sqrt{108} = 6\sqrt3`; M pulses "stop here".
**variant** (chapter "Your turn: a taller cone"): taller cone; L0 tags 8 and 2; L1 A, M and the "?" loop; L2 goal chip. No choices, no slice.
**try2**: pause card with the variant card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 `2\pi \cdot 2 = 4\pi`, `2\pi \cdot 8 = 16\pi`. L1 `\dfrac{4\pi}{16\pi} = \dfrac14`, `\dfrac14 \cdot 360^\circ = 90^\circ`, quarter slice opens with a right-angle mark at V. L2 `8` up the start edge, `4` along the end edge. L3 path draws, `8^2 + 4^2 = 64 + 16 = 80`. L4 `\sqrt{80} = \sqrt{16 \cdot 5} = 4\sqrt5`, chime at line end.
**recap** (chapter "Recap"): L0 three small pictures: cone, cut, slice; `angle = \dfrac{\text{base}}{\text{full circle}} \cdot 360^\circ`. L1 slice with its straight line, chip "angle < 180°". L2 `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Over" / "the Tip?" at 96 px, "the Tip?" in red `#ef4343`. Figure on the right, big: the 3D cone with the ant on A, dots A and M, a red dashed arrow from A over V down to M, and a purple "?" loop arrow around the side. Tags 6 and 2 only. No answer, no slice, no choices.
