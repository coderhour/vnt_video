# Build brief: 2026-11-15-workers-wall

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c2-037` (difficulty 5). Answer **9 workers, choice D**
(n = 9 workers, d = 8 days, 72 worker-days). `narration.json` (59 lines) and `verify.py` are the contract: don't change maths or
meaning (reword only for TTS, and list it). `caption_digits` is on, and the equation lines have caption overrides in
`narration.json` `captions` (they use `×` and `−` and brackets). Keep them. Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions).
Hook pattern: **real-world setup** (one line of story, then the question).

The bank has **no figure**. The main visual is the **work rectangle** below. Choices (letters fixed): A 4, B 6, C 8, D 9, E 12.

## Key idea in one picture
Total work = workers × days = the area of a rectangle (width = workers, height = days). Sending k workers home cuts a
k-wide, d-tall strip off the right side (red). The same work must come back as a strip on TOP of the remaining crew:
(n − k) wide, (extra days) tall (green). Same wall, so **lost strip = added strip**.

## Colours (one meaning each, whole video, shapes AND KaTeX)
- the job rectangle = light primary-green tint `#0cc281` at ~0.15 fill, primary green 4 px outline.
- **lost strip** (workers sent home) = error red `#ef4343` tint + red outline; it slides right and fades a little, leaving a dashed red outline.
- **added strip** (extra days) = secondary violet `#7b61ff` tint + violet outline.
- worker count `n` / `9` in green; days `d` / `8` in dark text `#333333`; the final answer success green `#21c45d`; traps red.
- Use the same colour for a strip and for its term in the equation row (red `3 × d`, violet `4 × (n − 3)`).

## Figure A: the schematic work rectangle (sol1-rect, sol1-solve, variant-answer)
NOT to scale with the answer, and **no grid lines** (a 9 × 8 grid would give away the answer by counting). One day-unit = 25 px
vertically, one worker-unit = 53 px horizontally (so the drawn rectangle looks like about 12 × 13, nowhere near 9 × 8).
- Job rectangle: x 200–840 (640 wide), y 480–800 (320 tall). Labels: `n workers` centred under it at y ≈ 830 (48 px; just
  above the caption zone; if it clashes with captions, put it inside the bottom edge), `d days` rotated or plain to the left at x ≈ 120.
- **Clue 1** (sol1-rect): lost strip x 680–840 (160 = 3 worker-units), y 480–800, label `3` above it, `d` to its right.
  Added strip x 200–680, y 380–480 (100 = 4 days), label `n − 3` above it (y ≈ 350) and `4` to its left.
- **Clue 2** (sol1-solve L1–L2): rectangle resets. Lost strip x 573–840 (267 = 5 worker-units), label `5`; added strip
  x 200–573, y 230–480 (250 = 10 days), labels `n − 5` above (y ≈ 200) and `10` left. Check the top labels don't hit the chapter pill.
- One little unit square (53 × 25 px is too thin to read: draw it as a 60 × 60 tile in the rectangle's corner with a
  `1 worker-day` tag) only on sol1-rect L2/L4.
Right panel x 1000–1860 for KaTeX rows (≥ 56 px; check the longest row ends before x ≈ 1880).

## Figure B: true-scale grids (sol1-check, traps E, variant-answer check)
Unit-square grids, cell 36 px, all bottom-aligned at y = 800, thin grid lines. Only shown AFTER the answer is revealed.
- 9 × 8 (324 × 288) at x 120–444; 6 × 12 (216 × 432) at x 540–756; 4 × 18 (144 × 648, top at y 152) at x 860–1004.
  Width = workers, height = days. Product rows on the right panel x 1150–1860.
- Better than three static grids: morph ONE grid 9 × 8 → 6 × 12 → 4 × 18 by moving whole squares (the 3 right columns lift onto
  the top, column by column), keeping a `72` counter fixed. Never show a non-rectangle mid-state for long; snap per column.

## Scenes

**intro** (chapter "The question"; ≤ 8 s; figure on screen from frame 0)
- Frame 0: a simple wall being built (brick wall icon of rounded rectangles, half-built) on the right, and a crew of worker
  icons (simple hard-hat circles in a crowd that runs off the frame edge, so they can't be counted; never show exactly 4, 6, 8, 9
  or 12 icons, and no count label) on the left.
