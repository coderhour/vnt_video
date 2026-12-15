# Builder brief: 2026-12-15-ratio-circle-tangents

Question `amc_practice_amc10_geometry_template:c3-004` (AMC 10, level 5). Answer **48/5** (choice E, index 4).
`verify.py` asserts every number below. `narration.json` (60 lines) is the contract: no maths or meaning changes.
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").

Hook pattern: **real-world setup** (puppy twice as far from the cat as from its owner; a tree with two lines touching the path).
Sign-off text: "See you at the next one!".
Title: "Twice as Far Makes a Circle: Find ST | AMC 10 Geometry". **Thumb hook: "Think It's 24/5?"** (24/5 in red; the forgot-to-double trap, choice B).
Title + thumb pairs considered: (1) chosen; (2) "PA : PB = 1 : 2 Is a Circle! Find ST | AMC 10 Geometry" / "Where's the Center?";
(3) "Think ST Is 24/5? Don't Stop Halfway | AMC 10 Geometry" / "Twice as Far?"; (4) "Two Tangents, One Hidden Circle | AMC 10 Geometry" / "Find ST?";
(5) "The 1 : 2 Ratio Circle and Two Tangents | AMC 10 Geometry" / "6, 8, 10 Inside?". (1) beat (3): the title promises the surprising
"twice as far = circle" idea and the thumb carries the trap, with no shared words; (3) spends both on the trap.

