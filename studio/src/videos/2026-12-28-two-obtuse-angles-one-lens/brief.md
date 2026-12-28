# Build brief: 2026-12-28-two-obtuse-angles-one-lens

Question `amc_practice_amc10_mock_test_template:c1-453` (AMC 10, level 4). Answer **A = π/8 − 1/4** (index 0, ≈ 0.143). Variant (at least one obtuse) answer **π/8 + 1/4**.
Parent: `2026-12-01-two-obtuse-of-four` (exactly two of four angles, answer (π−2)/2). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure: draw the square below.

Prompt (verbatim): "Square \(ABCD\) has side length \(2\). A point \(P\) is chosen at random inside it. What is the probability that both \(\angle APB\) and \(\angle BPC\) are obtuse?"
Choices: A \(\frac{\pi}{8} - \frac{1}{4}\), B \(\frac{\pi}{16}\), C \(\frac{\pi}{4} - \frac{1}{2}\), D \(\frac{\pi}{8}\), E \(\frac{\pi}{2} - 1\).

## What differs from the parent
- Only two angles, APB and BPC: join P to A, B, C only (**no segment PD**, no angles CPD or DPA). Only two half circles (AB and BC) and **one** lens, never four.
- The side length 2 is given in the question, so the square carries its "2" labels from the question card on (parent: chosen later).
- Trap values moved: π/8 is choice **D** here (was B), and π/2 − 1 (the lens area) is choice E. The parent's hook value (π−2)/4 equals choice C here: don't reuse the parent's intro chip.
- Solution 2 is new (two quarter-disks cover the little square), so are `check`, all trap cards and the variant. No x/y areas, no 360° sum.

## Figure / coordinates (maths coords, y up; side 2)
A(0,0) bottom-left, B(2,0) bottom-right, C(2,2) top-right, D(0,2) top-left. Center O(1,1). M(1,0) = midpoint of AB, N(2,1) = midpoint of BC. All radii 1.
- Half circle on AB: inside the square, y ≤ 1. Half circle on BC: x ≥ 1. The lens has tips B and O; it is bounded by the arc of circle M from B to O and the arc of circle N from B to O.
- Little square M B N O has true right angles and side 1; it is the bottom-right quarter of ABCD.
- Quarter-disk at M: bounded by MB, arc BO, MO. Quarter-disk at N: bounded by NB, arc BO, NO. The first contains triangle MBO, the second triangle NBO.
- Sample points (angles APB, BPC): question figure P (0.75, 1.3): 74°, 75°. Inside circle AB only (1.2, 0.35): 140°, 88°. Outside circle AB (1.2, 1.4): 70°, 97°.
  In the lens (1.6, 0.6): 103°, 130°. On circle AB (1.5, 0.866): APB = 90° exactly.
- Colours: half circle AB primary #0cc281 outline, half circle BC secondary #7b61ff outline; one fill at a time for the region being discussed; lens filled green. Traps #ef4343.

## Not on screen too early
- Half circles: not before sol1-thales (intro, question, asked and try1 show the bare square with P). The lens: not before sol1-regions L1. M B N O: not before sol1-lens L4.
- π/2 − 1 as a result: not before sol1-lens L7. π/8 − 1/4 as a result, or a tick on A: not before sol1-answer L1 (L0 shows `(π/2 − 1) ÷ 4 = ?`).
- Variant: no regions before variant-answer L0; π/2 + 1 not before L3; π/8 + 1/4 not before L4.

## Scenes
- **intro**: square with P joined to A, B, C from frame 0. L0 red chip "π/8 ?", struck on "It's wrong". L1 the arc at APB lights alone, then "2 angles" with the BPC arc.
- **question**: full card up from the scene's first frame, figure left, choices right. L1 mark side 2, L2 P, L3 the two angle arcs, L4–L6 choices light up as read.
- **asked**: L0 segments PA, PB, PC, arcs APB and BPC in the two colours. L1 chip "obtuse: > 90°", goal "both obtuse".
- **try1**: pause card, question visible.
- **sol1-thales**: L0 `chance = good area ÷ 4`, with `2 × 2 = 4`. L1 "∠APB = 90° ?". L2 whole circle on diameter AB, the half below the square dashed, P at (1.5, 0.866) with a right-angle mark.
  L3 P to (1.2, 0.35), readout 140° "obtuse". L4 P to (1.2, 1.4), readout 70° (readout live from the angle formula; show only angle APB here). L5 the outside half fades, half-disk AB fills, "r = 1". L6 half-disk BC draws and fills.
