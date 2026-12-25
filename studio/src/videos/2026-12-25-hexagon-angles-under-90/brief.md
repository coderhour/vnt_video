# Builder brief: 2026-12-25-hexagon-angles-under-90

Question `amc_practice_amc10_geometry_template:c2-060` (AMC 10, level 4): A regular hexagon has side length \(2\). A point \(P\) inside the hexagon is called good if \(\angle XPY < 90^\circ\) for every side \(\overline{XY}\) of the hexagon. What is the area of the set of good points?
Choices: A 6√3 − 3π, **B 3√3 − π** (correct), C (3√3)/2, D π, E 3√3 + π. `verify.py` asserts every number below, incl. the variant (3 − π/2).
Core trick: the angle at P is ≥ 90° exactly in the half-disk on that side as diameter; the good region is a side-1 hexagon minus six caps.
Line refs = `scene[i]`, 0-based. Hook pattern: **guess first** (more than half, or less?), paid off at `sol1-answer[2]`.
Sign-off: `<SignOff start={at('recap', 2, 0.4)} text="See you at the next one!" />` (0.4: the line starts with "Now go find some good points of your own").

Title + thumb pairs considered:
1. **"Good Points in a Hexagon: More Than Half? | AMC 10 Geometry" + "Under 90°?"** (chosen)
2. "Good Points in a Hexagon: How Much Area? | AMC 10 Geometry" + "Under 90°?"
3. "Every Side Under 90 Degrees | AMC 10 Geometry" + "Where Can P Go?"
4. "Six Bites Out of a Hexagon | AMC 10 Geometry" + "What's Left?"
5. "Six Angles, One Point P | AMC 10 Geometry" + "Too Wide?"
Chosen over #2 because it asks the same guess as the opening line, so the click is paid off at once; the thumb adds the angle condition the title leaves out.

## Global rules
- Before `sol1-circle[0]`: no half-circle anywhere. Before `sol1-bites[0]`: never shade or outline the good region (intro, question, asked, try1 show only the hexagon, P and its rays).
- Never show 3√3 − π as the answer or highlight B before `sol1-answer[1]`. No choice values on the figure before `traps`. The choices row in question/try1 is neutral.
- Points on an arc give exactly 90°, so they are bad; draw arcs as plain edges and don't discuss it (edges have no area).
- Clip all half-disks to the hexagon side. Overlapping half-disks: use ONE union path (flat red tint) so overlaps don't darken, except in `traps[1]`, where the petals are the point.
- Colours: hexagon ink outline; bites / bad `#ef4343` tint; good region `#21c45d` tint; half-circle, radii and M secondary `#7b61ff`; small hexagon primary `#0cc281` outline.
- Maths in KaTeX, `\dfrac`, ≥ 48 px. Labels O, M, N, P, corners ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.
- Answer chimes at the END of `sol1-answer[1]`, `sol2[6]`, `variant-sol[3]`.

## Figure (maths coordinates, y up)
Main view H(x, y) = (480 + 200x, 470 − 200y): hexagon x 80–880, y 124–816. Put corner labels beside or above corners; labels for A and B go to the left / right of them, not below. Right panel x 940–1880.
- O (0, 0); A (−1, −√3), B (1, −√3), C (2, 0), D (1, √3), E (−1, √3), F (−2, 0). AB is the BOTTOM side.
- M (0, −√3) midpoint of AB; M′ (−3/2, −√3/2) midpoint of FA. All half-disks: centre = side midpoint, radius 1.
- Crossing points = midpoints of OA…OF, i.e. half of each corner: N (−1/2, −√3/2), N₂ (1/2, −√3/2), (1, 0), (1/2, √3/2), (−1/2, √3/2), (−1, 0).
- Good region: those six points joined by six radius-1 arcs, each centred on its outer side's midpoint and bulging TOWARD O (the bottom arc's top is (0, 1 − √3) ≈ (0, −0.73), just above chord NN₂ at y ≈ −0.87).
- The caps are thin (27 px deep in the main view), so use the zoom for cap work.
Zoom view Z(x, y) = (480 + 360x, 130 − 360y) of slice OAB: O (480, 130), A (120, 754), B (840, 754), M (480, 754), N (300, 442), N₂ (660, 442), arc top (480, 394). Label M above-left of its point if the bottom gets crowded.
Points P: spoiled point P₁ (0.25, −1.27), ∠AP₁B ≈ 128°; good point P₂ (0.2, 0.15), all six angles under 90°.

