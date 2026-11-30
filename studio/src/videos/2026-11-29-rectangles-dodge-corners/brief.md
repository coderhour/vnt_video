# Build brief: 2026-11-29-rectangles-dodge-corners

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-913` (difficulty 5). Answer **69** (third
choice, index 2, choice C). Variant (3 rows × 5 columns, shaded bottom-left AND bottom-right corners) answer **63**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (3 caption overrides in `captions`). Line numbers below are 1-based within
each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "In a \(4\) by \(4\) grid, the two shaded squares are at opposite corners.
How many rectangles in the grid contain neither shaded square? (A square counts as a rectangle.)"
Choices (in this order): (A) 36, (B) 68, (C) 69, (D) 70, (E) 84.

Hook pattern: **real-world setup** (a person: "Nora's rectangle must dodge both shaded corners. How many rectangles could
she pick?"). Not trap-first on purpose: the tempting traps 68 and 70 sit right next to 69. The hook makes no size claim,
rules out no choice and names no method.

## Figure (no scale issue)
A grid has no lengths, areas or sums on it, so nothing can act as a ruler: just keep every cell an equal square. The bank
SVG is fine as a reference but redraw it with our helpers. Cells: `col` 0–3 left→right, `row` 0–3 bottom→top. Shaded
squares: (col 0, row 0) bottom-left and (col 3, row 3) top-right, fill light grey `#d9d9d9` + a red `#ef4343` 4 px inner
outline once the solution starts (bad squares). Grid lines `#333`, 3 px.
- **Main grid G (solution scenes)**: cell 130 px, left x = 120, bottom y = 720. Vertical line i (i = 0..4) at
  x = 120 + 130·i; horizontal line j (j = 0..4, from the bottom) at y = 720 − 130·j. So BL cell = x 120–250, y 590–720;
  TR cell = x 510–640, y 200–330. Right half (x ≥ 760) holds equation rows.
- **Intro/question grid**: same grid, cell 150 px, centered at x ≈ 480, y ≈ 470 (fits beside the question card).
- A "rectangle" on screen = a translucent fill (green `#0cc281` 30 % for good, red `#ef4343` 30 % for bad) with a 6 px
  outline snapped exactly to grid lines. **Never animate a rectangle through a non-grid state**: step from line to line.
- **Counting many copies (sol1-corner L3, the 16): show ONE red rectangle and step it through the 16 positions (right side
  over lines 1–4, top over lines 1–4), leaving faint ghosts, with a "×n" counter. Never pop all 16 at once and never draw
  inset copies (it becomes an uncountable mesh).** Same for any other group shown.

## Global rules
- Full question card AND the 5-chip choice row on screen by ~8 s (they appear on question L1, "Hi, I'm Vantee.", while the
  grid is already there from frame 0). Chips: "A 36 · B 68 · C 69 · D 70 · E 84".
- Never show 69, "31", "16", "100", "add back", "whole grid" highlighting, or a ✓ before sol1-overlap L5 / the relevant
  line. Before the pause (intro, question, asked, try1) show no numbers but 4, 4, the choices, and nothing that hints
  at the method (no line labels 0–4, no counts).
- 69 first appears on sol1-overlap L5 (its own line: big "69", the C chip turns green ✓, chime at line END).
  sol1-overlap L4 shows "100 − 31 = ?" only.
- Never show the variant answer 63 or "27"/"add back 3" before variant-answer L4; 63 appears on L5 only.
- Shown == said: each line's listed numbers are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use "×", "−", "=".
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 4×4 grid with the two shaded corners. On "dodge", one green rectangle (cols 1–2, rows 1–2) fades in,
then a second rectangle that would cover the BL square flashes red and fades out. A "How many?" pill on "How many".
Numbers: none.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): grid slides to the left (intro grid position); the full prompt card + choice row appear on the right.
- L2: highlight "4 by 4 grid" and "opposite corners"; pulse the two shaded squares. Numbers: 4, 4, 2.
- L3: highlight "contain neither shaded square" and "(A square counts as a rectangle.)". Numbers: none.
- L4: choice chips pulse one by one as said: 36, 68, 69, 70, 84.

