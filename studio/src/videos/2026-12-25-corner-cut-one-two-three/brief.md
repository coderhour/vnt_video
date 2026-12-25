# Builder brief: 2026-12-25-corner-cut-one-two-three

Question id: `amc_practice_amc10_geometry_template:c5-128` (AMC 10, level 4)
Prompt: A cube has edge length \(6\). A flat cut passes through three points on the three edges at one corner, at distances \(1\), \(2\) and \(3\) from that corner, and removes a small piece. What is the distance from that corner to the plane of the cut?
Choices: **A 6/7 (correct, index 0)**, B 7/6, C 12/7, D 11/6, E 2.
Core trick: compute the corner pyramid's volume with an easy base, then use it with the slanted face as the base; the height is the distance.
Variant: cube edge 8, distances 3, 3, 6 → **2**.

App-first (`"mp4": "pending"`): build Composition + Thumb, check stills, do NOT render video.mp4. Replace "CHAPTERS" in meta.json with the tts.py chapter lines.
`verify.py` asserts every number (`--figs` prints the coordinates). `narration.json` = 60 lines. Line numbers below are 0-based within a scene.
Hook pattern: **surprise** (assigned): the cube's size does not matter. Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.
Related, not a duplicate: `2026-12-25-ball-in-2-4-6-corner` asks for the inscribed ball's radius in a corner of the same shape (volume split into four pyramids, "Pythagoras for areas").
Here the distance comes from one volume with two bases, and the slanted area from dot paper. Don't publish them next to each other.

## Packaging
Title: "Cube Corner Cut at 1, 2, 3: How Far? | AMC 10 Geometry" (54). Thumb hook: **"Ignore the 6!"**
Pairs considered (title hook / thumb hook):
1. Cube Corner Cut at 1, 2, 3: How Far? / Ignore the 6! (chosen)
2. Slice Off a Cube's Corner: How Deep? / It's Not 2!
3. The Cube's 6 Is a Decoy / How Close?
4. One Small Pyramid, Two Ways to Sit / Flip It!
5. Four Choices Are Too Big / Which One Survives?
1 beats 2: it names the problem's own numbers and the thumb adds a new, true surprise; 5 gives the elimination away.
Searches: "AMC 10 cube corner cut distance", "distance from point to plane AMC 10", "volume of pyramid AMC 10 geometry".

## Global rules (never show X before Y)
- 6/7 is only an un-highlighted choice until sol1-solve L3. The distance is labelled "?" or `h` until then. All five chips look the same.
- The size check ("at most 1") appears only from traps L0. Never write "< 1" or "0.857" earlier, and never draw a ruler on the distance.
- No side lengths of the slanted face before sol1-sides L1; no 7/2 before sol1-grid L5.
- F appears only from sol2-fact L3, H only from sol2-slice L3. F is NOT the midpoint of PQ (it is one fifth of the way from P to Q).
- Variant: no 9/2, 9, 27/2 or 2 before the line that says it.
- Colours in every scene and equation: easy base OPQ orange, slanted face PQR purple `#7b61ff` (light fill), distance h green `#0cc281`, slice OFR light blue; traps red `#ef4343`; correct `#21c45d`.
- Maths ≥ 48 px, `\dfrac` for fractions, everything above y ≈ 860. Mixed numbers on screen as `3\tfrac12` at ≥ 48 px digits.
- Captions with fractions are set in `narration.json` `"captions"`; if a line is reworded for TTS, move its key too.

