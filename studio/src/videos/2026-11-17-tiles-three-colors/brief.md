# Build brief: 2026-11-17-tiles-three-colors

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-751` (difficulty 5). Answer **43, choice B**
(a tile-by-tile table of rows ending in red / white / blue: tile 8 has 42 / 43 / 43). `narration.json` (52 lines) and
`verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it). `caption_digits` is on, and the
arithmetic lines have caption overrides in `narration.json` `captions` (they use `+`, `×`, `−`). Keep them. Line numbers below
are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions).

Hook pattern: **which is bigger / guess first** (rows ending in red vs rows ending in blue; resolved in sol1-answer L1: 42 vs 43,
blue by one). Intro = 1 line, 14 words, about 6 s.

The bank has **no figure**. Choices (letters fixed): A 42, B 43, C 64, D 85, E 128.

## Visual vocabulary (one meaning each, whole video)
- **Tile row**: 8 square tiles, 150 × 150, 18 px apart, centred: left edge x = 288 + i·168 (i = 0…7), top y ≈ 380 for the main
  row. **Tile numbers 1–8** under every full row (40 px grey) from the question scene on.
- **Tile colors** (the three colors of the puzzle; use them ONLY for tiles and for the matching table columns):
  red `#e5484d`, white `#ffffff` with a 3 px `#c9ced6` outline (so it reads on a light background), blue `#3e63dd`.
  Unknown tile = light grey `#e9ecef` with a `?`. Because tile-red is a puzzle color, mark **traps/errors with a ✗ badge and a
  dark outline plus the error red on text only**, never by tinting a tile red. Success = green `#21c45d`.
- **Clash mark**: two equal neighbors get a jagged ✗ spark between them (black outline + error-red ✗), tag `same color!`.
- **Score table** (sol1, reused in sol2, traps, variant-answer): columns = tiles 1…8 (header row with tile numbers), three rows
  labelled with a small swatch: red / white / blue; a **total** row under a thin rule. Cells ≥ 48 px digits. Columns fill in
  left to right as narrated. Layout: table spans x 180–1740, y 300–760; header y ≈ 320. The red row's cells sit on a pale red
  tint, white row on pale grey, blue row on pale blue.
- **Arrows into a cell**: when a cell is computed, two thin arrows come from the previous column's OTHER two rows into it
  (e.g. new red ← old white + old blue), with the sum `a + b` floating next to the cell, then it collapses to the value.
- **Mini row chip** (examples): 8 small squares 44 × 44, 5 px apart.
- Correct answer: success green `#21c45d` ring/glow; traps: ✗ badge + error red text.

## Scenes

**intro** (chapter "The question"; one line; figure on screen from frame 0)
- Frame 0: the 8-tile row: tile 1 red, tiles 2–8 grey `?`.
- On "neighbors different": tiles 1–3 flicker through a valid red-white-blue, then a quick red-red clash flashes ✗ between two
  tiles (decoration only).
- On "ending red, or ending blue": tile 8 splits into two ghost options, a red tile and a blue tile, with a big `Which is more?`
  chip between them and two empty counters `? rows` under each. Never show any count.

**question** (no chapter)
- The question card goes up at the START of this scene (during the name line) so the full question is on screen by about 8 s:
  "Eight tiles are in a row. Each tile is red, white or blue, and tiles next to each other must be different colors. The first
  tile is red and the last tile is blue. How many ways can the row be colored?" (≥ 48 px, x 120–1800, top half). The tile row
  shrinks under it (scale ~0.7), tile numbers 1–8 on, tile 1 red, tile 8 still grey.
- L2 Mark-sweep `Eight tiles`, `red, white or blue` (the three swatches pop next to the words).
- L3 Mark-sweep `next to each other must be different colors`, `first tile is red`, `last tile is blue`; tile 8 turns blue.
- L4 choice row `(A) 42  (B) 43  (C) 64  (D) 85  (E) 128` (≥ 56 px), each chip lighting as it's read.

**asked** (no chapter)
- L1 tile 1 red and tile 8 blue get a lock icon; tiles 2–7 get `?` and a bracket `tiles 2 to 7: any color`.
- L2 tiles 3–4 drop in red-red: clash ✗, tag `no!`; then white-white and blue-blue examples flash the same ✗, small.
- L3 goal card "Count every row that follows the rules" (green outline). Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, the question card + choice row still visible.

