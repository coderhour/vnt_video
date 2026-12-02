# Build brief: 2026-12-01-edge-tiles-tie

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-269` (difficulty 5). Answer **108** (choice D,
index 3). Variant (inside tiles = twice the edge tiles, how many floor shapes) answer **4**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** Draw tile grids yourself (square tiles, 1 px gaps, edge tiles = Vantee primary `#0cc281` at ~70 %,
inside tiles = secondary `#7b61ff` at ~35 %). Tile size per scene is given below; grids are centered unless stated.

Bank prompt (verbatim on the question card): "A rectangular floor is covered by \(1\) by \(1\) tiles, with at least \(3\)
tiles along each side. The number of tiles touching the edge of the floor equals the number of tiles not touching the
edge. What is the sum of all possible total numbers of tiles?"
Choices (in this order, lettered A–E): 48, 60, 96, 108, 120.

Hook pattern: **surprise claim** ("Half of Tomas's tiles touch the edge, half don't. Harder than it sounds!"). Tomas is
only a narration name (the bank prompt names no one); the card text stays verbatim. The hook gives no count of floors,
no size, no method, and rules out no choice.

Near-twin note: `2026-10-31-border-tiles` (published) is a related border/inside tile floor problem (40 edge, 80 inside).
This video uses different routes (try each short side; shift-and-factor) and different wording; keep its visuals distinct
too (no blue/white ring palette, no "make a list of floors with N tiles" table).

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (by question L2 at the latest).
- **Pre-pause (intro, question, asked, try1): never draw a floor with real dimensions.** Use only the "generic floor"
  below (wavy break lines, sides labelled "?"). Never show 5, 12, 6, 8, 30, 24, the equation, or "(x − 4)(y − 4)" before
  sol1. Never show 108, a ✓ on choice D, or "60 + 48" before sol1-answer L1; 108 itself first appears on sol1-answer L2.
- Never show the variant answer 4, the four floors, "(x − 6)(y − 6)" or 24 before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained
  (`5 × 12 = 60` and `30 = 30` as separate rows). Use `\dfrac` if any fraction; never `\tfrac`.
- Variables `x`, `y` italic in `#7b61ff`. Use "×" for products and visible brackets: `(x − 2)(y − 2)`.
- Answer reveals (sol1-answer L2, variant-answer L7): chime at the END of the line; the one strong motion beat each.
- Trap cards use error red `#ef4343`; the correct total uses success `#21c45d`.

## Shared visual: the generic floor (pre-pause only)
A grid 6 columns × 4 rows visible, tile 90 px, but with one wavy vertical "break" line between columns 3 and 4 and one wavy
horizontal break between rows 2 and 3 (paper-tear style), so it reads as "any size". Edge ring tiles mint, inside tiles
purple. Side labels: "? tiles" above and "? tiles" to the left. Do **not** label counts. (verify.py: the visible 4×6 grid
is not a solution, 16 vs 8, and none of its counts is a choice.)

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the generic floor big and centered (y ≈ 420). On "touch the edge" the ring tiles pulse mint; on "half don't" the
inside tiles pulse purple. A small "Edge = Inside?" pill fades in at the right. Numbers: none.

### question, 5 lines
Floor shrinks to the left (scale 0.55, x ≈ 380, y ≈ 360); the prompt card appears on the right on L1 ("Hi, I'm Vantee."),
with the A–E choice row under it (y ≈ 760) at the same time, so both are up by ~5 s.
- L2: highlight "1 by 1 tiles" and "at least 3 tiles along each side". Numbers: 1, 3.
- L3: highlight "touching the edge … equals … not touching". Ring tiles flash mint, inside purple.
- L4: highlight "sum of all possible total numbers of tiles".
- L5: choice chips pulse one by one as said: 48, 60, 96, 108, 120 (no color change).

### asked, 2 lines
"What we know" panel, two rows.
- L1: row "edge tiles = inside tiles" with a mint chip and a purple chip and "=" between them.
- L2: row "find every such floor → add their totals" (a "+" between two empty floor icons). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-inside (chapter "Solution 1: try each short side"), 2 lines
An UNLABELLED 5-row × 9-col grid, tile 60 px, center (no dimensions are spoken, so no side labels).
- L1: the edge ring lifts off (slides out 20 px and fades to 30 %), leaving the inside rectangle; one bracket on its top
  and one on its left, each labelled "− 2", and a row "2 shorter each way". Numbers: 2.
