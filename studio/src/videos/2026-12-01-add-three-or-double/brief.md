# Build brief: 2026-12-01-add-three-or-double

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-971` (difficulty 5). Answer **6** (choice C,
index 2). Variant (same keys, exactly 3 presses, screen 26) answer **4**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (3 caption overrides for 2½ and 40/16). Line numbers below are 1-based within
each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure, nothing to scale.** Visuals: a two-key calculator, a backward tree (rows = presses back), key strips.
No lengths/areas, so no off-scale concern. Twin note: `2026-10-31-calculator-90` is a sibling (+1/×2, fewest presses);
don't reuse its layout or wording.

Bank prompt (verbatim on the question card): "A calculator has two keys: one adds 3 and one doubles the number on the
screen. Ben starts with a positive whole number and presses keys exactly 4 times, in any mix. The screen shows 40. How
many different starting numbers are possible?"
Choices (in this order, lettered A–E): 4, 5, 6, 7, 8.

Hook pattern: **guess-first** ("Take a guess: how many starting numbers reach forty in Ben's four presses?").
No size claim, no method, no choice ruled out. (Bank names Ben, so the name stays Ben.)

## Global rules
- Full prompt card AND the full choice row (A 4 … E 8) both appear on question L1 ("Hi, I'm Vantee."), by ~5–8 s;
  question L5 only highlights each chip as it is read.
- Never show a count of 6, a ✓ on choice C, or "6 starts" before sol1-count L4. The row-four numbers appear
  one by one on sol1-count L1–L2 as they are said; the count "6" appears only on sol1-count L4.
- Never show a "4 starts" badge, the variant tree or its row three (17, 10, 7, 5) before variant-answer (4 itself is a
  choice chip and a row-4 node, that's fine). variant/try2 show only the
  variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1) show no tree, no 37/20, no "work backward", no "halve".
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears. Key labels
  "+3" and "×2" on the calculator/key strips are always allowed (they are the keys).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Never write chained equations
  (`4 × 3 = 12`, then a separate row `40 − 12 = 28`). Use `\dfrac` or `2½`, never `\tfrac`.
- Answer reveals (sol1-count L4, variant-answer L5): chime at the END of the line.
- Colors: "−3" (undo add) edges purple `#7b61ff`; "÷2" (undo double) edges green `#0cc281`; legend top-right
  (x ≈ 1600–1860, y ≈ 110): purple line "− 3", green line "÷ 2". Traps red `#ef4343`; correct `#21c45d`; repeat
  highlight amber `#f59e0b`.

## Shared visual 1: the calculator
Rounded body ~360×480, screen on top showing a big number (Nunito 96 px, dark on pale green screen), two big keys
below: "+3" (purple) and "×2" (green). Key press = key dips + flash.

## Shared visual 2: the backward tree (main problem)
Nodes = circles r = 46, number 52 px bold. Row 0 at the top. Row labels at x = 90 (48 px, grey): "start" for row 0
is NOT used; label rows "40" / "1 back" / "2 back" / "3 back" / "4 back".
Row y: row0 130, row1 270, row2 410, row3 550, row4 690.
Node x (draw edges parent→child, colored by the undo used):
- row0: 40 @ 880
- row1: 37 @ 490 (−3), 20 @ 1270 (÷2)
- row2: 34 @ 490 (from 37, −3); 17 @ 1010 (from 20, −3); 10 @ 1530 (from 20, ÷2)
- row3: 31 @ 360 (from 34, −3); 17 @ 620 (from 34, ÷2); 14 @ 1010 (from 17, −3); 7 @ 1400 (from 10, −3); 5 @ 1660 (from 10, ÷2)
- row4: 28 @ 360 (from 31, −3); 14 @ 620 (from 17, −3); 11 @ 880 (from 14, −3); 7 @ 1140 (from 14, ÷2);
  4 @ 1400 (from 7, −3); 2 @ 1660 (from 5, −3)
Odd nodes that can't be halved get a small grey "÷2 ✗" stub (short dashed green line ending in ✗) only when the line says
so (sol1-rows L2 for 37, L3 for 17; sol1-count L2 for 5). Row label column ends before x ≈ 300 (no clash with 31/28 at 360).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the calculator, big, center-left (x ≈ 560), screen "40". Four small press dots above the keys (●●●●), and a big
"start = ?" tag with a "?" screen ghost on the right (x ≈ 1300). On "Take a guess" a "Guess first!" pill pops. Numbers: 40, 4.

