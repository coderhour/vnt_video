# Build brief: 2026-11-30-incenter-arc-midpoint

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c5-083` (difficulty 5). Answer **ID = 7√3/3**
(third choice, index 2). Variant (AB = 3, AC = 5, BC = 7, angle A = 120°) answer **ID = 7**.
App-first: `meta.json` has `"mp4": "pending"` (no full render). `narration.json` (60 lines) and `verify.py` are the
contract: don't change maths or meaning (reword only for TTS, list every reworded line). `caption_digits` is on and
`captions` overrides most lines (√, fractions, AB-style names). Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "In triangle \(ABC\), \(AB=5\), \(AC=8\) and \(BC=7\). Point \(I\) is the
center of the circle inscribed in the triangle. Ray \(AI\) meets the circle through \(A\), \(B\) and \(C\) again at
\(D\). What is \(ID\)?" Choices (this order): \(2\sqrt3\), \(\dfrac72\), \(\dfrac{7\sqrt3}{3}\), \(\dfrac{7\sqrt3}{2}\),
\(\dfrac{13\sqrt3}{3}\) (use `\dfrac`, ≥ 48 px).

Hook pattern: **trap-first** ("The tempting answer is two root three. But it measures the wrong segment!"). Figure on
screen from frame 0. On the hook line you may pulse segment AI faintly in red (it IS the trap 2√3) but show no length
label and do not mark ID.

## LETTER COLLISION (most important rule)
Points are A, B, C, D, I (plus H, M, F, y later). The narration NEVER says "choice A/B/…". Choice chips show the five
values **without letters**. Reveals highlight a chip by value. Point labels are Nunito bold dark text next to dots.

## TTS notes
- Point names spelled with spaces ("angle D B C", "segment A I"); captions map them to DBC / AI.
  If `--check` hears "a"/"be"/"see"/"eye" for A/B/C/I, reword minimally ("point I") and list the change.
- "root three" everywhere for √3; "seven root three over three" for 7√3/3. Never a decimal.
- "Call the tangent pieces from A t." may blur ("A t"). If it fails, use "Call each tangent piece from A, t." and list it.
- "thirty-sixty-ninety" shown on screen as "30-60-90".

## Global rules
- Never show 7√3/3, 7/√3, DB's length, or a ✓ before sol1-arc L8 (DB) and the ID reveal at sol1-incenter L8.
  The pre-pause scenes (intro, question, asked, try1) show only: figure, side labels 5/8/7, prompt card, choice chips.
  No H, M, F, no angle measures (the asked scene's two unlabelled equal arcs at A are fine), no 60°.
- Never show the variant's 7 (as ID), 120°, or an equilateral mark before variant-answer L2–L5 as listed.
  The variant and try2 cards show only the variant question (no choices).
- Full question card AND the choice row on screen by ~8 s (intro ~4 s; bring card + chips in by question L2).
- Shown == said. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Angles with "°".
- Answer reveals (sol1-incenter L8, sol2 L11, variant-answer L5): chime at the END of the line; one strong motion beat
  on sol1-incenter L8 only (the others: chip/badge pop).
- Trap cards use `#ef4343`; correct `#21c45d`.
- Colors: **30° angles** (half of A, DBC, DCB, and anything "thirty") = primary `#0cc281`; **y** (half of angle B) =
  secondary `#7b61ff`. Segment ID and segment DB get a thick orange/amber or success-green highlight only at the reveal;
  before that, ID is drawn as a plain dark segment with a "?" tag.

