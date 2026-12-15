# Build brief: 2026-12-14-squares-miss-gray

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-514` (difficulty 5). Answer **27** (choice C,
index 2). Variant (4×4 grid, row 2 column 2 shaded) answer **20**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a `captions` override map. Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-29-cover-middle-squares`** (rectangles covering the middle of a 4×4, same complement idea) and
`2026-11-29-rectangles-dodge-corners`. Same topic, different problem: keep the visuals different (no row-block /
column-block bars like those videos; here one sliding square + ghost trail + size tally table).

Bank prompt (verbatim on the question card): "The figure is a grid of unit squares with \(4\) rows and \(5\) columns, and
one square is shaded. How many squares of any size do not contain the shaded square?"
Choices (in this order): A 13, B 26, C 27, D 28, E 40.

Hook pattern: **surprise claim** ("Ugo's little grid hides squares in four sizes. How many miss his gray one?"). True and
checkable (1×1 to 4×4), names no method, makes no size claim about the answer, rules out no choice. Ugo appears only in the
intro and the hook line (bank prompt names nobody); no avatar needed, a small "Ugo's grid" label above the figure is enough.

## Figure (redraw, don't paste the bank SVG)
4 rows × 5 columns of equal unit squares (cells MUST be square). Main grid: cell 120 px, grid 600 × 480, top-left at
(660, 170) when centered; in solution scenes move it to the left half: top-left (140, 200), cell 110 (550 × 440).
Gray cell = **row 2 from the top, column 3** (the middle column): fill `#9aa3ad` (neutral grey, NOT brand red/green so
it reads as "the marked one"). Grid lines `#333333`, 4 px. A grid has no lengths, so the off-scale rule doesn't apply;
just keep it a true 4×5 of squares. Small row labels 1–4 on the left and column labels 1–5 on top appear only from
asked L1 (they are said as "row two", "column three" in sol2 L5).
Variant grid: 4×4, gray at row 2, column 2, same style.

Square outlines drawn on the grid ("hover squares"): 8 px stroke, rounded joins, **covers** (contain gray) in error red
`#ef4343`, **misses** in brand green `#0cc281`, neutral counting in violet `#7b61ff`. Never draw inset copies: one live
outline slides cell to cell (snap step by step along grid points, never a smooth tween through off-grid positions), leaving
faint (20 % opacity) filled ghost dots at its top-left corner per position + a ×n counter.

## Global rules
- Never show 27, a ✓ on the C chip, "40 − 13", or "13 covers" before sol1-answer L2 (13 first appears at sol1-covers L6;
  40 at sol1-all L6). The lead-in line sol1-answer L1 shows `40 − 13 =` with an empty box, then L2 fills `27`.
- Pre-pause scenes (intro, question, asked, try1) show NO size tallies, no 40, no 13, no outlines of 2×2+ squares except the
  four-size teaser in intro (see below), which must not be counted or numbered.
- Never show the variant answer 20, "30", or "10 covers" before variant-answer; variant + try2 show only the 4×4 grid and the
  question text (no choices).
- Shown == said: numbers per line listed below are the full set of NEW numbers.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. No chained equations: `20 + 12 + 6 + 2 = 40` is one row; never `… = 40 − 13 = 27`.
- Reveal lines (sol1-answer L2, variant-answer L5): chime at the END of the line; strong motion beat (shotcraft card) only there.
- Full question card AND the A–E choice row on screen by ~8 s (question L2–L4).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the big 4×5 grid centered, gray cell filled. On "four sizes": four violet outlines flash one after another
(1×1, 2×2, 3×3, 4×4, each at a DIFFERENT place: 1×1 at r4c1, 2×2 top-left r3c4, 3×3 top-left r1c1, 4×4 top-left r1c2), each
fading as the next appears; no numbers, no counts. Then a small pill "miss the gray?" Numbers: 4.

### question, 4 lines
Grid shrinks to the left (top-left (140, 200), cell 110); prompt card on the right appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "4 rows and 5 columns". L3: highlight "do not contain the shaded square".
- L4: choice chips A–E slide in, one per value as it's said: 13, 26, 27, 28, 40.

### asked, 3 lines
- L1: row/column labels appear; a soft halo on the gray cell with tag "row 2, column 3". Numbers: 2, 3 (said as "second row",
  "middle column": put "row 2 · column 3" on screen).
