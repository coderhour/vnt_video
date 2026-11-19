# Build brief: 2026-11-16-remainder-7-vs-6

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-045` (difficulty 5). Answer **45, choice C**.
Variant answer **23**. `narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list every reworded line). `caption_digits` is on, and `captions` in `narration.json`
overrides some captions (mostly so a lone "one"/"zero" shows as 1 / 0). Keep them; if you reword a line, move its override key too.
Line numbers are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860. No figure in the bank: the key visual is **the table in rows of six** (Figure A), built up on screen.

Choices (letters fixed): A 38, B 42, C 45, D 48, E 50.

## Global rules
- Never show 45 (or a win counter reaching it) before `sol1-repeat` L7. Never show 23 before `variant-answer` L4.
- No running "wins so far" counter at all (it would sweep through 38 and 42). Counts appear only as the line says them.
- Don't show 38, 48 or 50 as counts before their trap lines. 42 appears freely as a number in the range / block size.
- Shown == said: don't put 90, 96, 97 or the tie count 17 on screen (never said). Every number listed below per line is said in that line.
- Spoken "remainder by seven" = on screen `÷ 7 leaves` (or `rem ÷7`); keep one wording for the whole video.
- Numbers/maths ≥ 48 px, KaTeX rows ≥ 56 px; longest row ends before x ≈ 1880. No `mod`, no floor brackets, no Σ.

## Colours (one meaning each, whole video)
- **win** (remainder by 7 bigger) = primary green #0cc281 fill 60%, white number.
- **lose** (remainder by 6 bigger) = light red: #ef4343 at 22% fill, red border 3 px. Trap A counts these.
- **tie** = grey #d9d9d9 fill.
- uncoloured cell = white with #333 1.5 px border.
- Remainder by 7 = violet #7b61ff text, remainder by 6 = amber #f59f0a text (in strips and tags).
- Final answer: success green #21c45d Answer badge. Traps: red cards.

## Figure A: the table in rows of six (sol1, sol2, traps, Thumb)
7 rows × 6 columns. Column c = remainder by six (0…5), row r = number ÷ 6 (whole part). Cell n sits at row n // 6, col n % 6.
- Cell 120 × 84, gap 10. Column x-left = 100 + 130c (100, 230, 360, 490, 620, 750; right edge 870).
  Row y-top = 170 + 94r (170, 264, 358, 452, 546, 640, 734; bottom 818). Number 48 px bold, centred.
- Header above the columns at y ≈ 120: `÷ 6 leaves: 0 1 2 3 4 5` (amber, 48 px), one digit over each column.
- Row 0: col 0 is an EMPTY dashed slot (later 42, then 0), cols 1–5 = 1, 2, 3, 4, 5. Rows 1–6: 6–11, 12–17, 18–23, 24–29, 30–35, 36–41.
- Final colouring (true for every block): row 0 grey (ties); row k (k = 1…6) first k cells green, the other 6 − k red.
  So: 6 | 12 13 | 18 19 20 | 24–27 | 30–34 | 36–41 green; 7–11, 14–17, 21–23, 28–29, 35 red. (verify.py checks this.)
- Row-count chips column at x ≈ 905 (just right of the grid), one per row, appear only when said.
- Grid centre for the 180° turn in sol2: (485, 494).
- Right panel x 980–1860 for the remainder strip, rows and cards.

**Remainder strip** (right panel, for ONE row at a time): a small table, label column 220 px wide + 6 columns × 110 px:
row `n`, row `÷ 7 leaves` (violet), row `÷ 6 leaves` (amber), row of `>` / `<` symbols (green / red). Top y ≈ 200.

## Scenes

**intro** (chapter "The question", ≤ 8 s, ONE line). Frame 0: the full question card is ALREADY on screen across the top
("For how many whole numbers from 1 to 100 is the remainder when divided by 7 greater than the remainder when divided by 6?",
≥ 48 px) with choice chips A–E under it. Below it, the hook: amber title "Which remainder is bigger more often?" and two duel
chips `n ÷ 7` (violet) vs `n ÷ 6` (amber) with a "?" between them. No counts.

**question** (question card stays)
- L1 "Hi, I'm Vantee." nothing new.
- L2 Mark-sweep "1 to 100". L3 Mark-sweep "remainder when divided by 7 greater than the remainder when divided by 6".
- L4 choice chips pulse as read (38 42 45, then 48 50).

