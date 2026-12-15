# Build brief: 2026-12-14-eighteen-bare-cubes

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-785` (difficulty 5). Answer **14** (choice A,
index 0). Variant (5×5×5, some faces painted, 36 bare → exactly-two-face cubes) answer **28**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic, different problem): `2026-11-16-painted-box-36`** (all six faces painted, n×n×(n+1), one-face
count), also `2026-11-19-painted-cubes`, `2026-12-01-hollow-cube-paint`, `2026-11-29-painted-cube-staircase`. Keep visuals
different: no "peel the outer layer" onion animation, no face-by-face 1-face tally. Here the star visuals are the
**bare box shrinking per painted face** and the **five glowing edges**.

Bank prompt (verbatim on the question card): "Some of the faces of a \(4 \times 4 \times 4\) cube are painted. Then it
is cut into \(64\) unit cubes. Exactly \(18\) of the unit cubes have no paint. How many of the unit cubes have exactly two
painted faces?"
Choices (in this order, lettered A–E): 14, 16, 18, 20, 24. No bank figure.

Hook pattern: **guess-first** (assigned "guess-first / which is bigger"; a "which is bigger" compare against 18 bare cubes
would tell the viewer whether the answer is above or below 18 and rule out choices, so only guess-first is used).
Character: Vera (intro only).

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (both appear on question L1 "Hi, I'm Vantee.").
- **Before sol1-faces, the cube shows NO paint**: every face neutral light grey `#eef0f3` with faint grid and a small "?"
  on each visible face. Never hint which faces are painted, never "4 faces", never 2×3×3 before sol1-faces L4.
- Never show 14, a ✓ on choice A, or "2 + 4 × 3 =" result before sol1-edges L8. The sum row in L7 is "2 + 4 × 3" with no "=".
- Never show "3 × 3 × 4", "5 faces", or 28 before variant-answer (L1, L2, L7 respectively). Variant/try2 cards show only the
  variant question (no choices).
- Shown == said: new numbers per line = the numbers spoken on that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, one idea per row, no chained equations (write `5 × 4 = 20` and `20 − 6 = 14` as
  two rows). No `\tfrac`.
- Colors: paint = secondary `#7b61ff` (faces at ~55% opacity fill); bare = light grey; two-face cubes highlighted amber
  `#f5a524`; three-face corner cubes error red `#ef4343` with an ✕; final counts success `#21c45d`. Traps cards red.
- Answer reveals (sol1-edges L8, variant-answer L7): chime at the END of the line.
- No figure lengths are labelled, so there is no off-scale ruler concern: the cube is a counted 4×4×4 grid (5×5×5 in the
  variant). Draw it as a true cube (equal edges in the projection below), no accidental perspective.

## Shared figure: the 4×4×4 cube (oblique projection)
Unit vectors: x (right) = (+90, 0); y (up) = (0, −90); z (back) = (+45, −38). Front-bottom-left corner at (760, 760).
- Front face: (760,760)–(1120,760)–(1120,400)–(760,400), 4×4 grid.
- Top face: front edge (760,400)–(1120,400), back edge (940,248)–(1300,248), 4×4 grid.
- Right face: (1120,760)–(1300,608)–(1300,248)–(1120,400), 4×4 grid.
- Hidden faces (left, bottom, back): when needed, show as dashed outlines.
Faces used in the solution: painted = **left, right, top, front**; bare = **bottom, back**. Visible: top, front, right are
painted; the left face is hidden, so mark it with a purple dashed outline + small label "left: painted" (sol1-faces L6 on).
All five painted–painted edges are visible edges: front-top (760,400)–(1120,400); top-right (1120,400)–(1300,248);
front-right (1120,760)–(1120,400); front-left (760,760)–(760,400); top-left (760,400)–(940,248).
Triple corners: top-front-left (760,400) and top-front-right (1120,400).
Scale the whole figure (0.7) and move it left (center x ≈ 620) when a right-hand equation panel is needed.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the neutral cube (no paint, "?" on visible faces), center stage, a chip "18 with no paint" fades in on "eighteen",
a "Guess first!" pill on "Guess first", and a small "2 painted faces?" chip on the last words. Name tag "Vera's cube".
Numbers: 18, 2.