### asked, 2 lines
- L1: on the grid, show three example rectangles one after another (a 1×1 cell at col 1 row 2, a 2×3 one at cols 1–2
  rows 0–2, then the whole grid outline), each snapping to grid lines. Numbers: none ("one little square" is a word).
- L2: a rule pill "Counts only if NEITHER shaded square is inside". The 2×3 one turns green (it avoids both); the whole
  grid outline turns red. Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-total (chapter "Solution 1: take away the bad ones"), 4 lines
Grid G on the left.
- L1: pill "ALL − bad". No numbers.
- L2: the 5 vertical lines glow purple `#7b61ff` one by one and get labels 1–5 under the grid (small). Numbers: 2, 5
  (label "5 lines", "pick 2").
- L3: row `5 × 4 = 20`, then `20 ÷ 2 = 10 pairs` (a small "each pair twice" note: show pair {1st, 3rd} and {3rd, 1st}
  as the same two lines). Numbers: 5, 4, 20, 10.
- L4: horizontal lines glow, label "5 lines → 10 pairs"; row `10 × 10 = 100` (keep `100` in a top-right "ALL = 100" chip
  for the rest of Solution 1). Numbers: 5, 10, 100.

### sol1-corner, 4 lines
- L1: BL square pulses red. No numbers.
- L2: the grid's left edge (x = 120) and bottom edge (y = 720) turn thick red: "left side = left edge", "bottom side =
  bottom edge". No numbers.
- L3: one red rectangle anchored at the BL corner steps its right side over lines 1–4 and top over lines 1–4 (16 steps,
  faint ghosts, ×n counter to 16). Row `4 × 4 = 16`. Numbers: 4, 4, 16.
- L4: the same anchored stepping, quick, from the TR corner (right edge + top edge red); a second row `16`. Numbers: 16.

### sol1-overlap, 5 lines
- L1: row `100 − (16 + 16)?` with the "?" in amber; "BOTH" label. Numbers: 16, 16 (100 already on screen in its chip).
- L2: all four outer edges turn red; the whole-grid rectangle outlines, red, covering both shaded squares; tag "just 1".
  Numbers: 1.
- L3: two mini lists "BL: 16", "TR: 16" with the whole-grid icon in both (a small "×2" mark); row `16 + 16 − 1 = 31`
  ("add back once" motion: the icon hops out of one list). Numbers: 16, 16, 1, 31.
- L4: row `100 − 31 = ?`. Numbers: 100, 31.
- L5: "?" becomes big green **69**; the C chip gets a ✓ (strong motion beat, chime at line end). Numbers: 69.

### sol2 (chapter "Solution 2: sort by the sides"), 7 lines
Grid G left, a 4-row table on the right: | left/right sides | how many | top/bottom choices | total |.
- L1: table header appears; vertical lines glow. No numbers.
- L2: fill column "how many": "only left edge 3", "only right edge 3", "both edges 1", "neither 3". Under the grid, show
  each kind once with a purple bracket on the columns (e.g. cols 0–1, cols 2–3, cols 0–3, cols 1–2). Numbers: 10, 3, 3, 1, 3.
- L3: row "neither": example rectangle cols 1–2 (green); "10" and "3 × 10 = 30". Numbers: 10, 30 (3 already shown).
- L4: row "only left": bottom edge struck (red dashed); "6" and "3 × 6 = 18". Numbers: 6, 3, 18.
- L5: row "only right": top edge struck; "18". Numbers: 18.
- L6: row "both": top AND bottom edges struck; "3"; then the sum row `30 + 18 + 18 + 3 = 69` (green). Numbers: 3, 30, 18, 18, 69.
- L7: "When to use it" pill: "overlaps confusing → each rectangle in exactly one pile". Numbers: none.

### traps (chapter "Common traps"), 7 lines
One red trap card at a time headed by its choice; others dimmed.
- L1–L2 (68): row `100 − 16 − 16 = 68`; L2: the whole-grid icon shown twice with "taken away twice" and the row
  `100 − 32`, then the 68 row is struck. Numbers L1: 68, 16. L2: 100, 32.
