# Build brief: 2026-12-15-grid-lines-by-three

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c3-024` (difficulty 5). Answer **706** (choice D,
index 3). Variant (cells from 1 to 5, same eight lines) answer **2,561**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for the lines the auto-converter gets wrong (zero/one).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG; the grid is a plain 3×3 board, nothing measured, so there is no off-scale concern.

Near-twin (same topic, NOT the same problem): `2026-11-29-zero-one-even-grid` (fill free cells, the rest is forced) and
`2026-11-19-2a3b4c-by-9`. Keep visuals different: no 0/1 shading grid look, no digit strip. Here the look is
**remainder-colored tiles**.

Bank prompt (verbatim on the question card): "Each of the \(9\) cells of a \(3 \times 3\) grid is filled with a number
from \(\{1, 2, 3, 4\}\). For how many such grids is the sum of the three numbers in every row, every column, and each of
the two main diagonals a multiple of \(3\)?"
Choices (in this order, lettered A–E): 512, 562, 704, 706, 720.

Hook pattern: **direct challenge, plain question** ("How fast can you count Matteo's grids with every line a multiple of
three?", 14 words, one line). No size claim, no method named, no choice ruled out. Matteo is only the hook's character;
the question card has no name.

## Global rules
- The full question card AND the five-choice row are on screen by ~8 s (from question L1, "Hi, I'm Vantee.").
- Never show 706, a ✓ on choice D, or "192" before sol1-weigh L7 (192 first appears on sol1-weigh L5, 706 on L7).
  Never show "27" before sol1-force L2, "24" before sol1-weigh L2, "512 = 2⁹" before sol1-weigh L4.
- Pre-pause scenes (intro, question, asked, try1): no remainders, no colors by remainder, no "mod", no counts.
- Never show the variant's answer 2,561, or 64 / 1,536, before variant-answer (2,561 only on its L6).
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: numbers on screen per line are the numbers that line speaks (plus the grid's cell values it describes).
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `2^9`, `2^3` (superscripts) and `\times`;
  no `\tfrac`. No "≡", no "mod" anywhere on screen; write "remainder".
- Never chain equations: `24 × 8 = 192` and `512 + 1 + 1 + 192 = 706` are separate rows.
- Answer reveals (sol1-weigh L7, variant-answer L6): chime at the END of the line; the strong motion beat goes there.
- Trap cards use error red `#ef4343`; the correct count / D chip uses success `#21c45d`.

## Shared visual: the grid + remainder tiles
Main grid: 3×3, cells 170 px, centered at (960, 470) unless stated; thick rounded outline `#333333`, 6 px gap.
Cell names (for this brief only, never on screen): a b c / d e f / g h i.
Remainder colors (from sol1 on): remainder 0 = grey `#9aa3ad` tile, remainder 1 = primary green `#0cc281` tile,
remainder 2 = secondary purple `#7b61ff` tile; white number on the tile.
A small legend card ("remainder 0: 3", "remainder 1: 1 or 4", "remainder 2: 2") built in sol1-remainders and kept as a
mini legend top-right (x ≈ 1600, y ≈ 120) through sol1 and traps. The "1 or 4" entry gets a "×2" badge.
Line highlight: a translucent rounded bar over the 3 cells of a line (rows/cols horizontal/vertical, diagonals rotated).
"Rising diagonal" = bottom-left g → center e → top-right c.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the empty 3×3 grid, big (cells 200 px), center. The eight line bars sweep in one by one quickly (3 rows, 3 columns,
2 diagonals, ~0.25 s apart), each ending with a small "?" badge at its end. A soft "1 · 2 · 3 · 4" chip row under the grid.
Numbers on screen: 1, 2, 3, 4 and "3" in a "sum = multiple of 3" pill (faded in on "multiple of three").

### question, 4 lines
Grid shrinks to the left (center (420, 430), cells 130 px). The full prompt card appears right of it on L1, and the
A–E choice row (512 · 562 · 704 · 706 · 720) under the card, also on L1, so both are on screen by ~5–8 s.
- L2: highlight "3 × 3 grid" and "{1, 2, 3, 4}" in the prompt; the grid fills with one sample of digits 1–4 in grey text
  (sample only, e.g. 4 2 1 / 3 3 1 / 2 4 3; don't make it a valid grid, don't claim it is). Numbers: 3, 1, 2, 3, 4.
- L3: highlight "every row, every column, and each of the two main diagonals" and "multiple of 3"; clear the sample.
- L4: pulse each choice chip as it is said.

### asked, 1 line
Counter row "3 rows + 3 columns + 2 diagonals = 8 lines" built as the line bars flash on the grid by group.
Then a small note "numbers may repeat" with one row filled 4, 4, 1 (no sum shown). Numbers: 8, 3, 3, 2, (4, 4, 1).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt + choice row still visible, calm.