**sol1-setup** (chapter "Solution 1: a tile-by-tile table")
- L1 tile row at top (scale 0.6, y ≈ 140); a "keep score" header.
- L2 the empty score table appears: header tiles 1–8, rows red / white / blue (swatches). Total row empty.
- L3 column 1 fills: red `1`, white `0`, blue `0`; tile 1 on the row glows red.
- L4 tile 2 on the row shows red crossed ✗, then splits into white / blue; column 2 fills: red `0`, white `1`, blue `1`.

**sol1-grow** (no chapter). Every cell value appears with the arrows from the previous column's other two rows and its `a + b`.
- L1 big rule card over the table's right side: a red tile with arrows from a white tile and a blue tile: `red ← white or blue`.
- L2 rule row `new red = old white + old blue` (≥ 52 px), then a small `same for each color` tag; card shrinks to top-right and
  stays for the scene.
- L3 column 3: red `1 + 1 = 2`, white `0 + 1 = 1`, blue `1`.
- L4 column 4: red `1 + 1 = 2`, white `2 + 1 = 3`, blue `2 + 1 = 3`.
- L5 the white and blue rows get a bracket `always tie`; mini demo: a mini row chip R W B W flips to R B W B (white ↔ blue
  swapped), both with ✓.
- L6 column 5: red `3 + 3 = 6`, white `2 + 3 = 5`, blue `5`.
- L7 column 6: red `5 + 5 = 10`, white `6 + 5 = 11`, blue `11`.
- L8 column 7: red `11 + 11 = 22`, white `10 + 11 = 21`, blue `21`.
- L9 column 8: red `21 + 21 = 42`, white `22 + 21 = 43`, blue `22 + 21 = 43`.
  Full table must match verify.py's printout:
  ```
  tile:   1  2  3  4  5   6   7   8
  red:    1  0  2  2  6  10  22  42
  white:  0  1  1  3  5  11  21  43
  blue:   0  1  1  3  5  11  21  43
  total:  1  2  4  8 16  32  64 128   (filled in sol1-answer L3, not before)
  ```

**sol1-answer** (no chapter)
- L1 the intro's `Which is more?` callback: tile 8 red option with `42`, blue option with `43`; blue gets a small crown, tag
  `by just one!`.
- L2 the blue cell of column 8 rings green; `43` in success green + chime at the END of the line; the (B) 43 chip lights green.
- L3 total row fills left to right `1, 2, 4, 8, 16, 32, 64, 128` with small `× 2` hops between cells.
- L4 row `42 + 43 + 43 = 128` ✓ under column 8.

**sol2** (chapter "Solution 2: take away the bad rows")
- L1 the tile row (8 tiles), tile 8 dims out (ghosted), tag `forget tile 8`.
- L2 tiles 2–7 each get a `2` badge; row `2 × 2 × 2 × 2 × 2 × 2 = 64` and tag `7-tile rows`.
- L3 tile 8 turns blue. Two mini row chips: one with tile 7 white → ✓; one with tile 7 blue → clash ✗ between 7 and 8.
- L4 row `answer = 64 − (7-tile rows ending blue)`.
- L5 the same picture one tile shorter: `2 × 2 × 2 × 2 × 2 = 32` six-tile rows, `− (6-tile rows ending blue)`.
- L6 a ladder of brackets shrinking down to a 2-tile chip red-blue labelled `1 row`.
- L7 row `64 − 32 + 16 − 8 + 4 − 2 + 1` (≥ 56 px), each term popping as said with a small `÷ 2` hop arrow between terms
  ("half the one before"), alternating signs highlighted.
- L8 `= 43` ✓ in success green (quiet chime).
- L9 the score table returns small; column 7 blue cell `21` rings; row `64 − 21 = 43` ✓.
- L10 card "Only the last tile is special → take away the bad rows" (green outline).

**traps** (chapter "Common traps")
- Choice row at the top, each wrong chip gets a ✗ badge when its trap starts; each trap lights its own chip.
- L1 chip A `42`: the score table, column 8 red cell `42` rings, with an arrow to tile 8 shown red and a ✗ `need blue`.
- L2 chip E `128`: tile 8's "must be blue" lock breaks (tag `rule ignored`).
- L3 tiles 2–8 each get a `2` badge; row `2 × 2 × 2 × 2 × 2 × 2 × 2 = 128`.
- L4 chip C `64`: the 7-tile row with `64` from sol2, then a blue tile 8 stuck on with a `always fits?` tag.
- L5 table column 7 blue cell `21` rings ("our table says"); then a mini row with tile 7 blue and tile 8 blue: clash ✗, tag `21 rows break`.
- L6 chip D `85`: tile 8 shows red or white (blue crossed), tag `NOT blue`.
- L7 row `128 − 43 = 85`: the total-row `128` and the column-8 blue `43` ring as they're said.
- L8 habit card: "Last tile has a rule? Keep a count for each ending color."