## Scenes
- **intro**: frame 0 = hexagon, P at P₂ with rays to A and B, angle arc (green). [0] P glides to P₁, the angle opens to a red wide angle "> 90°" (no running degree readout). [1] text "more than half?" / "less than half?".
- **question**: full question card + choices A–E on the right from the scene's first frame, hexagon left with P at P₂. [0] name line, no wordmark. [1] sweep "side length 2", label side AB "2"; [2] rays to side AB, X at A and Y at B, sweep "∠XPY < 90°", then step the ray pair around all six sides; [3] sweep "area".
- **asked**: [0] six rays from P₂, six angle marks counted 1–6. [1] P jumps to P₁, one angle turns red, chip "bad"; back to P₂, chip "good".
- **try1**: pause card, question, choices and plain figure visible.
- **sol1-circle** (zoom on side AB: use K(x, y) = (480 + 380x, 720 − 380(y + √3)); half-circle spans x 100–860, top y 340):
  [0] draw the half-circle on AB, then P on it at angle 115° from MB: (cos 115°, −√3 + sin 115°). [1] M, then MA, MP, MB each light up with label "1" or equal ticks. [2] mark a at A and a at P (triangle AMP), b at B and b at P (triangle BMP), in two colours. (Here a = 57.5°, b = 32.5°: don't print them.) [3] panel "a + a + b + b = 180°", then "a + b = 90°", right-angle mark at P.
  [4] P moves to P_in (−1/4, −√3 + 1/2); extend AP to Q (5/13, −√3 + 12/13) on the arc, dashed. [5] right-angle mark at Q, join QB, mark angle PBQ ("extra bit"); panel "∠APB = 90° + ∠PBQ > 90°" with note "outside angle of triangle PQB". [6] P moves to P_out (−1/4, −√3 + 3/2), slightly above the arc: "< 90°". Panel summary "inside: over 90° / on: 90° / outside: under 90°".
- **sol1-bites** (main view): [0] bites appear one at a time around the hexagon (6 steps, ×n counter), radius "1" on the first; green region is what's left. [1] the six arcs glow; pulse "?" at N. [2] dashed OA…OF, label OA "2", triangle OAB lightly tinted. [3] N on OA; labels AN = 1, AM = 1, 60° at A. [4] triangle AMN filled, MN = 1, three "1" labels. [5] mirror line OA; M′ and M′N = 1 mirrored, neighbour's half-circle highlighted through N.
- **sol1-hex**: [0] six crossing dots, the side-1 hexagon drawn over the green region, label ON "1". [1] cut into six triangles; one enlarged on the panel with base 1 and height √3/2 (note 1² − (1/2)² = 3/4). [2] "½ · 1 · √3/2 = √3/4", then "6 · √3/4 = 3√3/2". [3] the six caps (between chord and arc) flash red; move to the zoom view to show one.
- **sol1-cap** (zoom view): [0] M, radii MN and MN₂. [1] MN = MN₂ = NN₂ = 1, 60° at M. [2] sector shaded, "60°/360° = 1/6", "1/6 · π · 1² = π/6". [3] triangle MNN₂ removed: "cap = π/6 − √3/4". [4] "6 · cap = π − 3√3/2".
- **sol1-answer** (main view): [0] "3√3/2 − (π − 3√3/2)" then "= 3√3/2 − π + 3√3/2". [1] "= 3√3 − π", badge B. [2] "good ≈ 2.05", "whole hexagon = 6 · √3 = 6√3 ≈ 10.39", chip "less than half!".
- **sol2** (main view → zoom): [0] the other five slices fade. [1] midpoints N, M, N₂ joined: four side-1 triangles (AMN, MBN₂, NMN₂, ONN₂). [2] AMN and MBN₂ fill red; the neighbours' thin caps over AN and BN₂ shown inside them. [3] rhombus O-N-M-N₂ outlined, "2 · √3/4 = √3/2". [4] sector MNN₂ taken, "π/6". [5] what's left green: "√3/2 − π/6". [6] spin that piece into six places, "6(√3/2 − π/6) = 3√3 − π ✓ B". [7] pills "whole shape → caps" / "repeats around a center → one slice".
- **traps** (figure left, one card at a time right): [0] A: "6√3 − 6 · ½π = 6√3 − 3π". [1] the six petals (lens between A and N etc., where two half-disks overlap) glow darker, "taken away twice". [2] C: "3√3/2", small hexagon with caps marked. [3] D: "3√3/2 + (π − 3√3/2) = π". [4] E: "6√3 − (3√3 − π) = 3√3 + π", red union glows, "bad".
- **variant**: question card + square, V(x, y) = (480 + 300x, 470 − 300y): A (−1, −1), B (1, −1), C (1, 1), D (−1, 1); P at (−0.3, 0.35) with rays to A, B, C only and its two angles marked. No half-circles.
- **try2**: pause card, card + plain square visible.
- **variant-sol**: [0] half-disks centred (0, −1) and (1, 0), radius 1; both pass through the centre (0, 0) (dot, "1" from each midpoint). [1] triangle ABC fills red (each half-disk covers one of its halves: A–B–centre and B–C–centre), then triangle ACD (diagonal AC through the centre), "½ · 2 · 2 = 2"; the two caps sit on its long side, over A–centre and centre–C, bulging toward D. [2] one cap: sector 90° from (0, −1) minus the right triangle with legs 1 and 1: "π/4 − 1/2". [3] "2 − 2(π/4 − 1/2) = 2 − π/2 + 1 = 3 − π/2", answer badge.
- **recap**: [0] side AB with its circle; [1] P inside "> 90°", P outside "< 90°"; [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Under **90°**?" (96 px, "90°" in red). Figure: big hexagon, P at P₁ with thick rays to A and B and a red angle wedge, plus faint rays to the other corners. No half-circles, no good region, no answer or choices.
