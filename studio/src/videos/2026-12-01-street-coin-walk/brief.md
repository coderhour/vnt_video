# Build brief: 2026-12-01-street-coin-walk

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-477` (difficulty 5). Answer **5/16** (fourth
choice, index 3). Variant (same grid, point Q one block above P) answer **1/2**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and `captions` overrides write every spoken fraction as `a/b` — if you
reword a line, update its `captions` key too. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Ava walks from \(A\) to \(B\) along the streets. At each corner she flips a fair
coin to move right or up; if one of these would leave the grid, she takes the other. What is the probability that she passes
through \(P\)?"
Choices (in this order): 3/16, 1/5, 1/4, 5/16, 3/8 (render with `\dfrac`, ≥ 48 px digits).

Hook pattern: **surprise claim** ("This walker's coin is useless at six corners."). True (verify.py: 3 right-edge + 3
top-edge corners, B excluded), it names no choice, no method and no size. The bank names Ava, so the name is Ava.

## LETTER COLLISION (most important rule)
The grid's corners are A and B, and the choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Show the five choices as chips **without letters** (no A–E labels anywhere).
- The reveal (sol1-add L3) highlights the **5/16** chip by value.
- Corner labels A, B, P, Q on the grid are bold dark text ≥ 48 px; nothing else uses those letters.

## Figure: the street grid (redraw; don't scale the bank SVG)
A 3×3-block grid of streets: 4 vertical and 4 horizontal lines, block = 150 px, stroke 6 px `#333`.
Main position (all solution scenes): corner (i, j) = i blocks right, j blocks up → pixel `(300 + 150 i, 760 − 150 j)`.
- A = (0,0) → (300, 760), label below-left. B = (3,3) → (750, 310), label above-right.
- P = (3,1) → (750, 610): filled dot r = 14, primary `#0cc281`, label "P" to its right.
- Corner left of P L = (2,1) → (600, 610). Corner below P D = (3,0) → (750, 760). Variant: Q = (3,2) → (750, 460),
  its left corner (2,2) → (600, 460).
- Right of the grid (x 900–1880) is the work panel for equation rows and lists.
- Probability figure: no lengths, no scale concern. Grid is square and regular; nothing misleads.
- "Forced" corners (6): (3,0), (3,1), (3,2) on the right edge (forced UP), (0,3), (1,3), (2,3) on the top edge (forced RIGHT).
  Mark them with a small grey coin icon with a slash, plus a short arrow showing the forced direction.
- Walking token: a small purple `#7b61ff` disc that steps corner to corner (never tweens diagonally; each step slides
  along a street). A route = a thick purple polyline drawn segment by segment as the steps are spoken.

## Global rules
- Never show 5/16, a ✓ on the 5/16 chip, "3/16 + 2/16", or "5 strings" before the line that says it (5/16 first appears
  in sol1-add L3; in sol1-add L2 show only `3/16 + 2/16 = ?`).
- The pre-pause scenes (intro, question, asked, try1) show NO probability other than the five choice chips: no 1/8, no
  3/8, no route count, no probability labels on corners.
