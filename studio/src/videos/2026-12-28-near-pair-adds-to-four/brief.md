# Build brief: 2026-12-28-near-pair-adds-to-four

Question `amc_practice_amc10_geometry_template:c1-672` (AMC 10, level 4). Answer **B = 4 + 4√2** (index 1). Variant (PC = 13, PB = 4√2) answer **PA = 5** (PD = 9√2).
Parent: `2026-12-25-square-rim-two-sums` (reuse its Composition.tsx structure and helpers).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): Square \(ABCD\) is inscribed in a circle. Point \(P\) is on the short arc \(AB\), and \(PA + PB = 4\), as shown. What is \(PC + PD\)?
Choices: A \(2 + 2\sqrt{2}\), **B \(4 + 4\sqrt{2}\)**, C \(6 + 4\sqrt{2}\), D \(8 + 4\sqrt{2}\), E \(8 + 8\sqrt{2}\).
Core: PD = PB + √2·PA and PC = PA + √2·PB (quarter turn, or Ptolemy); add them.

## What differs from the parent (check for leftovers)
- P is on the TOP arc (A to B), not the bottom one. PA, PB are the SHORT lengths; PC, PD are the LONG ones.
- The short sum is given (4), the long sum is asked: no division and no "multiply by √2 − 1" step. No 12 anywhere.
- First turn: triangle PAD around **A** (D lands on B, line B–P–Q). Second: triangle PBC around **B** (C lands on A). Ptolemy shapes: APBD, then APBC.
- The hook is a guess ("more than eight, or less?"), answered in sol1-add L4. No lamps or pond.
- All five choices, all trap stories, the quick check (P slides to A) and the variant (works backwards from a long length) are new.

## Figure (unit circle, centre (0,0), y up; to scale, same as the bank figure)
A (−0.7071, 0.7071) top left, B (0.7071, 0.7071) top right, C (0.7071, −0.7071) bottom right, D (−0.7071, −0.7071) bottom left.
P = (cos 100°, sin 100°) = (−0.1736, 0.9848): top arc, a little nearer A. Compute points from formulas, don't type rounded values.
Q = P turned 90° COUNTERCLOCKWISE (as seen on screen) around A = (−0.9848, 1.2406). D lands on B. B, P, Q are collinear in that order.
Q2 = P turned 90° CLOCKWISE around B = (0.9848, 1.5879). C lands on A. A, P, Q2 are collinear in that order. The voice never names Q2: a dot, no label.
Variant figure: same square, P at 92.925° = (−0.0510, 0.9987), so PA : PB = 5 : 4√2 is to scale; its Q2 = (0.9987, 1.4652).

Views (screen = centre + R·(x, −y)):
- *Base* (intro, question, asked, try1, sol2-*, traps, variant, try2): R = 290, centre (450, 470).
- *Turn* (sol1-*, variant-sol): R = 240, centre (450, 560). A (280,390), B (620,390), C (620,730), D (280,730), P (408,324), Q (214,262), Q2 (686,179). Turning points never go above y ~ 169.
Equation panel x ~ 970–1880. Zoom smoothly between views.

Colours, used for lengths everywhere (figure AND equations): PA purple #7b61ff, PB amber, PC green #0cc281, PD teal/blue; square dark ink; circle grey. Traps #ef4343, correct #21c45d.
Labels >= 48 px with white halos; `\dfrac` in KaTeX. P's label goes above P outside the circle (nudge it right if it hits line BQ). Q's label left of Q.

## Not on screen too early
- Never draw the centre or a radius; no degrees printed except the right-angle marks. No decimals, no single values of PA, PB, PC, PD or the side in the main problem before sol2-check.
- No √2 (outside the choice chips) before sol1-length L1. "PD = PB + √2·PA" not before sol1-length L2; "PC = PA + √2·PB" not before L4.
- 4 + 4√2 outside the chips, and the lit B chip, not before sol1-add L3. No "more than 8" before sol1-add L4.
- The square's diagonals and the side letter t: not before sol2-rule L3.
- Turns are rigid rotations by one shared angle, never straight-line tweens of the corners.
- Variant: no √2·4√2, 8 or 5 before variant-sol says them; never show PD's value (PD may be drawn faintly or left out).

