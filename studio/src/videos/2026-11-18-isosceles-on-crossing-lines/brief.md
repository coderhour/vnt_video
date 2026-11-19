# Build brief: 2026-11-18-isosceles-on-crossing-lines

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-089` (difficulty 5). Answer **4, choice C**.
Variant (lines at 60°) answer **2** (never shown or said before `variant-answer` L4).
`narration.json` (48 lines) and `verify.py` are the contract. Don't change maths or meaning; reword only for TTS and list
every reworded line. `caption_digits` is on, and `captions` overrides lines with segment names (OP, OQ, PQ), ℓ / m and degrees.
Keep them (if you reword a line, re-key its override).
Line numbers are 1-based within each scene. Coordinates: px on the 1920×1080 frame, y down. Stage above y ≈ 860.
Hook pattern: **real-world setup** (two roads cross at a fountain; you're on one road; where can your friend stand?).
TTS says "line L" / "line M"; on screen always `\ell` and `m` (KaTeX), as in the bank figure.

Choices (letters fixed): **A 2, B 3, C 4, D 5, E 6**.
Question card text: "Lines ℓ and m cross at O at a 40° angle. Point P is on ℓ, not at O. How many points Q on line m make
triangle OPQ isosceles?"

## The core figure (bank SVG, scaled up; build once, reuse)
Bank SVG: ℓ horizontal, m rising to the right at 40°, O left of center, P to the right of O on ℓ, 40° arc between ray OP and
the upper-right ray of m. Video version (left/center stage, equations/cards on the right panel x ≈ 1300–1860):
- O = (760, 540). P = (1060, 540) (OP = 300 px). Line ℓ: (380, 540) → (1260, 540), label "ℓ" near (1240, 510).
- Line m through O at 40° (screen: up-right). Unit direction (0.7660, −0.6428). Draw from t = −1.35 → (449.8, 800.3) to
  t = 1.85 → (1185.2, 183.3), label "m" near (1205, 170). (t = signed distance from O in units of OP.)
- 40° arc at O between ray OP and the up-right ray of m (radius ≈ 70), label "40°" at ≈ (850, 505).
- The four answer points on m (only from the lines named below):
  - **Q1** (case 1, near side, OQ = OP): t = 1 → (989.8, 347.2)
  - **Q2** (case 1, across O, OQ = OP): t = −1 → (530.2, 732.8)
  - **Q3** (case 2, PQ = PO): t = 2cos40° ≈ 1.532 → (1112.1, 244.6)
  - **Q4** (case 3, QO = QP): t = 1/(2cos40°) ≈ 0.653 → (910.0, 414.1)
- Circle about O, r = 300 (case 1): y range 240–840 (fits). Circle about P, r = 300 (case 2): x 760–1360, y 240–840; it passes
  through O. Perpendicular bisector of OP (case 3): vertical line x = 910, from y ≈ 250 to y ≈ 830, with a small right-angle
  mark at (910, 540) and tick marks on the two halves of OP (750–910, 910–1060).
- Color the cases: case 1 primary green `#0cc281`, case 2 secondary violet `#7b61ff`, case 3 amber. Each Q dot takes its
  case color; the O "fake" in case 2 gets a red `#ef4343` ✗.
- Real-world dress-up for intro/question only: ℓ and m drawn as two grey roads (wide strokes, dashed center line), a small
  fountain icon at O, a "You" pin at P, a friend pin with "?" sliding along m (stepping between a few spots, NOT stopping at
  Q1–Q4 and no isosceles shading). From `question` L1 the roads fade to the clean math lines with labels.
- **Before the pause (intro → try1): no circles, no bisector, no Q dots at Q1–Q4.** The figure itself can't be measured for a
  count, so it may be to scale; just don't hint at the spots. The variant figure before `try2` likewise shows only the two
  lines, O, P and a 60° arc (no circle, no Q dots).

## Global rules
- Never show "4" as the answer, "Choice C" chip or a 4-dot tally before `total` L2. The running tally (2 → 3 → 4) builds up
  per case: "2" on case1 L3, "+1" on case2 L3, "+1" on case3 L3; the total "2 + 1 + 1 = 4" on `total` L1, answer chip
  **4 · Choice C** on `total` L2 (chime at line end; the strong motion beat).
- Variant: never show 2 / a "2 points" chip before `variant-answer` L4.