- L1 on "three workers home" three worker icons fade out (red ×); a day calendar chip `+4 days` (violet) pops.
- L2 on "five home" five icons fade (icons reset first); chip `+10 days`. Then a big `n = ?` green chip on the crew.

**question** (no chapter)
- The question card goes up at the START of this scene (during the name line) so the full question is on screen by about 8 s:
  "A crew of workers, all working at the same speed, is hired to build a wall. With 3 fewer workers, the job would take 4 more
  days. With 5 fewer workers, it would take 10 more days. How many workers were hired?" (≥ 48 px, 2-column width x 120–1800).
- L2–L4 highlight the matching sentence as it's read (Mark sweep): `3 fewer` / `4 more days` on L3, `5 fewer` / `10 more days` on L4.
- L5 choice row `(A) 4  (B) 6  (C) 8  (D) 9  (E) 12` (≥ 56 px), each chip lighting as it's read.

**asked** (no chapter)
- L1 two variable chips: `n` = workers hired (green), `d` = days the job takes (dark).
- L2 small "same wall" icon with an `=` between "fewer workers" and "more days" arrows (↓ workers, ↑ days).
- L3 goal card "Find n" (green outline). Choice row stays visible at the bottom of the stage.

**try1** pause card `<Countdown seconds={5}>`, the question card + choice row still visible.

**sol1-rect** (chapter "Solution 1: the work rectangle")
- L1 title chip "measure the job in worker-days".
- L2 the `1 worker-day` tile (one worker icon × one day calendar = one square).
- L3 Figure A rectangle draws itself; `n workers` (width) and `d days` (height) labels on the words.
- L4 the unit tile sits in the corner; right panel row `\text{work} = n \times d`.
- L5 three worker icons leave; the red 3-wide strip on the right slides off (leaves a dashed outline); labels `3` and `d`.
- L6 calendar `+4 days` chip.
- L7 the violet strip grows down onto the top of the remaining (n − 3)-wide part; labels `n − 3` and `4`.
- L8 the red strip and the violet strip pulse side by side with a big `=` between them (strip-swap beat, the "aha": one
  strong motion here, e.g. the red strip flying to sit beside the violet strip).
- L9 row `3 \times d = 4 \times (n - 3)` (red left side, violet right side), boxed as **clue 1**.