- L2: a row: "edge = inside  →  inside = 1/2 of the floor" (write `\dfrac{1}{2}`). Numbers: 1/2 ("half").

### sol1-widths, 9 lines
Left: a strip of floors, one per short side, drawn as rows of tiles (tile 26 px) so the "rows" talk is visible: each
floor is `w` rows tall; the inside rows are shown purple and visibly 2 tiles shorter (one tile cut at each end).
Right: a small table "short side | works?" filling in per line. Long floors may be shown with a wavy break if > 14 tiles.
- L1: row "3 wide" in the table. Draw a 3-row floor (length unlabelled, wavy break): inside = 1 thin purple row.
  A bar "inside" vs "half" shows inside far below half. Tag "too small". Numbers: 3, 1/2 ("half").
- L2: "4 wide": 4-row floor, 2 purple rows, each with 2 grey "missing" ghost tiles. Row: `inside = half − 4`. Tag "never".
  Numbers: 4, 2.
- L3: "5 wide": 3 purple rows, each with 2 ghost tiles; the 6 ghosts pop with a counter "6 lost". Numbers: 5, 3, 2, 6.
- L4: rows: `half the floor = 2½ full rows` (write `2\dfrac{1}{2}`) and `3 short rows = 2½ full rows` → `½ row = 6`.
  Numbers: 2½, 3, ½, 6.
- L5: row `1 row = 12`; the 5-row floor redraws at full length 12 (tile 26 px, real 5 × 12, no break), ring mint, inside
  purple; rows `5 × 12 = 60` then `edge 30 = inside 30` (two separate rows). Table: "5 → ✓ 60". Numbers: 12, 5, 60, 30.
- L6: "6 wide": 4 purple rows, 2 ghosts each → counter "8 lost"; row `half the floor = 3 full rows`. Numbers: 6, 4, 8, 3.
- L7: row `1 row = 8`; the real 6 × 8 grid; rows `6 × 8 = 48` and `24 = 24`. Table: "6 → ✓ 48". Numbers: 8, 6, 48, 24.
- L8: real 7 × 7 grid; counters "inside 25", "edge 24"; tag "inside wins" (purple). Table: "7 → ✗". Numbers: 7, 25, 24.
- L9: the 7 × 7 grid grows a row and a column (ghost), and the "inside wins" gap bar grows; table row "7 and up → ✗".
  No new numbers.

### sol1-answer, 2 lines
- L1: the two real floors side by side (5 × 12 and 6 × 8, tile 30 px) with totals 60 and 48 under them; row `60 + 48`
  (no "=" yet). Numbers: 60, 48.
- L2: row completes `60 + 48 = 108`; choice D (108) turns green with a ✓ (strong motion beat). Chime at line end.
  Numbers: 108 (and "D").

### sol2 (chapter "Solution 2: shift and factor"), 8 lines
A generic floor (unlabelled grid) top-left, scale 0.4, sides labelled `x` and `y`; equation stack on the right.
- L1: side labels `x` and `y` appear. No numbers.
- L2: inside labelled `x − 2` and `y − 2`; row `xy = 2(x − 2)(y − 2)`. Numbers: 2.
- L3: row `xy − 4x − 4y + 8 = 0` (one row; may show the expansion as a quick morph from the previous row). Numbers: 4, 8, 0.
- L4: row `xy − 4x − 4y + 8 + 8 = 0 + 8`, with the two "+ 8" tags flying onto both sides (the aha motion). Don't write
  16 (not spoken). Numbers: 8.
- L5: row `(x − 4)(y − 4) = 8`, boxed. Numbers: 4, 8.
- L6: two factor cards: `1 × 8 → 5 by 12` and `2 × 4 → 6 by 8` (show "+4" arrows from 1→5, 8→12, 2→6, 4→8 only as
  arrows, no "+4" text). Tag "same two floors". Numbers: 1, 8, 5, 12, 2, 4, 6.
