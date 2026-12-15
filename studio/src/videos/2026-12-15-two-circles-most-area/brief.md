# Build brief: 2026-12-15-two-circles-most-area

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-064` (difficulty 5). Answer
**(29 − 16√3)π** (third choice, index 2, ≈ 4.04). Variant (AB = 8, BC = 9) answer **17π**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (publish spacing, keep visuals different):** `2026-12-01-coins-jammed-box` (AMC 8: two EQUAL coins in opposite
corners of an 18×16 box, find the radius) uses the same corner-to-corner Pythagoras step. Ours is an optimisation (fixed
sum → most uneven split). Don't reuse its coin look: here plain outline circles with soft fills, green + violet.

Bank prompt (verbatim on the question card): "Rectangle \(ABCD\) has \(AB=3\) and \(BC=2\). Two circles lie inside the
rectangle. One touches sides \(\overline{AB}\) and \(\overline{AD}\), the other touches sides \(\overline{CB}\) and
\(\overline{CD}\), and the two circles touch each other. What is the largest possible total area of the two circles?"
Choices (in this order, as `\dfrac` KaTeX chips):
1. `\dfrac{(29-16\sqrt{3})\pi}{2}` 2. `\dfrac{(37-20\sqrt{3})\pi}{2}` 3. `(29-16\sqrt{3})\pi` ← answer
4. `\dfrac{(53-28\sqrt{3})\pi}{2}` 5. `(37-20\sqrt{3})\pi`

Hook pattern: **surprise claim** ("Hugo shrinks one circle, grows the other, and the two circles still touch!"). True
(every split of the fixed sum k is a valid touching pair); no size claim, no choice ruled out, method not named.

## LETTER COLLISION (most important rule)
The rectangle's corners are A, B, C, D. The narration NEVER says "choice A/B/C…". Choice chips have **no letters**; the
reveal highlights the third chip by value. Corner labels A B C D are 52 px, dark text.

## Global rules
- Never show the answer (29 − 16√3)π, "k − 1", "4 − 2√3", "radius 1" as the chosen size, a ✓ on chip 3, or the word
  "uneven"/"spread" before **sol1-split L9** (answer reveal; chime at the END of that line). "28 − 16√3" first appears
  sol1-split L7.
- Never show k's value 5 − 2√3 before sol1-sum L6, nor "x + y fixed"/"locked sum" before sol1-sum L3.
- Never show the variant's 5, 29 (as a root), 4, 1, 16 + 1 or 17π before variant-answer. Variant + try2 cards show only the
  variant question (no choices). The variant answer 17π appears only on variant-answer L5 (own line; chime at its END).
- The pre-pause scenes (intro, question, asked, try1) show NO radii values, no k, no right triangle, no Pythagoras.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears. Every spoken
  result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac`, never `\tfrac`.
  Never write chained equations (`a = b = c` with different steps): one equation per row.
- Colors: circle at A (radius x) primary green `#0cc281`; circle at C (radius y) secondary violet `#7b61ff`; k in dark
  text bold. Traps in error red `#ef4343`; the answer in success `#21c45d`.
- Say "root three" ↔ show `\sqrt{3}`; "pi" ↔ `\pi`.

## Shared figure (maths coords, A at origin, x right, y up)
Rectangle A(0,0), B(3,0), C(3,2), D(0,2): AB along the bottom (label "3" under it), BC the right side (label "2" to its
right). Screen map: unit u = 200 px, A = (160, 780), so B = (760, 780), C = (760, 380), D = (160, 380).
Circle at A: center (x, x), radius x (touches bottom AB and left AD). Circle at C: center (3 − y, 2 − y), radius y
(touches right CB and top CD). k = x + y = 5 − 2√3 ≈ 1.536 for every touching pair.
- **Before the pause** (intro → try1): the rectangle is to scale, the circles at the MID configuration x = 0.85,
  y = k − 0.85 ≈ 0.686 (screen: green center (330, 610) r 170; violet center (622.8, 517.2) r 137.2). verify.py checks
  that this drawn total area (≈ 3.75) is nearest choice 2 (the equal-circles trap), NOT the answer. The intro sweep
  (below) stays inside x ∈ [0.70, 0.88] (also checked: never nearest the answer). Never animate to x = 1 before the pause.
- **Answer configuration** (from sol1-split L5): x = 1 → green center (360, 580) r 200 (also touches the top side);
  violet y = 4 − 2√3 ≈ 0.536 → center (652.8, 487.2) r 107.2.
- Equal circles (traps L1): x = y = k/2 ≈ 0.768 → green center (313.6, 626.4) r 153.6; violet center (606.4, 533.6) r 153.6.
- Animate splits by tweening x along the touching family only (y = k − x, both centers recomputed), so circles always
  touch and never overlap (all in-family states are valid).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure, big, centered (scale ≈ 1.15 about the rectangle center), labels A B C D, 3, 2. On "shrinks one