## The maths (all in verify.py)
- omega: 4((x+2)^2 + y^2) = (x-7)^2 + y^2 -> 3x^2 + 30x + 3y^2 = 33 -> x^2 + 10x + y^2 = 11 -> (x+5)^2 + y^2 = 36. C = (-5, 0), R = 6.
- Shortcut: omega crosses the x-axis at (1, 0) (PA 3, PB 6) and (-11, 0) (PA 9, PB 18): diameter 12, centre -5.
- CQ: 6 across, 8 up -> 10. QS = QT = 8. **S = (1, 0)** (the vertical line x = 1 through Q is tangent at the diameter's end).
  T = (-167/25, 144/25) = (-6.68, 5.76). M (foot from S on CQ, midpoint of ST) = (-2.84, 2.88).
- h = 6*8/10 = 24/5; ST = 48/5. CM = 36/10 = 18/5, MQ = 64/10 = 32/5.
- Which tangent point is "S" is arbitrary in the problem; we name the one at (1, 0) S everywhere (both solutions).

## The figure (maths coords, y up). Suggested mapping 42 px/unit: X = 540 + 42x, Y = 450 - 42y
- C (330, 450), A (456, 450), B (834, 450), Q (582, 114), S (582, 450), T (259, 208), M (421, 329).
- Circle omega: centre (330, 450), r = 252 px; leftmost point (-11,0) at X = 78, top Y = 198, bottom Y = 702. Green #0cc281 stroke.
- x-axis from X ~ 60 to ~ 880 (B must show, label B right of A). Tick labels optional; label points with coordinates as spoken.
- Figure on the left (X 60..900), equation rows in a right panel X ~ 960..1880. Stage above Y ~ 860.
- Honest-figure checks (verify.py): A is inside omega, B outside, Q outside; A and B are NOT on line ST; A is not on CQ.
  Note that S lands exactly on the x-axis at (1, 0) and QS is vertical: this IS true and is Solution 2's aha, so it's fine to
  draw, but don't call attention to it (no right-angle mark at S against the axis, no "x = 1" label) before `sol2-tangent`.
  In Solution 1 the right angle at S is marked as radius-tangent (between CS and SQ), which is fine.
- Tangent lines QS and QT: purple #7b61ff. ST: orange, with "?" until solved.

## Never-show-before rules
- No 48/5 (label, readout, highlighted choice E) before `sol1-area` line 6.
- No 24/5 / h value before `sol1-area` line 5. No CM = 36/10 or MQ = 64/10 before `sol2-similar` line 4.
- No centre/radius labels (C = (-5, 0), r = 6) before `sol1-circle` line 7. Before that the circle may be drawn (it's in the question) but unlabelled.
- No (-11, 0) / diameter highlight before `sol2-circle` line 4. No "x = 1 is a tangent" note before `sol2-tangent` line 1.
- Thumb: never 48/5, no centre or radius.

## Scenes (line numbers 0-based within the scene)
**intro** (chapter "The question", figure on screen from frame 0)
- 0: story icons on the axis: an owner marker at A, a cat marker at B (simple emoji-style circles or icons; small "owner" / "cat" tags), a puppy dot moving along omega (seeded, smooth around the circle), with two faint dashed lines puppy->owner and puppy->cat; a tiny "x 2" next to the cat line.
- 1: the circle path traces fully (green); a tree marker at Q; two purple lines from Q touch the circle at S and T; dashed orange S-T with "?".

**question**
- 0 "Hi, I'm Vantee." (shared name clip). Icons fade into plain labelled points.
- 1: axes + A (-2, 0), B (7, 0) labels as spoken. Full question card on the right by ~8 s.
- 2: card row `PA : PB = 1 : 2` ; omega labelled "omega" (Tex `\omega`).
- 3: Q (1, 8), tangents QS and QT, S and T labels; ST dashed orange with "?".
- 4: choice row `\dfrac{18}{5}, \dfrac{24}{5}, \dfrac{32}{5}, \dfrac{36}{5}, \dfrac{48}{5}` (A-E) via `Choices` + Tex, no highlight.

**asked**
- 0: one point P on omega with PA (short) and PB (long) drawn, chip `PB = 2\,PA`.
- 1: goal chips "centre? radius?" then "ST = ?" (ST highlighted orange).

**try1** pause, `<Countdown seconds={5}>`, figure + choices visible.

**sol1-circle** (chapter "Solution 1: algebra, then area"); right panel rows, figure small on the left.
- 0: card "ratio -> equation".
- 1: rows `PB = 2\,PA`, `PB^2 = 4\,PA^2`.
- 2: `PA^2 = (x+2)^2 + y^2` (generic P (x, y) on the figure with PA drawn).
- 3: `PB^2 = (x-7)^2 + y^2`.
- 4: `4\big((x+2)^2+y^2\big) = (x-7)^2+y^2` then `3x^2 + 30x + 3y^2 = 33` (keep both rows; one idea per row; check width).
- 5: `x^2 + 10x + y^2 = 11`, then `x^2 + 10x + 25 + y^2 = 36` (the +25 in green on both sides).
- 6: `(x+5)^2 + y^2 = 36`.
- 7: `C = (-5,\,0),\ r = 6`; C dot and a radius drawn on the figure, labelled 6.

**sol1-tangent**
- 0: radius CS with a right-angle mark between CS and SQ at S.
- 1: shade triangle CSQ (light green), right angle at S.
- 2: CQ drawn; a dashed "6 across, 8 up" staircase from C to Q (horizontal leg along y = 0 to (1, 0), then up to Q). Row `CQ = 10`.
  (This staircase coincides with CS + SQ because S = (1, 0); fine, it's true. Label only "6" and "8" here.)
- 3: rows `QS^2 = 10^2 - 6^2 = 64`, `QS = 8`; label QS = 8 and QT = 8 on the figure (QT by the same steps: tangents from Q are equal).

**sol1-area**
- 0: kite CSQT outlined; equal-length ticks: CS and CT (one tick), QS and QT (two ticks).
- 1: CQ as the mirror line (dashed); ST crosses it at M with a right-angle mark; equal ticks on SM and MT.
- 2: SM highlighted as height h of triangle CSQ to CQ.
- 3: row `\tfrac12 \cdot 6 \cdot 8 = 24` (legs 6 and 8 highlighted).
- 4: row `\tfrac12 \cdot 10 \cdot h = 5h` (CQ highlighted as base, h dashed).
- 5: rows `5h = 24`, `h = \dfrac{24}{5}`.
- 6: row `ST = 2h = \dfrac{48}{5}`; answer badge "ST = 48/5 (E)" (chime at END of line). Use `\dfrac` everywhere.

**sol2-circle** (chapter "Solution 2: spot the diameter")
- 0: clean figure: A, B, x-axis, omega (unlabelled centre).
- 1: a point P above the axis and its mirror P' below (dashed vertical); PA = P'A and PB = P'B marked with matching ticks.
- 2: omega flips over the axis onto itself (a brief ghost flip); centre dot appears ON the axis (no coordinate yet).
- 3: segment AB labelled 9; split into 3 + 6 (tick at x = 1), dot (1, 0), mini labels PA = 3, PB = 6.
- 4: from A go left 9 to (-11, 0): labels PA = 9, PB = 18; dot (-11, 0).
- 5: diameter from (-11, 0) to (1, 0) highlighted, labelled 12; centre (-5, 0) and radius 6 appear. Small check "same circle".

**sol2-tangent**
- 0: Q (1, 8) pulses; dashed vertical from Q down to (1, 0).
- 1: radius from C to (1, 0) and the vertical line x = 1 with a right-angle mark at (1, 0); note `x = 1` touches omega.
- 2: label S = (1, 0), QS = 8 (vertical).

**sol2-similar**
- 0: height from S to CQ, foot M, labelled h; M marked as midpoint of ST.
- 1: triangles CMS (small, light purple) and CSQ (outline) with the shared angle at C arc'd and right angles at M and S.
- 2: row `\dfrac{h}{6} = \dfrac{8}{10}`, then `h = \dfrac{48}{10} = \dfrac{24}{5}`.
- 3: row `ST = 2h = \dfrac{48}{5}`, badge again (chime at end).
- 4: CQ split at M: `CM = \dfrac{36}{10}` (C to M) and `MQ = \dfrac{64}{10}` (M to Q) labelled on the figure. (Builder note: CM = 6^2/10 from the same similarity; MQ = 10 - CM. Show `\dfrac{36}{10} + \dfrac{64}{10} = 10` as a small check.)
- 5: two-column card: "Ratio's points on an easy line? -> find the diameter" / "Otherwise -> square and complete the square".

**traps** (chapter "Common traps"): figure on the left with M, h, CM, MQ labelled; one red trap card per line.
- 0: card "Every wrong choice is a real length" (all four segments h, CM, 2CM-style, MQ softly coloured).
- 1: Choice B `\dfrac{24}{5} = h` (SM highlighted) -> X, note `ST = 2h`.
- 2: Choice A `\dfrac{18}{5} = \dfrac{36}{10} = CM` (CM highlighted on CQ) -> X.
- 3: Choice D `\dfrac{36}{5} = 2 \cdot CM` -> X.
- 4: Choice C `\dfrac{32}{5} = \dfrac{64}{10} = MQ` (MQ highlighted) -> X.

**variant** (chapter "Your turn: a variant")
- 0: new figure, mapping 22 px/unit: X = 480 + 22x, Y = 440 - 22y. A (0,0) -> (480, 440), B (18,0) -> (876, 440). Card `PA : PB = 1 : 2`.
  Do NOT draw the circle's centre/radius labels.
- 1: Q (6,5) -> (612, 330); circle centre (-6,0) -> (348, 440), r = 264 px (leftmost (-18,0) at X = 84, top Y = 176, bottom Y = 704);
  S (6,0) -> (612, 440), T (2.45, 8.52) -> (534, 253). Tangents purple, ST orange "?". No 120/13 on screen.

**try2** pause, `<Countdown seconds={5}>`, variant figure visible.

**variant-answer**
- 0: AB = 18 split 6 + 12, dot (6, 0).
- 1: dot (-18, 0), labels PA = 18, PB = 36.
- 2: diameter -18..6, `r = 12`, `C = (-6,\,0)`.
- 3: QS = 5 vertical; triangle C S Q with legs 12, 5, `CQ = 13`.
- 4: rows `h = \dfrac{12 \cdot 5}{13} = \dfrac{60}{13}`, `ST = \dfrac{120}{13}`, badge (chime at end).

**recap** (chapter "Recap")
- 0: strip "PA : PB = 1 : 2 -> circle" -> "centre + radius".
- 1: kite CSQT with h, "ST = 2h".
- 2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`, 1280x720)
- Chip "AMC 10 Practice". Hook 96 px: "Think It's **24/5**?" (24/5 in red #ef4343, as Tex `\tfrac{24}{5}` or "24/5" text). No other words.
- Figure big on the right: x-axis with A and B dots, green circle omega, Q above with the two purple tangents to S and T,
  ST in orange with a big "?". No centre label, no 48/5, no choice row, no captions.
