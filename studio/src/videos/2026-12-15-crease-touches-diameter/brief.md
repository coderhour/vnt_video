# Build brief: 2026-12-15-crease-touches-diameter

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-120` (difficulty 5). Answer **√66** (choice B,
index 1). Variant (radius 4, AP = 1) answer **√39**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. Figure on the LEFT, equations on the RIGHT
(x ≥ 1000).

Near-twins (same topic, not the same problem): `2026-12-01-corners-meet-crease` (crease length in a rectangle) and
`2026-12-15-folded-disk-three-layers` (same batch, folded disk, area). Keep visuals different: no rectangle, no
three-layer lens shading (the disk video also reflects circles, so use a different palette for the mirror circle: purple
`#7b61ff` outline + pale purple flap, no overlapping-lens fills); our hero visual is the **mirror circle** and the **rhombus**.

Bank prompt (verbatim on the question card): "A paper disk has center \(O\) and radius \(5\). \(\overline{AB}\) is a
diameter, and \(P\) is the point on \(\overline{AB}\) with \(AP=2\). The disk is folded along a straight crease, and the
folded part of its edge just touches \(\overline{AB}\) at \(P\) and nowhere else. How long is the crease?"
Choices (in this order): A \(\sqrt{34}\), B \(\sqrt{66}\), C \(2\sqrt{17}\), D \(\sqrt{71}\), E \(5\sqrt{3}\).

Hook pattern: **surprise claim** ("Olive's folded edge touches one dot, and that alone locks in the crease length.").
True (the crease is determined up to a mirror fold with the same length), no size claim, no method named, no choice ruled
out. Olive is only in the hook (the bank prompt names nobody).

## Global rules
- **Full question card AND the answer-choice row on screen by ~8 s**: put both up at question L1 ("Hi, I'm Vantee."),
  then highlight phrases as they're read. Choice chips lettered A–E (the puzzle's A is a point, but narration always says
  "Choice A" so it's unambiguous); style point labels A, B, O, P, O′ in italic text, not chip style.
- Never show √66, 66, a ✓ on B, or "8.12" before sol1-crease L8 ("100 − 34" first appears, uncomputed, on sol1-crease L6). Before the pause (intro → try1) never show
  O′, the mirror circle, 3 (= OP), √34, a perpendicular bisector, or a right-angle mark.
- Never show the variant's answer √39, 39, or "64 − 25" before variant-answer L4 (64 − 25 appears on L4, √39 on L5).
  The variant/try2 cards show only the variant question (no choices).
- Shown == said: each line's numbers are listed below; nothing else new appears. Every spoken result stays on screen ≥ 2 s.
- No chained false equations: write `OO′² = 9 + 25` and `= 34` as separate rows, never `3²+5²=34=√34`.
- Fractions with `\dfrac` (never `\tfrac`), math ≥ 48 px, KaTeX rows ≥ 56 px, row ends before x ≈ 1880.
- Answer reveals (sol1-crease L8, variant-answer L5) get the one strong motion beat + chime at the end of the line.
- Traps in error red `#ef4343`; correct answer success `#21c45d`; mirror circle and O′ in secondary `#7b61ff`; crease in
  primary `#0cc281` (thick dashed while it's a fold line, solid once measured).

## Figure geometry (math units; 1 unit = 60 px, O at screen (620, 520), screen = (620 + 60x, 520 − 60y))
Disk radius 5 → 300 px. A (320, 520), B (920, 520), O (620, 520). Paper fill white with a soft shadow, edge #333.

**TO SCALE (all scenes after the pause):** P = (−3, 0) → (440, 520). O′ = (−3, 5) → (440, 220).
Crease ends X ≈ (321.0, 495.4) and Y ≈ (739.0, 244.6); midpoint M = (530, 370). Crease length = √66 ≈ 8.12 units = 487 px.
The flap = the cap of the disk on O′'s side of the crease (above-left of XY), reflected across XY: it lies inside the disk,
bounded by XY and the arc of the mirror circle (center O′, r 300 px) that passes through P. Draw the cut-off cap as a
faint dashed outline ("where the paper was"), and the flap as a pale purple sheet.
Note: X sits 25 px ABOVE A, not on A. Put A's label below-left of A (≈ (290, 555)) and X's dot clearly separate, so
nobody reads "the crease starts at A".

**OFF SCALE (intro, question, asked, try1 ONLY):** draw P at (−1.5, 0) → (530, 520) (still labelled AP = 2), flap from
the consistent fold with crease ends ≈ (329.9, 443.5) and (820.1, 296.5). verify.py checks this drawing: measured with the
radius or diameter the crease reads ≈ 8.53 (nearest D), with AP = 2 ≈ 4.9 (nearest A), with PB = 8 ≈ 10.5 (nearest E), so
no ruler lands nearest the answer. Labels before the pause: "5" on the radius OB, "2" under AP, "crease ?" next to the
crease. At sol1-mirror L1 ("Welcome back!") crossfade (0.5 s) to the to-scale figure; don't tween P along AB (that would
animate through invalid folds).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the off-scale figure, big (scale 1), folded flap shown, P marked with a pulsing dot where the flap's edge touches
AB. Small "Olive" tag near the flap is optional. On "touches one dot" pulse P; on "crease length" a "?" pops beside the
crease. Numbers: none.

