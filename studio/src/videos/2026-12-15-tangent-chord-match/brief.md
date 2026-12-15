# Build brief: 2026-12-15-tangent-chord-match

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-047` (difficulty 5). Answer **15/2** (choice D,
index 3). Variant (AC = 3, BC = 4, BD = 8, find AD) answer **6**. App-first: `meta.json` has `"mp4": "pending"` (do NOT render
video.mp4). `narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS,
list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. Figure in the left half (x 60-960), equation rows on
a right panel (x 1000-1880).

Related video: `2026-11-30-tangent-secant-cut` (same figure family: two tangents + a secant). Reuse its figure helpers if handy,
but this video never uses Q, chord AB, the centre O or midpoints.

Bank prompt (verbatim on the question card): "Lines \(PA\) and \(PB\) are tangent to a circle at \(A\) and \(B\). A line through
\(P\) meets the circle at \(C\) and \(D\), with \(C\) between \(P\) and \(D\). If \(AC=4\), \(AD=6\) and \(BC=5\), what is \(BD\)?"
Choices A-E: 10/3, 24/5, 20/3, 15/2, 45/4 (render with `\dfrac`).

Hook pattern: **real-world setup** (assigned; fits). Intro: "From outside a round pond, two sight lines just graze its edge." /
"Three ropes across it are known. How long is the fourth?" Frame 0: the figure as a pond (circle filled light blue `#e6f4fb`,
blue rim), a small eye/person icon at P (left of P, around (55, 470), not covering the label), the two sight lines PA, PB (green,
drawn as tangent lines that extend a little past A and B), the path line P-C-D (text colour, extend ~40 px past D). L1: sight lines
draw in. L2: the four "ropes" draw in as chords AC, AD, BC (brown rope-like stroke, labelled 4, 6, 5) and BD dashed red-ish
with a big "?". From the question scene on, the ropes become plain chords (same positions, normal stroke colours below).

Thumb hook (chosen with the title): **"4, 6, 5... ?"** (96 px; the "?" in red `#ef4343`). Title: "Two Tangents, Four Chords:
Find the Last | AMC 10 Geometry" (no shared word with the hook).

Sign-off: "Keep that pencil moving!" -> `<SignOff start={at(recap, 2, 0.1)} text="Keep that pencil moving!" />`.

## Global rules
- Never show 15/2 (except inside the choice row), 7.5, "BD = 15/2", a check on choice D, or "2·BD = 15" before sol1-ratio L8. sol1-ratio L8 shows
  `\dfrac{5}{BD} = \dfrac{2}{3}` then `2\cdot BD = 15`; L9 reveals `BD = \dfrac{15}{2}` (chime at END of L9, strong motion beat,
  choice D checked, the "?" on BD turns into a green "15/2").
- Pre-pause scenes (intro, question, asked, try1): no angle marks, no ratios, no shaded triangles, no "PA = PB" note.
- Never draw chord AB, the centre O or any point Q (AB crosses CD at about 85 deg in the true picture: a fake right angle).
- AD is almost parallel to PB in the true picture (0.6 deg apart) and BD almost parallel to PA in the variant (3.5 deg): never
  call them parallel, add no parallel marks.
- PA's length is never a number in this video (it is about 9.56, irrational-looking). Don't label PA, PB, PC, PD with numbers,
  except the ratio facts stated below ("PA/PD = 2/3", "PC : PD = 4 : 9").
- Variant: never show 6 as AD, "1/2" or "24" before variant-answer. variant / try2 show only the variant figure with AC = 3,
  BC = 4, BD = 8 and "AD = ?". AD = 6 appears on variant-answer L3 (chime at END of L3).
- Answer reveals (sol1-ratio L9, sol2-cross L3, variant-answer L3): chime at the END of the line.
- Labels (P, A, B, C, D) and lengths on the figure >= 48 px. Every ratio row uses `\dfrac`.
- Colours: tangents PA, PB primary `#0cc281`; secant P-C-D text colour `#333333`; the A chords (AC, AD) secondary `#7b61ff`;
  the B chords (BC, BD) orange-ish `#f59e0b` (or another distinct non-red colour); traps `#ef4343`; correct `#21c45d`.
- Tick marks: one tick on PA and one on PB only when "PB equals PA" is said (sol1-ratio L6) and after.

