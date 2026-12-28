# Build brief: 2026-12-28-sixteen-gon-parallel-sides

Question `amc_practice_amc10_geometry_template:c5-122` (level 5). Answer **B = 364** (index 1). Variant (regular 9-gon) answer **54**.
Parent: `2026-11-30-twelve-gon-trapezoids` (12-gon, answer 135, choice A). Reuse its Composition.tsx scene by scene.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above
y ~ 860, maths >= 48 px, badge **"AMC 10-style · Level 5"**, both pauses `Countdown seconds={5}` with the question card visible, soft chime at the END of
sol1-rect L6 and variant-answer L4.

Prompt (verbatim): "Four of the \(16\) corners of a regular \(16\)-sided polygon are chosen. For how many of the \(\binom{16}{4}=1820\) choices does the
quadrilateral with these corners have at least one pair of parallel sides?"
Choices: A \(336\), B \(364\), C \(392\), D \(420\), E \(448\).

## What differs from the parent (check for leftovers)
- 16 corners, 120 chords, 16 mirrors (8 + 8), families of 7 and 8, pairs 21 and 28, total 392, 28 rectangles, 8 diameters. The answer is choice **B**, not A.
- The word "trapezoid" is never used, on screen or in the voice (the question says "at least one pair of parallel sides"). Label: "at least 1 parallel pair".
- New: intro, sol1-rect L7 ("one in five"), traps A and D (parent's "subtract only 5" and "add" stories don't exist here).
- The variant is an ODD polygon: one kind of mirror, no diameters, no rectangles. `variant` is one line.

## Not on screen too early
- Before sol1-families: no mirrors, family sizes, 120, 392 or 28.
- 364, a tick on B, or "1 in 5" not before sol1-rect L6 / L7. L5 shows `392 - 28 =` and an empty box. The intro shows no fraction.
- 54 not before variant-answer L2 (there it is "54 pairs", neutral colour); the green answer box only at L4.

## Figure: regular 16-gon (left half), centre O (480,460), R = 330, faint circumcircle from frame 0 (the voice says "around the circle")
Corner k at (480 + 330 sin 22.5k, 460 - 330 cos 22.5k): k0 (480,130) k1 (606.3,155.1) k2 (713.3,226.7) k3 (784.9,333.7) k4 (810,460) k5 (784.9,586.3)
k6 (713.3,693.3) k7 (606.3,764.9) k8 (480,790) k9 (353.7,764.9) k10 (246.7,693.3) k11 (175.1,586.3) k12 (150,460) k13 (175.1,333.7) k14 (246.7,226.7)
k15 (353.7,155.1). Dots 12 px. Right half (x 980-1880) for text rows. Two chords are parallel exactly when their k-sums agree mod 16.
- **T** (one parallel pair): k14, k2, k5, k11. k14-k2 and k11-k5 are horizontal; the legs k2-k5 and k11-k14 are not parallel. No diagonal is a diameter.
- **R** (rectangle, not a square): k0, k3, k8, k11. Diagonals k0-k8 and k3-k11 are diameters. Don't use k0,k4,k8,k12 (a square).
- **F7** (vertical mirror through k0, k8): k1-k15, k2-k14, k3-k13, k4-k12 (a diameter), k5-k11, k6-k10, k7-k9. Purple `#7b61ff`.
- **F8** (mirror through the midpoints of k0-k1 and k8-k9, drawn (548.3,116.7) to (411.7,803.3)): k0-k1, k15-k2, k14-k3, k13-k4, k12-k5, k11-k6, k10-k7,
  k9-k8. Green `#0cc281`, all tilted 11.25 deg (down to the right).
- **9-gon** (variant), same O and R, 40 deg steps: k0 (480,130) k1 (692.1,207.2) k2 (805,402.7) k3 (765.8,625) k4 (592.9,770.1) k5 (367.1,770.1)
  k6 (194.2,625) k7 (155,402.7) k8 (267.9,207.2). Vertical mirror = k0 and the midpoint of k4-k5 (480,770.1): chords k1-k8, k2-k7, k3-k6, k4-k5.
Colours: mirrors dashed, rectangles / double count amber, traps red `#ef4343`, correct `#21c45d`. Draw chords one at a time.

## Scenes
- **intro**: frame 0 the 16-gon with dots. L0 four dots light and T joins up, then steps (dot to dot, no tween) to a second choice k0, k1, k5, k10 (no parallel
  sides). L1 T back, "parallel sides?" with a big "?".
- **question**: L0 full question card (right) and choice chips. L1 highlight `\binom{16}{4}=1820`. L2 highlight "at least one pair of parallel sides". L3, L4 chips pulse as read.
- **asked**: L0 T's corners light in order, sides join, the two pairs of opposite sides get tinted. L1 icons T ("1 pair") and R ("2 pairs"), and a square, each ticked "counts".
- **try1**: countdown, card and T.
- **sol1-families**: L0 chord k2-k9 and side k0-k1. L1 T: parallel chords glow, legs fade. L2 `\dfrac{16\times15}{2}=120` chords (÷2 note: "each chord has 2 ends").
  L3 chord k2-k14, dashed vertical mirror, k2 flips onto k14, O marked. L4 the rest of F7 one by one on that mirror. L5 the 8 corner mirrors (k0-k8 ... k7-k15), counter 8.
  L6 the 8 midpoint mirrors, counter `8 + 8 = 16`.