### question, 6 lines
L1: figure shifts left/scale 0.8; the full prompt card (right, x 1000–1880) and the five choice chips (bottom row,
y ≈ 800) appear together. L2: highlight "center O" / "radius 5"; label 5 on OB. L3: highlight "diameter AB", "AP = 2";
label 2 under AP. L4: highlight "folded…just touches AB at P and nowhere else"; the flap does a quick fold-down
animation (open → folded) on the off-scale figure. L5: chips A and B light as read (√34, √66). L6: C, D, E light as read
(2√17, √71, 5√3).

### asked, 1 line
"What we know" panel: radius 5 · AP = 2 · the folded edge meets AB only at P · goal: crease length (crease glows green).
Numbers: 5, 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure + choice chips still visible, calm.

### sol1-mirror (chapter "Solution 1: fold the circle"), 2 lines
Crossfade to the TO-SCALE figure. L1: the flap "unfolds" a little and refolds; then the flap's arc extends (dashed
purple) into the FULL mirror circle, center O′, radius 5 (label 5 on one radius). L2: O′ dot appears at (440, 220) with
label "O′"; a thin dotted line O–O′ with a small mirror icon at the crease (the crease halfway, not labelled yet).
Numbers: 5.

### sol1-center, 3 lines
L1: radius O′P drawn vertical (purple), right-angle mark at P, label 5 on it. Numbers: 5.
L2: segment OP highlighted, label "5 − 2 = 3" then "3"; triangle O-P-O′ shaded light, right-angle mark at P. Numbers: 5, 2, 3.
L3: rows `OO′² = 9 + 25`, `= 34`, then `OO′ = √34` (label √34 on OO′). Numbers: 9, 25, 34, √34.

