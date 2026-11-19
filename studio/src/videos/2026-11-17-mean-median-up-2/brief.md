# Build brief: 2026-11-17-mean-median-up-2

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-668` (difficulty 5). Answer **13, choice B**
(example list 1, 1, 13, 17, 18; add 22 → 1, 1, 13, 17, 18, 22, median 15, mean 12). `narration.json` (59 lines) and `verify.py`
are the contract: don't change maths or meaning (reword only for TTS, and list it). `caption_digits` is on, and the arithmetic
lines have caption overrides in `narration.json` `captions` (they use `+`, `×`, `−`, `÷`, `⅓`). Keep them. Line numbers are
1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions).

Hook pattern: **surprise** (one added number lifts the mean and the median by exactly two; shown true in sol1-check L3).
Intro = 1 line, 14 words, about 5 s. The bank has **no figure**. Choices (letters fixed): A 12, B 13, C 14, D 16, E 18.

## Visual vocabulary (one meaning each, whole video)
- **Number line of slots** (the "figure" of this video): five rounded boxes in a row, 170 × 150, 30 px gaps, centred
  (left edges x = 335 + i·200, i = 0…4, top y ≈ 360). Under each box a grey letter label `a b c d e` (48 px). The **middle
  box c** has a primary-green `#0cc281` outline and a small `median` tag above it, always. Box values ≥ 64 px digits.
  A small `smallest → largest` arrow under the row.
- **Six-slot row** (after the new number joins): the same boxes, 6 of them, re-centred (left edges x = 235 + i·200); the new
  number's box is secondary purple `#7b61ff` (outline + pale fill), so "the added number" always reads purple.
  The two middle slots (3rd and 4th) get a shared bracket under them `new median = halfway`.
- **Budget bar**: a horizontal bar 1400 px wide at y ≈ 620, total `50`, filled left to right by colored segments for
  a, b, c, d, e (widths ∝ values). Over budget = the overflow part sticks out past the bar's end in error red `#ef4343` with
  `over by N` text. Under budget = a grey gap labelled with what's left.
- **Equation rows** on a right panel or under the row, KaTeX, ≥ 56 px, one idea per row.
- Correct answer: success green `#21c45d`; traps: ✗ badge + error-red text.
- Choices row (when shown): `(A) 12  (B) 13  (C) 14  (D) 16  (E) 18` as chips.

## Scenes

**intro** (chapter "The question"). From frame 0: the five-slot row with `?` in every box, a mean badge `mean 10` and a
median badge `median ?`. On L1, a purple sixth box drops in at the right (value `?`), and both badges get a `+2` up-arrow
(only `+2`, no other values; the mean badge reads `mean +2`, the median badge `median +2`).

**question**: question card top half (full prompt text below), choices row under it; the intro row stays small at the bottom.
- Card: "A list of five positive whole numbers has mean 10. A sixth whole number is added, and both the mean and the median go
  up by exactly 2. What is the greatest possible median of the original five numbers?"
- L1 sweep-mark `five positive whole numbers` and `mean 10`; L2 `sixth whole number` and `go up by exactly 2`; L3 `greatest
  possible median`, then the choices row pops chip by chip as read. L4 name line (no extra visual).

**asked**: key-facts list on the right.
- L1 `each ≥ 1` (positive), `mean 10`, then `+ one number → mean +2, median +2`.
- L2 goal pill: `make c (the median) as big as possible`; the c box glows.

**try1** pause card `<Countdown seconds={5}>`, the question card still visible.

**sol1-totals** (chapter "Solution 1: totals, then the middle")
- L1 strategy pill `Means → totals`.
- L2 row `5 × 10 = 50`; the budget bar appears empty with `50` at its end.
- L3 row `10 + 2 = 12`, then `6 × 12 = 72`.
- L4 row `72 − 50 = 22`; a purple box with `22` pops (chime-free, a soft pop).

**sol1-place**
- L1 the five-slot row with letters `a b c d e` in the boxes (no values), `median` tag on c.
- L2 the purple 22 box joins to make six slots; the 3rd and 4th slots get the `halfway` bracket.
- L3 purple 22 slides (ghosted) into the slot at c; c, d, e get `≥ 22` tags; note `c, d, e ≥ 22 → way past 50` ✗ in error
  red. Don't show 66 (not said).
- L4 22 hovers between c and d with a `?` and a `trap: later` sticky note (amber), then lifts away. Do NOT compute 18 here.
- L5 22 settles after d (final order a, b, c, d, 22, e is also fine: show it at the end with a note `after d`); the bracket now
  sits under c and d: `3rd = c, 4th = d`.