- **sol1-count**: L0 F7 drawn, `16 - 2 = 14` corners, x7. L1 F8 drawn, x8. L2 `8\times7+8\times8=56+64=120` tick. L3 in F8 light k15-k2 and k12-k5, fill the shape;
  `\binom82=\dfrac{8\times7}{2}=28`. L4 in F7 light k2-k14 and k5-k11 (T); `\binom72=\dfrac{7\times6}{2}=21`.
  L5 `8\times28+8\times21`, then `=224+168`, then `=392` (stepped rows).
- **sol1-rect**: L0 R amber with single and double arrow ticks. L1 R flashes in two families: k0-k3 with k8-k11 (mirror through the midpoints of k1-k2 and k9-k10) and
  k3-k8 with k0-k11 (midpoints of k5-k6 and k13-k14), tag "counted twice". L2 four equal dashed radii from O. L3 diagonals k0-k8 and k3-k11 thick, then all 8 diameters
  faint, counter 8. L4 a few pairs of diameters, each lighting its rectangle; `\dfrac{8\times7}{2}=28`. L5 `392-28=` empty box. L6 364, chip B green.
  L7 `\dfrac{364}{1820}=\dfrac15`.
- **sol2** (A = k14, B = k2, C = k5, D = k11): L0 letters 48 px outside the dots, step ticks. L1 gap 1 (A-B) = 4, gap 2 (B-C) = 3, gap 3 (C-D) = 6, gap 4 (D-A) = 3;
  `4+3+6+3=16`. L2 AB and CD glow, vertical mirror, arcs B-C and D-A swap. L3 `AB \parallel CD \iff` gap 2 = gap 4. L4 table row `1: gap 1 + gap 3 = 14 -> 13`.
  L5 rows `2: 12 -> 11`, `3: 10 -> 9`, `4: 8 -> 7`, `5: 6 -> 5`, `6: 4 -> 3`, `7: 2 -> 1`. L6 `13+11+9+7+5+3+1=49`; chip "gap 1 = gap 3: 49".
  L7 the seven patterns (1,7,1,7) (2,6,2,6) (3,5,3,5) (4,4,4,4) (5,3,5,3) (6,2,6,2) (7,1,7,1); `49+49-7=91`. L8 A steps round the 16 dots, `16\times91=1456`.
  L9 T relabels its start corner 4 times, "x4". L10 `\dfrac{1456}{4}=364` tick. L11 tag "corners on a circle -> gap patterns".
- **traps** (red cards, chip letter + value): L0 C `224+168=392`, R with "x2". L1 A `392-28-28=336`, R crossed out, then ticked "counts once". L2 E: 16 mirrors, each with an "8".
  L3 `16\times28=448`; the k0-k8 mirror, k0 and k8 circled red (no partner), purple families become 7. L4 D `448-28=420`.
- **variant**: 9-gon, dots only, card "Four corners of a regular 9-gon are chosen. How many choices give at least one pair of parallel sides?" No choices. **try2**: countdown.
- **variant-answer**: L0 the 9 mirrors, each corner to the opposite side's midpoint. L1 vertical mirror, k0 on it, the 4 chords one by one.
  L2 `\dfrac{4\times3}{2}=6`, `9\times6=54` pairs. L3 from k0 a line through O lands on the midpoint of k4-k5, not on a dot; "0 diameters, 0 rectangles". L4 `54-0=54`, green box.
- **recap**: L0 F7 / F8 mini figure, "parallel families -> count pairs". L1 R, "in 2 families -> take away once". L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 336: rectangles left out (`392 - 2 x 28`) · C 392: rectangles counted twice · D 420: 8 chords in every family, rectangles removed once (`448 - 28`) ·
E 448: 8 chords in every family (`16 x 28`), rectangles still counted twice.

## Thumb
Chip "AMC 10 Practice", hook **"How Many Count?"** ("Count?" red; no word shared with the title). Figure: the 16-gon big on the right with T filled green.
No mirrors, no families, no numbers.

## As built (differences from the plan above)
- The question card (x 900, w 980) and choice chips fade in at the end of the intro ("Guess now!") and carry over unchanged into `question`; the 16-gon stays full size there.
- Asked L1: icons are "1 pair" / "2 pairs" / "square", each ticked "counts" (no chip row). sol1-count L2 is two rows (`8x7+8x8`, then `=56+64=120 ✓`); the 7/8-chord chips stay until L3.
- sol1-rect: `392-28=` box and `364/1820=1/5` use y 250 / 430; the choice row sits at x 850, y 650. Rect pairs of diameters: (0,2) (1,3) (2,5) (4,7).
- sol2: the table is 7 rows (y 275 + 64 v); the `AB || CD <=> gap 2 = gap 4` row shows only in L3. Step ticks (L0) sit between corners.
- traps: head chips C, A, E (L2-L3), D; D is two rows (`16x28=448`, `448-28=420`). variant-answer L3: line k0 to the midpoint of k4-k5 with a red ring.
- Thumb: "How Many / Count?" with T filled green on the 16-gon, no mirrors or numbers.
- Review: figures drawn at 0.93 scale, centre (480,475), so nothing sits under the chapter pill. Intro lines shortened (under 8 s); the card fades in on "parallel sides".
  sol2 L6 sums the column as `13+11+9+...+1=49`. Trap E ends on the chip "7 chords, not 8".
