# Builder brief: 2026-12-24-triangle-tip-fold-angle
Question `amc_practice_amc8_geometry_template:c1-092` (AMC 8, level 4). Answer **70** (index 3, 4th choice). Variant answer **78**.
NEAR; nothing reused from a parent (`2026-10-30-equilateral-angle-chase` is the same topic, another problem). New figure.
App-first (`"mp4": "pending"`).

## Prompt (verbatim)
Equilateral triangle \(ABC\) is made of paper. It is folded along \(PQ\), with \(P\) on \(AB\) and \(Q\) on \(AC\), so that \(A\) lands on point \(D\) on \(BC\). If \(\angle BPD = 50^\circ\), what is \(x\), the measure of \(\angle DQC\)?
Choices: 50, 60, 65, 70, 80.

## Figure (use everywhere; side = 1, y UP, scale by about 760 px)
Drawn OFF-scale on purpose: a real fold whose true angles are BPD = 40, x = 80 (a wrong choice); labels say 50° and x°.
A (0.5, 0.866), B (0, 0), C (1, 0), D (0.347, 0), P (0.266, 0.461), Q (0.787, 0.369). Copy them exactly: they are a true mirror image, so the flap can really fold.
Letters outside the triangle. Crease PQ dashed purple #7b61ff. Flap PDQ light green fill, thin green edge. The old tip APQ = dashed ghost outline.
Never print "not to scale" as a joke, no protractor, no measured angles.

## Must not be on screen early
- 65°, 55°, 130° before their lines in sol1 / sol1b. **70 nowhere (except the choice row) before `sol1b` line 5.** 78 not before `variant-answer` line 3.
- The angle at D in triangle PBD (70 too) gets no number before `sol2` line 1; in the variant not before `variant-answer` line 4.

## Scenes
- **intro**: paper triangle from frame 0; tip A folds down over PQ onto D (one flip, about 1.5 s); a "?" pops at angle DQC.
- **question**: line 1 tick marks on the three sides; line 2 crease, flap and D; line 3 "50°" arc at P (between PB and PD) and "x°" arc at Q (between QD and QC); line 4 choice row, each pops as spoken.
- **asked**: line 0 glow the 50° arc; line 1 glow the x arc in purple.
- **try1**: `<Countdown seconds={5}>`, figure + question + choices visible.
- **sol1** (chapter): line 0 flap opens and closes once, equal-angle marks on both sides of PQ; line 1 straight line APB highlighted, "180°"; line 2 "∠APD = 180° − 50° = 130°"; line 3 130° splits into 65° | 65° at the crease.
- **sol1b**: line 0 ghost triangle APQ shaded amber; line 1 60° at A; line 2 "180 − 60 − 65 = 55" and 55° at angle AQP; line 3 copy 55° across the crease to PQD; line 4 line AQC highlighted, "180 − 55 − 55"; line 5 green 70° at x, chime at END.
- **sol2** (chapter): clean figure, bottom edge highlighted; line 1 triangle PBD shaded with 60, 50 → 70; line 2 60° at PDQ (ghost A slides onto D); line 3 line BDC, "180 − 70 − 60 = 50"; line 4 triangle QDC shaded, 60, 50 → 70; line 5 both bottom triangles pulse, same three angle colours; line 6 tip card.
- **traps** (chapter): one red card per choice with that angle glowing on the figure. 50 = angle QDC; 60 = angle PDQ; 65 = angle APQ; 80 = "180 − 50 − 50" with corner C marked 50 crossed out → 60. Line 4: star on x.
- **variant** (chapter): same drawing, label 42° in place of 50°, no other numbers. **try2**: Countdown 5.
- **variant-answer**: line 0 "180 − 42 = 138"; line 1 "138 ÷ 2 = 69", "180 − 60 − 69 = 51"; line 2 51° on both sides of PQ at Q, "180 − 2 × 51"; line 3 green 78°, chime; line 4 triangle PBD: 60, 42 → 78.
- **recap**: line 0 figure with matching pairs coloured; line 1 `SignOff` text "Bye for now!".

## Thumb
Hook "Where Does x Hide?" (chip "AMC 8 Practice"). Figure: folded triangle with 50° and a big purple x. No 70, no 65, no crease angles.
