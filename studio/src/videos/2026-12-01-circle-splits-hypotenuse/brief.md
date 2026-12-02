# Build brief: 2026-12-01-circle-splits-hypotenuse

App-first AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-818` (difficulty 5). Answer **30**
(choice C, index 2). Variant (hypotenuse pieces 4 and 6) answer **24**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "The circle inside a right triangle touches the hypotenuse at \(P\), splitting
it into pieces of length \(3\) and \(10\), as shown. What is the area of the triangle?"
Choices (in this order): A 15, B 26, C 30, D 39, E 60.

Hook pattern: **trap-first** with the assigned name Freya ("Freya answers fifteen in a flash. The circle inside says she's
wrong."). The trap 15 is choice A, two away from the answer (C), so it narrows nothing next to 30. No size claim, no method named.

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (question L1–L2 at the latest; the figure is on screen from frame 0).
- Never show 30, r = 2, legs 5 / 12, "169 fits", a ✓ on the 30 chip, or "3 × 10" before sol1-reveal L2.
  Never show the legs as numbers before sol1-legs L3. Pre-pause scenes (intro, question, asked, try1) show only 3, 10, 13 and
  the choices: no radius, no "r + 3", no tangent marks, no square at the corner.
- Never show the variant answer 24, "r = 2", legs 6 / 8 or "4 × 6" before variant-answer. variant / try2 show only the
  variant figure (pieces 4 and 6) and its question, no choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- **Figures are drawn OFF scale on purpose** (the bank SVG is to scale: legs 70:168 = 5:12, redraw it). Main figure: drawn
  legs 6 : 10 (vertical : horizontal), so the drawn hypotenuse pieces are 3.83 : 7.83 (not 3 : 10). verify.py checks that
  using 13, 3 or 10 as a ruler on this drawing gives an area nearest 39, 15 or 39, never 30. Keep these proportions;
  don't "fix" them. The circle IS the true incircle of the drawn triangle (tangent to all 3 sides), P its true touch point.
- Never write chained false equations. One equation per row; fractions with `\dfrac` (never `\tfrac`). Math ≥ 48 px,
  KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Squares as `r^2`, `13^2`.
- Trap cards in error red `#ef4343`; the answer in success `#21c45d`. Radius / r in secondary `#7b61ff`; tangent pieces
  in primary `#0cc281` (each equal pair gets the same tick mark: piece 3 one tick, piece 10 two ticks, r three ticks).
- Answer reveals (sol1-reveal L2, variant-answer L4): chime at the END of the line, strong motion beat.
- TTS: "r" is read as the letter; if `--check` hears "are"/"our", reword minimally ("the radius r") and list it.

## Figure (main), px
Right angle C (300, 760), top corner A (300, 448), right corner B (820, 760). Incircle center O (413, 647), radius 113 px.
Touch points: P on AB (471, 550); left leg (300, 647); bottom leg (413, 760). Right-angle mark at C (small square, 24 px).
Labels: "P" just outside the hypotenuse beside P (up-right of it); "3" outside the hypotenuse at the middle of A–P;
"10" outside at the middle of P–B. Dot at P. Scale this whole figure ×1.0 for intro/question (left half), and keep it at
the same place in solution scenes (equations on the right, x 900–1880).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the main figure big, left-center, with P, 3, 10. A red "15?" bubble from a small "Freya" name chip pops on
"fifteen", then gets a red wobble/shake on "says she's wrong" (no strike-through yet, no hint why). Numbers: 15.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): the full prompt card slides in on the right (x ≈ 900–1860, y ≈ 140) and the five choice chips
  (A 15, B 26, C 30, D 39, E 60) appear in a row under it at once, so all is on screen by ~5–8 s. Numbers: 3, 10 (card), choices.
- L2: highlight "circle inside a right triangle"; the circle glows. No new numbers.
- L3: highlight "touches the hypotenuse at P" and "3 and 10"; P pulses, pieces A–P and P–B flash in primary. Numbers: 3, 10.
- L4: highlight "area"; each chip pulses as it is said. Numbers: 15, 26, 30, 39, 60.