## Figures
**Cube** = the bank's SVG (viewBox -6 -6 220.9 223.4, y down): O (144, 45.4) the front top right corner, P (120, 45.4) 1 to the left, Q (165.6, 30.3) 2 to the back, R (144, 117.4) 3 down.
Foot of the distance from O: (130.3, 48.5), inside triangle PQR; draw the segment only as a dashed "?" (it looks tiny here; use the lifted-out piece to explain it).
**Standing piece** (true orthographic, azimuth 65°, elevation 28°; Y up). Point (x, y, z), x along OP, y along OQ, z along OR:
`X = −x sin65° + y cos65°`, `Y = −sin28° (x cos65° + y sin65°) + z cos28°`. Use this function; don't place points by eye.
O (0, 0), P (−0.906, −0.198), Q (0.845, −0.851), R (0, 2.649), F (−0.556, −0.329), H (−0.511, −0.086). Suggested 200 px per unit.
O is BEHIND the slanted face: PQ, QR, RP solid; OP, OQ, OR dashed; light fills. Right-angle marks at O between each pair of edges (projected parallelograms).
It is a real turn of the cube's corner piece (not a mirror image), so the piece may rotate from the cube pose to this pose; tween the rotation, not the points.
**Resting on the slanted face** (sol1-plan L2, sol1-solve L0): lay PQR flat with the grid coordinates below as the floor, O above the foot at height 6/7. Label the height `h` / "distance", no number.
Floor coordinates = the dot grid's, P (3, 2), Q (2, 0), R (0, 3): the foot is (18/7, 12/7) ≈ (2.571, 1.714), inside the triangle, close to side PQ. With O above, this is a true turn of the piece (not mirrored).
**Dot grid** (4 × 4 dots, y up): the starting dot is **Q (2, 0)**; P (3, 2) is 1 right, 2 up (√5); R (0, 3) is 2 left, 3 up (√13); from R to P is 3 across, 1 down (√10). Starting at Q matters: √5 and √13 meet there. Label the corners.
Box (0,0) to (3,3). Extra corners: (2,0)(3,0)(3,2) area 1; (0,0)(2,0)(0,3) area 3; (3,2)(3,3)(0,3) area 1½.
**Floor, true size**: O (0, 0), P (1, 0), Q (0, 2), F (0.8, 0.4), right-angle marks at O and F.
**Slice, true size**: O (0, 0), F (0.894, 0), R (0, 3), H (0.821, 0.245), right-angle marks at O and H. H is close to F: that is true, not a drawing error; show it large (≥ 220 px per unit) and zoom in on OFH if the labels crowd.
**Variant piece**, same projection: P (−2.719, −0.595), Q (1.268, −1.276), R (0, 5.298), O (0, 0).
**Variant grid** (y up): R (0, 0), P (6, 3), Q (3, 6): RP = RQ = √45, PQ = √18. Box 6 × 6, extra corners 9, 9, 4½.

## Scenes
**intro**: the cube with its grey corner piece from frame 0, labels 1, 2, 3 and 6. L0: the cube's far edges grow outward past the frame while O, the cut and the labels 1, 2, 3 stay fixed; the 6 changes to "bigger" (no other number). L1: cube back to size, dashed green segment from O into the cut with "?".
**question**: full question card and five chips complete from its first frame, cube at the right. L0: edge 6 pulses. L1: the three points pop on their edges. L2: labels 1, 2, 3 on their words; the piece slides a little out and back. L3: dashed green segment, "distance = ?". L4: calm.
**asked** L0: letters O, P, Q, R. L1: from O, two slanted grey segments to other points of the cut, then the green one with a right-angle mark; "shortest = right angle".
**try1**: pause, `<Countdown seconds={5}>`, question, choices and cube visible.

**sol1-plan** L0: the piece leaves the cube and grows; the 4 faces pulse once each, count 1 to 4. L1: the cube and its 6 fade out, 6 gets a grey strike. L2: the piece rolls onto PQR (purple floor); green height from O, label `h = distance`. L3: two small cards, "1. easy base → volume" and "2. slanted base → height".
**sol1-volume** L0: turn to the standing pose, floor OPQ orange. L1: labels 1, 2, right-angle mark, `\dfrac12 \cdot 1 \cdot 2 = 1`. L2: OR pulses, label 3, "height = 3". L3: `\text{volume} = \dfrac13 \cdot \text{base} \cdot \text{height}`, then `\dfrac13 \cdot 1 \cdot 3 = 1`.
**sol1-sides** L0: slanted face purple; triangles OPQ, OPR, OQR light up in turn, each with its longest side bold. L1: `PQ^2 = 1^2 + 2^2 = 5`. L2: `PR^2 = 1^2 + 3^2 = 10`, `QR^2 = 2^2 + 3^2 = 13`. L3: labels √5, √10, √13 on the sides; the dot grid fades in.
**sol1-grid** L0: dot Q pulses, step arrows 1 right, 2 up, then QP with √5. L1: from Q again, 2 left, 3 up, then QR with √13. L2: from R to P, 3 across, 1 down, `3^2 + 1^2 = 9 + 1 = 10`, RP with √10.
L3: the 3D slanted face beside the grid, matching sides pulse in pairs; the box, `3 \times 3 = 9`. L4: the three extra corners in light red, each with `\tfrac12 \cdot 1 \cdot 2 = 1`, `\tfrac12 \cdot 2 \cdot 3 = 3`, `\tfrac12 \cdot 3 \cdot 1 = 1\tfrac12` beside it; `1 + 3 + 1\tfrac12 = 5\tfrac12`. L5: `9 - 5\tfrac12 = 3\tfrac12 = \dfrac72`; the triangle flashes purple.
**sol1-solve** L0: piece rolls onto PQR again, tag "volume = 1" travels with it. L1: `\dfrac13 \cdot \dfrac72 \cdot h = 1`. L2: `\dfrac72 \cdot h = 3`. L3: `h = 3 \div \dfrac72 = 3 \cdot \dfrac27 = \dfrac67`; the strong beat: green height gets 6/7, choice A green, chime at the END of the line.