**sol1-gap**
- L1 rows `new median = (c + d) ÷ 2` and `= c + 2`.
- L2 rows `c + d = 2c + 4`, then `d = c + 4` boxed; the d box shows `c + 4`.

**sol1-budget** (the budget bar does the work)
- L1 bar with `50`; tag `spend little on a, b, d, e`.
- L2 a and b boxes show `1`, `1`; two thin segments fill the bar.
- L3 d box `c + 4`; e box `≥ c + 4` (arrow from d: `e can't be smaller`).
- L4 row `1 + 1 + c + (c + 4) + (c + 4) = 3c + 10` (terms light their boxes as said).
- L5 row `3c + 10 ≤ 50`, then `3c ≤ 40`.
- L6 row `40 ÷ 3 = 13⅓`, then `c ≤ 13` boxed in green.

**sol1-check**
- L1 boxes fill `1, 1, 13, 17, 17`; bar fills to `49`, grey gap `1 left`.
- L2 e ticks up `17 → 18`; bar exactly full `50` ✓.
- L3 purple 22 joins at the end: six slots `1, 1, 13, 17, 18, 22`; bracket under 13 and 17; row `(13 + 17) ÷ 2 = 15`;
  badge `median 13 → 15  (+2)` ✓. Don't add a mean check row (not said).
- L4 `13` success green on the c box + chime at the END of the line; chip (B) 13 lights green.

**sol2** (chapter "Solution 2: test the choices")
- L1 choices row, an arrow starting at E and moving left; pill `test from the biggest`.
- L2 template row `1, 1, c, c + 4, c + 4` (from `d = c + 4`).
- L3 tag `raise any number → sum goes up`; a tiny bar demo where bumping a segment pushes the bar end right.
- L4 chip E 18: boxes `1, 1, 18, 22, 22`, sum `64`, bar overflow `over by 14` in red, chip ✗.
- L5 chip D 16: `1, 1, 16, 20, 20`, sum `58`, `over by 8` ✗.
- L6 chip C 14: `1, 1, 14, 18, 18`, sum `52`, `over by 2` ✗ ("Just two over").
- L7 chip B 13: `1, 1, 13, 17, 17`, sum `49` ✓ (fits, `1 left`); chip B green.
- L8 card "Few choices, quick tests → test the choices" (green outline).
  (Chip A 12 is not tested; leave it plain.)

**traps** (chapter "Common traps"). Choice row at the top; each trap lights its chip and ends with a ✗ badge.
- L1 chip E `18`: six slots `1, 1, 18, 22, d, e` with 22 purple right after the median.
- L2 bracket under 18 and 22; row `(18 + 22) ÷ 2 = 20`, tag `up by 2 ✓` (yes, the median part works).
- L3 d and e tagged `≥ 22`; boxes `1, 1, 18, 22, 22`; row `1 + 1 + 18 + 22 + 22 = 64 > 50` ✗.
- L4 chip D `16`: tag `median rule ignored`; boxes `1, 1, 16, 16, 16`.
- L5 row `1 + 1 + 16 + 16 + 16 = 50` ✓, then purple 22 joins: `1, 1, 16, 16, 16, 22`, bracket under 16 and 16,
  `median 16 → 16` with a red `+0` ✗.
- L6 chip C `14`: boxes `0, 0, 14, 18, 18`, the two zeros circled red with tag `0 is not positive` ✗.
- L7 chip A `12`: tag `all different?` then `not required` ✗.
- L8 template `1, 2, c, c + 4, c + 5`.
- L9 row `= 3c + 12 ≤ 50` then `c ≤ 12`; then a small green note `1, 1 repeats: allowed`.

**variant** (chapter "Your turn: a variant")
- Question card: "Five positive whole numbers have mean 12. A sixth whole number is added, and the mean and the median both go
  up by exactly 3. What is the greatest possible median of the original five?" (no choices). Under it the five-slot row with
  `?` boxes, badges `mean 12`, `median ?`, `+3`. Mark-sweep `mean 12` (L1) and `exactly 3` (L2).

**try2** pause card `<Countdown seconds={5}>`, the variant card still visible. Show NO totals, rows or values here.