### sol1-crease, 8 lines
L1: the crease XY turns solid green; OO′ drawn solid; the crease visibly passes through M at a right angle to OO′
(right-angle mark at M, tick marks showing OM = MO′). Equation: "crease ⟂ OO′ and cuts it in half". Numbers: none.
L2: OM labelled `\dfrac{\sqrt{34}}{2}`. Numbers: √34, 2.
L3: radius OY drawn (green-grey), label 5. Numbers: 5.
L4: right triangle O-M-Y shaded, right-angle mark at M; MY labelled "half crease". Numbers: none.
L5: row `(\text{half})^2 = 25 - \dfrac{34}{4}`. Numbers: 25, 34, 4.
L6: row `\text{crease}^2 = 4 \times (\text{half})^2`, then row `= 100 - 34`. Numbers: 4, 100, 34. (Don't compute it.)
L7: row `\text{crease} = \sqrt{\;?\;}` with the "?" pulsing. No 66.
L8 (REVEAL): `= \sqrt{66}` in success green, the whole crease glows, chip B gets ✓. Hold ≥ 2 s.

### sol2 (chapter "Solution 2: the hidden rhombus"), 9 lines
Same to-scale figure, mirror circle fully drawn (purple) and original circle (dark).
L1: the crease ends X and Y flash (two dots stay put while a ghost flap folds/unfolds). L2: OX, OY (dark) and O′X, O′Y
(purple) each labelled 5. Numbers: 5.
L3: the rhombus O-X-O′-Y fills pale purple; "rhombus" label. Numbers: 5.
L4: both diagonals OO′ and XY drawn, right-angle mark at M, tick marks for the halves. L5: row
`\left(\dfrac{d_1}{2}\right)^2 + \left(\dfrac{d_2}{2}\right)^2 = 5^2 = 25`. Numbers: 5, 25.
L6: row `d_1^2 + d_2^2 = 100`. Numbers: 4 (as "× 4" arrow), 100.
L7: OO′ labelled √34; row `\text{crease}^2 = 100 - 34`. Numbers: √34, 100, 34.
L8: `= 66`, `\text{crease} = \sqrt{66}` (green). Numbers: 66, √66.
L9: card "Two same-size circles cross → look for the rhombus". Numbers: none.

### traps (chapter "Common traps"), 6 lines
Small figure left, trap cards right (red header with the choice value).
L1: Choice A √34: OO′ glows red, the crease glows green crossing it. Numbers: √34.
L2: Choice D √71: card `OP = 2 ✗` → `OP = 3 ✓`; AP = 2 and OP = 3 highlighted on AB. Numbers: √71, 2, 3. (No 29 or
100 − 29 on screen: they are not spoken; verify.py checks them.)
L3: Choice E 5√3: a red ghost crease halfway between O and the edge (tick marks on the two equal halves of a radius,
no number label). Numbers: 5√3.
L4: a mini animation: an edge point folds exactly onto O (the ghost fold). Caption "edge onto O, not touching at P".
Numbers: none.
L5: Choice C 2√17: row `2\sqrt{17} = \sqrt{68}`, a tiny bar showing √68 just past √66. Numbers: 2√17, √68.
L6: chip `8` (red ✗) beside `\dfrac{34}{4}` (green ✓) in the half-crease row: "used 8 instead of 34/4". Numbers: 8, 34, 4.

### variant (chapter "Your turn: a variant"), 2 lines
New disk, radius 4 (unit stays 60 px → 240 px), center (620, 520), A (380, 520), B (860, 520).
Pre-pause (variant + try2) figure is OFF scale: P drawn at (−2, 0) → (500, 520), labelled AP = 1, NO flap,
just a dashed "crease ?" chord from (393.0, 442.0) to (806.6, 369.1): length 420 px = 7 units on the 240 px circle, far
from √39 ≈ 6.24 units = 375 px; both ends on the circle, chord above AB and not parallel to it).
L1: labels 4 (radius) and 1 (AP). Numbers: 4, 1. L2: "touches AB only at P · crease?" Numbers: none.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card only.

### variant-answer, 5 lines
Crossfade to the to-scale variant figure: P (440, 520), O′ = (−3, 4) → (440, 280).
L1: `OP = 4 − 1 = 3`, O′ appears 4 above P. Numbers: 4, 1, 3. L2: `OO′² = 9 + 16`, `= 25`, `OO′ = 5`. Numbers: 9, 16, 25, 5.
L3: rhombus filled, row `\text{crease}^2 = 4 \times 16 - 25`. Numbers: 4, 16, 25. L4: `= 64 - 25`, `\text{crease} = \sqrt{\;?\;}`.
Numbers: 64, 25. L5 (REVEAL): `\sqrt{39}` in green + chime. Hold ≥ 2 s.

### recap (chapter "Recap"), 3 lines
L1: the to-scale main figure with the flap, the mirror circle traced once; card "A fold is a mirror: the folded edge lies on
a same-size circle." L2: OO′ with the crease as its perpendicular bisector; card "crease = perpendicular bisector of OO′".
L3: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next fold!" />`.

## Thumbnail (`Thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): **"Touches Only Here?"** with an arrow to P. Figure: the folded disk with the flap
touching AB at P (use the OFF-SCALE pre-pause drawing), crease green with a "?" beside it. No numbers that answer, no
choices, no captions.

## Title + thumb pairs (picked #1)
1. "Paper Disk Fold: How Long Is the Crease? | AMC 10 Geometry" + "Touches Only Here?" (too close to
   2026-12-01-corners-meet-crease's "How Long Is the Crease on a 16×12 Sheet?").
2. "Fold a Paper Disk to Touch One Point | AMC 10 Geometry" + "Touches Only Here?" ← picked: "paper disk", "fold"
   are what a parent types, distinct from the older crease title; runner-up #1.
3. "Fold a Circle onto Its Diameter: Crease? | AMC 10 Geometry" + "Just One Touch?" (says "onto", invites trap E).
4. "Folded Edge Touches the Diameter: Crease? | AMC 10 Geometry" + "Fold It Here?"
5. "A Radius-5 Disk, One Crease: How Long? | AMC 10 Geometry" + "Touch at P?"
