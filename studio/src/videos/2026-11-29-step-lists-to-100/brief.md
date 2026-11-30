# Build brief: 2026-11-29-step-lists-to-100

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-871` (difficulty 5). Answer **3** (choice B,
index 1): the lists (length, step) = (2, 98), (4, 16), (10, 2). Variant (same rules, total 120) answer **4**:
(2, 118), (3, 39), (8, 4), (15, 1).
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a `captions` map for lines where a lone "one"/"zero" must be a digit.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A list of whole numbers starts with \(1\), and each number is the same amount
more than the one before. That amount is a positive whole number. The list has at least two numbers, and they add up to
\(100\). How many such lists are there?"
Choices (in this order): (A) 2, (B) 3, (C) 4, (D) 5, (E) 9. Letters are fine here (no letter collision).

Hook pattern: **person + question** ("Iris's list climbs from one in equal steps and totals one hundred. How many lists
work?"). No size claim, no method named, no choice ruled out. Iris is only in the hook; the card is the bank prompt.

**No bank figure.** Visuals: a staircase of bars (the list), "ones + steps" block stacks, equation rows, a length table.

## Global rules
- Never show 3 as a result, a ✓ on choice B, "2, 4, 10", any of the lists (1, 99), (1, 17, 33, 49), (1, 3, …, 19), or the
  steps 98 / 16 / 2 before the pause. After the pause, each list/step appears only on the line that says it.
- Never show the final count "3" or ✓ on B before sol1-test L9 ("Three!"). The ✓ lands on L9 (chime at line end).
- Never show the variant's answer 4, its lengths 2/3/8/15 or steps 118/39/4/1 before variant-answer L4; the count "4"
  only on L5 ("Four!"). The variant/try2 cards show only the variant question (no choices).
- Full question card AND the A–E choice row on screen by ~8 s (they come in together on question L1, "Hi, I'm Vantee.",
  which starts at ~5–6 s). The voice reads them later; that's fine.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac`. No Σ, no "n", no "d"
  letters on screen: write "length", "step", "first + last" in words (the narration never names variables).
- Trap cards use error red `#ef4343`; correct results success `#21c45d`. Ones blocks = primary `#0cc281`, step blocks =
  secondary `#7b61ff` everywhere, so "ones plus steps" reads by color.

## Off-scale / misleading-figure rules (pre-pause)
The answer is a count, so the danger is a COUNT on screen before the pause. The intro/question staircase shows **6 bars
then a fading "…"** (6 is not a choice; never 2, 3, 4, 5 or 9 bars, never 3 staircases). Bar heights: 1 unit, then equal
schematic steps (e.g. 40, 90, 140, 190, 240, 290 px tall) with no numbers on any bar except "1" on the first; the
gaps between tops carry "+?" tags; a pill "total = 100" to the right. Don't draw a step that looks like 16/98/2 relative
to the "1" bar (the first bar is short, the rise per bar is the same, unlabelled). After the pause, block diagrams are
schematic (a step = one purple block), not to scale.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 6-bar staircase (bars x ≈ 560–1360, base y ≈ 760), "1" on bar 1, "+?" on each rise, "…" fading right,
"total = 100" pill at (1560, 400). A small "Iris" name tag over the staircase. Numbers: 1, 100.

### question, 5 lines
L1 ("Hi, I'm Vantee."): staircase shrinks to the top-right (scale 0.45); the full prompt card + choice row (A 2, B 3, C 4,
D 5, E 9) come in together.
- L2: highlight "whole numbers starts with 1". Numbers: 1.
- L3: highlight "same amount more" and "positive whole number".
- L4: highlight "at least two numbers" and "add up to 100". Numbers: 2, 100.
- L5: pulse each choice chip as it's read. Numbers: 2, 3, 4, 5, 9.

### asked, 2 lines
- L1: a row of tiles `1`, `1 + step`, `1 + 2 steps`, `…`. Numbers: 1, 2.
- L2: two knob pills "step = ?" and "length = ?", and the "total = 100" pill with a target ring. Numbers: 100.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible, calm.