- L2: legend strip under the grid: tiny 1×1, 2×2 icons, "…" ("any size"). Numbers: 1, 2.
- L3: one green 2×2 outline that TOUCHES gray but misses it (top-left r2c4, cells r2–3 c4–5: shares gray's right edge) with
  a ✓ "counts"; then one red 2×2 containing gray (top-left r1c2) with ✗. No numbers.

### try1 (pause, hold 5)
PauseCard, `<Countdown seconds={5}>`, grid + question + choices visible, calm.

### sol1-all (chapter "Solution 1: all squares, minus the covers"), 6 lines
Right side: a tally table "size | all | cover | miss" with rows 1×1…4×4; only the "all" column fills in this scene.
- L1: table header appears. No numbers.
- L2: 1×1: all 20 cells flash row by row; "all" = 20. Numbers: 4, 5, 20 (show `4 × 5 = 20`).
- L3: violet 2×2 slides through its 12 spots (3 down × 4 across), ghost dots at top-left corners; `3 × 4 = 12`. Numbers: 3, 4, 12.
- L4: 3×3 slides through 6 spots; `2 × 3 = 6`. Numbers: 2, 3, 6.
- L5: 4×4 slides through 2 spots; `1 × 2 = 2`. Numbers: 1, 2.
- L6: row `20 + 12 + 6 + 2 = 40` under the "all" column, 40 boxed. Numbers: 20, 12, 6, 2, 40.

### sol1-covers, 6 lines
Same grid + table; the "cover" column fills.
- L1: gray cell outlined red, 1×1 "cover" = 1. Numbers: 1.
- L2: four red 2×2 outlines, one at a time, gray in each corner (top-left r1c2, r1c3, r2c2, r2c3); "cover" = 4. Numbers: 4.
- L3: a 3×3 with gray in its top row (top-left r2c2, rows 2–4), then middle row (top-left r1c2, rows 1–3), then a DASHED red ghost with gray on its bottom row (top-left r0c2, poking 1 row above the grid). No numbers.
- L4: the poking ghost gets an ✗ "off the grid"; tag "2 ways" on rows. Numbers: 2.
- L5: columns: 3×3 with gray in left / middle / right column (top-left c3, c2, c1, keep row start r1), all fit; `2 × 3 = 6`.
  Numbers: 3, 2, 6.
- L6: both 4×4 outlines red (top-left r1c1, r1c2); "cover" = 2; row `1 + 4 + 6 + 2 = 13`. Numbers: 1, 4, 6, 2, 13.

### sol1-answer, 2 lines
- L1: `40 − 13 = ☐` (box empty). Numbers: 40, 13.
- L2: box fills `27`, C chip turns green with ✓, strong beat + chime at line end. Numbers: 27.

### sol2 (chapter "Solution 2: count the misses"), 7 lines
Fresh grid, now the "miss" column of the table fills (other columns hidden).
- L1: header "miss" highlighted. No numbers.
- L2: all 19 non-gray cells glow green; `20 − 1 = 19`. Numbers: 20, 1, 19.
- L3: green 2×2 misses: 4 in the bottom two rows (top-left r3c1…r3c4), then 4 at the edges (top-left r1c1, r2c1, r1c4,
  r2c4), one at a time with a counter. Numbers: 4.
- L4: "miss" 2×2 = 8. Then a violet 3×3 appears, tries spots. Numbers: 8, 3.
- L5: every 3×3 spot turns red as it lands on gray; the band "row 2" and "column 3" highlighted (cross shape) to show why; then
  both 4×4 red. 3×3 and 4×4 "miss" = 0 (shown at L6). Numbers: 2, 3, 4.
- L6: `19 + 8 + 0 + 0 = 27`. Numbers: 19, 8, 0, 27.
- L7: "When to use it" pill: "big squares can't escape the marked spot". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by the value; voiced card full opacity.
- L1 (13): card "13 = the covers" with a red arrow to "do NOT contain". Numbers: 13.
- L2 (40): card "40 = every square" with a missing "− covers" slot. Numbers: 40.
- L3–L4 (28): row `40 − 12 = 28` struck; gray 1×1 outlined red "a square too". Numbers L3: 28, 40, 12.
- L5–L6 (26): row `40 − 13 − 1 = 26` struck; L6 the gray cell inside the "13" group, tag "counted once". Numbers L5: 26,
  40, 13, 1; L6: 13.

### variant (chapter "Your turn: a four by four grid"), 2 lines
Big 4×4 grid, gray at row 2, column 2, labels. L1 numbers: 4, 2. L2: "How many squares of any size do not contain it?"

### try2 (pause, hold 5)
PauseCard over the variant, Countdown 5.

### variant-answer (chapter "Four by four: the answer"), 6 lines
- L1: `16 + 9 + 4 + 1 = 30`. Numbers: 16, 9, 4, 1, 30.
- L2: gray outlined red; four red 2×2 with gray in a corner (top-left r1c1, r1c2, r2c1, r2c2). Numbers: 1, 4.
- L3: all four 3×3 red one after another, then the 4×4 red. Numbers: 4, 3 (as "3 by 3"), 4 (as "4 by 4").
- L4: `1 + 4 + 4 + 1 = 10`. Numbers: 1, 4, 10.
- L5: `30 − 10 = ☐` (box empty). Numbers: 30, 10.
- L6: box fills `20`, chime at line end. Numbers: 20.

### recap (chapter "Recap"), 3 lines
- L1: "all − covers" card with the main grid miniature. L2: "where can the marked square sit?" with gray at the 4 corners of
  a 2×2. L3: `<SignOff start={at('recap', 2, 0.1)} text="Race a friend to the count. Have fun!" />`.

## Thumb (SKILL §7)
`ThumbFrame`, chip "AMC 8 Practice", hook **"Which Ones Escape?"** (96 px), figure: the 4×5 grid big with the gray cell
and ONE green 2×2 outline that misses it (top-left r3c1). No numbers, no answer.

## Titles (5 title + thumb-hook pairs)
1. **4×5 Grid: Squares That Miss the Gray One | AMC 8 Counting** + "Which Ones Escape?"  ← picked
2. One Gray Square: How Many Squares Miss It? | AMC 8 Counting + "Count the Escapees"
3. How Many Squares Avoid the Gray One? | AMC 8 Counting + "4 Sizes Hiding"
4. Squares That Miss the Gray One | AMC 8 Counting + "Steer Clear?"
5. 4×5 Grid, One Gray Cell: Squares Around It | AMC 8 Counting + "Dodge the Gray?"
Pick 1 over 2: the "4×5" number from the problem leads, and it doesn't repeat "Squares" twice.