**asked** (three example cards on the stage, left to right)
- L1 card `20`: `÷ 7 leaves 6` (violet), `÷ 6 leaves 2` (amber). Numbers shown: 20, 7, 6, 6, 2.
- L2 on the 20 card: `6 > 2` + green ✓ "counts".
- L3 card `9`: `2` and `3`, `2 < 3` red ✗; then card `3`: `3` and `3`, `3 = 3` grey "tie ✗".

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1-start** (chapter "Solution 1: a table in rows of six"; Figure A appears piece by piece)
- L1 cells 1–5 appear in row 0 (cols 1–5) and turn grey; tag "1 to 5: ties". (Col 0 of row 0 stays an empty dashed slot.)
- L2 cell 6 appears (row 1 col 0): tags `÷7: 6`, `÷6: 0` → green.
- L3 cell 7 appears (row 1 col 1): tags `÷7: 0`, `÷6: 1` → red. Small violet arrow "6 → 0" ("starts over").
- L4 the rest of the grid fades in row by row (6–11, 12–17, … 36–41), uncoloured except 6 and 7. Header `÷ 6 leaves: 0 … 5` appears.
- L5 remainder strip for row **18–23** in the right panel, first three columns only: n `18 19 20`, ÷7 `4 5 6`, ÷6 `0 1 2`
  (each column fills as its numbers are said).
- L6 `>` `>` `>` (green) under those columns; a bracket "same gap" over them; small "+1 each step" arrows on both rows.
- L7 strip column 4: n `21`, ÷7 `0` with a small "starts over" arrow, ÷6 `3`, `<` red; label "starts over → behind".
  Show only 21 (not 22, 23). Do NOT colour row 18–23 in the grid yet.

**sol1-rows**
- L1 strip clears (its numbers aren't said now). Row 6–11 in the grid: 6 green, 7–11 red. Chip `1` at x≈905 on row 1.
- L2 row 12–17: 12, 13 green, 14–17 red; small violet "starts over" mark on 14. Chip `2`.
- L3 strip clears. Violet tags `6`, `5`, `4`, `3`, `2`, `1` appear one by one just LEFT of column 0 (x ≈ 50, centred on rows 1–6:
  the remainders by 7 of the row starts 6, 12, 18, 24, 30, 36), with tiny "−1" arrows between them; right panel row `+6 = +7 − 1`.
- L4 rows 18–23, 24–29, 30–35, 36–41 colour one after another (green first, then red): the green staircase forms.
- L5 chips `3`, `4`, `5`, `6` appear on rows 3–6 (chips 1, 2 already there), then "up to 41" tag at the last row.
- L6 row `1 + 2 + 3 + 4 + 5 + 6 = 21` in the right panel; the green staircase pulses.

**sol1-repeat**
- L1 42 drops into the empty dashed slot (row 0 col 0), grey; tags `42 = 6 × 7 = 7 × 6`, `÷7: 0`, `÷6: 0`, "tie".
- L2 chip `43` with a `+42` arrow lands on cell 1; tag "same remainders as 1".
- L3 the whole 7 × 6 grid gets a bold outline + label "block of 42 numbers · 21 wins".
- L4 grid scales down to the left (~0.75); right panel: two block chips `1–42: 21`, `43–84: 21`, then `21 + 21 = 42`.
- L5 chip `85–100` ("16 numbers") with an arrow to an outline around cells 1–16 in the grid (row 0 cols 1–5, row 1, row 2 cols 0–4).
- L6 inside that outline, cells 6, 12, 13 pulse green; chip `+3`.
- L7 `42 + 3 = 45` reveal (the one strong motion beat), Answer badge "C", chime at the END of the line.

**sol2** (chapter "Solution 2: the partner trick"; Figure A full size again, colours kept)
- L1 title chip "Partner trick" (no table work); show `21` with a "?" ("get 21 another way").
- L2 definition row: `lead = (÷ 7 leaves) − (÷ 6 leaves)`; `counts when lead > 0` ("positive").
- L3 corner cell 42 morphs into `0` (still grey, tie); block label becomes `0 to 41`.
- L4 an arc joins cell 6 (row 1 col 0) and cell 35 (row 5 col 5); row `6 + 35 = 41`.
- L5 lead tags: on 6 `6 − 0 = 6`, on 35 `0 − 5 = −5`.
- L6 row `6 + (−5) = 1`; then a short line of text "every pair: lead + lead = 1".
- L7 row `41 = 5 × 7 + 6` → "partners' ÷ 7 remainders add to 6".
- L8 row `41 = 6 × 6 + 5` → "partners' ÷ 6 remainders add to 5".
- L9 row `6 − 5 = 1`; then `lead + lead = 1` → "one lead > 0, the other ≤ 0".
- L10 the aha visual: a ghost copy of the GREEN cells turns 180° about the grid centre (485, 494) (n → 41 − n is exactly this turn:
  cell (r, c) → (6 − r, 5 − c)) and lands exactly on the 21 red + grey cells, covering them with no overlap. Rows
  `42 numbers → 21 pairs → 21 wins`.
- L11 small "when?" card: "next-door divisors (like 12 and 11) · table too big to draw".

**traps** (chapter "Common traps"; Figure A small on the left, red trap cards stack on the right, one per choice)
- L1 card B `42`: the 85–100 chip struck through, "stopped at 84". Numbers: 42, 84, 16.
- L2 card E `50`: row `100 ÷ 2 = 50`, tag "half of each block wins".
- L3 on card E: "full blocks: half ✓" and "leftover 16: 3 wins, not 8" (8 = half of 16, show `16 ÷ 2 = 8` small).
- L4 card D `48`: row `2½ × 42 = 105 numbers` with `105 > 100` in red.
- L5 in the grid, cells 1–21 outlined and the wins 6, 12, 13, 18, 19, 20 pulse; chip `6 wins`; row `42 + 6 = 48`.
- L6 card A `38`: "flipped: ÷ 6 remainder bigger".
- L7 the red cells in the grid pulse; red per-row chips `5`, `4`, `3`, `2`, `1` on rows 1–5 (row 6 has none: show nothing there);
  `= 15 per block`.
- L8 rows `2 × 15 = 30` (said "two blocks give thirty"), the leftover red cells 7–11 and 14–16 pulse inside the 1–16 outline: `+8`;
  `30 + 8 = 38`.
- L9 hook payoff: the intro duel chips return: `÷ 7 bigger: 45` (green ✓) vs `÷ 6 bigger: 38`. No tie count.

**variant** (chapter "Your turn: a variant"): question card "From 1 to 50, for how many whole numbers is the remainder when divided
by 5 greater than the remainder when divided by 4?" + an uncoloured small table in rows of four (row 0: empty slot, 1, 2, 3;
rows 4–7, 8–11, 12–15, 16–19), header `÷ 4 leaves: 0 1 2 3`. No choices, no colours.