### sol1-split (chapter "Solution 1: ones plus steps"), 4 lines
- L1: one bar splits into a green "1" block at the bottom and purple step blocks on top. Numbers: 1.
- L2: four columns build left to right: column k = one green 1-block + (k−1) purple step blocks (0, 1, 2, 3 purple).
  Labels under them: `1`, `1 + step`, `1 + 2 steps`, `1 + 3 steps`. Numbers: 4, 1, 2, 3.
- L3: the green blocks slide into one row → "4 ones"; the purple blocks form a triangle and are counted 0 + 1 + 2 + 3
  → row `0 + 1 + 2 + 3 = 6 steps`; then `4 + 6 steps = 100`. Numbers: 4, 0, 1, 2, 3, 6, 100.
- L4: `6 steps = 96` → `1 step = 16` (green ✓ "whole!"), then the list chips `1, 17, 33, 49`. Numbers: 6, 96, 1, 16,
  1, 17, 33, 49.

### sol1-bound, 2 lines
- L1: a staircase with step 1: chips 1, 2, 3, … Numbers: 1, 2, 3.
- L2: rows `1 + 2 + … + 13 = 91` (green) and `1 + 2 + … + 14 = 105` (red, "> 100"); a pill "length ≤ 13".
  Numbers: 1, 13, 91, 105, 100.

### sol1-test, 9 lines
A table "length | steps | must make | step" builds row by row, 12 rows (2…13) in two columns of 6 if needed. Steps column =
0 + 1 + … (count of purple blocks). A row is green with its whole step when it works, grey with a small red ✗ when not.
Spoken numbers = row numbers:
- L1: row 2 | 1 | 98 | 98 ✓; chips `1, 99`. Numbers: 2, 1, 98, 1, 99.
- L2: row 3 | 3 | 97 | ✗. Numbers: 3, 97.
- L3: row 4 | 6 | 96 | 16 ✓ (from sol1-split); row 5 | 10 | 95 | ✗. Numbers: 4, 16, 5, 10, 95.
- L4: rows 6 | 15 | 94, 7 | 21 | 93, 8 | 28 | 92 (each ✗ only on L5's "None of these split evenly"). Numbers: 6, 15, 94,
  7, 21, 93, 8, 28, 92.
- L5: row 9 | 36 | 91; ✗ marks pop on rows 6–9; row 10 | 45 | 90 | 2 ✓. Numbers: 9, 36, 91, 10, 45, 90, 2.
- L6: chips `1, 3, 5, …, 19`. Numbers: 1, 3, 5, 19.
- L7: rows 11 | 55 | 89, 12 | 66 | 88, 13 | 78 | 87, all ✗. Numbers: 11, 55, 89, 12, 66, 88, 13, 78, 87.
- L8: the three green rows (2, 4, 10) glow; the others dim. Numbers: 2, 4, 10.
- L9 ("Three!"): big "3 lists" badge; choice B turns green with ✓ (strong motion beat, chime at line end). Numbers: 3.

### sol2 (chapter "Solution 2: pair the ends"), 7 lines
- L1: a row of symbolic tiles `first, …, last`, then the same row reversed underneath (slides in from the right).
- L2: each column gets a bracket "first + last"; row `2 copies = 200`. Numbers: 2, 200.
- L3: row `length × (first + last) = 200`, then "length is a factor of 200". Numbers: 200.
- L4: factor chips of 200 up to 13: 2, 4, 5, 8, 10 (with "length ≤ 13" pill). Numbers: 13, 2, 4, 5, 8, 10.
- L5: row `first + last = 2 + step × gaps`; then length 5: `200 ÷ 5 = 40`, `40 − 2 = 38`, `38 ÷ 4 gaps` → red ✗
  "not whole". (`200 ÷ 5` is the visual for "length five gives forty"; 200 is already on screen.) Numbers: 2, 5, 40, 38, 4.
- L6: length 8: `200 ÷ 8 = 25`, `25 − 2 = 23`, `23 ÷ 7 gaps` ✗. Then chips 2, 4, 10 turn green. Numbers: 8, 25, 23, 7, 2,
  4, 10.
- L7: "When to use it" pill: "big total → test only its factors". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its choice letter + value; the voiced card full opacity, others dimmed.
All four are "what you'd get if" stories (the bank has no choice_notes); verify.py checks each count.
- L1 (A, 2): the three lists with (1, 99) struck through → count 2; then (1, 99) restored green with "2 numbers allowed".
  Numbers: 2, 1, 99.
- L2–L3 (C, 4): a long row of 1s (`1 + 1 + … + 1 = 100`, "step 0") added as a 4th list → count 4; L3 strikes it:
  "step must be positive". Numbers L2: 4, 0, 100 (the "hundred" ones are the `1 + … + 1` row). L3: 0.
- L4–L5 (D, 5): factor chips 2, 4, 5, 8, 10 counted to 5; L5: rows `step = 38 ÷ 4 = 9½` and `step = 23 ÷ 7 = \dfrac{23}{7}`
  in red, chips 5 and 8 struck. Numbers L4: 5, 200, 13. L5: 5, 8, 9½, 23, 7.
- L6–L7 (E, 9): chips 2, 4, 5, 8, 10, 20, 25, 40, 50 counted to 9; L7: row `length 20: step = 8 ÷ 19 < 1` → strike all
  chips from 20 up. Numbers L6: 9, 200, 2, 50. L7: 20, 1 (show `step < 1`; if 8 ÷ 19 is shown, it's an unsaid number:
  better show only "20 numbers → step < 1").

### variant (chapter "Your turn: a total of 120"), 2 lines
Variant card: "A list starts with 1 and climbs by the same positive whole-number step. It adds up to 120. At least 2
numbers. How many such lists?" with a small 6-bar staircase (same rules as the intro: no count hints). Numbers: 1, 120, 2.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A total of 120: the answer"), 5 lines
- L1: `2 × 120 = 240`, `length × (first + last) = 240`. Numbers: 240 (and 2, 120 as the row).
- L2: `1 + 2 + … + 15 = 120` → "length ≤ 15". Numbers: 1, 15, 120.
- L3: factor chips of 240 up to 15 appear: 4, 5, 6, 10, 12 in grey, each struck ✗. Numbers: 4, 5, 6, 10, 12.
- L4: chips 2, 3, 8, 15 in green with their steps under them: 118, 39, 4, 1. Numbers: 2, 3, 8, 15, 118, 39, 4, 1.
- L5 ("Four!"): "4 lists" badge (chime at line end). Numbers: 4.

