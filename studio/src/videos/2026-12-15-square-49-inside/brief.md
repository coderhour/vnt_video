# Build brief: 2026-12-15-square-49-inside

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-067` (difficulty 5). Answer **166** (choice E,
index 4). Variant (exactly 25 inside) answer **94**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-tilted-square-9-dots`** (AMC 8, tilted 3-by-1 square, box-minus-triangles + Pick). Keep visuals
different: no box-minus-four-triangles picture, no 3-by-1 square; our visual idea is the "steps" (beads on a side) and the
list/table. Use different colors for the squares (see below).

Bank prompt (verbatim on the question card): "A square has all four corners at lattice points (points whose coordinates
are both integers). Its sides do not have to be parallel to the axes. Exactly \(49\) lattice points lie strictly inside
the square. What is the sum of all possible areas of the square?"
Choices (in this order, lettered A–E): 64, 102, 114, 116, 166.

Hook pattern: **guess-first** (a NUMBER guess: "Guess its area"). Rhea is the character (the bank names nobody). It makes no
size claim, rules out no choice and names no method. The twist (several squares) is already in the prompt's "all possible".

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (question L1 at the latest; the narration reads them later).
- Never show 166, a ✓ on E, "50 + 52 + 64", "48 + 2 × steps", "Pick", "steps", "gcd", 50, 52 or the (6,4) square before
  sol1. **No solution square before the pause** (intro, question, asked, try1, Thumb): a countable (7,1) square would give
  50 and, with the obvious 8×8, collapse the choices. Pre-pause figure = a generic square outline rotated 20° (slope
  checked in verify.py: matches no solution side), NO dot grid around it, its interior under a big "49 dots inside" badge
  with a few decorative green dots that cannot be counted as a lattice. No lengths, no area.
