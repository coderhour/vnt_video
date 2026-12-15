# Build brief: 2026-12-14-one-face-share

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-917` (difficulty 5, app-first, `"mp4": "pending"`).
Answer **6** (choice C, index 2). Variant (only the 4 side faces painted) answer **n = 4**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic only, keep visuals different):** `2026-11-16-painted-box-36` (box, hidden cubes → one-face count),
`2026-11-19-painted-cubes` (formula video, the 5-layer proof), `2026-12-14-eighteen-bare-cubes` (this batch: some faces painted,
bare box). Ours is an OPTIMISATION of a fraction. Don't reuse their layer-slicing or bare-box visuals: our signature visuals
are (1) one face of the cube with its border peeling off, (2) a "per 1000" bar chart over the five sizes, (3) a tug-of-war
between the face count and the whole cube.

Bank prompt (verbatim on the question card): "A cube made of \(n \times n \times n\) unit cubes, with \(n\) at least \(3\),
is painted on all six faces and taken apart. For which \(n\) is the fraction of unit cubes with paint on exactly one face the
largest?"
Choices (in this order): A 4, B 5, C 6, D 7, E 8.

Hook pattern: **direct challenge** ("Can you pick her best size?"), character Zuri. No size claim, no method, rules out no choice.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s**: bring both in at the START of the `question` scene
  (line 1 "Hi, I'm Vantee."), not when they are read. Highlights follow the reading.
- No per-thousand number before sol1-table L6. No winner colour, ✓, highlight of 6, or "4/9" before sol1-table L9 ("Six!").
  The ✓ on chip C and the green bar happen ON L9 (strong motion beat, chime at line end).
- Before the pause (intro, question, asked, try1) the only cube drawn is a **3×3×3** cube labelled "n" (3 is not a choice;
  no other size, no counts, no fraction values). Nothing else is to scale, so there is no off-scale issue; don't draw a
  4–8 cube before the pause.
- Never show the variant's answer 4, "500", or the side-faces table before variant-answer L4. The variant/try2 cards show only
  the variant question (no choices).
- Shown == said: the numbers listed per line are all the new numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` for fractions (never `\tfrac`), longest row ends before x ≈ 1880.
  No chained equations (`6·2²=24` and `24/64` as separate rows, never `6·2²=24/64=…`).
- Paint colour on cube faces: primary `#0cc281`; one-face cubes highlighted `#7b61ff`; traps `#ef4343`; correct `#21c45d`.

## Shared visual: the cube
Isometric cube built from unit cubes (draw with three visible faces: top, front, right), painted faces tinted green.
A generic "n" cube/face must never be a choice size (4–8) before the reveal: use 9×9 (or a grid with "…" breaks).
For `sol1-formula`, show one face flat (front-on) as a 9×9 grid of squares, labelled only "n".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 3×3×3 cube, big, center, painted green, with a small paint-roller swipe on it. On "chops it apart" it bursts
gently into 27 separated little cubes (exploded view). A "Can you?" pill on "Can you pick". Numbers: none.

### question, 4 lines
On L1: cube (re-assembled, small, left, label "n × n × n") + full prompt card right + choice chips A 4 … E 8 below.
- L2: highlight "n × n × n unit cubes" and "n at least 3". Numbers: 3.
- L3: highlight "painted on all six faces" and "exactly one face". On the 3×3×3 cube, the 6 face-centres glow purple once.
  Numbers: 6.
- L4: highlight "fraction … the largest"; chips pulse one by one as read: 4, 5, 6, 7, 8.

### asked, 1 line
Row: `fraction = (one-face cubes) / (all little cubes)` in words, the word "fraction" in purple. Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-formula (chapter "Solution 1: a formula, then a table"), 6 lines
Left: one face drawn flat as a 9×9 grid (not a choice size), labelled "n" on top and side with braces.
- L1: the flat face appears, braces "n" and "n". Numbers: none.
- L2: the border ring of squares turns grey with small tags "2" on edge squares and "3" on corner squares. Numbers: 2, 3.
- L3: the border ring slides off (peel animation); the inner square stays purple, braces "n − 2" and "n − 2". Numbers: 2.
- L4: six small copies of the inner square stack up (×6 counter), row `one-face = 6(n − 2)²`. Numbers: 6, 2.
- L5: row `all cubes = n³`; then `fraction = \dfrac{6(n-2)^2}{n^3}` (boxed, keep on screen). Numbers: 3 (as exponent), 6, 2.
- L6: back to the 3×3×3 cube: the 6 face-centres light purple; row `n = 3: \dfrac{6}{27}`. Numbers: 3, 6, 27.

### sol1-table, 9 lines
Keep the boxed formula top-left. A 5-row table: n | one-face | all | per 1000.
- L1: row n=4: `6 · 2² = 24`, `64`. Numbers: 4, 6, 2, 24, 64.
- L2: row n=5: `6 · 3² = 54`, `125`. Numbers: 5, 6, 3, 54, 125.
- L3: rows n=6: `96`, `216`; n=7: `150`, `343`. Numbers: 6, 96, 216, 7, 150, 343.
- L4: row n=8: `216`, `512`. Numbers: 8, 216, 512.
- L5: column header "per 1000" appears (empty cells). Numbers: 1000.
- L6: cells 375 (n=4), 432 (n=5); next to the table a vertical bar chart (5 bars, n=4…8) starts: bars 4 and 5 grow.
  Numbers: 4, 375, 5, 432.