### recap (chapter "Recap"), 3 lines
- L1: card "List = ones + steps. Keep the lengths where the step is whole." (green ones block + purple step block icons).
- L2: card "Pair the ends: length is a factor of 2 × total". Numbers: 2 (as "double").
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy climbing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Equal Steps Only?"**. Figure: the intro staircase (6 bars + "…", "1" on the first
bar, "+?" rises) and a "= 100" badge. Never 3, no lists, no choice row.

## Title + thumb pairs
1. `Start at 1, Add to 100: How Many Lists? | AMC 8 Sequences` (57) / "Equal Steps Only?" ← picked
2. `Equal Steps From 1 to 100: How Many Lists? | AMC 8 Sequences` (60) / "Start at 1?"
3. `Lists From 1 That Sum to 100 | AMC 8 Arithmetic Sequences` (57) / "How Many Ways?"
4. `Climb From 1, Total 100: How Many Ways? | AMC 8 Sequences` (57) / "Same Step Each Time?"
5. `1 + … = 100 in Equal Steps? | AMC 8 Arithmetic Sequences` (56) / "Count the Lists"
Picked 1 over 4: "Start at 1" and "Add to 100" are the problem's own numbers and plain words; "Climb" is vaguer, and the
thumb "Equal Steps Only?" carries the rule the title leaves out. Query test: "AMC 8 arithmetic sequence sum problem",
"sequence starting at 1 sum 100 how many": sequence/100/1 in the title, "arithmetic sequence" in description line 4.
Note: `2026-11-29-list-adds-its-place` (same batch) is also "| AMC 8 Sequences" with 100 in its title; space them apart.

## meta.json (videos/2026-11-29-step-lists-to-100/meta.json): written; builder adds the chapter lines to the description.
