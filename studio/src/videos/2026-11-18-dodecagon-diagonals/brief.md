# Builder brief: 2026-11-18-dodecagon-diagonals

Question `amc_practice_amc8_geometry_template:c1-125` (difficulty 5). Answer **B = 60°**. Variant answer **72°** (regular 10-gon ABCDEFGHIJ, diagonals AE and BH).
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). **50 lines.** Hook pattern: **trap-first** (75° = angle at B).

Prompt (bank): "ABCDEFGHIJKL is a regular polygon with 12 sides. Diagonals AE and BH cross at P. What is the measure of angle APB?"
Choices (letters fixed): A 45°, B 60°, C 75°, D 90°, E 105°. Bank choice_notes cover A, C, E; D (90°) is our "what you'd get if" story.

Global rules
- Never show 60 before `sol1-p` L1 (no running readout sweeping through 45/60/75/90/105). Never show 72, 54, 36 or 18 before `variant-sol`.
- Angles always with a degree sign on screen (45°, 30°…). Write "angle APB" as `\angle APB`; no other notation (no arc notation, no "m∠").
- Colors: angle at A (BAE) primary `#0cc281`; angle at B (ABP) secondary `#7b61ff`; angle at P amber `#f5a524`; center O and radii dark grey `#333333` dashed;
  the "sides looked across" highlight = thick primary/secondary stroke on those polygon sides; traps red `#ef4343` (red border + ✗, strike whole row incl. result).
- Math ≥ 48 px (`\dfrac`), stage above y ≈ 860, figure left (x 110–850), equation rows on the right panel (x 940–1880), one idea per row.