### sol1-remainders (chapter "Solution 1: fill and force"), 3 lines
- L1: the four numbers 1, 2, 3, 4 as big chips; "÷ 3 → remainder" label. Numbers: 3.
- L2: chips sort into three bins: 3 → bin "remainder 0" (grey), 2 → bin "remainder 2" (purple), 1 and 4 → bin
  "remainder 1" (green). Numbers: 3, 0, 2, 1, 4.
- L3: the green bin glows; a "×2" badge "two numbers!" pops on it (small beat). Then the bins shrink into the mini legend
  top-right. Grid returns center-left (center (700, 470), cells 170 px), empty. Numbers: 1, 2.

### sol1-force, 7 lines
Grid center (700, 470). An equation/notes column on the right (x ≈ 1150–1850).
- L1: cells a, b, d glow (dashed outline, "free" tag). Numbers: 3.
- L2: each free cell shows a tiny "0/1/2" spinner; row `3 × 3 × 3 = 27 starts`. Numbers: 3, 27.
- L3: a = 0 (grey), b = 1 (green), d = 2 (purple) drop in. Top-row bar: c fills **2**; note `0 + 1 + 2 = 3`. Left-column
  bar: g fills **1**. No sums on screen (this line doesn't say them). Numbers: 0, 1, 2.
- L4: rising-diagonal bar (g → e → c): e fills **0**. No sum note. Numbers: 2, 1, 0.
- L5: three bars one after another: middle column → h = **2**, middle row → f = **1**, other diagonal (a, e, i) → i = **0**.
  Each bar gets a small ✓ only (no sum notes). Numbers: 2, 1, 0.
  Final grid: 0 1 2 / 2 0 1 / 1 2 0.
- L6: bottom-row bar and right-column bar flash **green with a ✓** (nothing filled; they just work): notes `1 + 2 + 0 = 3`,
  `2 + 1 + 0 = 3`. A small "Solution 2: why?" tag. Numbers: 3.
- L7: the example grid shrinks into a slot of a 3 × 9 wall of mini grids; row "27 remainder grids". Numbers: 27.

### sol1-weigh, 7 lines
The 27 mini remainder grids in a 3 × 9 wall (each ~110 px, tiles colored by remainder), top of stage (y ≈ 140–520).
Get the 27 grids from verify.py's `R` (or the step formula below), not by hand.
- L1: the 3 one-color grids (all 0, all 1, all 2) lift out to the left and get a box "same remainder everywhere: 3".
  Numbers: 3, 27.
- L2: the other 24 get a box; one of them zooms (the Sol1 example 0 1 2 / 2 0 1 / 1 2 0) with counters
  "0: 3, 1: 3, 2: 3". Numbers: 24, 3.
- L3: on the zoomed grid each green tile flips to show "1 or 4"; grey shows "3", purple "2". Legend "×2" badge pulses.
  Numbers: 1, 4.
- L4: all-ones grid: row `2^9 = 512`; all-zeros and all-twos: "1" under each. Numbers: 2, 9, 512, 1.
- L5: under the 24 box: `2^3 = 8 each`, then row `24 × 8 = 192`. Numbers: 2, 3, 8, 24, 192.
- L6: sum row `512 + 1 + 1 + 192`, left side only (no "="). Numbers: 512, 1, 1, 192.
- L7: `= 706` is appended to the L6 row, giving the single equation `512 + 1 + 1 + 192 = 706`;
  choice D chip (706) turns green with ✓. Strong beat + chime at line end. Numbers: 706.

### sol2 (chapter "Solution 2: steps across and down"), 7 lines
Big grid center (760, 470), cells 170 px. Notes on the right.
- L1: title pill "Build it from steps". Numbers: 27.
- L2: three dials: "start" (top-left cell), "right step" (→ arrow over the top), "down step" (↓ arrow on the left), each
  0/1/2; row `3 × 3 × 3 = 27 grids`. Set start 0, right step 1, down step 2. Numbers: 3, 27.
- L3: fill the grid by moves: top row 0 → +1 → +1 gives 0, 1, 2; then each column steps down by +2 with wrap
  (2 + 2 → 4 → wraps to 1, shown as "4 → 1" small, grey). Result 0 1 2 / 2 0 1 / 1 2 0 — the SAME grid as Sol1's example
  (flash a "same as before!" tag). Numbers: 2.
- L4: one line bar at a time: top row (its step = right step), left column (down step), main diagonal (right + down),
  rising diagonal read from bottom-left (right − down). Labels "start", "start + step", "start + 2 steps" on its cells,
  and the line's own step named beside it. Numbers: 2.
- L5: row "3 starts + 3 steps" → "multiple of 3 ✓"; all 8 line bars flash green. Numbers: 3.
- L6: right step ≠ 0: each row highlighted in turn, "0, 1, 2 once each" → counter "three of each". Then a mini grid with
  right step 0, down step 1 (rows 0 0 0 / 1 1 1 / 2 2 2): each COLUMN carries 0, 1, 2 → also three of each.
  Numbers: 0, 1, 2, 3.
- L7: "When to use it" pill: "to be sure no grid is missing or extra". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, the others dimmed.
- L1 (A, 512): mini all-green grid with "1 or 4" tiles and row `2^9 = 512`; then a red tag "misses grids with 2s and 3s"
  next to the sol1 example grid. Numbers: 512.
- L2 (C, 704): the all-0 and all-2 mini grids crossed out by the trap (shown red-dashed, "skipped"), row `512 + 192 = 704`;
  then they come back green with "1 each". Numbers: 704, 2, 512, 192.
- L3 (B, 562): rising diagonal bar with a red "÷ 3 ?" tag, and the row `27 ÷ 3 = 9 grids?` (red). Numbers: 562, 3, 27, 9.
- L4: row `512 + 2 + 6 × 8 = 562` (red). Then show what verify.py proves: on the Sol1 example grid, with the other seven
  lines satisfied, the second (rising) diagonal's bar turns green by itself: "that rule comes free" → "27 grids, not 9".
  Strike the red `= 562` row (it's the trap's count). Numbers: 9, 512, 2, 6, 8.
- L5 (E, 720): the 26 non-all-ones grids, each with a red "× 8" badge. Numbers: 720, 26, 8.
- L6: row `512 + 26 × 8 = 720` (red); then the all-0 and all-2 grids get green "1" badges replacing their red "8"; strike the
  row. Numbers: 512, 26, 8, 1.

### variant (chapter "Your turn: one to five"), 1 line
Empty grid + chip row "1 · 2 · 3 · 4 · 5" + "every line: multiple of 3" + "How many?". Numbers: 8, 1, 2, 3, 4, 5.
No choices, no hints, no remainder colors.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "One to five: the answer"), 6 lines
- L1: the 27-grid wall returns (small); legend updates: "remainder 2: 2 or 5" gets its own "×2" badge. Numbers: 27, 2, 5.
- L2: all-ones `2^9 = 512`, all-twos `2^9 = 512`, all-zeros "1". Numbers: 512, 1.
- L3: zoomed mixed grid: 3 green + 3 purple tiles flip to "1 or 4" / "2 or 5"; row `8 × 8 = 64`. Numbers: 3, 8, 64.
- L4: row `24 × 64 = 1,536`. Numbers: 24, 64, 1,536.
- L5: sum row `512 + 512 + 1 + 1,536` (no "=" yet). Numbers: 512, 1, 1,536.
- L6: `= 2,561` + green "2,561 grids" badge, chime at line end. Numbers: 2,561.