- **sol1-regions**: L0 P at (1.6, 0.6), readouts 103° and 130°, both green. L1 the overlap fills, tag "lens".
- **sol1-lens**: zoom on the bottom-right quarter. L0 the two circles pulse. L1 M, N. L2 B dot. L3 O dot and label "O" (first time O is named: it is the square's center), radii MO and NO marked 1. L4 square MBNO outlined, right-angle marks, sides 1.
  L5 line BO splits the lens; one half = sector minus triangle MBO. L6 `π/4` and `1/2` (`1/2 × 1 × 1`). L7 `2(π/4 − 1/2) = π/2 − 1`.
- **sol1-answer**: L0 `(π/2 − 1) ÷ 4 = ?` with an arrow from ÷ 4 to each part. L1 `= π/8 − 1/4`, Answer badge A.
- **sol2**: L0 lens whole, no BO line. L1 dim everything outside MBNO. L2 quarter-disk at M (green), then at N (purple). L3 line BO dashed, each side filled by its own quarter-disk. L4 `π/4 + π/4 = π/2`.
  L5 lens double-hatched, tag "counted twice". L6 `π/2 − 1 = lens` (area of MBNO = 1), tag "same lens → choice A". L7 pill "two overlapping shapes fill a simple shape".
- **check**: L0 big square cut in four quarters, MBNO shaded, lens inside, "1/4 of the square". L1 `answer < 1/4 = 0.25`; C ≈ 0.285, D ≈ 0.393, E ≈ 0.571 crossed as "too big". B (≈ 0.196) stays unmarked: this check doesn't rule it out.
- **traps** (red cards, green tick stays on A): L0–L1 D: half-disk AB alone, `(π/2) ÷ 4 = π/8`, "one angle only". L2 B: one quarter-disk, `(π/4) ÷ 4 = π/16`. L3 C: `(π/2 − 1) ÷ 2 = π/4 − 1/2`, "÷ side, not area".
  L4 E: `π/2 − 1`, "area, not ÷ 4 yet". L5 red chip `π/8 × π/8` crossed, "the two angles are linked" (no value shown).
- **variant**: card "P(at least one of ∠APB, ∠BPC is obtuse) = ?" over the bare square with P.
- **try2**: pause card, variant card visible.
- **variant-answer**: L0 both half-disks fill as one region (lens included). L1 `π/2 + π/2 = π`. L2 lens flashes "×2", `π − lens`. L3 `π − (π/2 − 1) = π/2 + 1`. L4 `(π/2 + 1) ÷ 4 = π/8 + 1/4`, badge and chime.
- **recap**: L0 circle on diameter AB, "∠APB > 90° ⇔ P inside". L1 the two half circles and the lens. L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
B π/16: one quarter-disk ÷ 4 · C π/4 − 1/2: lens ÷ 2 · D π/8: only one angle obtuse · E π/2 − 1: lens area, never divided.

## Thumb
Chip "AMC 10 Practice", hook **"Where Can P Land?"** ("Land?" red). Figure: big square ABCD, P at (0.75, 1.3) joined to A, B, C with the two angle arcs. No circles, no lens, no choice row.

## Title choice
"Both Angles Obtuse at Once?" says the question's own words. Runner-up "Two Obtuse Angles, One Random Point" is too close to the parent's title.

## As built
- Pause cards (try1, try2) show the figure, the question card, the choices (try1 only) and a 0.75-scale countdown at the right. `asked` uses the question card + choices too.
- Check scene adds a chip "little square = 1/4 of the big square" (no label inside the figure). sol1-answer arrows point from ÷ 4 to the two parts. Variant answer badge is a tick (no letter).
- Two narration lines say "overlap" instead of "lens" (the voice heard "lengths").
- Review: sol1-lens lists M, N, O and MBNO at the right, then the two area formulas; sol2 L1-L3 and variant-answer L0 have short labels; the variant tick sits top right.
