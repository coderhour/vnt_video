# Build brief: 2026-11-29-longest-grid-outline

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-223` (difficulty 5). Answer **24** (choice D,
index 3). Variant (same rules on a grid 4 squares tall, 5 wide) answer **30**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; lines with numbers have caption overrides in `captions`. Line numbers below
are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Some squares of a \(4\) by \(4\) grid of unit squares are shaded. The shaded
squares form one piece joined along full sides, with no holes. What is the largest possible perimeter of the piece?"
Choices (in this order): (A) 16, (B) 20, (C) 22, (D) 24, (E) 26.

Hook pattern: **real-world setup / guess**, opening with a person ("Quinn shades one connected piece on this grid. How long
can its outline get?"). No size claim, no method, rules out no choice. Not trap-first (the tempting wrong answers 22 and
26 sit right next to 24).

## Global rules
- **Full question card AND the choice row on screen by ~8 s**: card + chips appear on question L1 ("Hi, I'm Vantee."),
  before they are read. The intro shows the EMPTY 4×4 grid from frame 0 (the bank figure; it's 4×4 by definition, so the
  off-scale rule doesn't apply: there are no lengths to measure).
- **Before sol1-comb L4, nothing comb-shaped is ever shaded** (no teeth, no bar + prongs). Pre-pause scenes (intro,
  question, asked, try1) shade nothing at all except the asked-scene examples below (a small L, a corner-only square, and a side-sketch ring), and show no
  perimeter count, no dots coloring, no "+2", no "4n − 2e".
- Never show 24 as a result, a ✓ on the 24 chip, or "4 + 20 = 24" evaluated before sol1-comb L8 ("Twenty-four!").
  sol1-comb L7 shows `4 + 20 = ?` only. The 24-dot limit ("12 + 12 = 24") first appears in sol2 L7.
- Never show the variant's answer 30, "4 + 26", "15 green / 15 purple", or the 4×5 comb before variant-answer. The variant
  and try2 cards show only the empty 4×5 grid + question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No "n", no algebra letters.
- Never animate through invalid states: squares are added one at a time and every intermediate piece is connected
  (use the growth order below). Never tween a square sliding across the grid.
- Answer reveals (sol1-comb L8, variant-answer L4): chime at the END of the line; the 24 chip gets an amber "best so far"
  ring at sol1-comb L8 and turns green with a ✓ at sol2 L8 ("It hits the limit!").
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`.

## Shared visual: the grid
- Main grid: 4×4 cells of 120 px, top-left at (x0, y0). Default placement left half: x0 = 220, y0 = 220 (grid spans
  220..700 × 220..700). Grid lines `#333333` at 25% opacity, 2 px; outer frame 3 px.
- Cell (r, c) (row r from top, col c from left) = rect (x0 + 120c, y0 + 120r, 120, 120).
- Shaded squares: fill `#0cc281` at 45% opacity, no inner borders (so shared sides "disappear" visually).
- Outline / fence: thick amber `#f59e0b` stroke, 8 px, drawn along the boundary of the shaded piece.
- Dots: grid point (x, y) with x = column line 0..4, y = row line 0..4, at (x0 + 120x, y0 + 120y), radius 9.
  Colored in sol2: green `#21c45d` when (x + y) is even (13 dots, including all 4 corners), purple `#7b61ff` when odd (12).
- The comb (cells, row/col): row 0 all four; teeth (1,0), (2,0), (3,0) and (1,2), (2,2), (3,2); foot (3,3). ASCII:
  ```
  ####
  #.#.
  #.#.
  #.##
  ```
  Growth order (each new square touches exactly ONE earlier square, verified): (0,0), (0,1), (0,2), (0,3), (1,0), (2,0),
  (3,0), (1,2), (2,2), (3,2), (3,3).
- The comb's fence passes 24 of the 25 dots; the ONE dot it misses is (x = 4, y = 2): right edge, middle dot (green).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the empty 4×4 grid, big, centered (cell 140 px). A "Quinn" name tag above it. On "How long can its outline get?"
a dashed amber "?" outline pulses around the grid's frame. Numbers on screen: none.

