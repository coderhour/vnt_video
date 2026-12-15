# Build brief: 2026-12-15-tucked-circle-chain

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-021` (difficulty 5). Answer **1/3**
(second choice, index 1). Variant (circle F touches A, E and the big circle, F is not D) answer **2/11**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line; a reworded line's `captions` key must be moved to the new text). `caption_digits` is on, and `captions` overrides every fraction/equation line (fractions as `1/3`,
minus as `−`). Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the
1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (publish spacing, keep visuals different):** `2026-11-30-arbelos-tangent-circle` (same methods: coordinates +
subtract the distance equations, Descartes' bends; that video draws semicircles on a line, ours is five full circles in a
disk: no semicircles, no number line, no x-axis baseline styling copied from it) and `2026-11-17-circles-in-circle` (our
circle D step is that video's small circle scaled by 1/3; there it was a right-triangle/3-4-5 picture with gray area: here
D's triangle is drawn thin and quick, no area shading, no gray fill anywhere).

Bank prompt (verbatim on the question card): "A large circle has radius \(2\). Circles \(A\) and \(B\) each have radius
\(1\) and lie inside the large circle. Circles \(A\) and \(B\) touch each other, and each touches the large circle from
inside. Circle \(D\) lies inside the large circle, outside \(A\) and \(B\), and touches \(A\), \(B\) and the large circle.
Circle \(E\) is different from \(B\), lies inside the large circle, outside \(A\) and \(D\), and touches \(A\), \(D\) and
the large circle. What is the radius of circle \(E\)?"
Choices (in this order): `\dfrac{1}{4}`, `\dfrac{1}{3}`, `\dfrac{2}{5}`, `\dfrac{1}{2}`, `\dfrac{2}{3}`.

Hook pattern: **trap-first** with the assigned name Florian: the trap is 1/2 (index 3, the bank's "sum of curvatures"
slip), NOT adjacent to the answer (index 1), so it narrows nothing. No method named, no size claim.

## LETTER COLLISION (most important rule)
The circles are named A, B, D, E and the choices would be lettered A–E. The narration NEVER says "choice A/B/…".
- The choice row shows five fraction chips **without letters** (no A–E labels anywhere).
- Reveals highlight the **1/3 chip by value** (sol1-solve L5). Trap cards name choices by value only.
- Circle letters A, B, D, E (and F in the variant) are drawn as labels inside/next to their circles, italic, in the circle's
  own color (see palette), so they read as circle names.

## TTS notes
- Lines say "touches A, D and the big circle" / "one for A": if `--check` hears the article "a", reword minimally to
  "circle A" and list the change. No line starts with a bare letter (checked).
- "s" and "r" are variables: if `--check` hears "is"/"are", reword minimally ("radius s" → "radius letter s" is NOT ok;
  prefer swapping the variable on screen and in narration together, and list it).
- "Descartes'" = day-CART. Accept any natural reading; reword only if the name is mangled.

## Global rules
- **Never show 1/3, a ✓ on the 1/3 chip, circle E drawn as a circle, "r = 1/3", "bend 3" or E's center (−1, 4/3)
  before sol1-solve L5.** Exception: sol1-solve L2 shows the factored form `(3r − 1)(r − 1) = 0` (said aloud); the roots
  are not written until L3 (r = 1) and L5 (r = 1/3).
- **Pre-pause figure (intro, question, asked, try1) is deliberately PARTIAL (off-scale rule):** draw the big circle, A, B
  and D to scale, but **do NOT draw circle E**. Mark its corner gap with a pulsing "?" chip only (no ring, no dashed
  outline). Reason (verify.py): this configuration is rigid, so any drawing of E that keeps the touches makes E ≈ 1/3 of A
  (even with A and B drawn unequal, E/A stays 0.30–0.33), and inflating E opens a visible gap. D drawn to scale is 2/3 of
  A, which is a wrong choice (D is not asked), so D may show. No radius labels on the pre-pause figure except "2" on the
  big radius and "1" on A and B (as in the prompt).
- Never show the variant's answer 2/11, "11/2" or circle F drawn as a circle before variant-answer L4 (11/2) / L6
  (2/11). The variant and try2 cards show F's gap as a "?" chip only (same reason).
- Shown == said: the numbers listed per line are the full set of new numbers for that line.
- Every spoken result stays on screen ≥ 2 s (keep equation rows stacked; dim, don't remove).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` (never `\tfrac`). One equation per row, never chained equals
  (`2x + 1 = 6r − 3` and `x = 3r − 2` are two rows).
