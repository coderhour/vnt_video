# Build brief: 2026-11-29-grid-whole-diagonals

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-490` (difficulty 5). Answer **39** (choice D,
index 3). Variant (7 across, 5 down) answer **22**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (plus a few `captions` overrides). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "The figure is a grid of unit squares, \(8\) across and \(6\) down. How many
rectangles with sides on the grid lines have a diagonal whose length is a whole number?"
Choices (in this order, lettered): A 19, B 21, C 38, D 39, E 40.

Hook pattern: **person + question** ("Every rectangle on this grid has a corner-to-corner line. Guess how many come out whole!").
Not trap-first (the tempting 38 is next to the answer). No size claim, no method named, no choice ruled out.

## The figure (no off-scale issue)
The figure is the grid itself: 8 × 6 unit squares, drawn exactly (cell 80 px → 640 × 480; main-figure origin top-left at
(160, 250) when the figure sits left of a panel, or centered when alone). There are no labelled lengths before the pause,
so nothing can act as a ruler for 39. Grid lines `#333333` at 3 px, light fill. Corners of every rectangle drawn ON grid
points only; slides step from grid point to grid point (never tween through half-cells).
Naming: "W wide, H tall" = W cells across, H cells down. Always label shapes this way on screen ("3 wide × 4 tall"),
never a bare "3×4", which is ambiguous.

## Global rules
- Before try1 (intro, question, asked): never draw a 3-wide 4-tall, 4-wide 3-tall or whole-grid rectangle with its
  diagonal, and never show 5, 10, a square-number list or "Pythagoras". the sample sample rectangle in the intro is
  **3 wide × 2 tall** (from grid point (1,1) to (4,3)), its diagonal drawn as a dashed line with a "?" tag. Asked L1 may
  flash a 1×1 square and then the whole grid OUTLINE (no diagonal, no length) to show "any size".
- Never show 39 (or a ✓ on D) before sol1-count L7. No running total: L6 shows `18 + 20 + 1 =` with NO intermediate 38,
  and 39 appears only on L7.
- **No counters ticking 1, 2, 3 … through the copies** (a 1→20 tick passes 19, a 1→18+20 running total passes 38). Count
  spots as two short rows: "across: 6 spots" (ghost outlines stepping 6 times) and "down: 3 spots", then `6 × 3 = 18`.
- Never show the variant's 22 (or 10 / 12) before variant-answer; `10 + 12 =` on L5 with no answer until L6.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (none planned).
- Answer reveals (sol1-count L7, variant-answer L6): chime at the END of the line. Trap cards in `#ef4343`, the
  correct count in `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 8 × 6 grid big, center, with the 3-wide 2-tall rectangle outlined in purple `#7b61ff` with a dashed diagonal and a "?" tag, a ruler glyph sliding along it. "How many?"
pill on "How many come out whole?". No numbers.

### question, 4 lines
L1 ("Hi, I'm Vantee."): grid moves left (cell 60 px, top-left (120, 230)); the full prompt card (right side) AND the
choice row (A 19 … E 40, as chips under the card) appear on this line, so both are up by ~6–8 s.
- L2: highlight "8 across and 6 down" in the prompt; tick labels 8 / 6 on the grid's top and left edges. Numbers: 8, 6.
- L3: highlight "rectangles with sides on the grid lines" and "diagonal … whole number".
- L4: the choice chips pulse one by one as they're said. Numbers: 19, 21, 38, 39, 40.

### asked, 2 lines
- L1: flash a 1 × 1 cell outline, then the whole-grid outline (no diagonal). Note "squares count too" is NOT shown (not said).
- L2: on the sample 3-wide 2-tall rectangle, the dashed diagonal draws corner to corner; tag "whole number?".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-squares (chapter "Solution 1: hunt with square numbers"), 10 lines
Grid small on the left (cell 50 px, top-left (100, 200)); work rows on the right (x ≥ 640).
- L1: on the grid, a sample rectangle (keep the 3 wide × 2 tall) splits along its diagonal into two right triangles (one
  tinted). Numbers: 2.
- L2: row `width² + height² = diagonal²` (Pythagoras label). No numbers.
- L3: the whole grid outlined; row `8² + 6² = 64 + 36 = 100`, then `diagonal ≤ 10`. Numbers: 8, 6, 64, 36, 100, 10.
- L4: a strip of ten square tiles, appearing one per spoken number: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100.
- L5: question tag over the strip "= two smaller squares added?" (on "two smaller squares"). Numbers: 2.
- L6: tile 25 turns green; row `9 + 16 = 25` and a mini 3-4-5 triangle (sides labelled 3, 4, 5). Numbers: 25, 9, 16, 3, 4, 5.
- L7: tile 100 turns green; row `36 + 64 = 100`, mini triangle 6, 8, 10. Numbers: 100, 36, 64, 6, 8, 10.
- L8: row `49 − (1, 4, 9, 16, 25, 36) → 48, 45, 40, 33, 24, 13` (the six results appear as they are said).
  Numbers: 49, 48, 45, 40, 33, 24, 13 (the subtracted squares are already on the strip).
- L9: the 49 tile gets a grey ✗; then the remaining non-green tiles (1, 4, 9, 16, 36, 64, 81) each get a grey ✗ in quick
  succession (a quick visual sweep, each tile flashing its row of differences faintly is fine but optional; no new big
  numbers). Then a box "only 3 & 4, and 6 & 8". Numbers: 2 is said ("two side pairs") → no chip needed beyond the box.
- L10: on the grid, a 2 × 2 square with its diagonal and a red tag "never whole". No numbers.