## Scenes
- **intro** (figure from frame 0: circle, square, P, all four segments): L0 PA and PB glow, "short two: 4". L1 PC and PD glow, "long two: more than 8, or less?".
- **question**: prompt card and five chips up at once on L0, square traces. L1 the top arc A→B glows, P pops. L2 PA and PB glow with "PA + PB = 4", then PC and PD with "PC + PD = ?". L3 name line, nothing new.
- **asked**: L0 short pair glows with 4, then long pair with "?". L1 "?" on a side of the square; P wiggles along the arc (segments follow) and returns.
- **try1**: countdown, figure, prompt and choices visible.
- **sol1-plan**: zoom to Turn. L0 goal "PC + PD = ?". L1 "PD = ? · PA + ? · PB", "PC = ? · PA + ? · PB".
- **sol1-turn** (fade PC): L0 triangle PAD fills light and turns 0→90° counterclockwise around A, leaving a ghost outline. THE motion beat; it runs into L1. L1 equal ticks on AD and AB, right-angle mark at A between them, D's copy lands on B. L2 Q labelled; BQ in PD's colour, matching ticks on BQ and the ghost DP.
- **sol1-straight**: L0 question mark at P on the path B–P–Q. L1 arc A→P glows; angle ADP marked at D, angle ABP at B, same arc mark. L2 "angle = ½ of its arc", "∠ADP = ∠ABP". L3 only the angle mark turns from D to B and lies exactly on ∠ABP; a ruler line sweeps B→P→Q; "no bend" check.
- **sol1-length**: L0 AP and AQ equal ticks, right-angle mark at A. L1 inset: a square of side PA cut by its diagonal, "PQ = √2 · PA". L2 line BQ splits into BP (amber) + PQ (purple, "√2·PA"); "PD = PB + √2·PA". L3 clear the first copy (keep the rule). Triangle PBC turns 90° clockwise around B, ghost left behind, right-angle mark at B, C lands on A; line A–P–Q2 sweeps. L4 "PC = PA + √2·PB", with AP purple and PQ2 amber "√2·PB".
- **sol1-add** (figure dims, rules stacked): L0 add line, left side "PC + PD". L1 right side "PA + PB" (plain ones glow), then "+ √2·PA + √2·PB". L2 "PA + PB = 4", "√2·(PA + PB) = √2 · 4". L3 "PC + PD = 4 + 4√2", chip B lights, chime at the END. Strong beat. L4 "√2 > 1, so 4√2 > 4", "4 + 4√2 > 8", "more than 8" ticked.
- **sol2-rule**: L0 title card "Ptolemy's theorem". L1–L2 a small GENERIC four-sided shape on a circle in the panel (corners at 100°, 205°, 290°, 20°), sides p, q, r, w, diagonals d₁, d₂. L1 diagonals glow, "d₁·d₂". L2 opposite pairs glow in two colours, "d₁·d₂ = p·r + q·w". L3 main figure: "t" on the square's sides, diagonal AC draws, "AC = √2·t".
- **sol2-apply**: L0 outline A→P→B→D→A bold, its diagonals PD and AB thick (AB is a side of the square but a diagonal here; BD is a side here). L1 term by term "PD·t = PB·t + PA·√2t", lighting each opposite pair: PB & DA, then AP & BD. L2 the three t's struck with `\cancel`; "PD = PB + √2·PA". L3 outline A→P→B→C→A, diagonals PC and AB; "PC·t = PA·t + PB·√2t", then "PC = PA + √2·PB". L4 "PC + PD = 4 + 4√2", chime.
- **sol2-check**: L0 P slides along the arc to A, segments follow (square drawn at a fixed size); "PA = 0", "PB = side". L1 "0 + side = 4", "side = 4", "PD = side = 4". L2 "PC = diagonal = 4√2", "PC + PD = 4√2 + 4", check mark; small note "a check, not a proof: only one position". L3 P slides back; tip card "point on the circle + corners with known sides → Ptolemy".
- **traps** (figure left, one card per choice right, spoken order A, C, D, E): L0 "(4 + 4√2)/2 = 2 + 2√2". L1 P slides to the top of the circle, "PA = PB = 2", "PC = PD = 2 + 2√2", only PC stays lit. L2 PC, PD and PA lit: "(4 + 4√2) + 2 = 6 + 4√2". L3 P slides back; all four lit: "4 + (4 + 4√2) = 8 + 4√2". L4 "PA = 4, PB = 4?" in red: "(1 + √2)(4 + 4) = 8 + 8√2"; red note "4 is the SUM".
- **variant** (variant figure): card "Square ABCD is inscribed in a circle. P is on the short arc AB. PC = 13, PB = 4√2. PA = ?". L0 square + P. L1 13, 4√2, then "?" on PA.
- **try2**: countdown, figure and card visible.
- **variant-sol**: L0 "PC = PA + √2·PB"; triangle PBC turns 90° clockwise around B, C lands on A. L1 the half square at B glows (two equal sides PB, right-angle mark), "√2 · PB". L2 "13 = PA + √2 · 4√2". L3 "√2 · √2 = 2", "2 · 4 = 8". L4 "PA = 13 − 8 = 5", pill "5", chime at the end. L5 red card "13 − 4√2: missing a √2".
- **recap**: L0 small replay of the first quarter turn, B–P–Q lines up. L1 the two rules slide together into "PC + PD = (1 + √2)(PA + PB)". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 2 + 2√2: one long length with P in the middle · C 6 + 4√2: answer + one short length (2) with P in the middle · D 8 + 4√2: all four lengths, true for any P · E 8 + 8√2: PA and PB each 4 instead of together 4.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Over or Under 8?"** ("8?" red). Figure big: circle, square, P on top, PA and PB thick with a bold "4" beside them, PC and PD thick with a big "?". No corner letters except P, no choices, no √2, no answer.

## As built (differences from the plan above)
- Base view centre (450, 520) so P's label clears the chapter pill; Add view R = 125, centre (470, 672), choice chips top-left. In the Turn view A and B sit beside the square.
- Asked / try1 show a one-line question, the five choices in a column and the figure; "short two: 4" / "long two: ?" boxes sit right of the choices. Try2 shows a compact one-line variant question.
- Question scene: prompt card, choices, then "PA + PB = 4" and "PC + PD = ?" under the choices. Traps cards in the spoken order A, C, D, E (A: ÷ 2, C: + 2, D: all four, E: PA = PB = 4).
- sol1-add rows: PC + PD = PA + PB / + √2 PA + √2 PB, then PA + PB = 4, √2(PA + PB) = √2 · 4, result with the B chip and chime at the end of L3, then the "more than 8" tick.
- Q2 has a dot but no label; the variant-sol turn uses the Turn view; no PD is drawn in the variant.