### question, 4 lines
Cube shrinks to 0.6 at left (center ≈ 460, 520). Prompt card on the right + A–E choice row appear on L1.
- L2: highlight "Some of the faces" and "4 × 4 × 4". L3: highlight "64 unit cubes" and "Exactly 18 … no paint".
- L4: highlight "exactly two painted faces"; choice chips pulse in turn as read (14, 16, 18, 20, 24).

### asked, 2 lines
"What we know" panel.
- L1: row "Which faces are painted? ?" (big purple "?"). No numbers.
- L2: row "Count: cubes with exactly 2 painted faces". Draw three tiny single unit cubes: one with 1 painted face (crossed out),
  one with 2 (amber ring), one with 3 (crossed out). Numbers: 2 (one, three are words for the mini cubes; OK to show 1 and 3 on them).

### try1 (pause, hold 5)
PauseCard / Countdown 5 with the prompt card + choice row, neutral cube.

### sol1-faces (chapter "Solution 1: find the painted faces"), 6 lines
- L1: the cube turns semi-transparent; an inner box of bare cubes (outline only, label "bare box") appears inside.
  No numbers.
- L2: demo: the left face tints purple; the leftmost 1-cube-thick slab glows and peels away from the bare box (the bare
  box's width drops from 4 to 3 columns). Then untint (it was a demo). No numbers on screen beyond the grid.
- L3: right panel, three chips: "0 painted ends → 4", "1 painted end → 3", "2 painted ends → 2". Numbers: 4, 3, 2, 0, 1, 2.
- L4: row `? × ? × ? = 18` then filled `2 × 3 × 3 = 18` (choices from {2, 3, 4}; a faint "4 doesn't divide 18" is NOT shown,
  not said). Numbers: 18, 2, 3, 3.
- L5: under each factor a tag: 2 → "both ends", 3 → "one end", 3 → "one end"; row `2 + 1 + 1 = 4 painted faces`.
  Numbers: 2, 1, 1, 4.
- L6: the cube's paint appears: top, front, right faces purple, left face dashed purple outline ("left: painted"),
  bottom and back dashed grey ("bare"). A small icon shows the bottom and back meeting along their shared edge (back-bottom
  edge glows grey). Text tag "bare faces share an edge".

### sol1-edges, 8 lines (hold 1.2)
Painted cube big (scale 1), equation panel at right (x ≥ 1360).
- L1: one painted–painted edge (front-top) glows amber. No numbers.
- L2: edges glow in turn as named: top-left, top-right, front-top (already lit). Panel list "top–left, top–right, top–front".
- L3: front-left and front-right light up. Row `5 edges × 4 cubes`. Numbers: 5, 4. (Do NOT show "= 20" here.)
- L4: the two corner cubes at (760,400) and (1120,400) turn red with ✕ and a "3 faces" tag. Numbers: 2, 3.
- L5: front-top edge: its 4 cubes shown, 2 red corners crossed, 2 middle amber. Row `4 − 2 = 2`.
- L6: the other four edges: their red corner crossed; the far end cube (at the bare back or bare bottom) gets a small
  "touches bare face → still 2" tag and stays amber. Numbers: 4, 1.
- L7: row `4 − 1 = 3` per edge, then row `2 + 4 × 3` (no result). Numbers: 3, 2, 4, 3.
- L8: "= 14" lands in success green; choice A chip gets a ✓. Chime at end. All 14 amber cubes pulse once.

### sol2 (chapter "Solution 2: count painted squares"), 6 lines
Left: painted cube (0.7). Right: a two-column tally "cubes | squares".
- L1: each painted face shows its 16 squares counting up; row `4 × 16 = 64 squares`. Numbers: 4, 16, 64.
  (Note in panel: these are squares, not cubes; keep the word "squares" on the row so 64 cubes vs 64 squares can't confuse.)
- L2: row `64 − 18 = 46 cubes with paint`. Numbers: 64, 18, 46.
- L3: the two red corners each show 3 dots; row `2 × 3 = 6 squares`; then rows `46 − 2 = 44 cubes` and `64 − 6 = 58 squares`
  (separate rows). Numbers: 2, 3, 6, 44, 58.
- L4: 44 dots fill one square each (fast fill); row `58 − 44 = 14` with "left over". Numbers: 44, 14.
- L5: the 14 leftover squares fly onto the amber edge cubes. "14" in green. Number: 14.
- L6: callout card "Pick this when edges are hard to picture". No numbers.

### traps (chapter "Common traps"), 7 lines
Five trap cards, error red, cube thumbnails at left.
- L1: card "18 = bare cubes (given, not asked)". Numbers: 18. Choice C chip crossed.
- L2: five edges lit, each 4 cubes, corners included; row `5 × 4 = 20`; corner cubes show "×3" badges. Numbers: 5, 4, 20, 3.
- L3: row `20 − 6 = 14`. Numbers: 20, 6, 14. Choice D crossed.
- L4: a fully painted cube (all 6 faces purple), 12 edges each with 2 amber middles; row `12 × 2 = 24`. Numbers: 6, 12, 2, 24.
- L5: its bare core `2 × 2 × 2 = 8`, "≠ 18" in red. Numbers: 2, 2, 2, 8, 18. Choice E crossed.
- L6: a cube with top and bottom bare (four sides painted in a ring), 4 vertical edges lit; row `4 × 4 = 16`. Numbers: 2, 4, 4, 16.
- L7: its bare box `2 × 2 × 4 = 16`, "≠ 18". Numbers: 2, 2, 4, 16, 18. Choice B crossed.

### variant (chapter "Your turn: a five by five by five cube"), 2 lines
Neutral 5×5×5 cube (unit vectors scaled to 72/72/(36,−30) so it fits), "?" on faces, card with the question.
L1 numbers: 5, 5, 5. L2 numbers: 36, 2.

### try2 (pause, hold 5)
Countdown 5, variant card only.

### variant-answer (chapter "Five by five by five: the answer"), 7 lines
- L1: chips "5 / 4 / 3" then row `3 × 3 × 4 = 36`. Numbers: 5, 4, 3, 36.
- L2: paint appears on top + four sides; bottom dashed grey "bare". Tags under 3, 3, 4: "both ends / both ends / one end",
  then "5 painted faces". Numbers: 5.
- L3: four top edges + four vertical edges glow amber; row `4 + 4 = 8 edges`. Numbers: 4, 4, 8.
- L4: top edge: 2 red corners; rows `5 − 2 = 3`, `4 × 3 = 12`. Numbers: 5, 2, 3, 4, 12.
- L5: vertical edge: top corner red, bottom end amber; rows `5 − 1 = 4`, `4 × 4 = 16`. Numbers: 4, 4, 16 (and 5, 1 on the row).
- L6: row `12 + 16` (no result). L7: "= 28" green, chime at end.

### recap (chapter "Recap"), 3 lines
- L1: summary card step 1 "Bare box → which faces are painted". L2: step 2 "Count edges where 2 painted faces meet,
  minus corners where 3 meet". L3: `<SignOff start={at('recap', 2, 0.1)} text="Next time you stack some blocks, imagine painting just a few sides. See you soon!" />`.

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Only Some Faces!"**. Figure: the 4×4×4 cube big on the right, one face mid-paint
(a purple brush stroke half across the top face), other faces neutral grey with small "?" marks; a chip "18 bare". No 14,
no choices, no which-faces answer (don't show the final painted layout).

## Title options (title + thumb hook)
1. **18 Bare Cubes: How Many 2-Face Ones? | AMC 8 Painted Cubes** + "Only Some Faces!" ← picked
2. 4×4×4, 18 Unpainted: Count the 2-Face Cubes | AMC 8 Counting + "Which Sides Got Paint?"
3. Painted Cube, 18 Left Bare: Two Faces? | AMC 8 Counting + "Guess the Count"
4. Some Faces Painted, 18 Bare: How Many? | AMC 8 Painted Cubes + "Two Coats?"
5. 64 Cubes, 18 Without Paint: Two Faces? | AMC 8 Counting + "Only Some Faces!"
Pick #1 over #2: it carries the search words "painted cubes" and the problem's number in 57 chars, and its thumb hook
doesn't name the first step ("Which Sides Got Paint?" gives the method away).
