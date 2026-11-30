# Build brief: 2026-11-29-cover-middle-squares

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-278` (difficulty 5). Answer **64** (choice D,
index 3). Variant (5 by 5 grid, middle 3 by 3 block shaded) answer **169**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "How many rectangles (of any size, including squares) in a 4 by 4 grid of
unit squares contain at least one of the four middle squares?"
Choices (in this order): A 16, B 36, C 60, D 64, E 84.

Hook pattern: **question hook** ("Every rectangle touching the shaded middle counts. How many can you
find?"): no size claim, no choice ruled out, no method named.

**Near-twin in this batch:** `2026-11-29-rectangles-dodge-corners` (same 4×4 grid, complement + add-back). Keep this video
looking different: here the shaded cells are the MIDDLE 2×2 (green-teal), and Solution 1 is the row-block × column-block
picture, not "take away the bad ones". Don't copy that video's scene layouts or colours one to one.

## Figure (no bank SVG: draw it yourself)
4×4 grid of unit squares, cell 120 px, grid lines 4 px `#333333` at 60% opacity. The four middle cells (rows 2–3,
cols 2–3, 1-indexed, row 1 = top) filled `#0cc281` at ~35% opacity with a solid `#0cc281` outline. Shaded from frame 0.
It is a pure counting grid: no lengths, so **no off-scale concern**. Keep it exactly square (all cells equal).
Small row labels 1–4 at the left of the grid and column labels 1–4 above it, grey, 44–48 px, from `sol1-split` on (they
must be up at `sol1-split` L4, which says "row two, column three"). Not on the question card (keeps it clean).
Helper: a "row block" = a translucent purple `#7b61ff` horizontal band spanning the full grid width over rows r1..r2;
a "column block" = a translucent amber band spanning the full height over cols c1..c2. A rectangle = where they cross,
outlined thick (6 px) in purple/primary.
Variant figure: 5×5 grid (cell 100 px), middle 3×3 (rows 2–4, cols 2–4) shaded the same way.

## Global rules
- Full question card AND the 5-choice row on screen by ~8 s (question L3–L4).
- Before `sol1-count` L3: never show 64, a ✓ on any chip, or "8 × 8". Before `sol1-rows`: never show 10, 8, 100, 36 or
  any row/column-block band. Pre-pause scenes (intro, question, asked, try1) show only the grid and the question card.
- 64 first appears at `sol1-count` L3 (chime at line END); the 64 chip turns green ✓ there.
- Never show the variant's 169, 13, 15, 225 or 56 before `variant-answer`. variant / try2 show only the variant grid and
  its question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Never animate a band or rectangle smoothly between positions: step from grid line to grid line (no in-between sizes).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Strike only trap products/claims, never a
  true sum.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 4×4 grid big, centre stage (≈ 520 px square), middle 2×2 shaded. On "counts", ONE example rectangle outline
(rows 2–4, cols 1–2, i.e. a 3-tall × 2-wide box covering middle cell (2,2) and (3,2)) pulses on and off once — an
illustration only, no number. A "How many?" pill on the last words. Numbers on screen: none (no "4", no choices yet).

### question, 4 lines
Grid slides left (centre x ≈ 520, scale ~0.85); question card at right.
- L1 ("Hi, I'm Vantee."): the full prompt card fades in (so it is up by ~4–6 s).
- L2: "4 by 4" highlighted in the prompt; a small "4 × 4" tag by the grid. The shaded cells pulse once on "middle squares
  are shaded". Numbers: 4.
- L3: highlight "at least one of the four middle squares". Numbers: 4.
- L4: highlight "including squares"; the five choice chips slide in one by one as said, lettered A–E: 16, 36, 60, 64, 84.

### asked, 2 lines
- L1: on the grid, step through three example rectangles, one at a time, each snapping to grid lines: a single cell
  (row 1, col 1), a 2×3 box (rows 1–2, cols 2–4), then the whole grid. Captioned "sides on grid lines". No numbers.
- L2: three quick examples that COUNT, each outlined green with the shaded cells it holds flashing: one middle cell
  (rows 3–4, cols 3–4), two (rows 2–3, cols 1–2), all four (rows 2–3, cols 2–3). Then a
  pill "at least 1 middle square ✓". Numbers: 1, 2, 4 (as "one/two/all four").

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the grid + prompt card + choice chips still visible, calm.

### sol1-split (chapter "Solution 1: rows times columns"), 4 lines
Grid centre-left (centre x ≈ 560), row labels 1–4 at left and column labels 1–4 on top appear at L1.
- L1: a purple row band (rows 1–2) slides in, then an amber column band (cols 3–4); their crossing gets the thick
  rectangle outline. Right panel: "rectangle = row block × column block". No numbers.
- L2: the middle rows (2–3) get a thin teal bracket at the left, middle columns (2–3) a teal bracket on top. Right panel
  row: "hits the middle ⇔ rows reach the middle AND columns reach the middle". No numbers.
- L3: inside the L1 rectangle, the shared middle row (row 2) and middle column (col 3) glow; their crossing cell (2,3)
  flashes teal with a ✓. No numbers.
- L4: keep that example (rows 1–2, cols 3–4); labels "row 2", "column 3" point at cell (2,3). Numbers: 2, 3.

### sol1-rows, 5 lines
Grid on the left; to its right a column of the row blocks as mini-strips (each a 1-wide, 4-tall strip of 4 cells with its
block shaded purple), listed as they are counted.
- L1: the 5 horizontal grid lines light up one after another (numbered small 1–5 at the right end). Numbers: 5.
- L2: pairs with the top line: 4 strips (rows 1, 1–2, 1–3, 1–4) step in, a "4" tag; then groups "3", "2", "1" step in
  (rows 2, 2–3, 2–4 / 3, 3–4 / 4). Row `4 + 3 + 2 + 1 = 10`. Numbers: 4, 3, 2, 1, 10.
