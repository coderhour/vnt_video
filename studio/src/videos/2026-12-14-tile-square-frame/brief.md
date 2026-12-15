# Build brief: 2026-12-14-tile-square-frame

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-829` (difficulty 5). Answer **47** (choice C,
index 2). Variant (frame of 12 unit squares around a 2×2 hole, same tiles) answer **322**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with a few `captions` overrides). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (topic only): `2026-11-15-tiling-3x5-board` (tiling a 3×5 board with 1×1 and 2×2 squares) and
`2026-11-17-subsets-no-neighbors` (its circle variant uses the same "cut the loop" idea). Keep visuals different: no
grid board, no number circle; here the hero is the square FRAME and straight STRIPS of squares.

Bank prompt (verbatim on the question card): "A square frame is made of \(8\) unit squares around an empty center, as
shown. The crossed-out center is not part of the frame. The frame is covered with \(1 \times 1\) tiles and \(1 \times 2\)
tiles, with no gaps or overlaps. Tiles of the same size look alike. In how many ways can this be done?"
Choices (A–E, in this order): 34, 42, 47, 55, 81.

Hook pattern: **direct challenge** ("Can you beat Dina? She's counting every way to tile this square frame."). No size
claim, no method named, no choice ruled out.

## Figure (no lengths: nothing is a ruler)
The frame is a 3×3 grid of unit squares with the center removed (shaded grey `#bdbdbd` with an X, as in the bank SVG).
No lengths, areas or sums are labelled, so there is no off-scale concern; just keep all 9 cells exact squares.
Hero frame: cell 150 px, top-left at (735, 190) → frame spans x 735–1185, y 190–640. Cells named by (row, col), row 0
on top. The ring order (the loop) clockwise from the top left corner: (0,0) (0,1) (0,2) (1,2) (2,2) (2,1) (2,0) (1,0).
Each square touches exactly two others in the frame (the center is gone).
Tile style everywhere: a single (1×1) tile = rounded square, pale green fill `#e6f9f2`, stroke `#0cc281`; a domino (1×2)
= one rounded rectangle across two cells, fill pale purple `#efebff`, stroke `#7b61ff`, 6 px inset from the cell borders
so two neighbouring tiles never merge into one outline. The "seam" (sol2/traps) = a short thick amber `#f5a524` bar on
the border between (0,0) and (0,1), with a scissors icon.

Strips: a straight row of n cells, cell 90 px (strip of 8 = 720 px wide). Same tile style.

## Global rules
- Never show 47, a ✓ on the 47 chip, or "21 + 13 + 13" before sol1-corner L7/L8 (the sum row on L7, the result 47 and ✓
  on L8). The lead-in row on L7 is `21 + 13 + 13` with NO "=" yet; `= 47` appears on L8.
- Pre-pause scenes (intro, question, asked, try1): no strip, no tile counts, no Fibonacci-like numbers (1, 2, 3, 5, 8,
  13, 21) other than the "8 unit squares" of the prompt and the choices. No tiles placed on the frame either (an empty
  frame only), except one demo in asked L2 (see there).