## The figure (bank SVG, scaled ×3; it is an exact regular 12-gon)
Screen center O = (480, 450), radius 330. Vertex k at angle 105° − 30°·k (screen coords, y down), labels at radius 372 (48 px):
| | vertex | label |
|---|---|---|
| A | (394.6, 768.8) | (383.7, 809.3) |
| B | (565.4, 768.8) | (576.3, 809.3) |
| C | (713.3, 683.3) | (743.0, 713.0) |
| D | (798.8, 535.4) | (839.3, 546.3) |
| E | (798.8, 364.6) | (839.3, 353.7) |
| F | (713.3, 216.7) | (743.0, 187.0) |
| G | (565.4, 131.2) | (576.3, 90.7) |
| H | (394.6, 131.2) | (383.7, 90.7) |
| I | (246.7, 216.7) | (217.0, 187.0) |
| J | (161.2, 364.6) | (120.7, 353.7) |
| K | (161.2, 535.4) | (120.7, 546.3) |
| L | (246.7, 683.3) | (217.0, 713.0) |
P = (529.3, 634.0) (label just left-below, e.g. (500, 680), clear of both diagonals). O label "O" just left of the center, (452, 440).
Diagonals AE and BH. True facts the drawing shows (verify.py checks): BH passes exactly through O (it's a diameter); AE and BH are NOT perpendicular
(they cross at 60°). Don't draw a circle until `sol1` L0. AB is the bottom side, horizontal.

## intro (1 line, 13 words), chapter "The question"; figure on screen from frame 0
- L0: figure self-draws fast (≤ 0.6 s) with diagonals. On "Seventy-five degrees sits right at corner B": purple angle arc at B (between BA and BH) with red chip "75°".
  On "asks about P": amber arc at P (angle APB, inside triangle ABP) with a big "?"; the 75° chip dims/strikes. No other numbers.

## question (5 lines)
- L0: question card (right panel): small "AMC 8-style" tag, full prompt text, choices row A–E (45°, 60°, 75°, 90°, 105°), all up by ~1 s into L0
  (full question on screen by ~8 s). Labels A…L pulse in order around the polygon on "all the way to L". Number shown: 12 (in the prompt text).
- L1: Mark-sweep "Diagonals AE and BH cross at P" — AE and BH glow in turn, P dot pops; then "angle APB" — amber arc + "?".
- L2: choices A, B, C highlight in time with the words (45°, 60°, 75°). L3: D, E (90°, 105°). No choice singled out.
- L4: "Hi, I'm Vantee." (name line; no extra visual).

## asked (2 lines)
- L0: equal-tick marks on all 12 sides, small arcs at all 12 corners (same color); chip "12 equal sides, 12 equal corners".
- L1: triangle ABP shaded light amber; goal chip `\angle APB = ?`; row `\angle A + \angle B + \angle P = 180^\circ`.
Numbers: L0 12, 12; L1 180.

## try1 (pause, hold 5): `<Countdown seconds={5}>`, question card + figure visible.

## sol1, chapter "Solution 1: use the center"
- L0: the circumscribed circle draws through all 12 corners (dashed grey), O dot + label.
- L1: dashed radii OA and OB; a 30° arc at O between them; row `\dfrac{360^\circ}{12} = 30^\circ` ("per side at O").
- L2: walk B→C→D→E→F→G→H highlighting the six sides one by one with a 1…6 counter, then the other way B→A→L→K→J→I→H (1…6). Step side by side, no smooth sweep.
- L3: row `6 \times 30^\circ = 180^\circ`; BH glows and O pulses ON the line ("straight through the center").
Numbers: L1 360, 12, 30; L2 6; L3 6, 30, 180.

## sol1-b
- L0: triangle AOB shaded light purple, equal ticks on OA and OB, chip "radii".
- L1: 30° at O; rows `180^\circ - 30^\circ = 150^\circ`.
- L2: row `150^\circ \div 2 = 75^\circ`; 75° arcs at A (between AB and AO) and at B (between BA and BO). Then: P highlighted on segment BO,
  the arc at B relabelled `\angle ABP = 75^\circ` (purple, stays for the rest of the solution).
Numbers: L1 30, 180, 150; L2 75 (×2, each base angle), 75.

## sol1-a
- L0: dashed radius OE; walk A→B→C→D→E (counter 1…4); arc at O between OA and OE; row `4 \times 30^\circ = 120^\circ`.
- L1: triangle AOE shaded light green, equal ticks on OA, OE; row `180^\circ - 120^\circ = 60^\circ`.
- L2: row `60^\circ \div 2 = 30^\circ`; 30° arcs at A (between AE and AO) and at E.
- L3: at A, the 75° arc (BA to AO) and the 30° arc (EA to AO) side by side; row `75^\circ - 30^\circ`.
  (From A, the ray AE lies between AB and AO, so BAE = BAO − EAO.)
- L4: row completes `75^\circ - 30^\circ = 45^\circ`; green arc at A between AB and AE labelled `\angle BAE = 45^\circ` (stays).
Numbers: L0 4, 30, 120; L1 180, 120, 60; L2 30; L3 75, 30; L4 45.

## sol1-p
- L0: triangle ABP highlighted, its A arc 45° (green) and B arc 75° (purple); row `180^\circ - 45^\circ - 75^\circ`.
- L1: row completes `= 60^\circ` on "sixty"; amber arc at P labelled 60°; Answer badge **B · 60°**, choice B green, chime at END of line. Strong motion beat.
Numbers: L0 180, 45, 75; L1 60, B.

## sol2, chapter "Solution 2: fifteen per side"
Clean figure (polygon + both diagonals, circle faint, O shown).
- L0: triangles AOB and AOL (L-O-A, its mirror copy) flash purple; 75° arcs at A on both sides of AO (BA–AO and AO–AL); row `75^\circ + 75^\circ`.
- L1: row `= 150^\circ` (the whole corner LAB); then 9 thin lines from A to C, D, …, K fan in one by one, splitting the corner into 10 slices;
  each slice's far side (BC, CD, …, KL) lights as its slice appears, counter 1…10.
- L2: row `150^\circ \div 10 = 15^\circ`; every slice gets a tiny "15°".
- L3: check rows `5 \times 15^\circ = 75^\circ` (slices from AB to AO, i.e. to AG; the five far sides BC…FG lit) and `2 \times 15^\circ = 30^\circ` (slices AE to AG; sides EF, FG lit).
Numbers: L0 75, 75; L1 150, 10; L2 150, 10, 15; L3 5, 15, 75, 2, 15, 30.

## sol2-count
- L0: from A, green angle BAE; sides BC, CD, DE thick green with 1, 2, 3; row `3 \times 15^\circ = 45^\circ`.
- L1: from B, purple angle ABH; sides AL, LK, KJ, JI, IH thick purple with 1…5 (walk A→L→K→J→I→H); row `5 \times 15^\circ = 75^\circ`.
Numbers: L0 3, 15, 45; L1 5, 15, 75.

## sol2-cross
- L0: chip `\angle APB = 60^\circ` ✓ ("sixty again"; no other row), then fade; triangle BPE shaded (B, P, E; segment BE drawn).
- L1: at E, angle BEA (between EB and EA) labelled 15° with side AB thick (1 side); at B, angle EBH (between BE and BH) labelled 45° with sides EF, FG, GH thick (3 sides).
- L2: the outside angle at P: angle APB (between PA and PB; PA is EP extended past P) in amber; row `15^\circ + 45^\circ = 60^\circ`.
- L3: the two arcs the crossing faces lit at once: side AB (1) and E→F→G→H (3); row `(1 + 3) \times 15^\circ = 60^\circ`.
- L4: card "Pick it when the polygon is regular: count sides" (mini figure).
Numbers: L0 60; L1 15, 45; L2 15, 45, 60; L3 1, 3, 4 (say "four sides": show `1 + 3 = 4`), 15, 60.

## traps, chapter "Common traps". One red-bordered card per choice, mini figure with the relevant angle; strike the whole wrong row.
- L0: **A 45°**: green arc at A only, `\angle BAE = 45^\circ`, tag "angle at A, not P", ✗.
- L1: **C 75°**: purple arc at B only, `\angle ABP = 75^\circ`, tag "wrong corner", ✗.
- L2: **D 90°**: mini figure with a right-angle square at P (dashed, red) next to the true crossing; row `\angle APB = 90^\circ` struck, tag "guess, not true".
- L3: **E 105°**: row `180^\circ - 75^\circ = 105^\circ` struck (whole row), with a missing "− 45°" shown as a red gap/arrow "forgot A".
Numbers: L0 45; L1 75; L2 90; L3 105, 180, 75, 45.

## variant, chapter "Your turn: ten sides"
Variant figure: regular 10-gon, same center (480, 450), radius 330, vertex k at angle 108° − 36°·k (AB horizontal at the bottom):
A (378.0, 763.8), B (582.0, 763.8), C (747.0, 644.0), D (810.0, 450.0), E (747.0, 256.0), F (582.0, 136.2), G (378.0, 136.2),
H (213.0, 256.0), I (150.0, 450.0), J (213.0, 644.0). Labels at radius 372: A (365, 804), B (595, 804), C (781, 669), D (852, 450), E (781, 231),
F (595, 96), G (365, 96), H (179, 231), I (108, 450), J (179, 669). P = (480.0, 623.5).
- L0: figure draws, labels A…J; prompt card "Regular 10-gon". Number: 10.
- L1: diagonals AE, BH, P; amber "?" arc at APB; prompt `\angle APB = ?`. No other numbers, no choices.

## try2 (pause, hold 5): `<Countdown seconds={5}>`, variant figure + prompt visible.

## variant-sol
- L0: circle + O, row `\dfrac{360^\circ}{10} = 36^\circ`.
- L1: row `36^\circ \div 2 = 18^\circ` with side note `(30^\circ \div 2 = 15^\circ)` in grey.
- L2: from A, sides BC, CD, DE thick green (1–3); row `3 \times 18^\circ = 54^\circ`; green arc at A.
- L3: from B, sides AJ, JI, IH thick purple (1–3); row `3 \times 18^\circ = 54^\circ`; purple arc at B.
- L4: row `180^\circ - 54^\circ - 54^\circ = 72^\circ`, answer badge **72°**, chime at END of line.
- L5: sides AB and EF, FG, GH lit; row `(1 + 3) \times 18^\circ = 72^\circ` ✓.
Numbers: L0 360, 10, 36; L1 18, 15, 30; L2 3, 18, 54; L3 3, 54; L4 180, 54, 54, 72; L5 1, 3, 4, 18, 72.

## recap, chapter "Recap"
- L0: the 12-gon with its circle, corners pulse onto the circle.
- L1: rule card: "From a corner, each side you look across adds the same angle" + chip "12 sides → 15° per side"
  (fan of 15° slices at A). Numbers: L1 12, 15.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Count the sides!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px, "75°" in red): **"Think it's 75°?"** Figure: the 12-gon big, labels A…L, diagonals AE and BH, P,
amber arc at P with a big "?". No 60, no 45/30 arcs, no choice row, no captions.

## meta.json text
- title (48 chars): `12-Gon Diagonals: It's Not 75°! | AMC 8 Geometry`
- description:
  ```
  Two diagonals cross inside a regular 12-sided polygon. What angle do they make where they meet?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on angles in a regular polygon (dodecagon diagonals), solved with the center and isosceles triangles, then by counting sides. (Level 5 of 5)
  Find the two corner angles of the small triangle, then let the angle sum finish the job.
  Then try a ten-sided polygon on your own.

  <chapter lines from tts.py>
  ```
- pinned_comment: `ABCDEFGHIJKL is a regular polygon with 12 sides. Diagonals AE and BH cross at P. What is the measure of angle APB? Comment your answer before you watch the solution!`