## The main figure (drawn TO SCALE, from verify.py section 6)
Circumcircle: center O = (560, 450), radius 300 (px per unit = 74.231). Do not draw O (it's never used).
- A = (353.2, 232.7) label above-left; B = (300.2, 600.0) label left; C = (819.8, 600.0) label right;
  D = (560.0, 750.0) label below (D is the lowest point of the circle); I = (448.7, 471.4) label right of I (small offset up-right, keep it off segment ID).
- Triangle ABC stroke 4 px, circle 3 px, ray A→D 4 px. Side labels: "5" left of AB, "8" up-right of AC, "7" just
  above BC near x = 640 (avoid the ray crossing BC at x = 500).
- Height foot H = (310.8, 526.5) on AB (H is near B: HB = 1 unit = 74 px). Segment CH dashed, right-angle box at H.
- M = (560.0, 600.0) midpoint of BC. Segment DM dashed, right-angle box at M.
- Incircle touch point on AB: F = (321.4, 453.1). Incircle center I, radius √3 units = 128.6 px (draw only in sol2).
  Segment IF with right-angle box at F.
- Checked not misleading: angles A, B, C = 60.0°, 81.8°, 38.2° (no right angle); AD crosses BC at (500, 600) at 68°,
  not perpendicular; D is straight below O only because BC is horizontal (true for the arc midpoint).
Figure may be scaled as a group (e.g. ×0.9 into the left half) if the right panel needs room; keep shapes. Right panel
(x ≥ 960) holds equation rows.

## Scenes
**intro** (L1): figure from frame 0 with 5/8/7. Red pulse on AI (no label). Title-ish hook text optional (no numbers but
"2√3" in red, which the line says).

**question** (L1 name line; L2 card fades in with side labels highlighted 5, 8, 7 as said; L3 highlight I dot; L4 the ray
A→D draws to D, D dot pops; "ID?" tag on segment ID; L5 choice chips, each lights as read).

**asked** L1: show the angle bisectors meeting at I faintly (three thin lines from A, B, C through I, then fade the B and C
ones); two equal arc marks at A (no degrees yet). L2: trace ray to D, then highlight segment I→D with "?".

**try1** pause card, `<Countdown seconds={5}>`, figure + question visible.

**sol1-angle** (chapter "Solution 1: chase the angles")
- L1: drop CH (dashed) with right-angle box at H.
- L2: label AH = x and HB = 5 − x along AB (small labels outside the triangle, left of AB).
- L3: right panel rows: `CH^2 = 8^2 - x^2` and `CH^2 = 7^2 - (5-x)^2`, then `64 - x^2 = 49 - (5-x)^2`.
- L4: in-between row `64 - x^2 = 49 - 25 + 10x - x^2` with both `x^2` struck (strike both), then `64 = 24 + 10x`, then
  `x = 4`.
- L5: AH label becomes "4"; highlight AC "8"; show "4 = 8 ÷ 2".
- L6: shade triangle AHC, mark 60° at A (green-ish primary), 30° at C, "30-60-90" tag. Keep 60° label at A.

**sol1-arc**
- L1: split the 60° at A into two 30° arcs (primary), along AB–AD and AD–AC.
- L2: highlight arc DC of the circle (thick primary), then the 30° at A (DAC) and draw/mark angle DBC = 30° (segment BD
  appears). Both angles "look at" arc DC: draw faint lines from A and B to D and C.
- L3: segment CD appears; mark angle DCB = 30° (and point back at DAB's 30°).
- L4: tick marks on DB and DC (equal); row `DB = DC`.
- L5: dashed DM with right-angle box at M; label BM = 7/2 (`\dfrac72`).
- L6: shade triangle DMB; 30° at B, "30-60-90", "long leg" tag on BM.
- L7: rows `DM = \dfrac{7}{2\sqrt3}` (short leg) then `DB = 2 \cdot DM`.
- L8: `DB = \dfrac{7}{\sqrt3} = \dfrac{7\sqrt3}{3}` on DB (first time this value appears).

**sol1-incenter**
- L1: segment BI draws; hide H/M clutter. "ID = DB ?" row.
- L2: two equal small arcs at B (secondary `#7b61ff`) labelled y, y (angles ABI and IBC).
- L3: angle DBI = 30° (primary, DBC) + y (secondary, CBI): show both arcs stacked; row `\angle DBI = 30^\circ + y`.
- L4: shade triangle ABI lightly; mark the outside angle DIB at I (between ID and IB).
- L5: arrows from the 30° at A and the y at B into the angle at I; row `\angle DIB = 30^\circ + y`.
- L6: both rows glow equal; triangle DBI outlined; tick marks on ID and DB; row `ID = DB`.
- L7 "So I D is…": hold.
- L8: reveal: ID highlighted success green with label `\dfrac{7\sqrt3}{3}`; the 7√3/3 chip turns green; chime at END.

**sol2** (chapter "Solution 2: whole chord minus AI")
- L1: row `ID = AD - AI`; highlight chord AD.
- L2: draw incircle (center I, r 128.6 px), touch point F on AB; tangent tick marks.
- L3: label tangent pieces: t, t at A (on AB and AC), 5 − t at B, 8 − t at C (both tangents from B and from C).
  Touch points: on AB F = (321.4, 453.1); on AC (528.2, 370.4) (3 units from A); on BC (448.7, 600.0) (2 units from B,
  directly below I).
- L4: row `(5 - t) + (8 - t) = 7`, then `t = 3`.
- L5: triangle AFI shaded; right angle at F; 30° at A; AF = 3 (long leg).
- L6: row `AI = 3 \cdot \dfrac{2}{\sqrt3} = \dfrac{6}{\sqrt3} = 2\sqrt3`.
- L7: highlight the four points A, B, D, C on the circle, quadrilateral ABDC outline.
- L8: row `AD \cdot BC = AB \cdot CD + AC \cdot BD`.
- L9: row `7 \cdot AD = 5 \cdot \dfrac{7\sqrt3}{3} + 8 \cdot \dfrac{7\sqrt3}{3} = 13 \cdot \dfrac{7\sqrt3}{3}`.
- L10: rows `AD = \dfrac{13\sqrt3}{3}` and `2\sqrt3 = \dfrac{6\sqrt3}{3}`, then `ID = \dfrac{13\sqrt3}{3} - \dfrac{6\sqrt3}{3}`.
- L11: `= \dfrac{7\sqrt3}{3}` green badge, chime at end.
- L12: small card "Pick it when: you know Ptolemy".

**traps** (chapter "Common traps"): four red trap cards, figure kept small on the left.
- L1 card "2√3": AI highlighted red on the figure, label "AI = 2√3"; ID marked "we want this".
- L2 card "13√3/3": whole chord AD highlighted red, label `AD = \dfrac{13\sqrt3}{3}`; the AI part bracketed "too long by AI".
  Line mapping: L1 = 2√3, L2 = 13√3/3, L3–L4 = 7/2, L5–L6 = 7√3/2.
- L3: card "7/2": BM highlighted red as "BM = 7/2"; L4: DB highlighted (hypotenuse) longer than BM (leg).
- L5: card "7√3/2": row `\dfrac72 \times \sqrt3 = \dfrac{7\sqrt3}{2}` struck in red, beside correct
  `\dfrac72 \div \sqrt3` (short leg DM). L6: rule chip "short leg = long leg ÷ √3".

**variant** (chapter "Your turn: a wider angle"): variant figure + card "AB = 3, AC = 5, BC = 7. Find ID." (no choices).
**try2** pause card 5 s.
Variant figure (to scale, D on TOP, A in the small cap under BC), circle O = (560, 390), r = 300 (verify.py's output
shifted up 60 px so the height foot H stays above the captions):
A = (475.2, 677.8), B = (300.2, 540.0), C = (819.8, 540.0), I = (485.8, 604.3), D = (560.0, 90.0), M = (560, 540),
height foot H = (620.9, 792.6) on line BA extended past A (AH = 5/2 units).
Labels: A below, B left, C right, I left (small; I sits close to A — offset its label left), D above.
Side labels 3 (below-left of AB), 5 (below-right of AC), 7 (above BC). Ray A→D passes through I.

**variant-answer** (chapter "Wider angle: the answer")
- L1: extend BA past A to H (dashed), drop CH (dashed) with right-angle box at H; label AH = 5/2, AC = 5.
- L2: 60° outside angle at A (between AH and AC), then 120° for angle BAC.
- L3: 60° at B (DBC) and at C (DCB); triangle DBC drawn and shaded "equilateral".
- L4: DB = 7, tick marks ID = DB.
- L5: "7!" reveal, chime at end.

**recap** (chapter "Recap"): main figure, ID, DB, DC as three equal green segments from D (tick marks).
L1 row: "Bisector from A → meets circle at D". L2: "DB = DC = DI". L3: `<SignOff start={at(scene, 2, 0.1)}
text="Now try the variant without me!" />`.

## Thumb (`Thumb` on `ThumbFrame`, 1280×720)
- Chip "AMC 10 Practice". Hook (96 px): **"Think It's 2√3?"** with "2√3" in red `#ef4343`.
- Figure: main figure big on the right: circle, triangle ABC, ray AD, dots I and D, labels 5, 8, 7, segment ID thick
  with a big "?" (no length). No answer, no choices, no captions.
- Title "Incenter Meets the Circumcircle: Find ID | AMC 10 Geometry" shares no word with the hook.

Title pick: 5 pairs considered ("2√3 Is the Wrong Segment!" / "Where Does D Land?"; "Incenter Meets the Circumcircle: Find ID"
/ "Think It's 2√3?"; "Sides 5, 7, 8 Hide a 60° Angle" / "Find ID?"; "The Bisector Hits the Circle: How Far?" / "Think It's
2√3?"; "Incenter to Circle: Not 2√3!" / "Sides 5, 7, 8"). Chosen #2: it carries the search words (incenter, circumcircle)
a parent types, while the trap lives on the thumb; the runner-up #1 put the trap in the title but lost the search words.
