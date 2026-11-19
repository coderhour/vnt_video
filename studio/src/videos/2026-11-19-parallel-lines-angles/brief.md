# Build brief: 2026-11-19-parallel-lines-angles

AMC 8 Core Formulas series, app-first (`meta.json` `"mp4": "pending"`). Read `.claude/skills/math-formula/SKILL.md` AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8. Model video for layout/code: `2026-11-12-angle-sums` (same contest, geometry,
arcs/sectors helpers in its `geo.tsx`: copy what you need into this folder, never edit `studio/src/lib/`).
No `question_id`: `meta.json` has `"contest": "AMC 8"`, `"formula": "amc8-parallel-angles"`. Badge: `AMC 8 Core Formula`.
`narration.json` (72 lines, ≈ 7 min) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and
list it). The challenge scenes (`last-answer`, `challenge`) are added later by `challenges.py`; leave room for them before
`summary` (Composition must take scenes from the timeline, not a hard-coded list).
Line numbers below are 1-based within each scene. **Maths coords are y UP**; flip for the screen. Degree signs everywhere.
All angle marks are filled sectors (radius ≈ 0.8 units, tint at ~35 % alpha + 3 px outline in the same colour) unless "arc".

## Colours (fixed for the whole video, figure AND KaTeX)
- **Sharp size `a`** (the acute angle of a crossing) = blue `C.blue` #3c83f6. **Wide size `180° − a`** = amber `C.amber` #f59f0a.
  In the formula part every one of the eight angles is one of these two. In Example 1 the 62° is blue and x amber.
- **180° and every straight line / sum** = primary green `C.primary` #0cc281.
- **F / Z / C shape highlights and the sliding copy of line m** = violet `C.violet` #7b61ff (thick 8 px stroke at ~60 % alpha).
- **Helper lines** (Example 2, pro tip 2) = violet, dashed, 3 px, with parallel arrows.
- Examples 2 and 3 and pro tip 2: each **equal pair** (a given angle and its Z copy) shares a tint from a separate set, NOT
  blue/amber/violet (those mean sharp/wide/shape for the whole video): local consts `PINK` #e8559a, `TEAL` #14b8a6, `RUST` #c2410c.
  Ex2: 22° pair pink, 38° pair teal, 33° pair rust. Ex3: 68° pair pink, 56° pair teal, final 62° base angles success green.
  Pro tip 2: 30° pair pink, 40° pair teal.
  `x` is ink until solved, then success green `C.success` #21c45d. Traps / wrong moves red `C.error` #ef4343.
- Parallel lines and the transversal: ink #333, 3 px. Parallel arrow ticks (">" on m and n, ">" chevrons ~0.35 units) whenever
  lines are parallel; NO arrows on the trap-1 tilted pair.

## Figure P: the proof / formula figure (intro, hello, says, proof, tips L1–2, Thumb, short)
m: y = 5, x −1..12. n: y = 0, x −1..12. Labels `m`, `n` (italic, 44 px) at the right ends.
Transversal at 70° to the lines: through T = (5, 5) and U = (6.82, 0); draw it from (4.09, 7.5) to (7.73, −2.5).
Scale ≈ 70 px/unit (13 × 10 units → 910 × 700 px), on the left ~55 % of the frame.
Eight sectors (directions ccw from +x, same at T and at U):
- UR [0°, 110°] amber · UL [110°, 180°] blue · LL [180°, 290°] amber · LR [290°, 360°] blue.
(verify.py: the sharp ones are 70°, the wide ones 110°.) Letter labels when spoken: `a` (blue) on blue sectors,
`180° − a` (amber) on amber ones; no numbers except in says L7–8.

## intro (frame 0 = Figure P with all eight sectors in neutral grey #c9c9c9, no labels)
- L1: on "eight angles" the eight sectors pulse once in order (T: UR, UL, LL, LR; then U), a small counter `8` ticking up top
  right. On "only TWO different sizes" they recolour (~12 frames): four blue, four amber, with a pop (scale 1.08 → 1) and a
  soft chime; big `2 sizes` chip top right. No numbers.

## hello
- L1 "Hi, I'm Vantee." (shared clip; nothing new on screen). L2 title card "Parallel Lines & Angles" (≥ 96 px) top right,
  three small chips appear one by one: `zigzags` · `triangles` · `trapezoids`.