**variant** (chapter "Your turn: nine tiles")
- Question card: "Nine tiles are in a row. Each tile is red, white or blue, and tiles next to each other must be different colors.
  The first tile is red and the last tile is red too. How many ways can the row be colored?" (no choices), a 9-tile row under it
  (tile 1 red, tile 9 red, 2–8 grey `?`; tile numbers 1–9). Mark-sweep `Nine tiles` and `last tile is red too`.

**try2** pause card `<Countdown seconds={5}>`, the variant card still visible. Do NOT show the table here (it would give it away).

**variant-answer** (chapter "Nine tiles: the answer")
- L1 the score table returns with a new column `9` appended; the red cell of column 9 gets arrows from column 8's white and blue.
- L2 row `43 + 43 = 86`, `86` in success green + chime at the END of the line (fill only the red cell of column 9).
- L3 row `128 − 42 = 86` ✓ (128 from column 8's total, 42 from column 8's red).

**recap** (chapter "Recap")
- L1 card row 1: "Grow the row one tile at a time. Keep a count for each ending color." (mini: a 3-column slice of the table).
- L2 card row 2: "New count = the other two colors' counts from the tile before." (mini rule picture `red ← white + blue`).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go color a row!" />` (0-based line index 2).

## Numbers that must be on screen per line (shown == said)
- question L2: 8 (Eight tiles); L4: 42, 43, 64, 85, 128. asked L1: 1, 8, 2–7.
- sol1-setup L3: 1, 0, 0; L4: 2, 0, 1, 1. sol1-grow L3: 1 + 1 = 2, 0 + 1 = 1, 1; L4: 1 + 1 = 2, 2 + 1 = 3, 3; L6: 3 + 3 = 6,
  2 + 3 = 5; L7: 5 + 5 = 10, 6 + 5 = 11; L8: 11 + 11 = 22, 10 + 11 = 21; L9: 21 + 21 = 42, 22 + 21 = 43.
- sol1-answer L1: 42, 43; L2: 43; L3: 2, 128 (with the doubling row 1 … 128); L4: 42 + 43 + 43 = 128.
- sol2 L2: 2–7, 2s, 64; L3: 8, 7; L4: 64, 7; L5: 5 twos, 32, 6; L6: 2, 1; L7: 64 − 32 + 16 − 8 + 4 − 2 + 1; L8: 43;
  L9: 7, 21, 64 − 21 = 43.
- traps L1: 42, 8; L2: 128; L3: 7 twos, 128; L4: 64; L5: 21, 7; L6: 85; L7: 128, 43, 128 − 43 = 85.
- variant: 9. variant-answer L1: 9, 8; L2: 43, 43, 43 + 43 = 86; L3: 128, 42, 128 − 42 = 86.
- Never show 43 (or the column-8 values) before sol1-grow L9; the total row stays empty until sol1-answer L3. Never show 86 or a
  column 9 before variant-answer.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Red or blue ending?"** Figure: the 8-tile row, big: tile 1 red, tiles 2–7 a valid
example coloring (e.g. white, blue, red, white, red, white), tile 8 a split tile half red / half blue with a `?`. No counts, no
42/43 or any choice value, no table, no captions, no choice row.

## meta.json text (step 7)
- **title** (67 chars): `AMC 8 Practice: Counting Colorings of a Row of Tiles — Red or Blue?`
- **description**:
  ```
  AMC 8 practice problem on counting colorings of a row of tiles where neighbors must differ, solved with a tile-by-tile counting table and a take-away trick. (Level 5 of 5)
  Eight tiles are in a row, each red, white or blue, and tiles next to each other must be different colors. The first tile is red and the last is blue. How many ways can the row be colored?
  Vantee builds the row one tile at a time and keeps score for each ending color. Then try nine tiles yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `Eight tiles are in a row. Each tile is red, white or blue, and tiles next to each other must be different colors. The first tile is red and the last tile is blue. How many ways can the row be colored?\n(A) 42  (B) 43  (C) 64  (D) 85  (E) 128\n\nComment your answer before you watch the solution!`