- Never show the variant's answer 322, or 55, 89, 144 as strip counts, before variant-answer (each appears on the line
  that says it). The variant and try2 cards show only the variant question and its figure (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Math ≥ 48 px, KaTeX rows ≥ 56 px; use `1 \times 2`, never `\tfrac`. No chained equations: write `21 + 13 + 13 = 47` as
  one row, never `21 + 13 = 34 + 13 = 47`.
- Answer reveals (sol1-corner L8, variant-answer L5): chime at the END of the line; strong motion beat on L8 only.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Full question card AND the answer-choice row must be on screen by ~8 s (question L2 at the latest).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the empty hero frame, center stage. A name tag "Dina" with a small tally counter "?" next to it (top right of
the frame, x ≈ 1260, y ≈ 230). A pale outline of a 1×1 tile and a 1×2 tile float beside the frame (x ≈ 450) as "the
pieces" (no numbers). "Can you beat Dina?" pill fades in on the line start. Numbers on screen: none.

### question, 4 lines
L1 ("Hi, I'm Vantee."): frame slides left to x 160–610 (cell 150, y 210–660); the full prompt card appears on the right
(x 700–1860) AND the choice row (5 chips "A 34", "B 42", "C 47", "D 55", "E 81") under it at y ≈ 760, already on L1, so
both are on screen by ~5 s.
- L2: highlight "8 unit squares around an empty center" in the prompt; the 8 cells pulse once in ring order. Numbers: 8.
- L3: highlight "1×1 tiles and 1×2 tiles" and "Tiles of the same size look alike". Numbers: 1×1, 1×2.
- L4: each chip pops as its value is said. Numbers: 34, 42, 47, 55, 81.

### asked, 2 lines
Frame stays left; a right panel "What we know".
- L1: the crossed-out center flashes. Then a curved arrow runs once around the 8 cells in ring order (clockwise), and a
  row "8 squares in a loop: each touches 2 others". Numbers: 2 (and the 8 already on screen).
- L2: row "Same-size tiles look alike → only WHERE the dominoes go matters". Demo: one domino drops onto (0,0)-(0,1),
  then lifts off again (no count, no second tile). Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips + empty frame still visible, calm.

### sol1-strip (chapter "Solution 1: warm up on a strip"), 6 lines
A table of strips on the left (x 120–900): one row per strip length, the strip drawn on the left of the row, its count
in a big number to the right (x ≈ 1000). Right side (x 1150–1850) is for the "last tile" rule.
- L1: the frame shrinks to the top right (scale 0.4, at x ≈ 1650, y ≈ 150) and stays there as a reminder. A long empty
  strip slides in. Numbers: none.
- L2: row "1 square → 1" (show its 1 tiling: one single). Row "2 squares → 2": show both tilings side by side (2 singles;
  1 domino). Numbers: 1, 2.
- L3: right side: a strip of 5 empty cells, the LAST cell highlighted; two branches: "last = single" and "last = domino".
  Numbers: none.
- L4: under the branches: single branch shows the strip one cell shorter (4 cells, grey) → "strip 1 shorter"; domino
  branch shows the strip two cells shorter (3 cells) → "strip 2 shorter". Numbers: 1, 2.
- L5: the rule row "each count = sum of the two before it"; then rows "3 squares → 3" with `2 + 1 = 3` and
  "4 squares → 5" with `3 + 2 = 5`. Numbers: 2, 1, 3, 5.
- L6: rows for 5, 6, 7, 8 squares appear one per spoken number: 8, 13, 21, 34 (the "8 squares → 34" row gets a soft
  highlight). Keep the eight rows compact (≤ 80 px each). Numbers: 8, 13, 21, 34.

### sol1-corner, 8 lines
Keep a narrow strip-count column on the far right (x ≈ 1700: "6 → 13", "7 → 21", "8 → 34") so the kid can look up
counts. Main area: three mini frames side by side (cell 100 px each frame 300 px; x 140–440, 620–920, 1100–1400;
y 220–520), labelled "Case 1", "Case 2", "Case 3", appearing one per case line.
- L1: the hero frame returns center (cell 150), the top left corner (0,0) glows; a "?" on it. Numbers: none.
- L2: frame shrinks into the Case 1 slot: a single tile on (0,0); the other 7 cells unroll into a straight strip of 7
  under it (animate the ring opening into a row, cell order (0,1) (0,2) (1,2) (2,2) (2,1) (2,0) (1,0)). Numbers: 1, 7.
- L3: under the strip: "21". Numbers: 7, 21.
- L4: Case 2 slot: domino on (0,0)-(0,1); remaining 6 cells unroll into a strip of 6 (order (0,2) (1,2) (2,2) (2,1)
  (2,0) (1,0)). Numbers: 2, 6.
- L5: "13" under it. Numbers: 13.
- L6: Case 3 slot: domino on (0,0)-(1,0) (vertical); remaining 6 cells unroll into a strip of 6 (order (0,1) (0,2) (1,2)
  (2,2) (2,1) (2,0)); "13" under it. Numbers: 3, 6, 13.
- L7: bracket under all three cases: row `21 + 13 + 13` (no "=" yet). Numbers: 21, 13, 13.
- L8: row completes `21 + 13 + 13 = 47` in success green; the "C 47" chip (choice row slides back in at the bottom)
  turns green with ✓. Strong motion beat. Chime at line end. Numbers: 47.

### sol2 (chapter "Solution 2: cut the loop"), 6 lines
- L1: hero frame center-left (x 300–750). The amber seam bar + scissors appear between (0,0) and (0,1). Numbers: none.
- L2: two branch labels on the right: "nothing crosses the seam" / "a domino crosses the seam". Numbers: none.
- L3: branch 1: the frame snips open at the seam and unrolls into a straight strip of 8 (order (0,1) (0,2) (1,2) (2,2)
  (2,1) (2,0) (1,0) (0,0)); count "34". Numbers: 8, 34.
- L4: branch 2: a domino sits across the seam on (0,0)-(0,1); the other 6 cells unroll into a strip of 6; count "13".
  Numbers: 6, 13.
- L5: row `34 + 13 = 47` (green 47). Numbers: 34, 13, 47.
- L6: compare card: "Solution 1: 3 cases" vs "Solution 2: 2 cases" (the 2 highlighted). Numbers: 2, 3.

### traps (chapter "Common traps"), 8 lines
Each trap = a red card with the wrong choice chip on the left and a small picture on the right.
- L1: card "A 34": the frame shown already unrolled as a strip of 8 with "34". Numbers: 34, 8.
- L2: the strip curls back into the frame; a domino drops across the seam (0,0)-(0,1) (it is in no straight-strip tiling
  that starts at (0,1)) with a "wraps around!" tag. Numbers: none.
- L3: card "D 55": domino across the seam, then a (wrong) strip of 7 drawn under it, row `34 + 21 = 55` in red. Numbers:
  55, 7, 34, 21.
- L4: the domino's two cells highlight (one on each side of the seam); the strip of 7 loses one cell → strip of 6, with
  "6 left". Numbers: 6.
- L5: card "E 81": the frame split into its 4 sides of 3 cells (top, right, bottom, left), each side pulled slightly
  apart with "3 ways" on each. Numbers: 81, 3, 3.
- L6: row `3 × 3 × 3 × 3 = 81` in red; then the 4 corner cells flash: each corner sits in two sides (draw it in both
  pulled-apart sides, with a "counted twice" tag). Numbers: 3, 81, 2.
- L7: card "B 42": row `34 + 8 = 42` in red, and 8 small amber seam marks around the ring. Numbers: 42, 8, 34, 1.
- L8: only one seam mark stays (the cut one); a domino across it + strip of 6 → "13, not 1". Numbers: 6, 13.

### variant (chapter "Your turn: a bigger frame"), 2 lines
Variant figure: a 4×4 grid with the center 2×2 removed (grey, crossed out), cell 110 px, frame 440 px, at x 300–740,
y 200–640. Card on the right: "A square frame of 12 unit squares around a 2×2 hole. Same tiles (1×1 and 1×2), same
rules. In how many ways can it be tiled?"
- L1: frame draws in; the 12 cells pulse in ring order. Numbers: 12, 2×2.
- L2: question line highlighted. Numbers: none.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card + figure visible.

### variant-answer (chapter "Bigger frame: the answer"), 5 lines
- L1: top left corner glows; single tile on it; the other 11 cells unroll into a strip of 11 (cell 70 px). Numbers: 11.
- L2: the strip table from sol1 comes back compact (rows 7 → 21, 8 → 34), then new rows: 9 → 55, 10 → 89,
  11 → 144, one per spoken number. Numbers: 55, 89, 144, 11.
- L3: two mini frames: domino right, domino down; each leaves a strip of 10 → "89" under each. Numbers: 10, 89.
- L4: row `144 + 89 + 89` (no "="). Numbers: 144, 89, 89.
- L5: row completes `= 322` in green, chime at line end. Numbers: 322.

### recap (chapter "Recap"), 3 lines
- L1: the hero frame opens at a seam into a straight strip and closes again (loop ↔ strip), with the row "A loop is a
  strip with its ends joined". Numbers: none.
- L2: row "Pick one spot → split into cases → each case is a straight strip". Numbers: none.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you around the loop!" />`.

## Thumb (`Thumb`, 1280×720, `ThumbFrame`)
Chip "AMC 8 Practice", hook "Can You Beat Dina?" (96 px; "Beat Dina" in purple `#7b61ff`). Figure: the hero frame, big
(right half), with ONE domino on (0,0)-(0,1) and a single on (0,2), the rest empty, plus a "?" in the crossed-out
center. No numbers, no answer, no choice row.

## Title / thumb pairs (picked: 1)
1. "Tile a Ring of 8 Squares: How Many Ways? | AMC 8 Counting" + "Can You Beat Dina?"  ← picked
2. "1×1 and 1×2 Tiles Around a Square Frame | AMC 8 Counting" + "How Many Ways?"
3. "Dominoes Around a Square Frame: How Many Ways? | AMC 8 Counting" (63, too long) + "Beat Dina?"
4. "Think It's 34? Tiling a Square Frame | AMC 8 Counting" + "Wraps Around?"
5. "Dominoes Around an 8-Square Frame: How Many? | AMC 8 Counting" (61) + "Can You Count Them?"
Why 1 beat 2: it starts with the action and the number from the problem ("Tile a Ring of 8"), and its hook reads alone in
~40 chars; 2 opens with symbols that read poorly in a phone feed. 4 would name a wrong choice, against the challenge hook.