## Main figure (exact, from verify.py: unit 60 px, secant horizontal, P at (90, 470); drawn to scale)
Circle centre (711.1, 528.5) (not drawn, not labelled), r = 246.0 px. Circle spans x 465-957, y 282-775.
P = (90, 470), C = (472.2, 470), D = (950.0, 470), A = (635.8, 294.4), B = (593.4, 744.4).
Order around the circle: A (top), C (left, near P), B (bottom), D (right). C is between P and D.
Labels: P left (50, 490), C up-left of C (430, 445) (outside the circle, above the line), D right (975, 470) (keep within
x 960 + label; if it collides with the right panel, put it below-right (960, 520)), A above (635, 250), B below (593, 800).
Length tags (mid-chord, offset outward): AC "4" at about (520, 370); AD "6" at about (820, 365); BC "5" at about (500, 620);
BD "?" at about (800, 640). Check none overlaps a line.
True angles (for the arc marks): angle at P between PA and PD = 17.8 deg; tangent-chord angle between PA and AC at A = 29.2 deg
= angle ADC at D; on the B side, angle PBC = angle BDC = 37.6 deg. Angle APB = 46.4 deg.
Checked: no two chords that share a corner meet near 90 deg or look parallel.

## Variant figure (unit 70 px, P at (120, 420))
Circle centre (562.7, 519.2), r = 283.6 px (spans x 279-846, y 236-803). P = (120, 420), C = (297.1, 420), D = (828.4, 420),
A = (438.2, 264.5), B = (341.4, 696.5). Tags: AC "3", BC "4", BD "8", AD "?" (until variant-answer L3). Same colours.

## Scenes
**intro** (chapter "The question"): the pond hook above. No ratios, no answer.

**question**: question card (prompt + choice row) on the right panel by L1 ("Hi, I'm Vantee.") at the latest, so by ~8 s.
L2 pulse the tangents PA, PB and points A, B. L3 pulse the secant P-C-D, small "C between P and D" emphasis (C dot pulses).
L4 pulse chords AC (4), AD (6), BC (5) in turn, then BD with "?". L5 pulse the five choices in order as read.

**asked**: L1 the tangents glow green, a small dot at each touching point. L2 draw the A chords in purple then the B chords in
orange. L3 a tiny table on the right panel: "AC = 4, AD = 6, BC = 5, BD = ?" (BD row highlighted).

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question + figure stay visible.

**sol1-angle** (chapter "Solution 1: the tangent-chord angle"): L1 shade triangle P-A-C light purple, outline triangle P-D-A
(purple stroke). L2 arc mark at P (shared angle, one arc). L3 arc mark at A between PA and AC (double arc, colour X).
L4 matching double arc at D, angle ADC (between DA and DC), same colour X; row `\angle PAC = \angle ADC`.
L5 highlight arc AC of the circle (the short arc from A to C, NOT through B) thickly; small note `= \tfrac12\,\text{arc }AC` next
to each angle (keep >= 48 px or put the note as a row on the right panel: `\angle PAC = \tfrac12\,\overset{\frown}{AC} = \angle ADC`).
L6 row `\triangle PAC \sim \triangle PDA`.
Optional helper: draw the two triangles side by side, small, on the right panel (PAC and PDA pulled out, same orientation)
to make the side matching in the next scene visible.

**sol1-ratio**: L1 AC and DA flash in the same colour (matched pair). L2 PA and PD flash in a second shared colour; row
`\dfrac{AC}{AD} = \dfrac{PA}{PD}`. L3 row `\dfrac{4}{6} = \dfrac{2}{3}`, then `\dfrac{PA}{PD} = \dfrac{2}{3}`.
L4 fade the A triangles; shade triangle P-B-C light orange and outline P-D-B; arc at P, arcs at B (between PB and BC) and at D
(angle BDC). L5 row `\dfrac{BC}{BD} = \dfrac{PB}{PD}`. L6 tick marks on PA and PB, row `PB = PA`. L7 row
`\dfrac{BC}{BD} = \dfrac{2}{3}`. L8 rows `\dfrac{5}{BD} = \dfrac{2}{3}` and `2\cdot BD = 15`. L9 `BD = \dfrac{15}{2}` reveal
(see global rules).

**sol2** (chapter "Solution 2: power of a point"): clean figure (keep the chord tags, drop angle marks; BD keeps 15/2 in green).
L1 title chip "Power of a point". L2 row `PA^2 = PC \cdot PD`, highlight PA, PC, PD (brackets along the secant for PC and PD).
L3 row `\dfrac{PC}{PA} = \dfrac{PA}{PD}`. L4 shade triangle P-C-A and outline P-A-D, arc at P; brackets on PC/PA and PA/PD.
L5 chip "SAS similar", row `\dfrac{AC}{AD} = \dfrac{PC}{PA}`. L6 row extends `= \dfrac{PA}{PD}`, then a "×" row:
`\dfrac{AC}{AD}\cdot\dfrac{AC}{AD} = \dfrac{PC}{PA}\cdot\dfrac{PA}{PD}`. L7 strike PA top and bottom (`\cancel` on both PA),
row `\left(\dfrac{AC}{AD}\right)^2 = \dfrac{PC}{PD}`. L8 row `\left(\dfrac{BC}{BD}\right)^2 = \dfrac{PC}{PD}` (orange).
L9 both rows' right sides glow, row `\dfrac{BC}{BD} = \dfrac{AC}{AD}`. L10 row `\left(\dfrac23\right)^2 = \dfrac49`, then
`PC : PD = 4 : 9` with the two brackets on the secant (to scale: PC = 382 px, PD = 860 px, truly 4 : 9).
L11 small "when to pick it" card: "Know power of a point? Use Solution 2."