- Answer reveals (sol1-solve L5, variant-answer L6): chime at the END of the line; the answer line gets its own beat.
- Trap cards use error red `#ef4343`; the correct radius uses success `#21c45d`.
- Full question card AND the five-chip choice row are on screen by ~8 s (card appears on question L1 "Hi, I'm Vantee.",
  chips slide in with question L2 already visible, i.e. before L5 is read; L5 then highlights each chip as it is spoken).

## Shared figure (math coordinates, y up)
Big circle O: center (0,0), radius 2. A: (−1,0) r 1. B: (1,0) r 1. D: (0, 4/3) r 2/3. E: (−1, 4/3) r 1/3.
F (variant): (−16/11, 12/11) ≈ (−1.4545, 1.0909), r 2/11 ≈ 0.1818.
Screen: scale 190 px per unit, origin at (560, 470): screen x = 560 + 190·X, screen y = 470 − 190·Y.
- O (560, 470) R 380 · A (370, 470) r 190 · B (750, 470) r 190 · D (560, 216.7) r 126.7 · E (370, 216.7) r 63.3
- F (283.6, 262.7) r 34.5 (variant scenes: zoom the figure 2× around (330, 260) so F reads).
Palette: big circle outline `#333333` 4 px, no fill; A and B pale teal fill + `#0cc281` stroke; D pale purple + `#7b61ff`;
E success-green `#21c45d` stroke, pale green fill (from its reveal on); F amber. Center dots 10 px. Equations on the right
half (x ≥ 1000).
No accidental claims: the A–B contact point is the big center O; the E-center sits exactly above the A-center and level with
the D-center (true, and only pointed out on sol1-solve L6).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the shared figure (pre-pause version: O, A, B, D, no E) big, center-left; a "?" chip pulses in the A–D–big
corner gap at (370, 217): a small pill (≈ 44×36 px, never a disc near 63 px radius, which would be a to-scale E). L1: a speech-bubble chip "Florian: 1/2" points at the "?"; on "Don't fall for it!" the chip
gets a red outline + small shake (no strike yet). Numbers: 1/2.

### question, 5 lines
Figure shrinks to the left (scale 0.8); the prompt card appears on the right on L1 ("Hi, I'm Vantee.").
- L2: highlight "radius 2", "Circles A and B each have radius 1"; labels 2 (on a big radius drawn from O to the right
  at an angle, NOT along AB) and 1 inside A and B. Numbers: 2, 1. The choice chips slide in under the card now (≤ 8 s).
- L3: highlight the "touch each other … from inside" sentence; small contact dots at O and at the two big-circle contacts
  (−2,0), (2,0).
- L4: highlight D's sentence, D pulses; then E's sentence, the "?" pulses ("E, not B": B gets a soft grey "not this one").
- L5: each chip lights as spoken: 1/4, 1/3, 2/5, 1/2, 2/3 (no letters).

### asked, 1 line
B glows: three short contact ticks where B meets A, D and the big circle. Then the "?" glows: "We want the other one".
Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + chips + pre-pause figure (no E) visible, calm.

### sol1-touch (chapter "Solution 1: coordinates"), 2 lines
- L1: two mini diagrams on the right: two circles touching outside with a center segment labeled "r₁ + r₂"; a circle
  inside a big one with the segment labeled "R − r". Numbers: none.