- L7: a grey card `(−1) × (−8)` → `y = −4` with a red ✗ ("side ≥ 3"). Numbers: −1, −8, −4.
- L8: "When to use it" pill: "a counting rule becomes a product → shift and factor". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its choice letter and value; the voiced card full opacity, others dimmed.
- L1 (A, 48): mini 6 × 8 floor; the 5 × 12 slot is an empty dashed outline labelled "missing". Numbers: 48, 6, 8, 5, 12.
- L2 (B, 60): mini 5 × 12 floor; the 6 × 8 slot dashed "missing". Numbers: 60, 5, 12, 6, 8.
- L3 (C, 96): 6 × 8 and the same floor rotated (8 × 6) side by side; row `48 + 48 = 96`. Numbers: 96, 6, 8.
  (48 already on screen from L1; the row's 48s are allowed as repeats.)
- L4 (E, 120): 5 × 12 and its rotated copy; row `60 + 60 = 120`. Numbers: 120, 5, 12.
- L5: the rotated copies in L3/L4 spin back onto the originals and merge (one floor each), tag "count it once". No numbers.

### variant (chapter "Your turn: a variant"), 3 lines
Variant card center: "A rectangular floor of 1 by 1 tiles, at least 3 along each side. The inside tiles are twice the
edge tiles. How many different floor shapes work? (A floor turned sideways counts once.)" A generic floor (wavy breaks)
beside it with "inside = 2 × edge".
- L1: highlight "at least 3". Numbers: 3. L2: highlight "twice". Numbers: 2 ("twice"). L3: highlight "how many shapes".

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer, 7 lines
Equation stack, left; floor list, right.
- L1: rows `inside = 2 × edge` → `3 × inside = 2 × floor`. Numbers: 2, 3.
- L2: row `xy − 6x − 6y + 12 = 0`. Numbers: 6, 12, 0.
- L3: row `(x − 6)(y − 6) = 24`, boxed (do not show the intermediate "+36"). Numbers: 24, 6.
- L4: four pair chips appear as said: `1 × 24`, `2 × 12`, `3 × 8`, `4 × 6`. Numbers: 1, 24, 2, 12, 3, 8, 4, 6.
- L5: each chip gets "+6" arrows (arrows only) to `7 by 30`, `8 by 18`, `9 by 14`, `10 by 12`; four mini floors (tile
  10–14 px, real proportions) appear one by one. Numbers: 6, 7, 30, 8, 18, 9, 14, 10, 12.
- L6: a counter box "floor shapes:" with an empty slot; the four mini floors get small tick marks one by one. No numbers.
- L7: the slot fills with big green **4** (strong beat). Chime at line end. Numbers: 4.

### recap (chapter "Recap"), 2 lines
- L1: three-step strip: "tile rule → product" · "shift each side" · "list factor pairs", with the boxed
  `(x − 4)(y − 4) = 8` small beneath. Numbers: 4, 8 (allowed: already shown, they are in the box only).
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Count the edge tiles. Happy tiling!" />`.
  Sign-off spoken line: "Next time you cross a tiled floor, count its edge tiles. Happy tiling!"

## Thumb (`Thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook (96 px) **"Ring = Middle?"** with "Ring" in mint and "Middle" in purple; figure: the generic
floor (wavy breaks, "?" sides), big, on the right half. No answer, no floor dimensions, no choices, no captions.

## Title + thumb-hook pairs
1. "Edge Tiles = Inside Tiles: Which Floors? | AMC 8 Geometry" (57) + "Ring = Middle?"  ← **picked**
2. "Half the Tiles on the Edge: Sum the Floors | AMC 8 Geometry" (59) + "Which Rectangles?"
3. "Tomas's Floor: Half Edge, Half Inside | AMC 8 Geometry" (54) + "Count the Ring"
4. "Edge Tiles Tie Inside Tiles: Total? | AMC 8 Area Problem" (56) + "Fair Split?"
5. "Which Tiled Floors Are Half Edge? | AMC 8 Area Problem" (54) + "Ring vs Middle"
Pick 1 over 2: it states the puzzle's exact condition in the words a searcher types ("edge tiles", "inside tiles") and
reads on its own in ~40 chars; 2 runs to 59 and "Sum the Floors" is vaguer.