circle, grows the other" the pair breathes: x tweens 0.85 → 0.72 → 0.88 → 0.85 (y = k − x each frame); a small "still
touching" dot pulses at the tangent point. No numbers other than 3, 2. A "Guess first!" style pill is NOT used (surprise
hook); instead a small chip "Most total area?" fades in at the end of the line.

### question, 7 lines
Figure shrinks to its home spot (left, coordinates above). Full prompt card on the right (x 860–1880, y 120–520) appears
on L1 ("Hi, I'm Vantee.") so the full question is on screen by ~5 s; the five choice chips (no letters) fade in as a row
under the card (y ≈ 640, two rows if needed: 3 + 2) by ~8 s, before they are read.
- L2: highlight "AB = 3" and "BC = 2" in the card; pulse the 3 and 2 labels on the figure.
- L3: highlight AB and AD (bottom + left sides, green) then CB and CD (right + top, violet) on the figure.
- L4: highlight "largest possible total area"; pulse the tangent point.
- L5–L7: each chip gets a soft ring as it is read: L5 chip 1; L6 chips 2, 3; L7 chips 4, 5.

### asked, 1 line
Right panel "What we know" (replaces the prompt card; chips stay): row "each circle hugs its corner" and row "sizes can
change, the circles must touch". Short sweep x 0.85 → 0.78 → 0.85. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure (mid config) + prompt card + chips visible, calm.

### sol1-sum (chapter "Solution 1: centers and Pythagoras"), 8 lines
Figure left (mid config, to scale now allowed). Equation rows on the right (x 900–1880).
- L1: label radii x (green) and y (violet); dashed perpendiculars from each center to the two sides it touches, labelled
  x, x and y, y. Numbers: none.
- L2: horizontal dashed gap between the centers labelled `3 − x − y` (show it as the width 3 minus x minus y with a
  bracket under the rectangle); vertical gap `2 − x − y`. Rows: `across: 3 − x − y`, `up: 2 − x − y`. Numbers: 3, 2.
- L3: both rows morph: `x + y` boxed → `k`; rows become `across: 3 − k`, `up: 2 − k`. Segment between centers drawn
  through the tangent point, labelled `x + y = k`.
- L4: the right triangle (gaps as legs, center segment as hypotenuse) shaded light; row `(3 − k)^2 + (2 − k)^2 = k^2`.
- L5: in-between row first: `9 − 6k + k^2 + 4 − 4k + k^2 = k^2`, then `k^2 − 10k + 13 = 0`. Numbers: 10, 13.
- L6: row `(k − 5)^2 = 12`, then `k = 5 ± 2\sqrt{3}`. Numbers: 5, 12, 2√3.
- L7: small inset: radius ≤ 1 (a circle in a strip 2 tall: diameter ≤ 2). Rows `k ≤ 2`, `5 + 2\sqrt{3} > 8` struck
  red, `k = 5 − 2\sqrt{3}` boxed green. Numbers: 1, 2, 5 + 2√3 (> 8 shown as "> 8", never ≈ 8.46 spoken), 5 − 2√3.
- L8: sweep the family again (x 0.80 → 0.70 → 0.85) with a live readout `x + y = k` that never changes (no decimal values
  shown). Hook callback, "Hugo's trick" pill.

### sol1-split (chapter "Which split wins?"), 9 lines
- L1: row `area = \pi(x^2 + y^2)`, row `x + y = k`. Question mark chip "which split?".
- L2: a mini table on the right, built per sentence: `5 + 5 → 25 + 25 = 50`, `7 + 3 → 49 + 9 = 58`,
  `9 + 1 → 81 + 1 = 82` (one row each; optional squares of side 5/5, 7/3, 9/1 drawn small). Numbers: 10, 5, 50, 7, 3, 58,
  9, 1, 82 (and 25, 49, 81 as the squares on screen; they are the squares said implicitly, keep them small in grey).
- L3: arrow "more uneven → bigger"; on the figure, grow the green circle (x 0.85 → 0.97, stop short of 1).
- L4: horizontal guide lines at the bottom and top of the rectangle: green circle reaches x = 1 and now touches the top
  too (height fills). Side note: "width alone: 3 ÷ 2 = 3/2" with a ghost circle radius 1.5 outline dashed red, clipped
  visibly through the top. Numbers: 1, 3/2.
- L5: rows `x = 1`, `y = k − 1 = 4 − 2\sqrt{3}` (two rows: `y = k − 1`, then `y = 4 − 2\sqrt{3}`). Figure at the answer
  configuration.