- L2: axes fade in through O (light grey, the figure's x-axis along AB). Points with labels: O "(0, 0)", A-center
  "(−1, 0)", B-center "(1, 0)". Numbers: 0, −1, 1.

### sol1-d, 5 lines
- L1: dashed y-axis; D's center dot on it; a label "radius s"; a vertical bracket from O to D-center labeled "2 − s".
  Numbers: 2.
- L2: thin right triangle A-center → O → D-center: legs "1" (along the axis) and "2 − s" (up), slant "1 + s". Right-angle
  mark at O. Numbers: 1, 2.
- L3: row `1 + (2 − s)² = (1 + s)²`. Numbers: 1, 2.
- L4: rows `5 − 4s = 1 + 2s` then `s = \dfrac{2}{3}` (show `s²` crossed out on both sides of the L3 row first).
  Numbers: 5, 4, 1, 2, 2/3.
- L5: D's center labeled "(0, 4/3)"; D's radius labeled 2/3. Numbers: 0, 4/3.

### sol1-e, 2 lines
- L1: a small dashed generic circle with center label "(x, y)" and radius "r": draw it **off-size and off-spot** (radius
  ≈ 0.15 units, center at math (−1.15, 1.25), i.e. NOT at (−1, 4/3); it touches nothing (gaps ≥ 0.1 unit), faint; only a placeholder) since it is an unknown placeholder; plus segment O→(x,y) labeled
  "2 − r". Row ① `x² + y² = (2 − r)²`. Numbers: 2.
- L2: segments A-center→(x,y) "1 + r" and D-center→(x,y) "2/3 + r". Rows ② `(x + 1)² + y² = (1 + r)²` and
  ③ `x² + (y − \dfrac{4}{3})² = (\dfrac{2}{3} + r)²`. Badge "3 equations". Numbers: 1, 2/3, (4/3 already shown).

### sol1-subtract, 3 lines
- L1: rows ① and ② side by side; x², y², r² terms fade (cancel strike). Numbers: none new.
- L2: row `2x + 1 = 6r − 3`, then row `x = 3r − 2`. Numbers: 2, 1, 6, 3, 3, 2.
- L3: ③ − ① → row `y = 2 − 2r`. Numbers: 2.

### sol1-solve, 6 lines
- L1: row `(3r − 2)² + (2 − 2r)² = (2 − r)²` (small, 56 px) then `3r² − 4r + 1 = 0`. Numbers: 3, 4, 1, 0.
- L2: row `(3r − 1)(r − 1) = 0`, badge "2 roots". Numbers: 3, 1, 0.
- L3: row `r = 1` → `(x, y) = (1, 0)`; B flashes (it is circle B). Numbers: 1, 0.
- L4: the placeholder dashed circle fades; nothing new written.
- L5: **reveal** `r = \dfrac{1}{3}` in green; circle E draws in at (370, 216.7) r 63.3; the 1/3 chip gets a ✓ (by value).
  Chime at end of line.
- L6: E-center label "(−1, 4/3)"; a thin dashed vertical from A-center up to E-center and a dashed horizontal from E-center
  to D-center: they form a 1 by 4/3 rectangle corner with O (the "aha", soft glow). Numbers: −1, 4/3.

### sol2 (chapter "Solution 2: Descartes' circle theorem"), 7 lines
Figure (now with E) on the left, a "bend" table on the right.
- L1: title card "Descartes' circle theorem"; definition row `bend = \dfrac{1}{radius}`. Numbers: 1.
- L2: big circle gets a tag `−\dfrac{1}{2}` (arrows on its outline curling around the others). Numbers: −1/2.
- L3: tags A `1`, D `\dfrac{3}{2}`; row `−\dfrac{1}{2} + 1 + \dfrac{3}{2} = 2`. Numbers: 1, 3/2, 2.
- L4: row `−\dfrac{1}{2} + \dfrac{3}{2} − \dfrac{3}{4} = \dfrac{1}{4}`. Numbers: −1/2, 3/2, −3/4, 1/4.
- L5: rule row `new bend = sum ± 2\sqrt{\text{pair sum}}`, then `2 ± 2\sqrt{\dfrac{1}{4}} = 2 ± 1` (do NOT write
  1/2 here: it isn't spoken). Numbers: 2, 1/4, 1.
- L6: `2 − 1 = 1` → B glows; `2 + 1 = 3` → E glows, tag `3`, radius `\dfrac{1}{3}`. Numbers: 1, 3, 1/3.
- L7: tip card "Four circles, all touching → bends". Numbers: none.

### traps (chapter "Common traps"), 4 lines
Four red cards, one per line, labelled by value only.
- L1: `1/2`: row `−\dfrac{1}{2} + 1 + \dfrac{3}{2} = 2` → flip → `\dfrac{1}{2}`; a red "± part skipped" tag. Numbers: 1/2, 2.
- L2: `2/3`: D glows with its radius 2/3; tag "wrong circle". Numbers: 2/3.
- L3: `1/4`: the pair-sum row `= \dfrac{1}{4}` with a tag "that's not a radius". Numbers: 1/4.
- L4: `2/5`: big circle greyed out; row `1 + \dfrac{3}{2} = \dfrac{5}{2}` → flip → `\dfrac{2}{5}`. Numbers: 2/5, 1, 3/2
  (5/2 shown as the step; it is the flip of 2/5, acceptable since "flipped one plus three over two" says it).

### variant (chapter "Your turn"), 2 lines
Zoom the figure 2× on the top-left (A, E, big circle). "?" chip at F's gap (283.6, 262.7) in pre-zoom coords. **Do not
draw F.** Card: "Circle F touches A, E and the big circle. F is not D. Radius of F?" Numbers: none.

### try2 (pause, hold 5)
`<Countdown seconds={5}>` with the variant card + zoomed figure.

### variant-answer, 6 lines
- L1: bend tags: big `−\dfrac{1}{2}`, A `1`, E `3`. Numbers: −1/2, 1, 3.
- L2: rows `−\dfrac{1}{2} + 1 + 3 = \dfrac{7}{2}` and `−\dfrac{1}{2} + 3 − \dfrac{3}{2} = 1`. Numbers: 7/2, −1/2, 3,
  −3/2, 1.
- L3: rows `\sqrt{1} = 1` and `\dfrac{7}{2} ± 2`. Numbers: 1, 7/2, 2.
- L4: `\dfrac{7}{2} − 2 = \dfrac{3}{2}` → D glows; `\dfrac{7}{2} + 2 = \dfrac{11}{2}`. Numbers: 2, 3/2, 11/2.
- L5: nothing new (lead-in).
- L6: **reveal** `\dfrac{2}{11}` in green; F draws in (amber) at its true spot. Chime at end.

### recap (chapter "Recap"), 2 lines
- L1: summary card: "Touching circles → center distances (outside: add, inside: subtract) → subtract the equations, the
  squares cancel." Small figure with all five circles + F.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Bye for now!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Squeeze It In?"** (no word from the title). Figure: the pre-pause figure (big,
A, B, D) large on the right, the "?" chip in E's gap glowing. Never draw E, no answer, no choices.

## Title + thumb pairs (picked #1)
1. "One More Circle in the Corner: Radius? | AMC 10 Geometry" (56) · thumb "Squeeze It In?"
2. "Five Touching Circles: The Last Radius | AMC 10 Geometry" (56) · "One Gap Left"
3. "Circles Inside a Circle: How Big Is E? | AMC 10 Geometry" (56) · "Tiny Corner Fit"
4. "Radius 2, Radius 1, Then a Corner Circle | AMC 10 Geometry" (58) · "What Fits Here?"
5. "Florian Says 1/2. What Fits the Corner? | AMC 10 Geometry" (57) · "Trust Florian?"
#1 beats #2: "one more circle in the corner" is the picture itself and reads alone in 40 chars; #2's "five" invites
counting rather than the puzzle. Query test: "AMC 10 tangent circles inside a circle" / "circle touching three circles
radius": circle + tangent + inside a circle are in the title and description line 3.