### question, 4 lines
Grid shrinks to the left (x0 = 220, y0 = 220, cell 120); the question card (verbatim prompt) appears on the right with the
choice row under it, both on L1 ("Hi, I'm Vantee.").
- L2: highlight "4 by 4 grid of unit squares" and "shaded". Numbers: 4.
- L3: highlight "one piece joined along full sides", "no holes", "largest possible perimeter".
- L4: choice chips pulse one by one as read: 16, 20, 22, 24, 26 (lettered A–E).

### asked, 2 lines
- L1: on the grid, shade a small L of 3 squares, (0,0), (1,0), (1,1); a dotted path hops across their shared sides
  ("walk across full sides" tag). Then a single square at (2,2) touching (1,1) only at a corner, with a red ✗ tag
  "corner only: not joined". Remove both after the line. Numbers: none.
- L2: show a tiny side sketch (not on the main grid): a ring of 8 squares around an empty middle, red ✗ "hole". Then a
  "Goal: longest outline" pill. Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row still visible, empty grid.

### sol1-cost (chapter "Solution 1: count the shared sides"), 5 lines
- L1: one square drawn alone with its 4 sides lit amber, label "4 sides". Numbers: 4.
- L2: a second square slides next to it (domino); the shared side flashes red and fades out of the outline.
- L3: row `each shared side: − 2` (the two lit sides, one from each square, both turn red). Numbers: 2.
- L4: fill the whole main grid; rows `16 squares → 64 sides` and `hidden inside: 48`. Numbers: 16, 64, 48.
- L5: row `64 − 48 = 16`; the outline of the full square lights amber. Numbers: 64, 48, 16.

### sol1-comb, 10 lines
Clear the grid. A perimeter counter "Perimeter: ?" top right of the grid (no value until L8).
- L1: counter appears, value "?". Numbers: none.
- L2: square (0,0) appears, then (0,1) touching it: "+4 − 2 = +2" pops beside it (no running total). Numbers: 1, 4, 2.
- L3: side demo (off the main grid, small): an L of 3 plus a square in its corner notch, touching two: "+4 − 4 = 0".
  Numbers: 2, 4.