### recap (chapter "Recap"), 3 lines
- L1: card "Count the remainder patterns first. Here, 3 cells decide everything." (the 3 free cells glow on a mini grid).
  Numbers: 3.
- L2: card "Then weigh each pattern by how many real numbers fit each cell" with the "1 or 4 → ×2" legend. No numbers
  beyond 1, 4, 2 in the legend.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy grid hunting!" />`.

## TTS notes
- "three by three grid" must keep "by"; "two to the ninth", "two cubed" as written.
- "one, two, three, or four" lists must keep every number.
- "<short pause>" before the reveal lines is intentional; the reveal number is its own line.
- "Choice" letters are not spoken (values only), so no bare letter starts a line.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Rows, Columns AND Diagonals"** (the title says "Every Line", so no shared words).
Figure: the 3×3 grid big, filled with digits 1–4 as "?" tiles, all 8 line bars drawn as colored sums ending in "÷ 3 ?"
badges. Never 706, no choice row, no remainder colors, no 27.

## Titles (5 title + thumb-hook pairs)
1. `3×3 Grid, Every Line a Multiple of 3 | AMC 10 Counting` + "Rows, Columns AND Diagonals" ← picked
2. `Every Line a Multiple of 3: How Many Grids? | AMC 10 Counting` (61 chars, over) + "Only 1, 2, 3, 4"
3. `Fill a 3×3 Grid With 1 to 4: Every Line Works? | AMC 10 Counting` (64, over) + "All 8 Sums?"
4. `Can You Count These 3×3 Grids? | AMC 10 Counting` + "Divisible by 3?"
5. `Rows, Columns, Diagonals: All Multiples of 3 | AMC 10 Counting` (62, over) + "1s to 4s Only"
Pick 1 over 4: it carries the search words a parent types ("3×3 grid", "multiple of 3") within 55 chars; 4 has a hook but
no search words.

## meta.json
Written at `videos/2026-12-15-grid-lines-by-three/meta.json` (title, description without chapters, pinned_comment,
`"mp4": "pending"`). The builder adds the chapter lines from tts.py and "Sound effects: Freesound (CC0)." if SFX are used.