**sol1-solve** (no chapter)
- L1 rectangle resets to Figure A; red 5-wide strip leaves (`5`, `d`). Clue-1 row stays small at the top of the right panel.
- L2 violet strip `n − 5` wide, `10` tall on top.
- L3 row `5 \times d = 10 \times (n - 5)` (clue 2).
- L4 row `d = 2 \times (n - 5)` (show `÷ 5` on both sides as the in-between beat).
- L5 row `3 \times 2 \times (n - 5) = 4 \times (n - 3)` then morph to `6 \times (n - 5) = 4 \times (n - 3)` (the `d` in clue 1 replaced; the moved term travels).
- L6 row `6n - 30 = 4n - 12` (each bracket expanded; show it under L5, don't replace it).
- L7 `−4n` and `+30` tags on both sides, then `2n = 18`.
- L8 `n = 9` in success green + chime at the END of the line, and the (D) 9 chip lights green.

**sol1-check** (no chapter)
- L1 row `d = 2 \times (9 - 5) = 2 \times 4 = 8`.
- L2 Figure B 9 × 8 grid appears (width 9, height 8 labels), `9 \times 8 = 72`.
- L3 the grid morphs to 6 × 12 (`6 \times 12 = 72` ✓) then 4 × 18 (`4 \times 18 = 72` ✓). Counter `72` stays.

**sol2** (chapter "Solution 2: test the choices")
- Full-stage table x 140–1780: columns `choice` | `workers n` | `days d = 2(n−5)` | `n × d` | `(n−3) × (d+4)` | result.
  Header ≥ 48 px, rows 90 px tall from y ≈ 260. Fill ONE row per line (never pre-fill: 72 must not appear early).
- L2 header + the rule `d = 2 \times (n - 5)` chip (it's clue 2, from Solution 1).
- L3 row A `4`: greyed out, red "can't send 5 home" note.
- L4 row B `6 | 2 | 12 | 3 × 6 = 18 | ✗`.
- L5 row C `8 | 6 | 48 | 5 × 10 = 50 | ✗` (amber "so close").
- L6 row D `9 | 8 | 72 | 6 × 12 = 72 | ✓` (green row).
- L7 row E `12 | 14 | 168 | 9 × 18 = 162 | ✗`.
- L8 card "Few choices + quick checks → test them" (green outline).

**traps** (chapter "Common traps")
- L1 the choice row with every wrong chip in red outline; under the row, the story numbers they come from.
- L2 chip A `4` → `9 − 5 = 4` "crew after 5 go home".
- L3 chip B `6` → `9 − 3 = 6` "crew after 3 go home".
- L4 chip C `8` → `d = 8` "days, not workers" + a "Read what's asked!" tag.
- L5 chip E `12`: row `12 \times 12 = 144` (d = 12 from clue 1: `3 × 12 = 4 × 9`; put it as a small side note).
- L6 row `9 \times 16 = 144` ✓ (green check, "passes clue 1").
- L7 row `7 \times 22 = 154 \ne 144` ✗ (red), then a tag "check BOTH clues".

**variant** (chapter "Your turn: a new crew")
- Question card: "A crew builds a fence. With 2 fewer workers, it takes 2 more days. With 6 fewer workers, it takes 12 more
  days. How many workers are in the crew?" (no choices). Fence icon instead of the wall.
**try2** pause card `<Countdown seconds={5}>`, the variant card still visible.

**variant-answer** (chapter "New crew: the answer")
- L1 Figure A with a 2-wide red strip and a 2-tall violet strip (`n − 2` wide); row `2 \times d = 2 \times (n - 2)`.
- L2 row `d = n - 2`.
- L3 Figure A with a 6-wide red strip and a 12-tall violet strip (scale the day unit down so the strip stays below y ≈ 160);
  rows `6 \times d = 12 \times (n - 6)` and `d = 2 \times (n - 6)`.
- L4 row `n - 2 = 2n - 12`, then `n = 10` in success green + chime at the END of the line.
- L5 row `d = 10 - 2 = 8`; `10 \times 8 = 80`.
- L6 rows `8 \times 10 = 80` ✓ and `4 \times 20 = 80` ✓ (Figure B style grid morph 10 × 8 → 8 × 10 → 4 × 20 at cell 30 is
  optional; the rows are required).

**recap** (chapter "Recap")
- L1 card row 1: "Work = workers × days. It never changes." (mini rectangle icon).
- L2 card row 2: "Lost strip = added strip." (mini red strip `=` violet strip).
- L3 card row 3: "One equation per clue, then solve. Check BOTH clues."
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Keep building!" />` (0-based line index 3).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"How big is the crew?"** Figure: the schematic work rectangle (Figure A, big), red
strip sliding off the right side tagged `−3 workers` and violet strip on top tagged `+4 days`, plus a crowd of hard-hat worker icons
running off the edge (not countable). Never 9, 8, 72 or any choice value; no captions, no choice row.

## meta.json text (step 7)
- **title** (68 chars): `AMC 8 Practice: Workers and Days Work Problem — How Big Is the Crew?`
- **description**:
  ```
  AMC 8 practice problem on workers and days (a work-rate problem), solved with a worker-days rectangle and by testing the choices. (Level 5 of 5)
  Send 3 workers home and the wall takes 4 more days. Send 5 home and it takes 10 more days. How many workers were hired?
  Vantee draws the job as a rectangle of worker-days, matches the lost strip to the added strip, and checks every answer choice. Then try a new crew yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `A crew of workers, all working at the same speed, is hired to build a wall. With 3 fewer workers, the job would take 4 more days. With 5 fewer workers, it would take 10 more days. How many workers were hired?\n(A) 4  (B) 6  (C) 8  (D) 9  (E) 12\n\nComment your answer before you watch the solution!`