**variant-answer** (chapter "Variant: the answer")
- L1 rows `5 × 12 = 60`, `12 + 3 = 15`, `6 × 15 = 90`.
- L2 row `90 − 60 = 30`; purple 30 box goes after d.
- L3 rows `(c + d) ÷ 2 = c + 3`, `d = c + 6`.
- L4 template `1, 1, c, c + 6, c + 6` and `= 3c + 14`.
- L5 rows `3c + 14 ≤ 60`, `3c ≤ 46`, `46 ÷ 3 = 15⅓`.
- L6 `c ≤ 15`; boxes `1, 1, 15, 21, 22`, row `= 60` ✓; `15` success green + chime at the END of the line.

**recap** (chapter "Recap")
- L1 card row 1: "Means → totals: the new number pops out." (mini `72 − 50 = 22`).
- L2 card row 2: "Median change links the middle numbers. Keep the rest as small as allowed." (mini `d = c + 4`, `a = b = 1`).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />` (0-based line index 2).

## Numbers that must be on screen per line (shown == said)
- intro: 2 (`+2`). question L1: 5 (five), 10; L2: 6th, 2; L3: 12, 13, 14, 16, 18. asked L1: 1, 2; L2: none.
- sol1-totals L2: 5 × 10 = 50; L3: 10 + 2 = 12, 6 × 12 = 72; L4: 72 − 50 = 22.
- sol1-place L3: 22, 50 (`≥ 22`, `past 50`); L4: 22; L5: 22.
- sol1-gap L1: (c + d) ÷ 2, c + 2; L2: c + d = 2c + 4, d = c + 4.
- sol1-budget L1: 50; L2: 1, 1; L3: c + 4; L4: 1 + 1 + c + (c + 4) + (c + 4) = 3c + 10; L5: 3c + 10 ≤ 50, 3c ≤ 40;
  L6: 40 ÷ 3 = 13⅓, c ≤ 13.
- sol1-check L1: 13, 1, 1, 13, 17, 17, 49; L2: 50, 18; L3: 22, (13 + 17) ÷ 2 = 15, +2; L4: 13, B.
- sol2 L2: c + 4; L3: 50; L4: 18, 1, 1, 18, 22, 22, 64, 50; L5: 16, 20, 20, 58; L6: 14, 18, 18, 52, 2; L7: 13, 17, 17, 49.
- traps L1: 18, 22; L2: (18 + 22) ÷ 2 = 20, 2; L3: 22, 1, 1, 18, 22, 22, 64; L4: 16, 1, 1, 16, 16, 16; L5: 50, 22, 16;
  L6: 14, 0, 0, 14, 18, 18, 50; L7: 12; L8: 1, 2, c, c + 4, c + 5; L9: 3c + 12, 50, 12.
- variant L1: 12; L2: 6th, 3. variant-answer L1: 5 × 12 = 60, 12 + 3 = 15, 6 × 15 = 90; L2: 90 − 60 = 30;
  L3: (c + d) ÷ 2 = c + 3, d = c + 6; L4: c + 6, 3c + 14; L5: 60, 3c ≤ 46, 46 ÷ 3 = 15⅓; L6: 15, 1, 1, 15, 21, 22, 60, 15.
- recap L1–L2: only the mini rows listed above (72 − 50 = 22, d = c + 4, 1).
- Never show 13 as a result (or a filled `1, 1, 13, …` list) before sol1-budget L6. Never show 15 / 30 / 60 / 90 for the
  variant before variant-answer. In sol1-place keep the slots as letters (no numbers except 22).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Mean AND median +2?"** Figure: the five-slot row big, `? ? ? ? ?` with c outlined
green and tagged `median`, a purple sixth `?` box arriving with an arrow, and two up-arrow badges `mean +2`, `median +2`.
No 13, no 22, no choice values, no captions, no choice row.

## meta.json text (step 7)
- **title** (59 chars): `AMC 8 Practice: Mean and Median of a List — Both Up by Two?`
- **description**:
  ```
  AMC 8 practice problem on the mean and median of a list of whole numbers, solved by turning means into totals and keeping the other numbers as small as possible. (Level 5 of 5)
  Five positive whole numbers have mean 10. A sixth whole number is added, and both the mean and the median go up by exactly 2. What is the greatest possible median of the original five?
  Vantee finds the new number, works out where it lands in the list, and spends a budget of 50 wisely. Then try a variant yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `A list of five positive whole numbers has mean 10. A sixth whole number is added, and both the mean and the median go up by exactly 2. What is the greatest possible median of the original five numbers?\n(A) 12  (B) 13  (C) 14  (D) 16  (E) 18\n\nComment your answer before you watch the solution!`