## intro (1 line) — chapter "The question"
- L1: Roads figure from frame 0: fountain at O, "You" pin at P, friend pin "?" moving along road m. No numbers.
  Question card slides in at the end of the line.

## question (5 lines)
- L1: Roads → math lines; labels ℓ, m, O; 40° arc pops. Question card sentence 1 highlighted. Numbers: 40°.
- L2: P dot + label; small "you" tag next to P. Highlight sentence 2.
- L3: "Q?" tag on line m (floating label, no dot location). Highlight sentence 3 (triangle OPQ isosceles).
- L4: Choices row: A 2, B 3, C 4, D 5, E 6. Numbers: 2, 3, 4, 5, 6.
- L5 ("Hi, I'm Vantee."): card stays; no new numbers.

## asked (2 lines)
- L1: Side chips: "OP", "OQ", "PQ" and the rule "isosceles: at least 2 sides equal". Numbers: 2, 3 (three sides: show three chips).
- L2: Line m glows along BOTH directions from O (two arrows "either side"); a red ✗ at O with "not O". Goal chip "count the Q's".

## try1 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`), question card + choices + clean figure visible.

## sol1 (2 lines) — chapter "Solution 1: draw each case"
- L1: Three case chips on the right panel: "Case 1: OQ = OP", "Case 2: PO = PQ", "Case 3: QO = QP". Number: 3.
- L2: Line m highlighted (the "target" line). No numbers.

## case1 (4 lines)
- L1: Case 1 chip active. Compass graphic at O, arm to P; equation `OQ = OP`. Number: 1 (case 1).
- L2: Green circle about O (r = 300) draws itself, sweeping from P. No numbers.
- L3: Q1 and Q2 dots pop where the circle meets m (green). Tally "2". Number: 2.
- L4: Faint green fill of triangle OPQ1, then triangle OPQ2 (the wide 140°/20°/20° one; no angle labels yet). Chip "✓ counts".

## case2 (3 lines)
- L1: Case 2 chip active; compass at P, arm to O; `PO = PQ`. Number: 2 (case 2).
- L2: Violet circle about P (r = 300) draws itself; it passes through O (pulse O). Note "a circle meets a line at most 2 times".
  Number: 2 (at most twice).
- L3: Q3 dot pops at (1112.1, 244.6); O gets a red ✗ "no triangle". Tally "+1". Numbers: 1, 2 (case 2).

## case3 (3 lines)
- L1: Case 3 chip active; `QO = QP`. Number: 3 (case 3).
- L2: Amber perpendicular bisector x = 910 draws, with midpoint ticks on OP and the right-angle mark. No numbers.
- L3: Labels "m: 40°" and "new line: 90°" (small); Q4 dot pops at (910.0, 414.1). Tally "+1". Numbers: 40°, 90°, 1.

## total (2 lines)
- L1: All four dots pulse (Q1–Q4 in their case colors, all distinct spots on m). Row `2 + 1 + 1 = 4`. Numbers: 2, 1, 1, 4.
- L2: Answer chip **4 · Choice C** (chime at line end), choices row with C ringed green. Number: 4.