- L4: "touch just ONE" pill. Numbers: 1 (as the word ONE).
- L5: grow the comb on the main grid in the growth order: the bar (0,0)..(0,3) on "a bar of four", the teeth (1,0),
  (2,0), (3,0), (1,2), (2,2), (3,2) on "two long teeth", the foot (3,3) on "one little foot". One square at a time (no
  "+2" pops here: they'd be unspoken numbers). Numbers: 4, 2, 1.
- L6: label "11 squares", rows `first: 4` and `10 more × 2`. Numbers: 11, 4, 10, 2.
- L7: row `4 + 20 = ?` (don't evaluate). Numbers: 4, 20.
- L8: row completes `= 24`, counter shows 24, the comb's fence traces in amber; 24 chip gets an amber "best so far" ring.
  Chime at line end. Numbers: 24.
- L9: the 5 empty cells (1,1), (2,1), (3,1), (1,3), (2,3) each get a ghost square with a badge of how many shaded
  neighbours it touches: 3, 2, 2, 2, 2. Tag "12th square: no gain". Numbers: 12, 2.
- L10: a big "?" over the grid: "a different shape?". Numbers: none.

### sol2 (chapter "Solution 2: walk the fence"), 9 lines
Main grid with the comb, fence in amber.
- L1: a small walker marker travels along the fence a few steps, dot to dot. Numbers: none.
- L2: all 25 grid dots appear (neutral grey), label "5 × 5 = 25 dots". Numbers: 4, 5, 25.
- L3: tag "each dot at most once". Numbers: none.
- L4: side sketch (small, right): the trap-26 piece from the traps scene (see below), with the corner-touch dot circled
  red and its trapped hole hatched red. Numbers: none.
- L5: dots recolor checkerboard: green (x + y even) and purple; counters "13 green", "12 purple". Numbers: 13, 12.
- L6: the walker goes around the comb's fence; each dot it passes flashes, alternating green, purple, green, purple
  (the fence really alternates, it's a grid path). Numbers: none.
- L7: rows `purple ≤ 12 → green ≤ 12` and `12 + 12 = 24 steps at most`. Numbers: 12, 24.
- L8: the single unused dot (x = 4, y = 2) pulses grey with tag "unused"; "24 of 25" not spoken, so show only the tag.
  The 24 chip turns green ✓ (the strong motion beat). Numbers: none new.
- L9: "When to use it" pill: "longest outline on a grid → color the dots". Numbers: none.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its value, each with a small grid (cell 60 px).
- L1 (16): the full 4×4 square, outline 16. Numbers: 16.
- L2 (22): the comb with the foot (3,3) removed (ghosted red): `4 + 9 × 2 = 22`, "10 squares". Numbers: 22, 10, 4, 9, 2.
- L3 (20): two full rows joined by one square: cells row 0 all, (1,0), row 2 all (9 squares, a chain). Show
  "9 squares → 20" only (no "8 × 2": 8 isn't spoken). Numbers: 20, 9, 2, 1.
- L4 (26): the holey piece: ASCII below; its hole (cells (1,1), (1,2), (2,1)) hatched red, outline (outer + hole edges)
  in amber with "26". Numbers: 26.
  ```
  ####
  #..#
  #.#.
  ####
  ```
- L5: red ✗ on the hole; back to the main grid, "dots cap: 24". Numbers: 24.

### variant (chapter "Your turn: a 4 by 5 grid"), 2 lines
Empty 4-tall × 5-wide grid (cell 110 px), centered. L1: labels "4 tall", "5 wide". L2: "one piece, no holes, largest
perimeter?". Numbers: 4, 5. No dots, no comb.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "4 by 5 grid: the answer"), 5 lines
Comb cells: row 0 all five; teeth (1,0), (2,0), (3,0), (1,2), (2,2), (3,2), (1,4), (2,4), (3,4).
- L1: grow it square by square: bar on "a bar of five", then the three teeth. Numbers: 5, 3.
- L2: "14 squares", rows `first: 4`, `13 more × 2`. Numbers: 14, 4, 13, 2.
- L3: row `4 + 26 = ?`. Numbers: 4, 26.
- L4: `= 30`, fence traced in amber, green "30" badge. Chime at line end. Numbers: 30.
- L5: the 30 dots appear checkerboard-colored, counters "15 green", "15 purple", row `2 × 15 = 30`. Numbers: 15, 2, 30.

### recap (chapter "Recap"), 3 lines
- L1: card "Each shared side costs 2 → spread the squares out like a comb." Numbers: 2.
- L2: card "Color the dots: at most 2 fence steps per dot of the rarer color." Numbers: 2.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See how far your fence goes!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Longest Outline?"**. Figure: the 4×4 grid, big, with a few squares shaded in a
NON-comb blob (e.g. (0,0), (0,1), (1,1), (2,1), (2,2) — not the answer shape) and a dashed amber "?" outline around it.
Never 24, no dots coloring, no choice row.

## Title options (title + thumb hook)
1. `Max Perimeter of One Piece in a 4×4 Grid? | AMC 8 Geometry` (58) + "Longest Outline?"  ← picked
2. `Biggest Perimeter in a 4×4 Grid? | AMC 8 Geometry` (49) + "One Piece, No Holes"
3. `Quinn's Shaded Piece: Largest Perimeter? | AMC 8 Geometry` (57) + "How Long Can It Get?"
4. `Shade a 4×4 Grid: Longest Outline? | AMC 8 Geometry` (51) + "Max Perimeter?" (repeats nothing, but "Longest" in
   title wastes the search word "perimeter")
5. `4×4 Grid, One Piece: How Long Is the Outline? | AMC 8 Perimeter` (63, too long)
Pick 1 beats 2: it carries both search words parents type ("max perimeter", "4×4 grid") and "one piece" states the
constraint; 2 is shorter but vaguer. Query test: "AMC 8 perimeter grid problem", "maximum perimeter shaded squares",
"largest perimeter 4x4 grid" → perimeter, grid, 4×4, AMC 8 all in the title.

## meta.json (videos/2026-11-29-longest-grid-outline/meta.json)
Written. The builder appends the chapter lines (from tts.py) and "Sound effects: Freesound (CC0)." to the description.