## says (Figure P stays left; cards stack on the right, each ≥ 72 px for the maths)
- L1: everything but m and n fades to 20 %; the parallel arrows draw on m and n; pill "point the same way, never meet".
- L2: transversal redraws at full strength, label "transversal" along it; the four sectors at T glow, then the four at U.
- L3: violet F highlight: m's right ray T→(7.5, 5), the transversal from T down to U + 1.5·(0.342, −0.940) = (7.33, −1.41),
  and n's right ray U→(9.32, 0). Sectors T-LR and U-LR pulse. Card row: big **F** · "corresponding" · `=`.
- L4: violet Z highlight: m's right ray T→(7.5, 5), T→U, n's left ray U→(4.32, 0). Sectors T-LR and U-UL pulse.
  Card row: **Z** · "alternate" · `=`.
- L5: violet C highlight: m's right ray, T→U, n's right ray U→(9.32, 0). Sectors T-LR and U-UR pulse.
  Card row: **C** · "same-side" · `{\color{#3c83f6}a} + {\color{#f59f0a}(180^\circ - a)} = {\color{#0cc281}180^\circ}`.
- L6: pill under the cards "parallel lines only!" with the arrow icon (">").
- L7: labels `70°` on all four blue sectors and `110°` on all four amber ones, one crossing at a time.
- L8: row `70^\circ + 110^\circ = 180^\circ` (180° green); the line m glows green under T's UL+UR pair. Hold 0.5 s.

## proof (THE key visual — build exactly)
- L1: Figure P fresh, n and U's sectors hidden (n drawn faint, 15 %); only crossing T with its four sectors, big.
- L2: m glows green; the two top sectors UL (blue) and UR (amber) pulse; row
  `{\color{#3c83f6}\text{top-left}} + {\color{#f59f0a}\text{top-right}} = {\color{#0cc281}180^\circ}` (never print 70/110 here).
- L3: UR (the shared neighbour, amber) stays lit; UL and LR (both blue) pulse in turn; a curved double arrow links UL and LR,
  tag "opposite: equal". Row: `\text{top-left} = 180^\circ - \text{top-right} = \text{bottom-right}`.