## sol2 (5 lines) — chapter "Solution 2: think in angles"
Visual: the main figure smaller (left), then triangle cards on the right panel. Draw each triangle card to its true angles.
- L1: Title chip "angles". No numbers.
- L2: Up-right ray of m highlighted with the 40° arc at O. Number: 40°.
- L3: The down-left ray highlighted; its arc at O labelled with `180° − 40° = 140°`. Numbers: 180, 40, 140.
- L4: Row `\text{angles sum} = 180°`; then a row `140° + 140° > 180°`, struck in red (whole row). Numbers: 180, 140.
- L5: Triangle card 1 (Q2's triangle): angles O 140°, P 20°, Q 20°; row `180° − 140° = 40°`, `40° ÷ 2 = 20°`.
  Numbers: 140, 40, 20.

## sol2-forty (5 lines)
- L1: Triangle card 2 (Q1's): O 40°, P 70°, Q 70°; row `180° − 40° = 140°`, `140° ÷ 2 = 70°`. Numbers: 40, 140, 70.
- L2: Two cards side by side: card 3 (Q4's: O 40°, P 40°, Q 100°, twin at P) and card 4 (Q3's: O 40°, Q 40°, P 100°, twin at
  Q); the matching 40° angles marked with the same arc. Number: 40.
- L3: Row `180° − 40° − 40° = 100°` on both cards' third angle. Numbers: 180, 40, 40, 100.
- L4: All four cards in a row; their angle at P circled: 20°, 70°, 40°, 100°; chip "all different → 4 different Q".
  Numbers: 20, 70, 40, 100, 4.
- L5: "When?" chip: "proof that nothing is counted twice". No numbers.

## traps (6 lines) — chapter "Common traps"
One red trap card at a time (border `#ef4343`, ✗), choice letter + value big. Use the case figure as the visual.
- L1 (A 2): only the green circle + Q1, Q2; cases 2 and 3 greyed. Row "case 1 only: 2". Number: 2.
- L2 (B 3): figure with Q2 (across O) faded out; chip "missed the spot across O → 3"; then Q2 flashes back green with the
  wide triangle OPQ2 shaded, chip "counts too". Number: 3.
- L3 (D 5): violet circle with O drawn as an extra red dot "Q = O?"; chip "+ O → 5", then the chip is struck in red
  (whole chip, the 5 included) with "no triangle". Number: 5.
- L4 (E 6): row `3 \text{ cases} \times 2 = 6`. Numbers: 3, 2, 6.
- L5: Strike the row from L4 (whole row, result included); cases 2 and 3 each show "1 real point" (circle about P: O ✗ + Q3;
  bisector: Q4). Numbers: 2, 3 (case numbers), 1.
- L6: Habit card: "1. list each equal pair  2. find its spots  3. cross out fakes and repeats".

## variant (1 line) — chapter "Your turn: sixty degrees"
- L1: Variant card + new clean figure: O = (760, 540), P = (1060, 540), ℓ horizontal as before; m at 60°, unit direction
  (0.5, −0.866), drawn from t = −1.15 → (587.5, 838.8) to t = 1.6 → (1000.0, 124.3); 60° arc at O. No circles or dots.
  Numbers: 60°.

## try2 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`) with the variant card + figure visible.

## variant-answer (4 lines) — chapter "Sixty degrees: the answer"
- L1: Green circle about O (r = 300); dots at t = 1 → (910.0, 280.2) and t = −1 → (610.0, 799.8). Chip "case 1: 2"
  (this is case 1's count, not the answer; no total yet). Number: 2.
- L2: Triangle O P Q(near) with angles: O 60°, row `(180° − 60°) ÷ 2 = 60°`, then P 60°, Q 60°.
  Numbers: 60, 180 (no 120 on screen; it isn't said).
- L3: Equal-side ticks on all three sides ("equilateral"); violet circle about P and amber bisector (x = 910) draw and both hit
  the SAME near dot (910, 280.2); dot rings in three colors. Numbers: 3, 60, 2, 3 (case numbers).
- L4: Chip "repeats, not new spots", then answer chip **2 points** (chime at line end). Number: 2.

## recap (3 lines) — chapter "Recap"
- L1: Rule card: "Isosceles → 3 cases: OQ = OP, PO = PQ, QO = QP" with the three case colors. Number: 3.
- L2: Rule card 2: "find where each case meets the line → cross out O and repeats". Mini main figure with the 4 dots.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Grab a compass!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 8 Practice". Hook (96 px): **"Where Can Q Go?"** ("Q" in green).
- Figure: the two crossing lines big with the 40° arc, O and P labelled, and three or four question-mark pins "?" spread along m
  at NON-answer spots (e.g. t = −0.5, 0.35, 1.25; not at Q1–Q4), no circles, no bisector. No count, no choices, no captions.

## meta.json (step 7)
- **title** (67 chars): `Two Roads, One Isosceles Triangle: How Many Spots? | AMC 8 Geometry`
- **description**:
  ```
  Two lines cross at O at a 40° angle, and P sits on one of them. How many points Q on the other line make triangle OPQ isosceles?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on isosceles triangles and angles, solved by splitting into cases with a compass, then by angle sums. (Level 5 of 5)
  Vantee checks each pair of equal sides, crosses out the fake spots, and explains every wrong choice.
  Then try the variant: the same lines at 60°.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Lines ℓ and m cross at O at a 40° angle, and P is on ℓ (not at O). How many points Q on line m make triangle OPQ isosceles: 2, 3, 4, 5 or 6? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_geometry_template:c1-089"`, `"created": "2026-11-18"`, `"posts": []`, no `status`.