- L6: `4 − 2\sqrt{3} ≈ 0.54` shown with "a bit more than 1/2" (screen may show ≈ 0.54; voice says "a bit more than one
  over two"). Violet circle gets a ✓ "fits".
- L7: rows `(4 − 2\sqrt{3})^2 = 16 − 16\sqrt{3} + 12`, then `= 28 − 16\sqrt{3}` on its own row.
- L8: row `1^2 + 28 − 16\sqrt{3}`, then `× \pi`. Do NOT show the final sum yet.
- L9: answer `(29 − 16\sqrt{3})\pi` big in success green, chip 3 highlighted with ✓, chime at the end of the line.
  Hold ≥ 2 s.

### sol2 (chapter "Solution 2: the product trick"), 6 lines
- L1: row `x^2 + y^2 = k^2 − 2xy`; `xy` underlined with "small!". Numbers: 2.
- L2: two rectangles with the same perimeter side by side: a square and a thin one, areas shaded (no numbers needed;
  if labelled, use 5×5 and 9×1 matching the earlier table, areas 25 and 9).
- L3: rows `x = 1`, `2xy = 2 \cdot 1 \cdot (4 − 2\sqrt{3})`, then `= 8 − 4\sqrt{3}` on its own row. Numbers: 1, 2, 8 − 4√3.
- L4: rows `k^2 = (5 − 2\sqrt{3})^2 = 37 − 20\sqrt{3}` → split: `k^2 = 37 − 20\sqrt{3}`; then `(37 − 20\sqrt{3}) − (8 − 4\sqrt{3})`.
- L5: `= 29 − 16\sqrt{3}` green, "same answer!" pill.
- L6: tip card "Use it when the sum is known and the product is easy".

### traps (chapter "Common traps"), 6 lines
Trap cards in red, one per line, figure on the left showing each trap configuration:
- L1: chip 2 value; figure at equal circles (k/2 each). Badge "SMALLEST total".
- L2: chip 4 value; ghost green circle radius 3/2 at corner A (center (460, 480), r 300) poking out through the top side,
  overflow region tinted red. Numbers: 3/2.
- L3: chip 5 value; one circle radius k ≈ 1.54 at corner A (r 307), sticking out the top; violet circle shrinks to a dot
  and fades. Row `\pi k^2`.
- L4: row "area of rectangle = 3 × 2 = 6"; chips 4 and 5 get "> 6" tags.
- L5: chip 1 value; row `\dfrac{(29 − 16\sqrt{3})\pi}{2} = \dfrac{1}{2} × (29 − 16\sqrt{3})\pi`.
- L6: row `\dfrac{\pi \cdot 1^2 + \pi(4 − 2\sqrt{3})^2}{2}` labelled "average, not sum" (worded as "what you'd get if").

### variant (chapter "Your turn: an 8 by 9 box"), 1 line
New rectangle AB = 8 (bottom), BC = 9 (right side): screen u = 50 px, A = (260, 800), B = (660, 800), C = (660, 350),
D = (260, 350). Circles drawn at a mid configuration x = 3, y = 2 (green center (410, 650) r 150; violet center
(560, 450) r 100; a valid touching pair). Show no radius values, no k. Card "Largest total area?" on the right.

### try2 (pause, hold 5)
Countdown 5, variant figure + card.

### variant-answer, 5 lines
- L1: rows `across: 8 − k`, `up: 9 − k`, then `k^2 − 34k + 145 = 0`. Numbers: 8, 9, 34, 145.
- L2: row `(k − 5)(k − 29) = 0`, `k = 5` boxed, 29 struck red. Numbers: 5, 29.
- L3: width 8 highlighted as the short side; green circle grows to r 4 (center (460, 600), r 200, touches the right side BC
  too); violet r 1 (center (610, 400), r 50). Rows `x = 4`, `y = 1`.
- L4: row `4^2 + 1^2` (no total).
- L5: `16 + 1 = 17` then `17\pi` big green; chime at the END.

### recap (chapter "Recap"), 2 lines
- L1: key-idea card: "Sum locked → spread the parts → until a wall stops one." with the answer-config figure small.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Push one part to its limit!" />`. Sign-off line (spoken):
  "Next time a sum is stuck, push one part to its limit. Happy problem solving!"

## Thumb (`Thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Grow One, Shrink One?"** Figure: the rectangle with the two touching circles at
the mid configuration (green + violet), labels 3 and 2, a two-way arrow between the circles. No answer, no choices.

## Title + thumb-hook candidates (≤ 60 chars)
1. "Two Corner Circles in a 3×2 Box: Max Area? | AMC 10 Geometry" / "Grow One, Shrink One?" ← **picked**
2. "Two Touching Circles, Largest Total Area | AMC 10 Geometry" / "Which Split Wins?"
3. "Biggest Two Circles in a 3 by 2 Rectangle | AMC 10 Geometry" / "Equal Isn't Best?" (leaks: rules out the equal choice)
4. "Grow One Circle, Shrink the Other | AMC 10 Geometry" / "Max Area?"
5. "Two Circles, One 3×2 Box: Most Area? | AMC 10 Geometry" / "Squeeze Them In"
Picked 1 over 2: the numbers "3×2" and "corner" match what a parent searches ("circles in rectangle AMC 10") and the
thumb hook adds the shrink/grow tension without repeating any title word.