- L4: labels `a` on the two blue sectors and `180° − a` on the two amber ones; row `a,\ 180^\circ - a`.
- L5: n comes back to full strength (no sectors at U yet: show U's four sectors as dashed empty outlines).
  A **violet copy of line m** (x −1..12, with T's four sectors, each keeping its tint but with a violet 3 px outline) lifts
  (soft shadow), then **translates by (1.82, −5)**, i.e. T moves along the transversal to U, over ~45 frames, ease in-out.
  It must not rotate at all (ghost of the original stays at m).
- L6: pill "sliding never turns it"; on "lands right on n" the copy settles exactly on n (a small thud), the dashed outlines
  at U fill in under the copy.
- L7: the four T/U pairs light up one at a time (~10 frames each) with a ✓ each; card **F: equal** ✓.
- L8: Z: T-LR → (slide) U-LR → (jump through U to the opposite sector) U-UL: draw it as a violet arrow path; U-UL and T-LR
  pulse together; card **Z: equal** ✓.
- L9: C: T-LR → (slide) U-LR → (step along n to the neighbour) U-UR; n glows green between U-LR and U-UR; card
  **C: = 180°** ✓ (180° green). Soft chime at line end.
- L10: tie-back caption "one crossing, slid down" with the copy sliding once more, ghosted. Hold 1.5 s.

## Example 1 (c1-011, to scale: no choices, no pause)
Figure E1: m y = 6, n y = 0, x 0..12; transversal (4.18, 7.55) → (9.01, −1.55), crossing m at T1 = (5, 6) and n at U1 = (8.19, 0).
Scale ≈ 75 px/unit, left half. Given: blue sector at T1 [298°, 360°] (below m, right of the transversal) label `62°`.
Unknown: amber sector at U1 [0°, 118°] (above n, right) label `x°`.
- L1: question card top right "Lines m and n are parallel. Find x." with the figure (arrows on m, n) from the line's start.
- L2: the region between the lines tints faint grey; the right side of the transversal tints faint violet; tags "between",
  "same side".
- L3: violet C highlight (m right ray from T1, T1→U1, n right ray from U1); big **C** · `= 180°`.
- L4: rows `x + 62^\circ = 180^\circ`, `x = 180^\circ - 62^\circ = 118^\circ`; x label becomes `118°` success green (chime).
- L5: a blue copy of the 62° sector slides along the transversal from T1 to U1, landing at [298°, 360°] below n; n glows green
  under the 62° copy + the 118° sector; row `62^\circ + 118^\circ = 180^\circ` ✓. Hold 1 s.

## Example 2 (c1-021) — figure deliberately OFF-SCALE (drawn angles ≠ labels, so the answer can't be measured)
Figure E2 (used from ex2 L1 through the end of ex2-solve; verify.py `OFF2`): m y = 6, n y = 0, x −0.5..9 with arrows.
A = (1, 6), P = (5.51, 3.6), Q = (3.29, 1.6), B = (5.58, 0). Path A→P→Q→B ink 4 px, points labelled (44 px).
Drawn angles: A 28°, x 70°, Q 77°, B 35° (true: 22°, 55°, 71°, 38°). Never put the real sizes in the drawing except as labels.
Angle marks: at A the sector between m's rightward ray and AP (below m), label `22°`; at P the angle APQ (opening left), label `x°`;
at Q the angle PQB (opening right), label `71°`; at B the sector between n's LEFTWARD ray and BQ (above n), label `38°`.
Scale ≈ 75 px/unit (figure 9.5 × 6 units), left ~45 %.
- ex2 L1: card on the right: "AMC 8-style · Lines m and n are parallel. A path goes A → P → Q → B. ∠ at A = 22°, ∠PQB = 71°,
  ∠ at B = 38°. What is x?" Card text appears in full on L1 with the figure; the path draws A→P→Q→B on "zigzags".
- L2: the three given labels pop in turn (22°, 71°, 38°) as they are said.
- L3: the choice row appears in full at the line's start: (A) 49 (B) 55 (C) 60 (D) 87 (E) 131.
- try2: pause card per the template (card + figure + choices still visible, `<Countdown seconds={5}>`).
- ex2-solve L1: pill "no line crosses both m and n" (AP touches only m, QB only n: flash them).
- L2: violet dashed helper p through P: y = 3.6, x −0.5..9; then helper q through Q: y = 1.6. Each draws left→right (~20 frames)
  with arrows ">" matching m and n.
- L3: chip "4 parallel lines"; all four lines' arrows pulse once.
- L4: violet Z highlight m (rightward from A) → A→P → p (leftward from P). Pink sector at A, and a pink sector at P between PA and
  p's leftward ray (the top part of x), label `22°`.
- L5: Z highlight n (leftward from B) → B→Q → q (rightward from Q). Teal sector at B and teal sector at Q between QB and q's
  rightward ray (bottom part of Q's angle), label `38°`.
- L6: the top part of Q's angle (between q rightward and QP) becomes rust; row `71^\circ - 38^\circ = 33^\circ`; label `33°`.
- L7: Z highlight q (rightward from Q) → Q→P → p (leftward from P); rust sector at P below p (bottom part of x), label `33°`.
- L8: row `x = 22^\circ + 33^\circ = 55^\circ`; x label turns `55°` success green; choice (B) ticks green (strong-ish beat, chime).
- L9: choices (C) 60 and (E) 131 turn red with mini rows `22 + 38 = 60` ("Q ignored") and `22 + 71 + 38 = 131`.
- L10: (A) red, row `71 - 22 = 49`.
- L11: (D) red, row `71 + 38 - 22 = 87`; small tag "not a Z step". Hold 1.5 s.

## Example 3 (c1-042) — figure OFF-SCALE before and after the pause (verify.py `OFF3`)
Off-scale by a different apex angle only: the drawing is still honestly isosceles (built with the same rules from a 72° apex),
so the ticks are true of it. Figure E3: m y = 4, n y = 0, x −1..9.7 with arrows. A = (0, 4), C = (4.21, 4), E = (8.7, 4) on m;
B = (1.3, 0), D = (6.24, 0) on n. Path A→B→C→D→E ink 4 px. Drawn angle at A 72°, at E ≈ 58.5° (true 44° and 62°; the drawn x
sits between choices 56 and 62 and singles out neither). Ticks: AB and AC one tick, BC and BD two, CD and CE three.
Scale ≈ 95 px/unit (10.7 × 4 units → 1020 × 380 px), top half.
Angle labels: `44°` at A (angle BAC, between AB and m rightward); `x°` at E (angle CED, between EC = m leftward and ED).
- ex3 L1: question card bottom: "Lines m and n are parallel. A path bounces A, B, C, D, E." The path draws on "bounces".
- L2: the three tick pairs flash as each equality is said; card adds "AB = AC, BC = BD, CD = CE".
- L3: `44°` at A pops; card adds "∠BAC = 44°. What is x?"
- L4: choice row in full at the line's start: (A) 44 (B) 56 (C) 62 (D) 68 (E) 118.
- try3: pause card (card, figure, choices visible, countdown 5).
- ex3-solve L1: triangle ABC tints faint pink; its two base angles at B (∠ABC) and C (∠ACB) get pink arcs, tag "equal".
- L2: rows `180^\circ - 44^\circ = 136^\circ`, `136^\circ \div 2 = 68^\circ`; both base arcs labelled `68°`.
- L3: violet Z highlight: m leftward from C → C→B → n rightward from B. A pink sector appears at B between BC and BD:
  `∠CBD = 68°`.
- L4: triangle BCD tints faint teal (ABC fades back); tag "between the equal sides: 68°" on ∠CBD (B is at the BOTTOM: never
  say or write "top angle").
- L5: rows `180^\circ - 68^\circ = 112^\circ`, `112^\circ \div 2 = 56^\circ`; teal arcs at C (∠BCD) and D (∠BDC) `56°`.
- L6: Z highlight: n leftward from D → D→C → m rightward from C; teal sector at C between CD and CE: `∠DCE = 56°`.
- L7: triangle CDE tints faint green; tag "between the equal sides: 56°" on ∠DCE.
- L8: rows `180^\circ - 56^\circ = 124^\circ`, `124^\circ \div 2 = 62^\circ`; the x label becomes `62°` success green, choice (C)
  green. **Strong motion beat** (the payoff): a shotcraft accent card / burst on "x is sixty-two", riser + chime.
- L9: the chain replays fast as three chips sliding left→right: `68° → 68°`, `56° → 56°`, `62°` with Z icons between.
- L10: (B) 56 and (D) 68 red with tag "stops along the way".
- L11: (A) 44 red with tag "no Z sends it to E"; (E) 118 red with row `180 - 62 = 118`. Hold 2 s.

## traps
- L1: Figure T: top line y = 5 (x −1..12), bottom line through U = (6.82, 0) tilted UP 8° to the right (direction (cos 8°, sin 8°),
  from (−1, −1.10) to (12, 0.73)), same transversal as Figure P. NO arrows. Big red tag "only LOOKS parallel".
- L2: blue sector at T-LR labelled `70°`; red sector at the bottom crossing between the tilted line's rightward ray and the
  downward transversal labelled `78°` (verify.py); red `≠` between them.
- L3: Figure E1 small, with `62°` and `x`; red row `x = 62^\circ` ✗.
- L4: violet C highlight on E1; row `x = 180^\circ - 62^\circ = 118^\circ` ✓.
- L5: tag "one transversal at a time".
- L6: Figure E3 small, with labels `44°` at A and `56°` at D (∠BDC); AB highlighted pink, DC teal; red `≠` with
  "different transversals".

## tips
- L1: Figure P small with the labels "sharp" on blue and "wide" on amber; row `\text{sharp} + \text{wide} = 180^\circ`.
- L2: row `\text{sharp} = \text{sharp},\ \text{wide} = \text{wide}`.
- L3: Figure B: m y = 6, n y = 0 (x −0.5..8, arrows); A = (1, 6), B = (1, 0), P = (5.24, 3.55); path A→P→B. Pink sector at A
  between m rightward and AP (`30°`), teal sector at B between n rightward and BP (`40°`); both "on the bend's side" (right).
  Bend angle APB (opening left) marked `?`.
- L4: violet dashed helper through P: y = 3.55. Pink Z copy above the helper at P (`30°`), teal Z copy below (`40°`);
  row `30^\circ + 40^\circ = 70^\circ`, the bend label becomes `70°`.

## summary (the screenshot frame: clean, readable alone)
- L1: card "Parallel lines: only 2 angle sizes" with mini Figure P (blue/amber).
- L2: rows **F** `=` · **Z** `=` · **C** `= 180°` (≥ 72 px).
- L3: pill "parallel lines only!" and pill "stuck at a bend? draw a helper parallel line".
- L4: three one-line reminders: `C: 180° − 62° = 118°` · `zigzag: 22° + 33° = 55°` · `chain of Z's: 68°, 56°, 62°`.
- L5: `<SignOff start={at(scene, 4, 0.1)} text="Happy angle hunting!" />`. Hold 2 s.

## Thumb (`Thumb` on `ThumbFrame`)
Chip `AMC 8 Formula`, hook `8 Angles, 2 Sizes`, Figure P big with the four blue and four amber sectors (letters `a` and
`180° − a` allowed; no example answers).

## Short (later, `math-short` + math-formula Short section)
Hook: "AMC eight formula! Why do parallel lines make only two angle sizes?" Proof beat = the slide of line m (proof L5–L9) re-laid
out big; use = Example 1 (118°). Do NOT reveal Example 2 or 3 answers.