- Never show the variant answer 1/2, "8/16" or the 6-route count before variant-answer. The variant and try2 cards show
  only the variant question (grid with Q, no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Fractions as `\dfrac` (never `\tfrac`), ≥ 48 px; rows ≥ 56 px; longest row ends before x ≈ 1880. One idea per row.
  No chained false equations.
- Answer reveals (sol1-add L3, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct results success `#21c45d`.
- Directions: "right" = +x on screen, "up" = toward the top of the screen (smaller y). Never say/show "down".
- Full question card AND the (unlettered) choice row must be on screen by ~8 s.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the grid (scale 1, centered at x ≈ 960 for this scene only, then it slides to the main position in `question`),
labels A, B, P. On "useless at six corners" the six forced corners pop their slashed-coin icons one by one (6 pops).
A "Guess!" pill on "Guess". Numbers: 6.

### question, 5 lines
Grid slides to the main position (left); the prompt card appears on the right on L1 ("Hi, I'm Vantee.") so the whole
question is up by ~5 s.
- L2: the token appears at A; highlight "from A to B" in the prompt.
- L3: highlight the coin sentence; a coin icon flips at A with two small arrows (right / up).
- L4: highlight "passes through P"; P pulses.
- L5: the five choice chips slide in under the prompt one by one as each value is said: 3/16, 1/5, 1/4, 5/16, 3/8.
  Choice row must be fully visible by ~8 s (shorten holds before it if needed).
Numbers: the five choices only.

### asked, 2 lines
- L1: dashed bracket "3 right" along the bottom from A to D, and "1 up" from D to P. Numbers: 3, 1.
- L2: right-edge corners get up-arrows, top-edge corners right-arrows (the slashed coins from the intro). Counter "6".
  Numbers: 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, grid + prompt + choice chips still visible, calm.

### sol1-ways (chapter "Solution 1: two ways into P"), 3 lines
- L1: P highlighted; two incoming street segments glow: L→P (from the left) and D→P (from below). Numbers: 2.
- L2: label L "left of P" and D "below P"; arrow L→P labelled "right", arrow D→P labelled "up".
- L3: work panel header `P(pass P) = P(from left) + P(from below)` written in words: "chance via left + chance via below".

### sol1-left, 5 lines
- L1: L highlighted; bracket "2 right, 1 up". Numbers: 2, 1, 3 (a "3 routes" tag).
- L2: draw the three routes A→L one at a time in three shades of purple, each as its words are said: RRU, RUR, URR.
  Show each as a letter string chip `R R U`, `R U R`, `U R R` in the panel.
- L3: on one route, three coin icons along its corners (A and the two next corners), row `\dfrac12 × \dfrac12 × \dfrac12 = \dfrac18`.
  Numbers: 3, 1/8 (the 1/2s are the coin, show them as coin icons + "1/2" each; ok since "coin flips" is said).
- L4: row `3 × \dfrac18 = \dfrac38` and a "3/8" tag at corner L. Numbers: 3, 3/8.
- L5: one coin at L, arrow right to P; row `\dfrac38 × \dfrac12 = \dfrac{3}{16}`, tag "via left: 3/16". Numbers: 3/8, 1/2, 3/16.

### sol1-below, 3 lines
- L1: D highlighted. Numbers: 3 (bracket "3 right").
- L2: route RRR drawn A→D; row `\dfrac12 × \dfrac12 × \dfrac12 = \dfrac18`, tag "1/8" at D. Numbers: 3, 1/8.
- L3: at D, a coin flips and its "right" arrow shows red, bumping off the grid edge and fading; a green up-arrow D→P
  with "×1". Tag "via below: 1/8".

### sol1-add, 3 lines (strong motion beat on L3)
- L1: row `\dfrac18 = \dfrac{2}{16}`. Numbers: 1/8, 2/16.
- L2: row `\dfrac{3}{16} + \dfrac{2}{16} = \ ?`. Numbers: 3/16, 2/16.
- L3: the `?` turns into `\dfrac{5}{16}`; the 5/16 chip in the choice row turns green with a ✓. Chime at line end.

### sol2-coins (chapter "Solution 2: four coins at once"), 4 lines
- L1: four coin icons in a row in the panel, flipping into letters R / U (example string R U R R, the walk is NOT done
  yet). Numbers: 4.
- L2: small example on the grid: the string R R R R — token goes R, R, R to D; the 4th coin R at D shows red "skip",
  token goes up (forced). Keep it brief.
- L3: text row "P ⇔ 3 rights before the 2nd up". Numbers: 3 (and "2nd").
- L4: text row "4 coins: at least 3 R". Numbers: 4, 3.

### sol2-count, 5 lines
- L1: four strings appear one by one, the U sliding through positions 1→4: `U R R R`, `R U R R`, `R R U R`, `R R R U`.
  Numbers: 3, 1, 4 (and the ordinals).
- L2: fifth string `R R R R`; tally "5 strings". Numbers: 4, 5.
- L3: row `2 × 2 × 2 × 2 = 16` (equally likely). Numbers: 2, 16.
- L4: row `\dfrac{5}{16}` in green with "same answer". Numbers: 5, 16.
- L5: card "Use it for a race: 3 R before 2 U". Numbers: 3, 2.

### traps (chapter "Common traps"), 7 lines
Each trap card is red, with its chip value at the left.
- L1: card 3/16: the from-left arrow only; the from-below arrow greyed with a red "missing". Numbers: 3/16.
- L2: card 1/5: a counter "20 routes" (no need to draw all 20; show a fan of 4 routes through P in purple), row
  `\dfrac{4}{20} = \dfrac15`. Numbers: 1/5, 20, 4.
- L3: on the grid, route RRRUUU (along the bottom and right edges) with 3 coin icons; tag `\dfrac18`. Numbers: 1/8.
- L4: route RURURU (staircase) with 5 coin icons (at (0,0),(1,0),(1,1),(2,1),(2,2)); tag `\dfrac{1}{32}`. Numbers: 5, 1/32.
  (Both routes side by side if space allows: left grid small at scale 0.6.)
- L5: card 1/4: a coin at D with a red "½?" (the wrong flip). Numbers: 1/4.
- L6: rows `\dfrac18 × \dfrac12 = \dfrac{1}{16}` then `\dfrac{3}{16} + \dfrac{1}{16} = \dfrac14` (two rows, not chained).
  Numbers: 1/16, 3/16, 1/4. (The 1/8 and 1/2 in row 1 come from the line's "way from below"; acceptable.)
- L7: card 3/8: L tagged 3/8 with the L→P arrow greyed "forgot ×1/2". Numbers: 3/8.

### variant (chapter "Your turn: a variant"), 1 line
Clean grid, P shown as a small grey dot, Q at (750, 460) highlighted purple, label "Q". Card: "Same grid, same coin.
Chance she passes Q?" No choices. Numbers: 1 (one block).

### try2 (pause, hold 5)
PauseCard over the variant grid.

### variant-answer, 5 lines
- L1: corner (2,2) highlighted; bracket "2 right, 2 up". Numbers: 2.
- L2: tag "6 routes" (draw 2–3 of them faintly; don't need all six), rows `6 × \dfrac{1}{16} = \dfrac{6}{16}` and
  `\dfrac{6}{16} × \dfrac12 = \dfrac{3}{16}`. Numbers: 6, 4, 6/16, 3/16 (the "4 flips" → show `(\dfrac12)^4` as 4 coins).
- L3: P→Q up-arrow (forced), P tagged 5/16 from solution 1. Numbers: 5/16.
- L4: row `\dfrac{3}{16} + \dfrac{5}{16} = \dfrac{8}{16} = \ ?`. Numbers: 3/16, 5/16, 8/16.
- L5: `?` → `\dfrac12` in green. Chime at line end.

### recap (chapter "Recap"), 2 lines
- L1: card "Multiply along each path. Add the paths that reach your point." plus a small reminder icon "edges force moves".
  No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="See you at the next corner!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Six Useless Coins?"**. Figure: the grid big, A, B, P labelled, a coin icon with
right/up arrows at A, and the six edge corners with slashed coins. Never 5/16, no choice row, no route counts.

## Title + thumb options (picked: 2)
1. `Coin Flip at Every Corner: Through P? | AMC 8 Probability` + "Edges Decide?"
2. `Random Walk on a 3×3 Grid: Through P? | AMC 8 Probability` + "Six Useless Coins?"  ← picked
3. `Flip a Coin at Each Corner: Pass P? | AMC 8 Probability` + "Right or Up?"
4. `Ava's Coin-Flip Walk: Through P? | AMC 8 Probability` + "Forced at the Edge?"
5. `Right or Up by Coin Flip: Hit P? | AMC 8 Probability` + "Heads Right, Tails Up?"
2 beats 1: "random walk" + "grid" are what a parent/kid types ("AMC 8 random walk probability", "grid path probability
coin flip"; "coin flip" is in description line 1), and the thumb hook (the video's surprise claim) shares no word with it.

## meta.json
Already written at `videos/2026-12-01-street-coin-walk/meta.json`; append the chapter lines from tts.py to the
description (after a blank line), then "Sound effects: Freesound (CC0)." like recent videos.