**sol2-cross**: L1 row `\dfrac{AC}{AD} = \dfrac{BC}{BD}`. L2 cross-multiply arrows, row `AC\cdot BD = AD\cdot BC`.
L3 `4\cdot BD = 6\cdot 5 = 30`, `BD = \dfrac{30}{4} = \dfrac{15}{2}` (chime at end). L4 outline quadrilateral A-C-B-D
(order A, C, B, D around the circle); colour opposite sides AC & BD one colour, CB & DA another. L5 rows `4 \times 7.5 = 30`
and `6 \times 5 = 30`, both green. Last line: small note "only in this tangent picture" (not a general rule for every
four-sided shape).

**traps** (chapter "Common traps"): one red trap card per choice on the right panel, the figure stays.
L1 card A: `\dfrac{BD}{BC} = \dfrac{AC}{AD} \Rightarrow BD = 5\cdot\dfrac{4}{6} = \dfrac{10}{3}` (red). L2 on the figure, AD
next to AC (AD longer), BD next to BC; note `\dfrac{10}{3} < 5` -> red cross.
L3 card B: `AC\cdot AD = BC\cdot BD \Rightarrow 24 = 5\cdot BD \Rightarrow BD = \dfrac{24}{5}` (red). L4 the right pairing:
`AC\cdot BD = AD\cdot BC` with crossing arrows (green).
L5 card C: `\dfrac{5}{20/3} = \dfrac{3}{4} \ne \dfrac{2}{3}` (red).
L6 card E: `BD = 5\cdot\left(\dfrac{6}{4}\right)^2 = \dfrac{45}{4}`, `\left(\dfrac{2}{3}\right)^2 = \dfrac49 = \dfrac{PC}{PD}` (red).
L7 `\dfrac{BC}{BD} = \dfrac{PB}{PD} = \dfrac23` (green), not `\dfrac49`.
Trap sums: 5·4/6 = 10/3; 4·6 = 24, 24/5; 5/(20/3) = 15/20 = 3/4; 5·(3/2)^2 = 5·9/4 = 45/4. (All checked in verify.py.)

**variant** (chapter "Your turn: find AD"): variant figure (coordinates above). L1 tags AC "3", BC "4", BD "8" appear as read.
L2 AD dashed with "?", card "AD = ?".

**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant figure + card stay.

**variant-answer** (chapter "Find AD: the answer"): L1 row `\dfrac{AC}{AD} = \dfrac{BC}{BD}`. L2 rows `\dfrac{4}{8} = \dfrac12`
and `\dfrac{3}{AD} = \dfrac12`. L3 `AD = 6` green, the "?" becomes "6" (chime at end). L4 rows `3\times 8 = 24`,
`6\times 4 = 24`, check marks.

**recap** (chapter "Recap"): L1 main figure small, triangles PAC / PDA shaded, row "tangent + line from P -> similar triangles".
L2 big row `\dfrac{AC}{AD} = \dfrac{BC}{BD}` (and `AC\cdot BD = AD\cdot BC` under it). L3 SignOff (see above).

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook "4, 6, 5... ?" at 96 px (the "?" red). Figure: the main figure big (circle, both tangents from P,
the secant through C and D, chords AC = 4, AD = 6, BC = 5 labelled large, BD dashed with a big red "?"). No answer, no captions,
no choice row, no chord AB.

## Title + thumb pairs considered (meta.json has the winner)
1. "Two Tangents, Four Chords: Find the Last | AMC 10 Geometry" + "4, 6, 5... ?"  <- chosen
2. "Think It's 24/5? Two Tangents Say No | AMC 10 Geometry" + "Wrong Pairs?"
3. "Three Chords Known, Find the Fourth | AMC 10 Geometry" + "Tangents Decide"
4. "Tangent Lines Hide a Ratio: Find BD | AMC 10 Geometry" + "4, 6, 5... ?"
5. "One Point, Two Tangents, a Missing Chord | AMC 10 Geometry" + "Which Length?"
Why 1 beat 2: it carries the search words a parent types (tangents, chords, AMC 10 geometry) and leaves the puzzle to the
thumb's three numbers, while 2 spends the title on a wrong choice value and needs the trap explained to make sense.
Query test: "AMC 10 tangent chord problem", "two tangents circle chord length", "AMC 10 similar triangles circle": tangents,
chords, similar triangles, AMC 10 all appear in the title or the first 3 description lines.
