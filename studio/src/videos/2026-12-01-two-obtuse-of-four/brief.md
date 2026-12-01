# Brief: 2026-12-01-two-obtuse-of-four (amc_practice_amc10_geometry_template:c5-052)

Answer: D, (π−2)/2 ≈ 0.571. Hook: trap-first (tempting A, (π−2)/4). Sign-off: "You have got this!".
60 narration lines (the limit). verify.py runs in about 6 s and asserts everything below.
Related videos (not duplicates, different problems): 2026-11-30-obtuse-lens (Thales and two opposite circles in a rectangle, area),
2026-10-30-half-circle-petals (AMC 8 petal area). Don't reuse their wording.

## Figure / coordinates (maths coords, y up; side 2)
A(0,0) bottom-left, B(2,0) bottom-right, C(2,2) top-right, D(0,2) top-left (same as the bank SVG, where A is bottom-left).
Centre O(1,1). Side midpoints = half-disk centres: M(1,0) on AB, N(2,1) on BC, (1,2) on CD, (0,1) on DA. Every radius = 1.
Half-disks lie inside the square: AB one is y ≤ 1 (bottom half), CD one y ≥ 1, DA one x ≤ 1, BC one x ≥ 1.
Lenses (overlap of NEIGHBOURING half-disks) each run from a corner to O: AB∩BC lens has tips B and O,
BC∩CD tips C and O, CD∩DA tips D and O, DA∩AB tips A and O. Opposite half-disks touch only at O (no area).
Each lens = two 90° circular segments: the lens AB∩BC is bounded by the arc of circle M from B to O and the arc of circle N from B to O.
M, B, N, O form a unit square (true right angles: not a misleading coincidence, the radii MB, MO, NB, NO are all 1).
Bank figure's P = (60,56) in its SVG = (0.75, 1.3): angles APB 73.9°, BPC 75.4°, CPD 107.7°, DPA 103.0°
(it happens to sit in the CD/DA lens; fine for the question card, don't call that out).
Demo points for sol1-thales (moving P): near AB (1.2, 0.35): APB 140.1° (obtuse); on/outside: e.g. (1.2, 1.4) → APB acute.
A point in the AB/BC lens: (1.6, 0.6): APB 103.1°, BPC 130.4° (two obtuse).
Colours: one colour per half-disk at low opacity is a tangle; use outline arcs + one fill for the region being discussed.
Lenses = primary #0cc281 fill. Traps red #ef4343.

## Scenes
- **intro** (0:00, ≤ 8 s): square ABCD with P joined to the four corners from frame 0 (bank figure). L0: red trap chip "(π−2)/4 ?" with a strike
  on "It's wrong". L1: four half-circles sketch in faintly (outlines only) then fade back. No answer.
- **question**: full question card by ~8 s: prompt (KaTeX ∠APB, ∠BPC, ∠CPD, ∠DPA), figure left, choices A–E right:
  A (π−2)/4, B π/8, C (4−π)/2, D (π−2)/2, E π/4 (use \dfrac, ≥ 48 px). Highlight each choice on its line. L2: each angle gets a small arc at P as it is named.
- **asked**: L0: the four angle arcs at P light up in turn, "360°" around P. L1: chip "obtuse: > 90°", goal "P(exactly 2 obtuse) = ?".
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-thales**: L0: side labels "2". L1: "P = good area ÷ 4" (square area 4). L2–3: circle on diameter AB drawn (full circle, centre M, radius 1; the lower half lies outside the square, draw it dashed),
  a right-angle mark at a point P on the circle (e.g. P = (1+cos60°, sin60°) = (1.5, 0.866), angle exactly 90°). L4: P moves inside to (1.2, 0.35), readout "140°" green "obtuse".
  L5: P moves outside to (1.2, 1.4), readout acute (70°; compute live from the same formula), no answer values shown.
  L6: the half below AB fades; the half-disk on AB fills, label "r = 1". L7: half-disks on BC, CD, DA draw one by one.
- **sol1-regions**: L0: AB half-disk highlighted, a brace "1" from AB up to y=1, dashed midline y = 1. L1: CD half-disk highlighted above it, both meet at O (dot at O).
  L2: chip "3 obtuse? needs an opposite pair ✗". L3: AB∩BC lens fills green; P dot inside it at (1.6, 0.6), arcs at APB and BPC. L4: all four lenses fill, one by one, corner → centre.
- **sol1-lens**: zoom on the bottom-right quarter (the square M B N O). L1: label M(1,0), N(2,1). L2: B dot. L3: O dot, radii MO, NO marked 1. L4: unit square MBNO outlined, right-angle marks.
  L5: chord BO drawn, lens splits in two. L6: one half: quarter-disk (sector M, from B to O) shaded, then triangle MBO taken out; rows "π/4" and "1/2".
  L7: row "lens = 2(π/4 − 1/2) = π/2 − 1".
- **sol1-answer**: L0: "4(π/2 − 1) = 2π − 4" with the four lenses pulsing. L1: "(2π − 4)/4 = (π−2)/2", Answer badge D, chime at line end.
- **sol2**: L1: "∠APB + ∠BPC + ∠CPD + ∠DPA = 360°". L2: centre O with four right-angle marks "90° × 4". L3: chip "1 or 2 obtuse".
  L4: colour the 1-obtuse region (square minus the lenses) one colour labelled x, the lenses another labelled y.
  L5: row "x + y = 4". L6: half-disks stack: "4 × π/2 = 2π". L7: row "x + 2y = 2π", lenses shown doubled (double outline / ×2 tag). L8: subtract rows: "y = 2π − 4" ✓ matches.
  L9: takeaway chip "overlap counted twice".
- **traps** (red cards): A: "(π−2)/4 = 2 lenses ÷ 4", only two lenses lit, the other two flash "missed". B: "π/8 = (π/2) ÷ 4", one half-disk (AB) shaded. C: "(4−π)/2 = x ÷ 4 = (4 − (2π−4))/4", the x region shaded.
  E: "π/4 = π·1² ÷ 4", whole circle on AB (half outside the square, shown poking out). Each card's sum matches what is said.
- **variant**: question card "P(∠APB obtuse, ∠BPC not obtuse) = ?" over the square (no regions drawn).
- **try2**: pause card, `<Countdown seconds={5}>`.
- **variant-answer**: L0: AB half-disk filled "π/2". L1: AB∩BC lens cut out (it is the part where BPC is also obtuse), "π/2 − 1". L2: "π/2 − (π/2 − 1) = 1" with π/2 terms struck (cancel both). Note: the region keeps the DA lens (there BPC is acute). L3: "1/4" badge, chime at line end.
- **recap**: L0: Thales circle on AB with "∠APB > 90° ⇔ P inside". L1: four half-disks + lenses. L2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook (red, 96 px): "Think It's (π−2)/4?" (no shared word with the title). Figure: big square ABCD with P joined to the corners
and the four half-circle outlines faint (no lens fill, no answer).

## Title choice
Chosen: "Exactly Two Obtuse Angles? | AMC 10 Geometric Probability" (57) + thumb "Think It's (π−2)/4?".
Runner-up "Two of Four Angles Obtuse?" lost: "Exactly two" is the question's own phrase and what a searcher types.
Others considered: "Random Point, Two Obtuse Angles?" (63, too long), "Four Half-Circles Hide in This Square" (gives away the method), "Random Point in a Square: 2 Obtuse Angles?" (63).
meta.json description has the placeholder line CHAPTERS for the builder.