### asked, 2 lines
"What we know" panel on the right (prompt card shrinks above it).
- L1: the hypotenuse A–B thickens; row `3 + 10 = 13`. Numbers: 3, 10, 13.
- L2: the two legs glow; goal row `Area = \dfrac{1}{2} × leg × leg` with "?" in each leg slot. Numbers: none new (½ shown as the fraction only).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure + prompt card + choice chips still visible.

### sol1-tangents (chapter "Solution 1: equal pieces"), 6 lines
- L1: draw center O and the three radii to the three touch points (purple, dashed); label one radius "r". No numbers.
- L2: at corner A only: highlight the two pieces from A to its touch points (A–P and A–left touch) in primary.
- L3: draw the fold line A–O (dashed grey); animate a mirror fold: the triangle A–O–(left touch) flips across A–O onto
  A–O–P, the left piece lands exactly on A–P. Then unfold. No numbers.
- L4: piece A–P labelled 3 (one tick); the left-leg piece from A down to the left touch point gets "3" + one tick. Numbers: 3.
- L5: piece P–B labelled 10 (two ticks); bottom-leg piece from B to the bottom touch point gets "10" + two ticks. Numbers: 10.
- L6: the little square C–(left touch)–O–(bottom touch) fills pale purple; its two outer sides labelled "r". No numbers.

### sol1-legs, 6 lines
- L1: brackets along the legs: left leg `r + 3`, bottom leg `r + 10`. Numbers: 3, 10.
- L2: row `(r + 3)^2 + (r + 10)^2 = 13^2 = 169` → split it: row 1 `(r + 3)^2 + (r + 10)^2 = 13^2`, row 2 `13^2 = 169`.
  Numbers: 3, 10, 13, 169.
- L3: a guess table, columns r | legs | sum of squares. Row r = 1: legs 4, 11. Numbers: 1, 4, 11.
- L4: row 1 sum: `16 + 121 = 137` with a red "too small" tag (137 < 169). Numbers: 16, 121, 137.
- L5: row r = 2: legs 5, 12, `25 + 144 = 169` green ✓ "fits". Numbers: 2, 5, 12, 25, 144, 169.
- L6: an arrow "bigger r → both legs longer → sum grows"; ring the r = 2 row. Numbers: 2.

### sol1-reveal, 2 lines
- L1: the figure's legs get labels 5 and 12; row `Area = \dfrac{1}{2} × 5 × 12`. Numbers: 5, 12.
- L2: `= 30` appears (own row `\dfrac{1}{2} × 5 × 12 = 30` if needed, not chained), C chip turns green ✓; chime at line end. Numbers: 30.

### sol2 (chapter "Solution 2: skip the radius"), 8 lines
Figure stays left with labels r+3, r+10, 3, 10 (hide 5 / 12 labels so the general form reads).
- L1: bring back row `(r + 3)^2 + (r + 10)^2 = 169`. Numbers: 3, 10, 169.
- L2: row `2r^2 + 26r + 109 = 169`. Numbers: 2, 26, 109, 169.
- L3: step notes "− 109" and "halve" (words, no 60, no ÷ 2) beside an arrow, then row `r^2 + 13r = 30`, boxed in purple.
  Numbers: 109, 13, 30.
- L4: row `Area = \dfrac{(r + 3)(r + 10)}{2}`, then row `= \dfrac{r^2 + 13r + 30}{2}`. Numbers: 3, 10, 13, 30, 2.
- L5: the boxed `r^2 + 13r` slides into the numerator and becomes 30: row `Area = \dfrac{30 + 30}{2}`, then row `= 30`. Numbers: 30, 2.
- L6: aha beat: big row `30 = 3 × 10`, with 3 and 10 on the figure's hypotenuse pieces glowing. Numbers: 30, 3, 10.
- L7: pill "Right triangle + circle inside: Area = piece × piece". Then "When to pick it?" header. No new numbers.
- L8: pill under it: "the radius isn't a whole number → guessing gets stuck". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1–L2 (A 15, Freya chip back): a mini wrong triangle with legs labelled 3 and 10, row `\dfrac{1}{2} × 3 × 10 = 15` (that
  equation is true, so no strike on it; strike the "legs 3 and 10" labels). L2: the real figure: 3 and 10 sit on the
  hypotenuse; each leg gets "+ r" in purple. Numbers L1: 15, 3, 10. L2: none.
