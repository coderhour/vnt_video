# Build brief: 2026-11-18-cube-pile-grid

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-622` (difficulty 5). Answer **6, choice A**
(most 15, fewest 9). Variant answer **8** (most 16, fewest 8), never shown or said before `variant-answer` L3 (16) / L5 (8, 8).
`narration.json` (50 lines) and `verify.py` (`python3 verify.py`, ~30 s, brute force over every pile) are the contract.
Don't change maths or meaning; reword only for TTS and list every reworded line. `caption_digits` is on.
Line numbers are 1-based within each scene. Coordinates: px on the 1920×1080 frame, y down. Stage above y ≈ 860.
Hook pattern: **which is bigger / guess first** ("Nine squares, two views. Could this pile hold more than nine cubes? Yes or no?").
The hook is closed on `sol1-max` L5 ("So yes…").

Choices (letters fixed): **A 6, B 7, C 8, D 9, E 15**.
Question card text (plain): "A pile of unit cubes stands on a 3 by 3 grid of squares. Each cube sits on the grid or on top of
another cube. The views from the front and from the right side are shown. What is the difference between the largest and the
smallest number of cubes the pile could have?"

## Orientation convention (state it once, keep it everywhere)
- Columns **L, M, R** = left, middle, right as seen from the front. Rows **F, Mi, B** = front, middle, back.
- **Front view** (bank figure, left picture): columns L, M, R are **3, 1, 2** cubes tall.
- **Right view** (bank figure, right picture): left to right = **F, Mi, B** (standing on the right, your left hand points to the
  front) = **3, 3, 1**.
- The answer doesn't depend on which way the right view is read, but every picture must match the narration.

## The core figures (build once, reuse)
1. **Views panel** = the bank's SVG redrawn at ~2.5× (cube 64 px, light gray `#e6e6e6` with dark outline): Front view at
   x ≈ 110–302, ground line y ≈ 600; Right view at x ≈ 420–612, same ground line; labels "Front view" / "Right view" (≥ 40 px)
   below. These ARE the question, so they are exact (cube counts are the data); nothing else here is to scale or measurable.