**sol2-fact** L0: a plain right triangle, legs a, b, longest side c, height h to c. L1: `a \cdot b = 2 \times \text{area}`, `c \cdot h = 2 \times \text{area}`. L2: `h = \dfrac{a \cdot b}{c}`, boxed; it stays as a small card to the end of sol2. L3: the true-size floor, `PQ = \sqrt5`, drop OF with a right-angle mark, `OF = \dfrac{1 \cdot 2}{\sqrt5} = \dfrac{2}{\sqrt5}`.
**sol2-slice** L0: standing piece, slice OFR fills light blue. L1: it lifts out flat at true size; note "OR stands straight up from the floor → right angle at O"; legs 2/√5 and 3.
L2: `RF^2 = \left(\dfrac{2}{\sqrt5}\right)^2 + 3^2 = \dfrac45 + 9 = \dfrac{49}{5}`, then `RF = \dfrac{7}{\sqrt5}`. L3: green OH, right-angle mark at H. L4: `OH = \dfrac{\frac{2}{\sqrt5} \cdot 3}{7/\sqrt5} = \dfrac{6}{\sqrt5} \cdot \dfrac{\sqrt5}{7} = \dfrac67` (cancel BOTH √5 marks), chime at the end.
L5: back on the 3D piece, right-angle mark at H between OH and RF. L6: PQ bold; "PQ ⟂ OF" and "PQ ⟂ OR" (OR is upright, PQ lies on the floor) → "PQ ⟂ the whole slice" → "PQ ⟂ OH". Then "right angle to two crossing lines in the cut → right angle to the cut". L7: two cards: "slanted face fits on dot paper → volume way", "square roots that don't fit → slice".

**traps**: red cards, each with its sum. L0: piece with OP = 1 bold. L1: green distance beside OP, "distance ≤ 1"; chips B, C, D, E get red crosses, A stays. L2: `\dfrac{7/2}{3 \cdot 1} = \dfrac76`, "area ÷ (3 × volume)", beside the right way up `\dfrac{3 \cdot 1}{7/2} = \dfrac67`.
L3: `\dfrac13 \cdot 1 \cdot 2 \cdot 3 = 2` (struck), then `\dfrac{3 \cdot 2}{7/2} = \dfrac{12}{7}`; beside it `\dfrac13 \cdot \left(\dfrac12 \cdot 1 \cdot 2\right) \cdot 3 = \dfrac16 \cdot 1 \cdot 2 \cdot 3 = 1` in green. L4: `1 + \dfrac12 + \dfrac13 = \dfrac{11}{6}`. L5: `\dfrac{1 + 2 + 3}{3} = 2`.

**variant**: a cube with edge label 8 and the cut at 3, 3, 6 (bank projection: 18 px per unit left and down, 8.1 right and 5.7 up per unit to the back), labels on their words. **try2**: pause, `<Countdown seconds={5}>`, the same figure, "distance = ?".
**variant-solve** L0: standing piece, `\dfrac12 \cdot 3 \cdot 3 = \dfrac92`. L1: height 6, `\dfrac13 \cdot \dfrac92 \cdot 6 = 9`. L2: `3^2 + 3^2 = 18`, `3^2 + 6^2 = 45` twice; the triangle in its 6 × 6 box with its steps (3 and 3, 6 and 3, 3 and 6).
L3: extra corners `\tfrac12 \cdot 6 \cdot 3 = 9` twice and `\tfrac12 \cdot 3 \cdot 3 = 4\tfrac12`; `36 - 9 - 9 - 4\tfrac12 = 13\tfrac12`. L4: `\dfrac13 \cdot 13\tfrac12 \cdot h = 9`, `13\tfrac12 \cdot h = 27`, `h = 2`, chime at the end.
**recap** L0: the piece standing (orange base) and resting (purple base), "same volume" between them. L1: "main: 6/7 ≤ 1 ✓" and "variant: 2 ≤ 3 ✓". L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Ignore the 6!" at 96 px, "6" in red. Figure: the cube, big, corner piece purple, labels 1, 2, 3 and a 6 on the bottom edge with a red strike, a green "?" at the corner. No 6/7, no choices.
