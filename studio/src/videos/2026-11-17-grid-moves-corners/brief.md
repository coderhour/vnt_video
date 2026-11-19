# Build brief: 2026-11-17-grid-moves-corners

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-865` (difficulty 5). Answer **17, choice C**.
Every move adds 1 to one corner-or-center square and 1 to one edge square (checkerboard colors), so the two group totals
stay equal: edge sum = 1 + 2 + 3 + 4 + 7 = 17. Variant answer **14** (center).
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on and arithmetic lines have caption overrides in `narration.json` `captions` (`+`, `×`, `−`). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Hook pattern: **surprise** ("Five numbers on this grid lock in the total of the other four squares." 13 words, ~5 s).

The bank has **no figure**. Choices (letters fixed): A 10, B 16, C 17, D 20, E 34.
The question doesn't say which corner shows which number; the video places them **clockwise from the top left**:
top-left 1, top-right 2, bottom-right 3, bottom-left 4, center 7 (example L2 says this out loud; use the same placement from frame 0).

## Visual vocabulary (one meaning each, whole video)
- **Main grid**: 3×3, cell 170 px, 8 px gap, rounded 12 px, fill `#f1f3f5`, 3 px `#c9ced6` outline. Default spot: left half,
  top-left (220, 190) → cell (r, c) top-left = (220 + c·178, 190 + r·178), r = row from top, c = column; grid spans x 220–746,
  y 190–716. Cell numbers centered, Nunito 800, 80 px, `#333333`.
  Names: corners TL (0,0), TR (0,2), BR (2,2), BL (2,0); center C (1,1); edge squares T (0,1), R (1,2), B (2,1), L (1,0).
- **Unknown edge square** = a grey `?` (80 px, `#9aa1ab`) in the cell.
- **A move** = a rounded "domino" outline (4 px, primary `#0cc281`) around exactly two side-sharing cells, with a `+1` chip
  popping on each of the two cells, then their numbers tick up by 1. Several moves on the same pair: the domino stays, a small
  counter `×n` sits on the shared edge and steps up one at a time (discrete, never a smooth count through other values).
  Never draw a domino around two cells that only touch at a corner.
- **Checkerboard colors** (from `color` L1 on): green group = corners + center, light tint of success `#21c45d` (25%);
  purple group = edge squares, light tint of secondary `#7b61ff` (25%). Totals shown as two pill counters:
  `green total` (green pill) and `purple total` (purple pill). Keep the cell numbers readable over the tints.
- **Right panel** x 860–1860: equation rows ≥ 56 px, one idea per row, KaTeX via `Tex`.
- Correct answer: success ring + chime at the END of the reveal line. Traps: ✗ badge + error `#ef4343` text.

## Scenes

**intro** (chapter "The question"; 1 line; figure from frame 0)
- Frame 0: main grid, centered-left, with 1, 2, 3, 4 in the corners (clockwise from TL), 7 in the center, `?` in the 4 edge squares.
- On "Five numbers": the 5 known cells pulse in turn. On "lock in the total": a bracket/brace gathers the 4 `?` cells into a
  pill `? + ? + ? + ? = one fixed number` (or a padlock icon on a `sum = ?` pill). No 17, no colors.

**question** (no chapter) — the full question card is up at the START of L1 (by ~6 s).
- Card on the right panel, ≥ 48 px: "A 3 × 3 grid has 0 in every square. A move adds 1 to each of two squares that share a side.
  After some moves, the four corner squares show 1, 2, 3, 4 and the center square shows 7. What is the sum of the other four squares?"