**try2** (pause, hold 5): PauseCard with the variant card visible, `<Countdown seconds={5}>`.

**variant-answer** (variant table on the left, cell 92 × 84 is fine, same colour rules)
- L1 row `20 = 4 × 5 = 5 × 4`; 20 drops into the empty slot (grey); tag "repeats every 20".
- L2 rows colour: 4 | 8 9 | 12 13 14 | 16 17 18 19 green, the rest of rows 1–3 red (5–7, 10–11, 15), 1–3 and 20 grey; chips `1 2 3 4`;
  `1 + 2 + 3 + 4 = 10` and "per block". (Say/show only 1, 2, 3, 4, 10 here.)
- L3 chips `1–20: 10`, `21–40: 10` → `20 wins`; chip `41–50` with an arrow to an outline of cells 1–10; cells 4, 8, 9 pulse.
- L4 `20 + 3 = 23` reveal, chime at the end of the line.

**recap** (chapter "Recap")
- L1 summary card: the small 7 × 6 table icon with the staircase, label "1 full block, counted carefully".
- L2 two more steps appear: `× every full block` → `+ the leftover, counted on its own`.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Catch you next time!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Which Remainder Wins?"** ("Wins?" in violet or red). Figure: two big duel cards,
`n ÷ 7` (violet) and `n ÷ 6` (amber), each with a `remainder ?` slot, a big "VS" between them, and a small `1 to 100` chip.
Optionally the uncoloured 7 × 6 table faint behind them. No counts, no 45, no colours of the staircase, no choices.

## meta.json text
- title: `AMC 8 Practice: Remainders When Dividing by 7 and 6 — Which Is Bigger?` (70 chars)
- description line 1: `AMC 8 practice problem on comparing the remainders when dividing by 7 and by 6, solved with a repeating pattern, a table in rows of six and a partner trick. (Level 5 of 5)`
- description lines 2–4:
  `Divide a number by 7, then by 6. Which remainder comes out bigger more often, from 1 to 100? Guess first!`
  `Vantee builds a table in rows of six, finds the block that repeats, handles the leftover numbers on their own, then checks it with a partner trick. Every wrong choice gets its own story.`
  `Then try the variant: remainders by 5 and by 4, from 1 to 50.`
  (then a blank line and the chapter lines from tts.py)
- pinned_comment: `From 1 to 100, for how many whole numbers is the remainder when divided by 7 greater than the remainder when divided by 6? 38, 42, 45, 48 or 50? Comment your answer before you watch the solution!`
