# Build brief: 2026-12-15-chords-cross-at-60

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c3-008` (difficulty 5). Answer **14** (choice E,
index 4). Variant (PA = 4, PB = 6, PC = 2, angle BPD = 60°) answer **2√13** (= √52). App-first: `meta.json` has
`"mp4": "pending"` (do NOT render video.mp4). `narration.json` (60 lines) and `verify.py` are the contract: don't change
maths or meaning (reword only for TTS, list every reworded line). `caption_digits` is on. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. Figure in
the left half (x 60-980), equation rows on a right panel (x 1020-1880).

Hook pattern: trap-first (13 = half of chord CD). Sign-off: "You have got this!" (`SignOff text="You have got this!"`).
Thumb hook: **"Think It's 13?"** (title: "Two Chords Cross at 60°: Find the Radius | AMC 10 Geometry").

Bank prompt (verbatim on the question card): "In circle \(\omega\), chords \(\overline{AB}\) and \(\overline{CD}\) intersect at
a point \(P\) inside the circle such that \(PA = 6\), \(PB = 8\), \(PC = 2\), and \(\angle BPD = 60^\circ\). What is the radius
of circle \(\omega\)?" Choices A-E: 7, 11, 12, 13, 14.

## Main figure (to scale, checked in verify.py)

Math units, y up: P(0,0), A(-6,0), B(8,0), C(-1,-√3), D(12,12√3), centre O(1,7√3 ≈ 12.12), R = 14, M(1,0) midpoint of AB,
N(5.5, 5.5√3 ≈ 9.53) midpoint of CD, Q(22,0) where line O-N meets line AB.
Screen map: X = 400 + 25x, Y = 790 − 25y (25 px per unit).

| point | screen px | label side |
|---|---|---|
| P | (400, 790) | above-left of the crossing |
| A | (250, 790) | left |
| B | (600, 790) | right / below |
| C | (375, 833) | left (it's near the circle bottom; keep label ≥ 48 px and above y 860) |
| D | (700, 270) | upper right |
| O | (425, 487) | left |
| M | (425, 790) | below (only 25 px right of P: use a small bracket labelled "1" for PM) |
| N | (538, 552) | right |
| Q | (950, 790) | below (outside the circle) |

Circle: centre (425, 487), radius 350 px (spans x 75-775, y 137-837). Line AB extended dashed from B to Q (x 600 → 950).
Misleading-figure check: O is only 1 unit right of P, so it looks almost straight above P. Always show M as its own dot with
the "1" bracket and the right-angle mark at M, so nobody thinks OP ⊥ AB. The 60° arc goes between ray PB and ray PD (at P,
upper right); its vertical twin APC (lower left) is marked only in sol2 line 4.

Global rules: never show 24 (PD) before sol1-pd line 3; never show 26 / 14 as chord lengths before sol1-pd line 4 (the intro
only says "13"); never show the radius 14 before sol1-radius line 3 (no "R = 14" readout, no length label on a radius before
then; a radius drawn as "r = ?" is fine); in sol2 never show 14 before line 11; never show 2√13 before variant-answer line 4.
Each SFX chime goes at the END of the answer line (sol1-radius l3, sol2 l11, variant-answer l4).

## Scenes

**intro** (≤ 8 s). Figure on screen from frame 0: circle, chords AB and CD, labels 6, 8, 2 on PA, PB, PC, the 60° arc, a dashed
radius "r = ?". l1: big red "13?" card with a red cross landing at "It's wrong". l2: small side sketch of a chord THROUGH the
centre (half = radius, green check) vs a chord that misses the centre (half ≠ radius, red).

**question**. l1 name line. l2-l5: full question card (prompt + figure) by ~8 s; highlight AB / CD on l2, the three lengths on
l3, the 60° arc on l4; choices row 7 / 11 / 12 / 13 / 14 on l5.

**asked**. l1: the pieces PA, PB, PC glow, PD drawn dashed with "?". l2: 60° arc pulses. l3: goal pill "radius = centre to
circle", a radius from O (dot, no label value) to the circle.

**try1** pause, `<Countdown seconds={5}>`, figure still visible.

**sol1-pd** (chapter). l2: right panel row `PA · PB = PC · PD`. l3: `6 · 8 = 2 · PD` → `48 = 2 · PD` → `PD = 24`, label 24 on PD.
l4: rows `AB = 6 + 8 = 14`, `CD = 2 + 24 = 26`.

**sol1-mid**. l1: inset or on-figure: O, a perpendicular to a chord, two equal tick marks on the halves. l2: dots M and N with
labels. l3: AM = 7 bracket, PM = 1 bracket (8 − 7). l4: CN = 13 bracket, PN = 11 (24 − 13). l5: draw the perpendicular at M
(vertical line x = 1) and the perpendicular to CD at N, both through O, right-angle marks at M and N, O pops in where they meet.

**sol1-center**. l1: extend line O-N past N down to Q on the dashed extension of AB; label Q. l2: shade triangle PNQ (purple),
right-angle mark at N, 60° at P, 30° at Q. l3: PQ = 2 × 11 = 22 on the panel, label 22 under PQ. l4: MQ = 22 − 1 = 21, bracket
under MQ. l5: shade triangle OMQ (green), right angle at M, 30° at Q. l6: 30-60-90 side card: short leg x, long leg x√3,
hypotenuse 2x. l7: `21 = √3 · OM` → `OM = 21/√3` (use \dfrac). l8: `21/√3 = 7√3` (show the in-between `21√3/3`), label OM = 7√3.

**sol1-radius**. l1: draw OA, shade right triangle OMA, legs 7 (AM) and 7√3 (OM). l2: `7² + (7√3)² = 49 + 147`. l3: `= 196`,
`R = √196 = 14`, OA labelled 14, answer badge "E) 14" + chime at end of line.

**sol2** (chapter). Coordinate plane with x-axis along AB, origin at P (same 25 px scale). l2: A(−6, 0), B(8, 0) labels. l3: line
x = 1 dashed, O = (1, k). l4: angle APC = 60° marked as the vertical twin of BPD. l5: small 30-60-90 triangle at P with
hypotenuse PC = 2, legs 1 (left) and √3 (down). l6: C(−1, −√3). l7: segments OA and OC both drawn. l8: rows
`OA² = 7² + k²`, `OC² = 2² + (k + √3)²`. l9: `49 + k² = 4 + k² + 2√3k + 3` with k² cancelled (strike both), then
`49 = 7 + 2√3 k`. l10: `2√3 k = 42` → `k = 21/√3 = 7√3`. l11: `R² = 49 + 147 = 196`, `R = 14` + chime. l12: D greyed out /
crossed off: "never needed PD"; A, B, C glow.

**traps** (chapter). l1-l2: chord CD (26) vs diameter card: `2R ≥ 26 → R ≥ 13`, a line at 13 on a number strip.
Trap cards (each red, with its source sum): A) 7 = 14 ÷ 2 = AM (l3); B) 11 = 24 − 13 = PN (l4); C) 12 = 24 ÷ 2, PD as a
"diameter", with P shown inside the circle (l5); D) 13 = 26 ÷ 2 (l6); l7: O jumps to N (red ghost) vs the real O above M: x = 5.5
vs x = 1, red cross. 7, 11, 12 fall below the 13 line on the strip.

**variant** (chapter). Figure: P(0,0), A(−4,0), B(6,0), C(−1,−√3), D(6,6√3), O(1,3√3), R = 2√13 ≈ 7.21, M(1,0), N(2.5, 2.5√3),
Q(10,0). Screen map X = 400 + 40x, Y = 760 − 40y (circle spans y ~ 263-841, Q at x 800). l1-l2: labels 4, 6, 2, 60°,
"r = ?". Do not draw O, M, N, Q yet.

**try2** pause, `<Countdown seconds={5}>`.

**variant-answer** (chapter). l1: `4 · 6 = 2 · PD`, `PD = 12`. l2: AM = 5, PM = 1, CN = 7, PN = 5 (brackets). l3: PQ = 10,
MQ = 9, `OM = 9/√3 = 3√3`. l4: `R² = 25 + 27 = 52`, `R = √52 = 2√13` + chime.

**recap** (chapter). l1: main figure with both perpendiculars through M and N meeting at O (green). l2: three-step row
"two perpendiculars → centre → Pythagoras". l3: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb

`ThumbFrame`, chip "AMC 10 Practice", hook "Think It's **13**?" (13 in red, 96 px). Figure: big circle with chords AB and CD
crossing at P (main-figure shape), labels 6, 8, 2 and the 60° arc, a dashed radius "r = ?". No 24, no 14, no O/M/N/Q
construction, no choices, no captions. Check at scale 0.25.