### question, 5 lines
Calculator shrinks to the right (x ≈ 1560, scale 0.7). Prompt card on the left AND the choice row under it from L1 ("Hi, I'm Vantee."), so the full
question and choices are visible by ~5 s.
- L2: highlight "adds 3" (+3 key flashes) and "doubles" (×2 key flashes). Numbers: 2 (two keys), 3.
- L3: highlight "positive whole number" and "exactly 4 times, in any mix". Numbers: 4.
- L4: highlight "The screen shows 40" and the question sentence. Numbers: 40.
- L5: the choice row (already on screen since L1) highlights A 4, B 5, C 6, D 7, E 8 as each is said. Numbers: 4, 5, 6, 7, 8.

### asked, 2 lines
"What we know" panel (prompt card can dim).
- L1: rows "4 presses, any order" and "start: positive whole number". Numbers: 4.
- L2: row "count different STARTS, not key orders" (STARTS emphasized). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt + choices still visible.

### sol1-undo (chapter "Solution 1: work backward"), 2 lines
- L1: node 40 (row 0) drops in at the top of the tree; a curved "work backward" arrow pointing down. Numbers: 40.
- L2: the legend: "+3 → undo: − 3" (purple), "×2 → undo: ÷ 2" (green); small note "÷ 2 only for even numbers".
  Numbers: 3, 2 (key labels).

### sol1-rows, 5 lines
- L1: row "1 back": 37 (purple edge), 20 (green edge). Numbers: 40, 37, 20.
- L2: row "2 back": from 37 only 34 (37 gets the "÷2 ✗" stub, tag "odd"); from 20: 17 and 10. Numbers: 37, 34, 20, 17, 10.
- L3: row "3 back": from 34: 31 and 17; from 17 (row 2): only 14 ("÷2 ✗" stub). ("The row two seventeen" = the 17 @ 1010,410: flash it.) Numbers: 34, 31, 17, 2, 14.
- L4: from 10: 7 and 5. Numbers: 10, 7, 5.
- L5: both 17s (row 2 @ 1010,410 and row 3 @ 620,550) glow amber with tags "2 presses back" / "3 presses back", and a
  green "Keep it!" pill. Numbers: 17, 3, 2.

### sol1-count, 5 lines
- L1: row "4 back": 28 from 31; 14 from 17 (row 3). Numbers: 31, 28, 17, 14.
- L2: 11 and 7 from 14 (row 3); 4 from 7; 2 from 5; 5 gets the "÷2 ✗" stub. Numbers: 14, 11, 7, 4, 5, 2.
- L3: row 4 nodes pulse one by one left to right as read (28, 14, 11, 7, 4, 2); a bracket under row 4 with "no repeats".
  Numbers: 28, 14, 11, 7, 4, 2. No count shown yet.
- L4: counter badges 1–6 tick over the six row-4 nodes, then a big "6 starts" badge; choice chip C (6) turns green ✓
  (strong motion beat). Chime at line end. Numbers: 6.
- L5: check strip under/over the tree (or replace tree with it): screen chain `11 →(+3) 14 →(+3) 17 →(+3) 20 →(×2) 40`,
  each arrow appearing as said; the calculator screen can tick through the values. Numbers: 11, 3, 14, 17, 20, 40.

### sol2 (chapter "Solution 2: count the doubles"), 8 lines
A table with one row per number of doubles (0, 1, 2, 3, 4), left column label "doubles", right side key strips
(little key tiles "+3" purple / "×2" green) with the start in a chip.
- L1: empty table frame titled "sort by doubles"; each row label ("0 doubles" … "4 doubles") appears only on its own
  line (L3–L7). No numbers.
- L2: example strip `+3 ×2` with a bracket: the +3 grows to "worth 6"; then a worth ladder: "before 0 doubles: 3",
  "before 1: 6", "before 2: 12", "before 3: 24". Numbers: 3, 6, 12, 24.
- L3: row "0 doubles": strip `+3 +3 +3 +3`; rows `4 × 3 = 12` and `40 − 12 = 28`; start chip 28. Numbers: 4, 12, 40, 28.
- L4: row "1 double": text "40 − adds must be even"; strips `+3 ×2 +3 +3` → chip 14 and `+3 +3 +3 ×2` → chip 11.
  Numbers: 1, 40, 3, 14, 11.
- L5: row "2 doubles": "40 − adds = multiple of 4"; strips `×2 +3 +3 ×2` → 7 and `+3 +3 ×2 ×2` → 4. Numbers: 2, 40, 4, 7.
- L6: row "3 doubles": "40 − add = multiple of 8"; strip `+3 ×2 ×2 ×2` → 2. Numbers: 3, 40, 8, 2.
- L7: row "4 doubles": `40/16` (or `\dfrac{40}{16}`) with "not whole ✗"; then per-row counts 1, 2, 2, 1 and the row
  `1 + 2 + 2 + 1 = 6` (green "same 6!"). Numbers: 4, 40, 16, 1, 2, 6.