- L3–L4 (E 60): row `5 × 12 = 60` with a tag "forgot ½"; L4: a 5×12 rectangle split by its diagonal, one half shaded.
  Numbers L3: 60, 5, 12. L4: 5, 12.
- L5–L6 (D 39): rows `r = 3?`, legs `6` and `13`, `\dfrac{1}{2} × 6 × 13 = 39`. L6: a triangle sketch with a leg 13 next to
  hypotenuse 13, red "leg = hypotenuse?" tag, strike the `r = 3?` row. Numbers L5: 39, 3, 6, 13. L6: 13.
- L7 (B 26): row `3 + 10 + 13 = 26` with tag "a length, not an area". Numbers: 26, 3, 10, 13.

### variant (chapter "Your turn: pieces 4 and 6"), 2 lines
Variant figure, also OFF scale (drawn legs 4.5 : 10, verify.py: rulers 10 / 4 / 6 give 18.7 / 48.2 / 12.0, never ~24):
right angle C (560, 760), top A (560, 490), right B (1160, 760), incircle center O (666, 654), radius 106 px, touch point
P (710, 557). Labels "4" on A–P, "6" on P–B (outside), P labelled. Card on the right: "Pieces 4 and 6. Area?"
- L1: figure draws in. L2: labels 4, 6 pop; "Area = ?" Numbers: 4, 6.

### try2 (pause, hold 5)
PauseCard over the variant figure. Countdown 5.

### variant-answer (chapter "Pieces 4 and 6: the answer"), 4 lines
- L1: leg brackets `r + 4`, `r + 6`; row `4 + 6 = 10`. Numbers: 4, 6, 10.
- L2: row `r = 2`: legs 6 and 8; row `36 + 64 = 100` green ✓. Numbers: 2, 6, 8, 36, 64, 100.
- L3: two rows side by side: `\dfrac{1}{2} × 6 × 8` and `4 × 6` (no result yet). Numbers: 6, 8, 4.
- L4: both rows get `= 24`, a green "24" badge; chime at line end. Numbers: 24.

### recap (chapter "Recap"), 4 lines
- L1: card "From one corner, the two pieces to a circle's touch points are equal." with a tiny tick-marked corner sketch. No numbers.
- L2: card "Leg = r + piece → Pythagoras finds r". No numbers.
- L3: card "Right triangle: Area = piece × piece" (green). No numbers.
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Catch you next time!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px, red: **"Think It's 15?"**. Figure: the main figure (off-scale 6:10, incircle, P, labels 3
and 10) big, with "Area = ?" inside the triangle's empty corner region. Never 30, no choice row, no r, no leg lengths.

## Title + thumb-hook pairs
1. Hypotenuse Split 3 and 10: Find the Area | AMC 8 Geometry (57) + "Think It's 15?" ← **picked**
2. Think It's 15? Circle in a Right Triangle | AMC 8 Geometry (58) + "Pieces 3 and 10"
3. Circle Cuts the Long Side 3 and 10: Area? | AMC 8 Geometry (58) + "Not 15!"
4. A Circle Splits It Into 3 and 10. Area? | AMC 8 Geometry (55) + "Freya Says 15"
5. Right Triangle, Inner Circle, 3 and 10 | AMC 8 Geometry (54) + "Area = ?"
Pick 1 over 2: "hypotenuse … 3 and 10 … area" carries the problem's numbers and the search words, and the trap stays on the
thumb instead of repeating in the title. Query test: "AMC 8 incircle right triangle area", "circle inside right triangle
hypotenuse 3 and 10": hypotenuse / 3 and 10 / area in the title, circle + right triangle in description line 1.

## meta.json
Written at `videos/2026-12-01-circle-splits-hypotenuse/meta.json` (builder adds chapter lines + "Sound effects: Freesound (CC0).").