- L7: cells "≈ 444" (n=6), "≈ 437" (n=7); their bars grow, neutral colour (no winner colour yet). Numbers: 6, 444, 7, 437.
- L8: cell "≈ 422" (n=8), its bar. Numbers: 8, 422. (Lead-in: no answer.)
- L9 "Six!": bar 6 and its row turn green, chip C gets ✓ (strong beat, chime at end). Numbers: 6.
Bar chart y-axis starts at 350 (not 0) so the small differences show; no axis numbers (unsaid), just a small "zoomed in" tag.

### sol2 (chapter "Solution 2: beat both neighbors"), 8 lines
- L1: `\dfrac{96}{216} = \dfrac{4}{9}` (one equation, no chain). Numbers: 96, 216, 4, 9.
- L2: `\dfrac{4}{9}` vs `\dfrac{54}{125}` with crossing arrows. Numbers: 4, 9, 54, 125.
- L3: `4 × 125 = 500`, `9 × 54 = 486`, `500 > 486` → "6 beats 5" in green. Numbers: 4, 125, 500, 9, 54, 486, 6, 5.
- L4: `\dfrac{4}{9}` vs `\dfrac{150}{343}`; row `4 × 343 = 1372`. Numbers: 6, 7, 4, 343, 1372.
- L5: row `9 × 150 = 1350`, `1372 > 1350` → "6 beats 7" (small "by a hair" tag). Numbers: 9, 150, 1350, 6.
- L6–L7: tug of war: a rope with "one-face ~ n²" (purple, left) and "whole cube ~ n³" (grey, right); small line chart of the
  fraction rising then falling (points only, no axis values). L6: chart draws the rise, no labels. L7: the peak gets the label
  "n = 6" and the fall draws. L6 numbers: 2 (exponent). L7 numbers: 3 (exponent), 6.
- L8: the points for 4 and 8 pulse (further down both sides); card "Too close to estimate? Compare exactly." Numbers: 4, 8, 2.

### traps (chapter "Common traps"), 6 lines
Red trap cards, one per choice, chip of that choice pulses red.
- L1–L2: E 8: big count "216" (L1), then a much bigger "512" pile beside it (L2). Numbers L1: 8, 216. L2: 512.
- L3: D 7: two chips "n = 6 → 44%" and "n = 7 → 44%" side by side, "=" in red with a "?" (rounding hides the gap).
  Numbers: 7, 6, 44.
- L4: B 5: one bar "432 per 1000", short of a dashed winner line (no number on it). Numbers: 5, 432, 1000.
- L5–L6: A 4: L5 card "any paint" with a paint-splashed cube. L6: a falling mini chart (no values), highest point at the
  smallest cube, tag "smallest". Numbers L5: 4. L6: none.

### variant (chapter "Your turn: four sides only"), 2 lines
A cube with only the 4 side faces green, top and bottom white (draw it 9×9×9-ish or with "…" so it isn't read as n=4).
L1 numbers: 4. L2 numbers: 3.

### try2 (pause, hold 5): variant card + countdown 5.

### variant-answer (chapter "Four sides only: the answer"), 6 lines
- L1: one side face flat as a grid (n wide, n tall); the left and right columns turn grey (two painted faces). Numbers: 2.
- L2: top and bottom rows stay purple (tag "bare above / below"); braces "n − 2" wide, "n" tall. Numbers: 2.
- L3: row `4n(n − 2)`, then `\dfrac{4n(n-2)}{n^3} = \dfrac{4(n-2)}{n^2}` (two rows if needed). Numbers: 4, 2, 3 (exponent).
- L4: table n=3 "≈ 444", n=4 "500", n=5 "480". Numbers: 3, 444, 4, 500, 5, 480.
- L5: n=6 "≈ 444". Lead-in, no highlight. Numbers: 6, 444.
- L6 "Four!": n=4 row green ✓, chime at end. Numbers: 4.

### recap (chapter "Recap"), 3 lines
- L1: the boxed formula `\dfrac{6(n-2)^2}{n^3}` + "test each size".
- L2: "divide by the whole" card.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy stacking!" />`. Exact spoken sign-off:
  "Grab some sugar cubes tonight, and build your own painted cube. Happy stacking!"

## Thumb
`ThumbFrame`, chip "AMC 8 Practice", hook **"Pick the Best n"** (96 px), figure: the green 3×3×3 cube exploded slightly with the
6 face-centre cubes purple, and three unlabelled cubes of growing size under it with a "?" over them (no choice row,
no labels). No answer, no fractions.

## Title + thumb-hook candidates
1. "One Painted Face: Which Cube Size Wins? | AMC 8 Geometry" (56) + "Pick the Best n" ← **picked**
2. "Biggest Share of One-Face Cubes? | AMC 8 Painted Cubes" (54) + "4, 5, 6, 7 or 8?"
3. "Paint, Chop, Compare: Which n Wins? | AMC 8 Painted Cubes" (57) + "One Face Only"
4. "Cube Sizes 4 to 8: Best One-Face Fraction? | AMC 8 Geometry" (59) + "Zuri's Best Cube?"
5. "n×n×n Painted Cube: Most One-Face, by Share? | AMC 8 Geometry" (61, too long)
#1 beat #2: "One Painted Face" reads at feed size on its own and "Which Cube Size Wins?" is a clear puzzle; #2 is vaguer.