- Never show 94, 26, 32, 36, "24 + 2 × steps" or any variant square before variant-answer. The variant/try2 cards show
  only the variant question text (no figure, no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s (keep the running list/table visible through its scene).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`).
  No chained equations: write `49 + 2·steps − 1` and `= 48 + 2·steps` as two rows, never `a = b = c` chains of
  different facts. Write "steps" as a word in equations (no letter k on screen, no "gcd" except one small grey note in
  sol1-pick L3: "steps = greatest common factor of across and up").
- Answer reveals (sol1-list L8, variant-answer L5): chime at the END of the line; answer in success `#21c45d`.
- Trap cards use error red `#ef4343`.
- Orientation: plot math coordinates with y UP (screen y = base − y·s), so "across and up" matches the screen.

## Shared visual: the dot grid
Lattice dots r = 5 px, grey `#c9ccd3`, spacing s = 56 px. Inside dots of a square: filled `#0cc281` (r = 7).
Edge dots (corners + dots on sides): filled `#7b61ff` (r = 9). Square outline 5 px.
Three squares, colors: (7,1) square **orange `#f59e0b`**, (6,4) square **purple `#7b61ff` outline with teal edge beads
`#06b6d4`**, upright (8,0) square **navy `#1e3a8a`**. All corners/dots exactly on lattice points; never tween a corner
through non-lattice positions (steps between squares: fade out / fade in).
- (7,1) square corners (1,0), (8,1), (7,8), (0,7): 49 inside, only the 4 corners on the edge. Grid 0..8 × 0..8.
- (6,4) square corners (4,0), (10,4), (6,10), (0,6): 49 inside, 8 edge dots (corners + midpoints (7,2), (8,7), (3,8), (2,3)).
  Grid 0..10 × 0..10 (s = 56 → 560 px, fits the left half).
- (8,0) square corners (0,0), (8,0), (8,8), (0,8): 49 inside (7 × 7), 32 edge dots.
- (5,5) side (for sol1-list L2): segment (0,0)→(5,5), with the 4 dots (1,1)…(4,4) on it in red.
All counts are checked in `verify.py`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the generic 20°-rotated orange square outline (no grid), interior badge "49 dots inside", a "Guess its area!"
pill fading in on "Guess". A small "Rhea" name tag by the square. Numbers: 49. No area, no lengths, no lattice.

### question, 5 lines
The generic square shrinks left (scale ~0.7, x ≈ 80–520); the prompt card (verbatim) + choice row A–E appear on L1 (by ~8 s).
- L1: highlight "all four corners at lattice points".
- L2: highlight "(points whose coordinates are both integers)" and "do not have to be parallel to the axes".
- L3: highlight "Exactly 49 lattice points lie strictly inside" and "sum of all possible areas".
- L4: choice chips pulse one by one as said: 64, 102, 114, 116, 166.
- L5: name line, nothing new.

### asked, 2 lines
"What we know" panel. L1: the generic square's 4 corners get purple dots with a tag "edge: not inside" (still no grid); row "inside = strictly
inside only: 49". L2: row "Goal: every possible area → add them". Numbers: 49.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible.

### sol1-pick (chapter "Solution 1: Pick's theorem and a list"), 6 lines
Right side: equation stack. Left: dot grid 0..10.
- L1: title chip "Pick's theorem".
- L2: row `Area = inside + \dfrac{1}{2}·edge − 1` (words, ≥ 56 px). Numbers: 1/2, 1.
- L3: on the grid, draw ONE side of the (6,4) square only: segment (4,0)→(10,4) in purple, no beads yet. Small grey note
  Nothing numeric yet.
- L4: small grey note under the equations: "steps = greatest common factor of across and up". Arrows "6 across" (under) and "4 up" (right side); the midpoint dot (7,2) pops in teal; the two halves flash
  alternately with labels "step 1", "step 2". Numbers: 6, 4, 2.
- L5: complete the (6,4) square; beads pop per side: for each side, its start corner + midpoint glow (2 per side), a
  counter "edge dots = 4 × steps". Numbers: 4.
- L6: rows `49 + 2 × steps − 1` → next row `= 48 + 2 × steps` boxed (keep it pinned top-right for
  the rest of Solution 1 and Solution 2). Numbers: 49, 2, 1, 48.

### sol1-bound, 4 lines
- L1: on a small side segment, a single step drawn ≥ 1 unit; row `area ≥ steps × steps`.
- L2: a two-column mini table "steps | 48 + 2 × steps | steps × steps": row `8 | 64 | 64` in green ("just fits").
  Numbers: 8, 48, 16, 64.
- L3: row `9 | 66 | 81` in red, then a grey row "more steps: worse". Numbers: 9, 81, 48, 18, 66.
- L4: a number strip of even numbers `50 52 54 56 58 60 62 64` appears (the list's candidates); then a row
  `area = across² + up²`. Numbers: 50, 64, 2 (the squares).

### sol1-list, 8 lines
Left: dot grid 0..10 showing the current square; right: the even-number strip turns into a checklist (one row per
candidate, ✓ green / ✗ red as said). Keep every row visible through the scene.
- L1: orange (7,1) square; row `50 = 7² + 1²`, "1 step", `48 + 2 = 50` ✓. Numbers: 50, 7, 1, 48, 2.
- L2: the (5,5) side alone (red dots on it); row `50 = 5² + 5²`, "5 steps → needs 58" ✗. Numbers: 50, 5, 58.
- L3: purple (6,4) square with teal midpoints; row `52 = 6² + 4²`, "2 steps", `48 + 4 = 52` ✓. Numbers: 52, 6, 4, 2, 48.
- L4: row `58 = 7² + 3²`, "1 step → needs 50" ✗ (no drawing needed). Numbers: 58, 7, 3, 50.
- L5: rows 54, 56, 60, 62 grey "not a sum of two squares" ✗. Numbers: 54, 56, 60, 62.
- L6: navy upright 8×8 square, 7×7 inside dots green; row `64 = 8² + 0²`, "8 steps" ✓. Numbers: 64, 8, 0.
- L7: the three squares as thumbnails side by side (orange, purple, navy) with 50, 52, 64 under them; row
  `50 + 52 + 64` (no total yet). Numbers: 50, 52, 64.
- L8: `= 166` appears on its own row in green, choice E chip ✓ (chime at end). Numbers: 166.

### sol2 (chapter "Solution 2: count the steps"), 8 lines
- L1: purple (6,4) square; dashed lines join opposite midpoints (3,8)–(7,2) and (2,3)–(8,7), cutting it into 4 small
  tilted squares (light purple fill, one shaded darker). No numbers.
- L2: label "2 × 2 small squares", the dark one shows `3² + 2² = 13` (its side goes 3 across, 2 up). Numbers: 2, 3, 13.
- L3: row `area = steps × steps × small square`. Table header: "steps | area | ÷ (steps × steps) | small square?".
- L4: rows `1 | 50 | 50 | ✓ (7, 1)` and `2 | 52 | 52 ÷ 4 = 13 | ✓`. Numbers: 1, 50, 7, 2, 52, 4, 13.
- L5: row `3 | 54 | 54 ÷ 9 = 6 | ✗ no square on dots`. Numbers: 3, 54, 9, 6.
- L6: rows for 4–7 steps: areas 56, 58, 60, 62, each with "not whole" ✗ (grey). No divisors shown. Numbers: 4, 7, 56, 58,
  60, 62.
- L7: row `8 | 64 | 64 ÷ 64 = 1 | ✓ 1 by 1`. Numbers: 8, 64, 1.
- L8: tip card "Long list of areas? Test the steps instead."

### traps (chapter "Common traps"), 4 lines
Four red cards, one per line, each with the three square thumbnails, the missing ones crossed/greyed:
- L1: A 64: only navy. "Upright only". Numbers: 64.
- L2: B 102 = 50 + 52: navy greyed. Numbers: 102, 50, 52.
- L3: C 114: purple greyed, its midpoint beads flash ("side passes a dot"). No sum on the card. Numbers: 114, 52.
- L4: D 116 = 64 + 52: orange greyed. Numbers: 116, 50, 64, 52.

### variant (chapter "Your turn: twenty-five dots inside"), 2 lines
Text card: "Same kind of square: all four corners at lattice points, may be tilted. Exactly 25 lattice points lie strictly
inside. What is the sum of all possible areas?" No figure, no choices. Numbers: 25.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the variant card.

### variant-answer (chapter "Twenty-five dots: the answer"), 5 lines
- L1: rows `25 + 2 × steps − 1` then `= 24 + 2 × steps`. Numbers: 25, 2, 1, 24.
- L2: grid 0..6 with the (5,1) square (corners (1,0),(6,1),(5,6),(0,5)), row `1 step: 26 = 5² + 1²` ✓; then the (4,4)
  square (corners (0,0),(4,4),(0,8),(−4,4) → shift to (4,0),(8,4),(4,8),(0,4), grid 0..8) with its 3 inner side dots per
  side, row `4 steps: 32 = 4² + 4²` ✓. Numbers: 1, 26, 5, 4, 32.
- L3: upright 6×6 square, row `6 steps: 36` ✓; grey row "2, 3, 5 steps ✗; 7 steps: too many". Numbers: 6, 36, 2, 3, 5, 7.
- L4: row `26 + 32 + 36`. Numbers: 26, 32, 36.
- L5: `= 94` in green on its own row (chime at end). Numbers: 94.

### recap (chapter "Recap"), 2 lines
- L1: key-idea card: "Pick: area = inside + ½·edge − 1" and "dots on a side = its steps". Numbers: 1/2, 1.
- L2: `<SignOff start={at('recap', 1, 0.1)} text="Draw a tilted square tonight!" />`. Spoken line: "Draw a tilted square on
  graph paper tonight, and count its dots. Until next time!"

## Thumb (SKILL §7)
`ThumbFrame`, chip "AMC 10 Practice", hook **"What's the Total?"** (96 px), figure: the generic 20°-rotated orange square
(no grid, as in the intro) with a big "49 inside" badge. No area, no choices, no answer, no countable lattice.

## Title + thumb pairs
1. 49 Dots Inside a Square: Only One Area? | AMC 10 Geometry + "Tilted Too?" (rejected: both point away from choice A)
2. **Exactly 49 Dots Inside: Add Every Area | AMC 10 Geometry** + "What's the Total?" ← picked
3. A Square Around 49 Dots: Every Area | AMC 10 Pick's Theorem + "Count the Dots"
4. Tilt the Square, Keep 49 Dots Inside | AMC 10 Geometry + "How Many Fit?"
5. 49 Dots Inside a Tilted Square | AMC 10 Pick's Theorem + "Guess the Area"
#2 wins: it carries the problem's number and restates the real ask without ruling out any choice; #1 hinted that the
upright-only answer (A) is wrong. Pick's theorem goes in the description (query test: "AMC 10 lattice points square area",
"Pick's theorem square 49 points").