### sol1-turn, 2 lines
Big grid again (cell 60 px). Shapes drawn in their top-left position with labels "W wide × H tall".
- L1: "3 wide × 4 tall" (teal `#0cc281`) ✓, then "4 wide × 3 tall" (purple) ✓. Numbers: 3, 4.
- L2: whole grid "8 wide × 6 tall" (amber) ✓; then a ghost "6 wide × 8 tall" sticking out below the grid, red ✗ with tag
  "only 6 down". Numbers: 8, 6.

### sol1-count, 7 lines
Grid left (cell 60 px); count rows right.
- L1: the 3-wide 4-tall rectangle at the top-left. Numbers: 3, 4.
- L2: it steps right one grid point at a time, leaving faint ghosts, 6 positions (no counter); row
  `across: 8 − 3 + 1 = 6`; then steps down, 3 positions; row `down: 6 − 4 + 1 = 3`. Numbers: 8, 3, 1, 6, 4.
- L3: row `6 × 3 = 18` (teal). Numbers: 6, 3, 18.
- L4: the 4-wide 3-tall rectangle steps right, 5 positions; row `across: 8 − 4 + 1 = 5`. Numbers: 4, 3, 8, 1, 5.
- L5: steps down, 4 positions; row `down: 6 − 3 + 1 = 4`, then `5 × 4 = 20` (purple). Numbers: 6, 3, 1, 4, 5, 20.
- L6: the whole grid flashes amber, row `whole grid: 1`; then the row `18 + 20 + 1 =` (no result yet). Numbers: 18, 20, 1.
- L7: `= 39` appears with the strong motion beat; choice D (39) chip turns green with ✓. Chime at line end. Numbers: 39.

### sol2 (chapter "Solution 2: famous right triangles"), 4 lines
A "famous triangles" panel: one triangle card per triple.
- L1: card 3-4-5 (green). Numbers: 3, 4, 5.
- L2: card 6-8-10 (green, "× 2"); card 9-12-15 ("× 3") turns red with tag "9 > 8: too wide". Numbers: 6, 8, 10, 9, 12, 15.
- L3: card 5-12-13 red, tag "12: too long". Numbers: 5, 12, 13.
- L4: pill "Know your triangles? Fast!" and a small "safety net" icon linking back to the square strip. No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1 (C 38): `18 + 20 = 38`, then the whole grid outline + diagonal "10" in green, tag "forgot me!". Numbers: 38, 18, 20, 10.
- L2 (A 19): `18 + 1 = 19`; the 4-wide 3-tall shape (purple) in green with tag "missed". Numbers: 19, 18, 1, 4, 3.
- L3 (B 21): `20 + 1 = 21`; the 3-wide 4-tall shape in green "missed". Numbers: 21, 20, 1, 3, 4.
- L4 (E 40): `18 + 20 + 1 + 1 = 40`, the two 1s labelled "8 wide × 6 tall" and "6 wide × 8 tall". Numbers: 40, 8, 6.
- L5: strike the second 1 (the 6-wide 8-tall ghost sticks out below the grid, red ✗). Numbers: 6, 8.

### variant (chapter "Your turn: a 7 by 5 grid"), 2 lines
A 7 × 5 grid (cell 70 px), centered, edge labels 7 / 5. L2: "How many?" pill. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "7 by 5 grid: the answer"), 6 lines
Grid left (cell 60 px), rows right.
- L1: `7² + 5² = 74`, `diagonal² ≤ 74`. Numbers: 7, 5, 74.
- L2: `74 < 81`; square strip up to 64 with 25 green, the rest ✗; card 6-8-10 red "won't fit". Numbers: 81, 25, 2, 6, 8, 10.
- L3: 3-wide 4-tall steps 5 across, 2 down; `5 × 2 = 10`. Numbers: 3, 4, 5, 2, 10.
- L4: 4-wide 3-tall steps 4 across, 3 down; `4 × 3 = 12`. Numbers: 4, 3, 12.
- L5: `10 + 12 =`.
- L6: `= 22` + green badge "22 rectangles". Chime at line end. Numbers: 22.

### recap (chapter "Recap"), 3 lines
- L1: card `width² + height² = a square number`. No numbers.
- L2: three step chips: "find side pairs" → "turn both ways" → "count the spots". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep measuring!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Corner to Corner?"**. Figure: the 8 × 6 grid big, with the sample 3-wide 2-tall
rectangle and a dashed diagonal tagged "?" (never a 3-4-5 or 6-8-10 shape, never 39, no choice row).

## Title + thumb pairs (picked: 1)
1. `8×6 Grid: How Many Whole Diagonals? | AMC 8 Geometry` (52) / thumb "Corner to Corner?"
2. `Rectangles With Whole Diagonals on 8×6? | AMC 8 Geometry` (56) / "Measure Them All?"
3. `How Many Rectangles Have a Whole Diagonal? | AMC 8 Geometry` (59) / "8 by 6. Count!"
4. `the sample 8×6 Grid: Whole Diagonals Only | AMC 8 Geometry` (55) / "Corner to Corner?"
5. `Whole-Number Diagonals in an 8×6 Grid | AMC 8 Geometry` (54) / "How Many?"
Pick 1 over 3: the grid size leads (a number beats a phrase) and the hook reads alone in ~35 chars; "rectangles" is in
description line 1 for the query test ("AMC 8 rectangles whole number diagonal", "count rectangles on a grid").
Suffix "Geometry", not the bank's `number_theory` tag (the maths is Pythagoras + counting).
