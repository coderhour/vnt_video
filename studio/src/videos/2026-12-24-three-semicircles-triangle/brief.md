# Builder brief: 2026-12-24-three-semicircles-triangle

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-057` (difficulty 4). Answer **C, 2π − 2√3** (index 2, about 2.82).
Variant (three circles of radius 6, each through the other two centers): **18π − 18√3**.
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every reworded
line, and move its `captions` key to the new text). `caption_digits` is on. App-first: `"mp4": "pending"`, no full render.
Lines are 0-based (L0 = first line of the scene, as in `at(scene, i)`). In `meta.json`, replace the line `CHAPTERS` with the chapter lines from tts.py.
Hook: **which is bigger / guess first** (more or less than half the triangle; paid off in sol1-guess). Sign-off: "Now go try the variant again without me!".

Choices (fixed letters): A 2π − 3√3 · B π − √3 · C 2π − 2√3 · D 2π − √3 · E 2π + √3.

## Main figure (to scale; y up in maths, 160 px per unit; px = (180 + 160x, 760 − 160y))
- A (500, 205.7), B (180, 760), C (820, 760). Triangle outline #333, 5 px.
- Midpoints = centers: M (500, 760) on BC, N (660, 482.9) on CA, P (340, 482.9) on AB. Every radius is 320 px.
- Semicircles (3 px, three light tints; keep these colours all video): on BC (center M) green #0cc281, on CA (center N) purple #7b61ff,
  on AB (center P) amber #f59e0b. Each half disk is on the triangle's side of its own diameter:
  - M: from B over the top (500, 440) to C.
  - N: from C to A, bulging left/down toward B; its farthest point from CA is N + 320·(−√3/2, +1/2) = (382.9, 642.9) px.
  - P: from A to B, bulging right/down toward C; its farthest point from AB is (617.1, 642.9) px.
  The half disks DO stick out of the triangle (over the other sides, and up to 43 px below BC). Draw them whole; that is correct.
- **Shared region** (use exactly this path): M → N → P → M, each edge a circular arc of radius 320 px, bulging outward:
  arc N–P centered M (top at (500, 440)), arc P–M centered N, arc M–N centered P. It is a curvy triangle pointing DOWN, strictly inside ABC.
  SVG: `M500 760 A320 320 0 0 0 660 482.9 A320 320 0 0 0 340 482.9 A320 320 0 0 0 500 760 Z`. Fill green ~35%.
- Middle triangle MNP: straight sides, 320 px each. Small corner triangles: APN, BMP, CNM.
- Caps: top cap between chord PN and arc PN (in corner A), left cap on chord PM (corner B), right cap on chord MN (corner C).
- Labels ≥ 48 px: A above its corner, B left of (180, 760), C right of (820, 760) (the two half disks dip under BC, so don't put labels
  directly below the side); M just below BC, N right of CA, P left of AB. "4" beside a side, on empty ground outside the arcs.
- Equations and cards go in the right panel, x 920–1860. Everything above y = 860. All fractions `\dfrac`, digits ≥ 48 px.

## Global rules
- Before sol1-centers L0: no center dots, no M/N/P, no midpoint triangle, no caps. The shaded shared region itself is fine from frame 0.
- Never show 2π − 2√3 as the result, highlight choice C, or show "about 2.8" before the END of sol1-area L6.
- Never answer more/less than half before sol1-guess L2.
- Never show 18π − 18√3 before the end of variant-sol L3. Never draw the centers' triangle in `variant` or `try2`: spotting it is the kid's job.
- No sliders or live area readouts (they would pass choice values). Every sector is 60°, never drawn as 90°.
- Decimals are on screen only as small "≈" side notes, where listed below.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Main figure with the shared region shaded from frame 0. L0: the three semicircle outlines pulse in turn, then
the region glows. L1: two chips on the right, "More than half?" and "Less than half?", with a "?" between; label "Guess first!".

**question** (hold 0.5). Question card on the right, up within the first second; figure on the left. L0: triangle outline flashes, "4" appears. L1: each side with its
semicircle lights up together (BC, CA, AB). L2: region glows. L3–L5: choice rows A–E appear as read, all neutral. L6: no change.

**asked**. L0: tint a spot in only one half disk, px (220, 620) (inside the BC one only, just outside side AB), tag "just 1", then one in exactly two, px (500, 380), tag "just 2"; both get a grey ✗.
L1: spots fade, region glows, label "all 3".

**try1** pause: figure, question, choices, `<Countdown seconds={5}>`.

**sol1-centers** (chapter "Solution 1: A triangle and three caps", hold 0.5). Fade the region out for this scene. L0: dots at the three midpoints, tick marks on the half sides.
L1: labels M, N, P; one half side marked "2"; pill "radius = 2". L2: draw MN, NP, PM; four small triangles tint lightly, "2" on each middle side. Side note: "a midpoint line is
half the side it faces: 4 ÷ 2 = 2". L3: segments M→N and M→P bold green, both "2"; the green arc sweeps through P and N, the two dots pulse on it.
L4: the same for N (purple, through P and M) and P (amber, through M and N), one after the other.

**sol1-region** (hold 0.5). L0: "?" over the middle. L1: the three big sides flash one by one as walls, the outside dims. L2: one side-2 triangle alone on the right,
two dots inside joined by a short segment, "longest = one side = 2". L3: middle triangle MNP fills green, tag "all in". L4: highlight corner triangle A–P–N; tags
"within 2 of N ✓" and "within 2 of P ✓". L5: green arc around M sweeps from P to N through that corner; below the arc fills (the cap), above it, by A, fades grey.
L6: the left and right caps fill too; labels "1 triangle + 3 caps".

**sol1-area** (hold 1). Rows on the right, the piece in question highlighted on the figure.
L0: MNP with base 2 and height √3 drawn (dashed, M up to the midpoint of PN), note `\sqrt{2^2-1^2}=\sqrt3`; row `\text{triangle}=\dfrac12\cdot2\cdot\sqrt3=\sqrt3`.
L1: sector from M between MN and MP fills (triangle + top cap). L2: 60° mark at M, `\dfrac{60}{360}=\dfrac16`. L3: `\text{slice}=\dfrac16\cdot\pi\cdot2^2=\dfrac{4\pi}{6}=\dfrac{2\pi}{3}`.
L4: the triangle lifts out of the slice, the top cap stays; `\text{cap}=\dfrac{2\pi}{3}-\sqrt3`. L5: three caps lit; `3\left(\dfrac{2\pi}{3}-\sqrt3\right)=2\pi-3\sqrt3`.
L6: triangle drops back in; `2\pi-3\sqrt3+\sqrt3=2\pi-2\sqrt3`; answer badge "C", chime at the END of the line.

**sol1-guess** (hold 0.5). Bring back the two guess chips. L0: the four small triangles, √3 in each, `4\sqrt3`. L1: comparison of two bars: "half the triangle: 2√3 ≈ 3.46" and
"our shape: 2π − 2√3 ≈ 2.82", lengths to scale (e.g. 346 px and 282 px). L2: "Less than half" chip turns green.

**sol2** (chapter "Solution 2: Overlap three slices", hold 1). Start with an empty MNP and faint arcs. L0: title "Whole slices". L1: slice from M (green, 25%): middle + top cap, counter
in the middle "×1". L2: slice from N (purple: middle + left cap), counter "×2"; slice from P (amber: middle + right cap), "×3"; each cap shows "×1".
L3: `3\cdot\dfrac{2\pi}{3}=2\pi`; mini picture of three 60° slices side by side making a half circle of radius 2, `\dfrac12\cdot4\pi=2\pi`. L4: "×3" in the middle pulses red, target "×1".
L5: two triangle copies lift off, counter 3 → 2 → 1; `2\pi-2\sqrt3` ✓ green. L6: pill "Pick this when equal slices share the same middle".

**traps** (chapter "Common traps", hold 0.5). One card per choice (red border, letter, sum), with a mini region showing counts per piece.
- L0 **D**: `2\pi-\sqrt3`, middle "×2", caps "×1". L1 **E**: `2\pi+\sqrt3`, middle "×4", caps "×1". L2 **A**: `3\left(\dfrac{2\pi}{3}-\sqrt3\right)=2\pi-3\sqrt3`, middle empty "×0".
- L3 **B**: `\dfrac16\pi\cdot2=\dfrac{\pi}{3}` ✗ and `\dfrac{\sqrt3}{4}\cdot2=\dfrac{\sqrt3}{2}` ✗ (red ring where the square is missing), then `3\cdot\dfrac{\pi}{3}-2\cdot\dfrac{\sqrt3}{2}=\pi-\sqrt3`.
  Small note: "triangle area = (√3/4) · side²".
- L4: main figure, MNP inside the region, `\sqrt3\approx1.73`. L5: A ≈ 1.09 and B ≈ 1.41, "< 1.73", struck. L6: E ≈ 8.02 against big triangle `4\sqrt3\approx6.93`, struck.
  Don't claim that this check rules out D.

**variant** (chapter "Your turn: a variant"). Figure to scale, 36 px per unit, radius 216 px: centers (396, 533), (612, 533), (504, 345.9), three full circles.
L0: circles appear, one radius marked "6". L1: center dots pulse on the other circles (no segments between centers). L2: shared region shades: path
`M396 533 A216 216 0 0 0 612 533 A216 216 0 0 0 504 345.9 A216 216 0 0 0 396 533 Z` (points UP here). Question card on the right.
**try2** pause: variant card and figure, `<Countdown seconds={5}>`.
**variant-sol** (hold 1). L0: join the centers, "6" on each side, 60° marks. L1: `\dfrac16\cdot36\pi=6\pi`, `3\cdot6\pi=18\pi`; the three slices fill in turn.
L2: dashed height, `\sqrt{6^2-3^2}=\sqrt{27}=3\sqrt3`, `\dfrac12\cdot6\cdot3\sqrt3=9\sqrt3`. L3: `18\pi-2\cdot9\sqrt3=18\pi-18\sqrt3`, green badge, chime at the END.

**recap** (chapter "Recap", hold 1.5). L0: card "1. Find the points the arcs share → 2. Slices and triangles", main region with M, N, P. L1: "counted ×3 → take away ×2".
L2: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"More Than / Half?"** ("Half?" in red). Figure: the main figure, big: thick triangle, three coloured semicircles, shared region solid green, white "?" in it.
No M/N/P, no center lines, no choices, no areas.
Title: "3 Semicircles on a Triangle: Shared Area? | AMC 10 Geometry".
Pairs considered: (1) that title + "More Than Half?" (chosen: the title has the search words, the hook adds a guess you can make by eye);
(2) "Inside All 3 Semicircles: How Big? | AMC 10 Geometry" + "Curvy Triangle?" (runner-up: never mentions the triangle, and the hook asks nothing);
(3) "Three Arcs, One Curvy Triangle: Area? | AMC 10 Geometry" + "Count It Once!" (gives away solution 2); (4) "Triangle Side 4, 3 Half Circles: Overlap? | AMC 10" + "Under Half?" (leans to the answer);
(5) "Where 3 Semicircles Meet: Find the Area | AMC 10 Geometry" + "What Shape?".