- L8: "When to use it" pill: "big target → a tree gets too wide". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its choice letter + value; the tree (scale ~0.6) on the right for 4/5/7/8.
Voiced card full opacity, others dimmed. All stories are "what you'd get if" (the bank has no choice notes).
- L1 (A, 4): card "cross out numbers seen in an earlier row". Numbers: 4.
- L2: on the mini tree: 17 in row 3 struck red, its child 14 (row 4) fades out ("lost"), 7 in row 4 struck red; the 4
  survivors (28, 11, 4, 2) outlined red; then the amber "new row = new number of presses" tag. Numbers: 17, 7, 14.
- L3 (B, 5): row 3 highlighted red, tag "5 numbers". Numbers: 5, 3.
- L4: tag "3 presses back ≠ 4 presses". Numbers: 3, 4.
- L5 (D, 7): from node 5 (row 3), a dashed green edge to a red ghost node "2½" in row 4 (place at x ≈ 1800, y 690, or
  shift row 4 left if needed); a "7?" red tally. Numbers: 7, 5, 2½.
- L6: strike the 2½ node; tag "start must be whole". Numbers: 2½.
- L7 (E, 8): a 5th row "5 back" appears under the tree as 8 grey dots (no values: their numbers are never said), with
  "8 numbers" tag. Numbers: 8, 5.
- L8: tag "5 presses ≠ 4". Numbers: 5.
(verify.py checks each: crossing out → {28, 11, 4, 2}; row 3 has 5; row 4 + 2½ = 7; row 5 has 8.)

### variant (chapter "Your turn: three presses"), 2 lines
Calculator big, screen "26", three press dots ●●●, the keys +3 / ×2. L1: "Same keys, exactly 3 presses". L2: "26" + "How
many starts?". Numbers: 3, 26. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card, countdown 5.

### variant-answer (chapter "Three presses: the answer"), 5 lines
Variant tree, same node style. Row y: row0 160, row1 330, row2 500, row3 670. Node x:
row0 26 @ 960; row1 23 @ 690 (−3), 13 @ 1230 (÷2); row2 20 @ 690 (from 23, −3), 10 @ 1230 (from 13, −3);
row3 17 @ 560 (from 20, −3), 10 @ 820 (from 20, ÷2), 7 @ 1100 (from 10, −3), 5 @ 1360 (from 10, ÷2).
- L1: row 1. Numbers: 26, 23, 13.
- L2: row 2 (23 → 20; 23 gets "÷2 ✗"; 13 "÷2 ✗", → 10). Numbers: 23, 20, 13, 10.
- L3: row 3. Numbers: 20, 17, 10, 7, 5.
- L4: both 10s glow amber + "Keep it!"; row 3 pulses as read. Numbers: 10, 3, 17, 7, 5.
- L5: counter badges then big "4 starts" badge (green), chime at line end. Numbers: 4.

### recap (chapter "Recap"), 3 lines
- L1: card "Know the end? Work backward, and list every number that could come before." No numbers.
- L2: card "Same number in a new row → keep it (a different number of presses)." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy pressing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Where Did Ben Begin?"**. Figure: the calculator, big, screen "40", keys "+3" and
"×2", four press dots, and a "?" start node with a dashed arrow into the calculator. No 6, no tree rows, no choice row.

## Title + thumb-hook candidates
1. **4 Presses to 40: How Many Starts? | AMC 8 Working Backward** (58) + "Where Did Ben Begin?" — PICKED
2. Add 3 or Double, 4 Presses to 40 | AMC 8 Working Backward (57) + "Start Where?"
3. 4 Presses Land on 40: How Many Starts? | AMC 8 Logic (52) + "Undo Every Key?"
4. +3 or ×2 Calculator: Which Starts Hit 40? | AMC 8 Puzzle (56) + "Where Did Ben Begin?"
5. Ben Ends on 40 After 4 Presses | AMC 8 Working Backward (55) + "Count the Starts?"
Why 1: it states the puzzle (numbers from the problem + the question) and ends on the method parents search for; 2 has no
question in it. Query test: "AMC 8 working backward problem", "calculator add 3 double puzzle" → title + description line 1.

## meta.json
Written: `videos/2026-12-01-add-three-or-double/meta.json` (builder adds chapter lines to the description after TTS).