- L1: Mark-sweep `3 × 3 grid`, `0 in every square`; the main grid resets to all `0` (all 9 cells show 0).
- L2: Mark-sweep `adds 1 to each of two squares that share a side`; one demo domino on TL+T: both go 0 → 1, then back to 0
  (fade the demo out; it's an illustration, not part of the puzzle).
- L3: Mark-sweep `1, 2, 3, 4`, `7`; the corners fill 1, 2, 3, 4 (clockwise from TL) and the center 7; edges become `?`.
- L4: Mark-sweep `sum of the other four squares`; choice row `(A) 10  (B) 16  (C) 17  (D) 20  (E) 34` (≥ 56 px), each chip
  lighting as read.
- L5 (name line): nothing new.

**asked** (no chapter)
- L1: demo domino on C+R (any side pair), `+1` on both cells (shown as small `+1` chips, cell numbers unchanged), tag
  `side by side: +1 each`. A ghost diagonal pair TL+C with ✗ `corner only: not a move`.
- L2: the 4 edge cells get an outline + label `edge` (T, R, B, L); on screen `4 edge squares`.
- L3: goal pill `edge total = ?` (green outline).

**try1** pause, `<Countdown seconds={5}>`; question card + choices visible, grid with `?` edges.

**example** (chapter "Solution 1: build one example") — grid restarts at all 0 on L1, then the targets 1, 2, 3, 4, 7 appear as
small grey "goal" badges in the top-right corner of those cells (so the kid sees what each cell needs). Right panel: a move log.
- L1: header `Build one example`.
- L2: four arrows sweep clockwise TL → TR → BR → BL placing goal badges 1, 2, 3, 4; center badge 7. Tag `clockwise from top left`.
- L3: domino TL+T, 1 move: TL 0→1, T 0→1. Log row `TL + top: 1 move`.
- L4: domino TR+T, 2 moves (step ×1, ×2): TR 0→1→2, T 1→2→3. Log `TR + top: 2 moves`.
- L5: domino BR+B, 3 moves: BR →3, B →3; then domino BL+B, 4 moves: BL →4, B →7. Log `BR + bottom: 3`, `BL + bottom: 4`.
- L6: domino C+B, 7 moves (×1…×7, quick but stepped): C →7, B →14. Log `center + bottom: 7`.
- L7: L and R cells pulse; they show `0`, tag `never moved`.
- L8: rows `top: 1 + 2 = 3`, `bottom: 3 + 4 + 7 = 14`. (The top cell already reads 3 and bottom 14.)
- L9: row `3 + 14 + 0 + 0 = 17`; `17` success green + chime at the END of the line. (Do not light choice C yet.)

**shift** (no chapter)
- L1: tag `different moves?`; the C+B domino highlighted with its `×7`.
- L2: one move hops from C+B to C+L: the C+B counter steps ×7 → ×6, a new domino C+L appears with ×1. Center stays 7.
- L3: B 14 → 13, L 0 → 1 (stepped). Row `3 + 13 + 1 + 0 = 17` (T, B, L, R order), `still 17!` tag.
  Then a `why?` chip (purple) to lead into the coloring.

**color** (chapter "Solution 2: color it like a checkerboard") — grid back to the puzzle state (1, 2, 3, 4, 7 and `?` edges).
- L1: tints come in: corners + center green, edges purple. Legend: green = `corners + center`, purple = `edge squares`.
- L2: walk the 12 side-sharing pairs (a domino flashing on each in turn, fast), each shows one green + one purple cell. Tag
  `every side pair: 1 green + 1 purple`.
- L3: one domino (e.g. TR+R): `+1` on the green cell and `+1` on the purple cell; the two total pills each tick +1.
- L4: pills `green total` and `purple total` both reset to `0 = 0`, then a few demo moves tick both together (1 = 1, 2 = 2,
  3 = 3); tag `always equal`.
- L5: row `green: 1 + 2 + 3 + 4 + 7 = 17` (terms light on the cells as summed).
- L6: `purple = 17` (the 4 `?` cells merge into the purple pill `17`); success green + chime at END of the line; choice
  chip (C) 17 lights green.
- L7: the corner numbers shuffle to a different placement (e.g. TL 3, TR 1, BR 4, BL 2; jump, don't slide) and the green total
  stays `17`. Tag `placement doesn't matter`.
- L8: card "Each move touches two squares? Look for two groups that grow together." (green outline).

**parity** (chapter "Solution 3: an odd-even check")
- L1: choice row returns at the top of the right panel.
- L2: domino demo: `+1` `+1` → grid total pill `+2`.
- L3: a counter `grid total: 0, 2, 4, 6, …` with an `always even` tag. (Show the sequence as written text, not a live counter.)
- L4: row `1 + 2 + 3 + 4 + 7 = 17` with tag `odd`.
- L5: row `17 + (edge sum) = even` → `edge sum = odd`.
- L6: choice chips 10, 16, 20, 34 get an `even` tag and fade/✗; 17 gets `odd` ✓ (green).
- L7: tag `only rules choices out` with small `without choices → use the coloring`.
- L8: tag `timed test: fast double check`.

**traps** (chapter "Common traps") — choice row at the top; each wrong chip gets ✗ when its trap starts.
- L1: chip A `10`: the 4 corner cells highlight (center not), tag `corners only`.
- L2: row `1 + 2 + 3 + 4 = 10`; then the center 7 pulses red-outlined with tag `forgot the center's 7 moves`.
- L3: chip B `16`: the TL cell showing 1 gets crossed out (skipped).
- L4: row `2 + 3 + 4 + 7 = 16`.
- L5: chip D `20`: TL corner with two arrows to T and L (`touches 2 edge squares`), tag `doubling the corners`.
- L6: row `10 × 2 = 20` (10 from L2); then one TL+T domino with tag `1 move → only ONE edge square +1`.
- L7: chip E `34`: row `17 × 2 = 34` with tag `whole grid total (green 17 + purple 17)`.
- L8: all four wrong chips show `even` tags together.

**variant** (chapter "Your turn: find the center")
- New grid (same style): corners 2, 3, 5, 6 (clockwise from TL: TL 2, TR 3, BR 5, BL 6), center `?`, edge squares blank with a
  bracket pill `edge squares add up to 30`. Card: "Same grid and moves, starting from all 0s. The corners show 2, 3, 5, 6, and
  the four edge squares add up to 30. What number is in the center?"
- L1: grid of 0s draws in. L2: corners fill 2, 3, 5, 6; the `= 30` pill. L3: center `?` pulses.

**try2** pause, `<Countdown seconds={5}>`; variant card + grid visible. No colors, no 16, no 14.

**variant-answer** (chapter "Find the center: the answer")
- L1: checkerboard tints on the variant grid; purple pill `purple total = 30`.
- L2: row `green: 2 + 3 + 5 + 6 = 16, plus center` → `16 + center`.
- L3: row `16 + center = 30`.
- L4: row `center = 30 − 16 = 14`; center cell shows `14`; success green + chime at END of the line.
- L5: row `16 + 14 + 30 = 60` with tag `even ✓`.

**recap** (chapter "Recap")
- L1: card row 1: "Color it like a checkerboard: every move adds 1 to each color." (mini grid with tints + a domino).
- L2: card row 2: "So the two color totals stay equal. Know one, know the other." (mini `green = purple`).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep hunting for patterns!" />` (0-based line index 2).

## Numbers that must be on screen per line (shown == said)
- intro: 5 (five known cells), 4 (`?` cells).
- question L1: 3 × 3, 0; L2: 1, 2 (two squares); L3: 4 corners, 1, 2, 3, 4, 7; L4: 4, 10, 16, 17, 20, 34.
- asked L1: 2, 1; L2: 4; L3: — .
- example L2: — (clockwise placement shown); L3: 1, 1 move; L4: 2, 2 moves; L5: 3, 4; L6: 7, 7 moves; L7: 0;
  L8: 1 + 2 = 3, 3 + 4 + 7 = 14; L9: 3 + 14 + 0 + 0 = 17.
- shift L2: 1 move (×7 → ×6, ×1); L3: 13, 1, 17.
- color L3: 1, 1; L4: 0, equal totals; L5: 1 + 2 + 3 + 4 + 7 = 17; L6: 4 edge squares, 17; L7: 17; L8: 2.
- parity L2: 1, 2 squares, +2; L3: 0, twos, even; L4: 5, 17, odd; L5: 17, even, odd; L6: 10, 16, 20, 34, 17.
- traps L1: 10, 4 corners; L2: 1 + 2 + 3 + 4 = 10, 7; L3: 16, 1; L4: 2 + 3 + 4 + 7 = 16; L5: 20, 2 edge squares;
  L6: 10 × 2 = 20, ONE; L7: 34, 17 × 2; L8: 4 (all four), even.
- variant L2: 2, 3, 5, 6, 4 edge squares, 30. variant-answer L1: 30; L2: 2 + 3 + 5 + 6 = 16; L3: 16, 30; L4: 30 − 16 = 14;
  L5: 16 + 14 + 30 = 60.
- Never show 17 before example L9 (no live sum on the edges in intro/question/asked; the example's cell numbers T and B reach
  3 and 14 only, never 17). Never show 14 (or 16 as "green total", or any colors on the variant grid) before variant-answer.
- `verify.py` asserts every number above (and that all 14,400 valid move sets give 17).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Find the hidden sum"** (or "What's the hidden sum?"). Figure: the 3×3 grid, big, corners
1, 2, 3, 4 (clockwise from TL), center 7, the four edge squares as bold `?` in purple, plus one `+1 +1` domino on a side pair
(e.g. TR+R). No 17, no checkerboard tints, no captions, no choice row.

## meta.json text (step 7)
- **title** (68 chars): `AMC 8 Practice: 3x3 Grid Moves Puzzle — Can You Find the Hidden Sum?`
- **description**:
  ```
  AMC 8 practice problem on a 3×3 grid where each move adds 1 to two neighboring squares, solved by building an example, a checkerboard coloring and an odd-even check. (Level 5 of 5)
  A 3 × 3 grid starts with 0 in every square. A move adds 1 to each of two squares that share a side. After some moves, the corners show 1, 2, 3, 4 and the center shows 7. What is the sum of the other four squares?
  Vantee builds one set of moves, then colors the grid to see why the sum never changes. Then find a missing center yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `A 3 × 3 grid starts with 0 in every square. A move adds 1 to each of two squares that share a side. After some moves, the four corners show 1, 2, 3, 4 and the center shows 7. What is the sum of the other four squares?\n(A) 10  (B) 16  (C) 17  (D) 20  (E) 34\n\nComment your answer before you watch the solution!`