- L3: the middle rows' band (rows 2–3) glows teal across all 10 strips. Text "no gaps, can't jump over". No numbers.
- L4: the strip "row 1 alone" turns red ("above"), then "row 4 alone" turns red ("below"). On the grid, a red band
  over row 1, then row 4. No numbers.
- L5: the 2 red strips fade grey; row `10 − 2 = 8` with a teal "8 row blocks reach the middle" pill. Numbers: 2, 10, 8.

### sol1-count, 3 lines (hold 1.2)
- L1: the same idea rotated: 8 column strips in amber (2 grey: col 1 alone, col 4 alone). Pill "8 column blocks".
  Numbers: 8.
- L2: a few row-band × column-band crossings step through on the grid (3–4 examples, each snapping, each holding a teal
  middle cell), then the row `8 × 8 = ?` (the "?" stays). Numbers: 8. Do NOT show 64 here.
- L3: `8 × 8 = 64` (the "?" flips to 64), the 64 chip (choice D) turns green with ✓, strong motion beat, chime at line
  END. Numbers: 64.

### sol2 (chapter "Solution 2: take away the misses"), 8 lines
Grid left, equation rows right.
- L1: title row "all − misses". No numbers.
- L2: row `10 × 10 = 100`. Numbers: 10, 100.
- L3: two rule pills: "rows miss the middle" OR "columns miss the middle". No numbers.
- L4: red band over row 1, then row 4 (step), then row `2 × 10 = 20` labelled "rows in one edge row". Numbers: 2, 10, 20.
- L5: red band over col 1, then col 4; row `20` labelled "columns in one edge column". Numbers: 20.
- L6: the four corner cells (1,1), (1,4), (4,1), (4,4) flash yellow-orange where the red bands overlap; tag "counted
  twice". Numbers: 4.
- L7: row `20 + 20 − 4 = 36` misses, then `100 − 36 = 64` with a green 64. Numbers: 20, 4, 36, 100, 64.
- L8: "When to use it" pill: "the misses are easier to spot than the hits". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by the chip value; voiced card full opacity, others dimmed.
- L1 (36): card "36 = the misses"; arrow to `100 − 36`. Numbers: 36, 100.
- L2–L3 (60): row `100 − 20 − 20` with the four corner cells shown counted twice; L3: `100 − 40 = 60` (true sum, no strike)
  then a red note "4 too many: 60 vs 64". Numbers L2: 20, 4. L3: 100, 40, 60, 4.
- L4–L5 (84): `100 − 16 = 84` (trap card). L5: on a mini grid, the 12 border single cells flash red ("miss the middle"),
  then text "+ 24 bigger rectangles miss too". Numbers L4: 84, 16, 100. L5: 12, 24.
- L6–L7 (16): mini grid with all 16 cells outlined; tag "only 1×1 squares"; L7: the 4 middle cells glow teal, the rest
  grey. Numbers L6: 16, 1. L7: 4.

### variant (chapter "Your turn: a five by five grid"), 2 lines
Variant 5×5 grid big, middle 3×3 shaded. L1: "5 × 5" tag, the 3×3 block outlined. L2: question card "How many rectangles
contain at least one of the 9 middle squares?" Numbers: 5, 3, 9. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant grid + question. Countdown 5.

### variant-answer (chapter "Five by five: the answer"), 6 lines
- L1: 6 grid lines light up; row `5 + 4 + 3 + 2 + 1 = 15` row blocks. Numbers: 6, 5, 4, 3, 2, 1, 15.
- L2: red bands over row 1 then row 5; row `15 − 2 = 13`. Numbers: 2, 13.
- L3: row `13 × 13 = ?` (no 169 yet). Numbers: 13.
- L4: `13 × 13 = 169`, green "169 rectangles" badge, chime at line END. Numbers: 169.
- L5: rows `15 × 15 = 225` and `30 + 30 − 4 = 56` (labels "edge rows", "edge columns", "corners twice"). Numbers: 15,
  225, 30, 4, 56.
- L6: `225 − 56 = 169 ✓` "It matches!". Numbers: 225, 56, 169.

### recap (chapter "Recap"), 3 lines
- L1: card "rectangle = row block × column block → count each on its own" with the purple/amber band picture. No numbers.
- L2: card "Or: all − misses, and add back what you took away twice". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the puzzle hunt!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Touch the Center?"**. Figure: the 4×4 grid big, middle 2×2 shaded teal, and
one purple rectangle outline (rows 1–3, cols 2–4) crossing the shaded block. Never 64, no choice row, no counts.

## Title + thumb-hook pairs
1. **Cover a Middle Square: How Many Rectangles? | AMC 8 Counting** (60) / "Touch the Center?" ← picked
2. Hit the Shaded Middle: How Many Rectangles? | AMC 8 Counting (60) / "Reach the Center?"
3. Which Rectangles Reach the Middle? | AMC 8 Counting (51) / "Count Them All?"
4. Rectangles Through the Middle 4 Squares | AMC 8 Counting (56) / "Hit the Shade?"
5. 4×4 Grid, Middle Shaded: Count the Rectangles | AMC 8 Counting (62, too long) / "How Many?"
Pick 1 over 2: "Middle Square" + "Rectangles" match what a parent types ("rectangles containing middle square"), and it
avoids the twin's "Rectangles in a 4×4 Grid" phrasing; the thumb hook shares no word with it.
Query test: "AMC 8 counting rectangles in a grid", "how many rectangles contain the middle square 4x4 grid" → "rectangles",
"middle square", "4 by 4 grid", "AMC 8 Counting" are all in the title / description line 1.