2. **Grid map** (top-down 3×3, cell 140 px): x 1000–1420, y 190–610. **Front row F is the BOTTOM row** (y 470–610, nearest
   the viewer), Mi middle (330–470), B top (190–330). Column L left. A small "front" arrow/label under the grid, "back" above.
   - Front-view chips (violet `#7b61ff`) under each column, y ≈ 660: **3 / 1 / 2** (L / M / R).
   - Right-view chips (green `#0cc281`) right of each row, x ≈ 1470: **3** (F, bottom), **3** (Mi), **1** (B, top).
   - Cell numbers (≥ 56 px, centered) = stack heights; an empty cell = no cubes.
   - Optional, nice: a small isometric pile next to the grid map (x ≈ 1500–1880) that grows with the cell numbers. If you do it,
     keep it to discrete steps (a cell's stack appears whole), never a smooth tween through other totals.
3. Equation rows / totals go in a slot below or right of the grid (x ≈ 1000–1880, y ≈ 700–840), one idea per row.

## Global leak rules
- Before `sol1-max` L5: no 15, no 9 as a total, no 6 as an answer, no filled cell numbers. The grid map before `try1` is EMPTY
  (only the view chips). No sliding counters that pass through choice values.
- Variant: no 16 and no 8 as a total before `variant-answer` L3 / L5. The variant grid map is empty until `variant-answer` L1.
- Answer chip **6 · Choice A** lands on `sol1-answer` L1 (chime at the END of the line; the one strong motion beat).

## intro (1 line) — chapter "The question"
- L1: Views panel + empty grid map on screen from frame 0. Big text "More than 9 cubes?" with two pill buttons "Yes" / "No".
  Numbers: 9 (the grid's 9 squares: briefly count/flash the 9 cells), 2 views. The question card starts sliding in at the line end.

## question (5 lines)
- L1–L3: question card (text above, top-right x ≈ 700–1880, y ≈ 80–420 — move the grid map off while it's up, keep the views
  panel), Mark sweep on the sentence being read. Numbers: L1 "3 by 3".
- L4: Choices row: A 6, B 7, C 8, D 9, E 15. Numbers: 6, 7, 8, 9, 15.
- L5 ("Hi, I'm Vantee."): card stays; no new numbers.

## asked (3 lines)
- L1: Grid map back (empty). Front view's columns highlight one by one; violet chips 3, 1, 2 fly from the front view's columns
  to under the grid's columns. Numbers: 3, 1, 2.
- L2: Small top-down sketch: the grid with a stick figure / eye icon on its RIGHT side, a hand arrow pointing to the front row.
- L3: Right view's columns highlight left to right; green chips 3, 3, 1 fly to the right of rows F, Mi, B (bottom to top).
  Goal chips "most = ?" and "fewest = ?". Numbers: 3, 3, 1.

## try1 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`), views panel + empty grid map + choices visible.

## sol1-max (5 lines) — chapter "Solution 1: build both piles"
- L1: Grid map, empty, title chip "Biggest pile". No numbers.
- L2: Pick cell L-F: its column chip (3) and row chip (3) both pulse; a small note "smaller of column and row". No new numbers
  beyond the chips.
- L3: Middle column cells (M-F, M-Mi, M-B) and back-row cells (L-B, R-B) fill with **1**. Highlight column M and row B. Number: 1.
- L4: Rows F and Mi fill with **3, 1, 2** (L, M, R; the M cells already show 1). Highlight rows F and Mi and their 3 chips.
  Final map: F row 3 1 2, Mi row 3 1 2, B row 1 1 1. Numbers: 3, 1, 2.
- L5: Row sums at the right of each row: 6, 6, 3; total row `6 + 6 + 3 = 15`; the "More than 9 cubes?" text returns with "Yes!"
  ticked. Optional isometric pile of 15. Numbers: 6, 6, 3, 15, 9.
  Quick check note (no voice needed): the filled map still shows 3, 1, 2 from the front and 3, 3, 1 from the right.

## sol1-min (8 lines)
- L1: Fresh empty grid map, chip "Smallest pile". No numbers.
- L2: Rows F and Mi's green 3 chips pulse; column L's violet 3 pulses; columns M (1) and R (2) get a faint "too short for 3".
  Numbers: 3 (×2).
- L3: **3** appears in L-F and L-Mi. Row `3 + 3 = 6`. Numbers: 3, 3, 6.
- L4: Column R's 2 chip pulses; cell R-B gets a red ✗ ("back row: 1 tall"); **2** appears in R-F. Numbers: 2, 1 (the back-row chip).
- L5: Column M and row B highlight as crossing bands; **1** drops into M-B (their crossing). Numbers: 1.
- L6: Total row `6 + 2 + 1 = 9`. Final map: L-F 3, L-Mi 3, R-F 2, M-B 1, all others empty. Optional isometric pile of 9.
  Numbers: 6, 2, 1, 9.
- L7: The three cells L-F, L-Mi, R-F outline in violet ("3 squares"); the back row outlines red ("none here"). Note that R-Mi
  would work too for the 2 (verify.py: 2 fewest piles), so don't claim front is the only spot. Numbers: 3 (squares).
- L8: Back row flashes, "+1"; stamp "fewest = 9". Numbers: 1, 9.

## sol1-answer (1 line)
- L1: Row `15 - 9 = 6` (both maps small side by side, 15 and 9 labelled), answer chip **6 · Choice A**, chime at line end.
  Numbers: 15, 9, 6, A.

## sol2 (10 lines) — chapter "Solution 2: layers and pairs"
Left: grid map. Right panel: a 3-row layer stack (Layer 1 / 2 / 3).
- L1: Chip "Most: layer by layer". No numbers.
- L2: Rule text: "cube on layer k ⇐ column reaches k AND row reaches k". No numbers (k is fine, or write it in words).
- L3: Layer 1: all 9 cells shade light green; all chips light. Numbers: 1, 9.
- L4: Layer 2: columns L and R (chips 3, 2) and rows F, Mi (chips 3, 3) light; their 4 crossing cells shade. Row `2 × 2 = 4`.
  Numbers: 2, 2, 4.
- L5: Layer 3: column L and rows F, Mi light; 2 cells shade. Rows `1 × 2 = 2`, then `9 + 4 + 2 = 15`. Numbers: 1, 2, 2, 9, 4, 15.
- L6: Switch to "Fewest: pair the heights": two chip lines, `Front: 3 1 2` (violet) and `Right: 3 3 1` (green). Numbers: 3, 1, 2, 3, 3, 1.
- L7: Lines connect front 3 ↔ one right 3, front 1 ↔ right 1. Each pair becomes one tower icon. Numbers: 3, 3, 1, 1.
- L8: Unpaired right 3 and front 2 glow orange, each gets its own tower icon. Numbers: 3, 2.
- L9: Rows `3 + 1 + 3 + 2 = 9`, then `15 - 9 = 6` ✓. Numbers: 3, 1, 3, 2, 9, 15, 6.
- L10: "When?" chip: "big grids: no drawing". No numbers.

## traps (4 lines) — chapter "Common traps"
Trap cards (red `#ef4343` for the wrong value), each with a mini grid map.
- L1: Two cards: **E 15** = "the most" (mini max map), **D 9** = "the fewest" (mini min map), both stamped "not the difference".
  Numbers: 15, 9.
- L2: Card **C 8**: `15 - 7 = 8`, mini map L-F 3, L-Mi 3, M-B 1. Row `3 + 3 + 1 = 7`. Numbers: 8, 7, 3, 3, 1.
- L3: That mini map's front view drawn small: columns 3, 1, **0** with the R column red ("needs 2!"). Numbers: 2 (and 3, 1, 0 on the
  small view; 0 is shown as an empty column, it's not said).
- L4: Card **B 7**: `15 - 8 = 7`, mini map L-F 3, L-Mi 3, R-F 2, row `3 + 3 + 2 = 8`; the empty M-B cell pulses red with a
  ghost "1" ("shared cube"). Numbers: 7, 15, 8, 3, 3, 2.

## variant (2 lines) — chapter "Your turn: a variant"
New front/right view pictures in the bank style (front: L 2, M 2, R 3; right, left to right = F, Mi, B: 3, 1, 2) and an empty
grid map with chips: violet 2 / 2 / 3 under the columns, green 3 (F, bottom) / 1 (Mi) / 2 (B, top).
- L1: Front view appears, chips 2, 2, 3. Numbers: 2, 2, 3.
- L2: Right view appears, chips 3, 1, 2; goal chip "most − fewest = ?". Numbers: 3, 1, 2.

## try2 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`), variant views + empty grid map visible.

## variant-answer (5 lines)
- L1: Row F (chip 3) fills **2, 2, 3**; row sum 7. Numbers: 3, 2, 2, 3, 7.
- L2: Row Mi (chip 1) fills 1, 1, 1 → sum 3; row B (chip 2) fills 2, 2, 2 → sum 6. Numbers: 1, 3, 2, 6.
- L3: Row `7 + 3 + 6 = 16`. Numbers: 7, 3, 6, 16.
- L4: Pair lines: `Front: 2 2 3`, `Right: 3 1 2`; connect 3↔3, one front 2↔right 2; leftovers front 2 and right 1 glow orange.
  Numbers: 3, 3, 2, 2, 2, 1.
- L5: Rows `3 + 2 + 2 + 1 = 8`, `16 - 8 = 8`, answer chip **8** (chime at line end). Numbers: 3, 2, 2, 1, 8, 16, 8.

## recap (4 lines) — chapter "Recap"
- L1: Card "Most: every square as tall as both views allow" + mini max map (3 1 2 / 3 1 2 / 1 1 1). No numbers said.
- L2: Card "Fewest: one stack per equal pair + one per leftover" + the pairing graphic. No numbers said.
- L3: Card "Then: most − fewest".
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Keep stacking!" />` (0-based index 3 = the 4th line).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook (96 px, 2 lines max): **"More Than 9 Cubes?"**; figure: the two views (big) + the empty 3×3 grid
map with the view chips. Never 15, 9 as a total, 6, or any filled cell numbers.

## meta.json text
- **title** (58 chars): `More Than 9 Cubes? Two Views, One Pile | AMC 8 3D Geometry`
- **description**:
  ```
  Front view 3, 1, 2. Right view 3, 3, 1. How many cubes could this pile hold, at most and at least?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on cube stacks seen from the front and the side: the largest and smallest pile on a 3 by 3 grid, solved by building both piles, then by counting layers and pairing equal heights (Level 5 of 5).
  Fill each square as tall as both views allow for the biggest pile.
  Then find which stacks the views force for the smallest one, and try a variant yourself.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `A pile of cubes on a 3 by 3 grid looks like 3, 1, 2 from the front and 3, 3, 1 from the right. What is the difference between the largest and the smallest number of cubes it could have? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_mock_test_template:c2-622`, `created`: `2026-11-18`, `posts`: [].