- L3–L4 (70): L3 card "70: took away only 'exactly one shaded square'". L4: step a few red examples that hold exactly
  one shaded square (ghosts), then a single "30" chip (never show 15: it is not spoken); the whole-grid rectangle (both
  squares) is shown slipping past the list; row `100 − 30 = 70`, struck. Numbers L3: 70. L4: 30, 100, 70.
- L5 (84): row `100 − 16 = 84` with the TR square circled "forgot this one", struck. Numbers: 84, 16 (100 on screen).
- L6–L7 (36): L6: the top-left 3×3 block (cols 0–2, rows 1–3) outlined green on grid G, chip `36`. Numbers: 36, 3, 3.
  L7: the rectangle cols 1–2, row 0 (bottom row, 2nd–3rd squares) appears green outside the block, a "missed!" tag;
  the 36 card is struck. Numbers: 36 is not spoken again here, keep the 36 chip only.
  (verify.py checks: the block holds 36 rectangles, all good; the example is good and outside the block.)

### variant (chapter "Your turn: two bottom corners"), 2 lines
Variant grid V: 5 columns × 3 rows, cell 120 px, left x = 360, bottom y = 640 (x 360–960, y 280–640).
- L1: grid V draws in; labels "3 rows", "5 columns". Numbers: 3, 5.
- L2: shade (col 0, row 0) and (col 4, row 0); "How many contain neither?" No numbers, no choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Two bottom corners: the answer"), 5 lines
Grid V slides left and shrinks (cell 100, left x = 120, bottom y = 640; same grid, not a typo), rows on the right.
- L1: vertical lines glow → "6 lines → 15 pairs"; horizontal → "4 lines → 6 pairs"; row `15 × 6 = 90`.
  Numbers: 6, 15, 4, 6, 90.
- L2: BL anchored rectangle steps quickly (right side over 5 lines, top over 3): row `5 × 3 = 15`; BR: `15`.
  Numbers: 5, 3, 15, 15.
- L3: left, right and bottom edges red; one full-width red rectangle steps its top over the 3 lines with ghosts, "×3".
  Numbers: 3.
- L4: row `15 + 15 − 3 = 27` (highlight "− 3, not − 1"), then `90 − 27 = ?`. Numbers: 3, 1, 15, 27, 90.
- L5: "?" → big green **63** (chime at line end). Numbers: 63.

### recap (chapter "Recap"), 3 lines
- L1: card "Good ones messy to list? Count ALL, take away the bad ones." No numbers.
- L2: card "In two bad lists? Add it back once. Check how many!" + the small "2" icon is fine as text. Numbers: 2.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun!" />` (line text: "Shade two squares on a grid of your own,
  and put the trick to work. Have fun!"; caption shows "2").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Avoid the Shade?"** (no word shared with the title). Figure: the 4×4 grid big,
shaded corners in grey with red outlines, one green rectangle (cols 1–2, rows 1–2) inside. Never 69, no choice row,
no counts, no "16".

## Title + thumb pairs
1. `Dodge 2 Corners: Rectangles in a 4×4 Grid | AMC 8 Counting` (58) / "Avoid the Shade?"  ← picked
2. `How Many Rectangles Dodge 2 Corners? | AMC 8 Counting` (53) / "4×4, Grey Corners"
3. `Rectangles That Miss Both Corners? | AMC 8 Counting` (51) / "Skip the Grey?"
4. `4×4 Grid: Which Rectangles Dodge the Corners? | AMC 8 Counting` (62, too long) / "Neither Square?"
5. `Dodge Both Shaded Corners: How Many Rectangles? | AMC 8 Counting` (64, too long) / "4×4 Grid Puzzle"
Pick 1 beat 2 because it carries the search words "rectangles" and "4×4 grid" that a parent types ("how many rectangles
in a 4x4 grid", "AMC 8 counting rectangles"), and the hook "Dodge 2 Corners" still reads alone.

## meta.json — written at `videos/2026-11-29-rectangles-dodge-corners/meta.json` (builder appends chapters to the
description after the kid lines, then "Sound effects: Freesound (CC0).").
