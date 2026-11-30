# Build brief: 2026-11-29-triangle-angles-by-tens

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-408` (difficulty 5). Answer **19** (third choice,
index 2, "C"). Variant (each angle a different multiple of 15°) answer **7**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for lines with a lone "one" or a sum (`7 + 5 + 4 + 2 + 1`).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "How many triangles with different shapes have three angles that are all
different, with each angle a whole-number multiple of \(10^\circ\)?"
Choices (in this order): A 12, B 16, C 19, D 27, E 136. The bank has no figure and no choice_notes.

Hook pattern: **plain question** (the puzzle itself asked as a question, no guess prompt, no trap-first). It makes no size
claim, names no method ("units", "list", "divide by six" never appear before the pause) and rules out no choice.

## Global rules
- **Full question card AND the choice row on screen by ~8 s**: both appear together on question L1 ("Hi, I'm Vantee.",
  starts ≈ 5 s); question L4 then highlights each chip as its value is said.
- Never show 19, a ✓ on the 19 chip, the row counts 7/5/4/2/1, "18 units" or any set list before sol1. Before the pause
  (intro, question, asked, try1) the only numbers on screen are 10°, 180°, and the five choices.
- 19 first appears on sol1-total L2 (its own line), again on sol2 L10. Chime at the END of each of those lines.
- Never show the variant's answer 7, its row counts 4/2/1, or "12 units" before variant-answer. variant + try2 show only
  the variant question (no choices). 7 appears on variant-answer L5 only (chime at line end).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Angles on screen as `10°`, units as plain numbers in
  purple chips (`#7b61ff`) so "units" and "degrees" never look alike.
- Trap cards error red `#ef4343`; correct counts success `#21c45d`. Strike only false claims/trap products, never a true sum.

## Figures: no lengths, so no to-scale issue, but don't draw to the answer
- Hero triangle (intro → asked): scalene, vertices (560, 760), (1360, 760), (760, 330). Its angles are ≈ 65°, 36°, 79°:
  NOT multiples of 10 and not a right angle, so nothing reads as a real case. Label each angle with an arc and a "?°" tag
  (purple). No degree numbers on it before sol1.
- Example triangles drawn later (sol1-units L3: 10°, 70°, 100°; traps L6: 40°, 50°, 90°; traps L8: 10°, 20°, 150°) must
  be drawn WITH their true angles (compute vertices from the angles, base 700 px), labelled in degrees. The 40-50-90 one gets
  a right-angle square. The 10-20-150 one is a long sliver: let it be thin, that's the point of the line.
- Never draw 19 triangles before sol1-total L2.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: hero triangle, big, center, with three "?°" arc tags. Under it a small ruler strip of ticks `10°, 20°, 30°, …`
(just a decorative step bar labelled "×10°"). On "three different angles" the three arcs take three different colors.
Numbers: 10.

### question, 4 lines
Triangle shrinks to the left (scale 0.6, x ≈ 380). Prompt card right; the five choice chips (A–E with values) under the card,
both appearing on L1.
- L2: highlight "three angles that are all different". - L3: highlight "multiple of 10°" and "different shapes".
- L4: chips pulse one by one as said: 12, 16, 19, 27, 136. Numbers: 10 (L3), choices (L4).

### asked, 2 lines
Right panel "What we know".
- L1: the hero triangle plus a scaled-up copy (same angles, ×1.4) side by side, an "=" shape tag between them; row
  "same 3 angles → same shape". Numbers: 3.
- L2: rows `angles add to 180°`, `no two match`, `each ≥ 10°`. Numbers: 180, 2, 10.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible.

### sol1-units (chapter "Solution 1: list by the smallest angle"), 4 lines
- L1: conversion strip: `10° → 1 unit`, `20° → 2 units`. Numbers: 10, 1, 20, 2.
- L2: row `180° → 18 units`; goal pill `a < b < c,  a + b + c = 18` (a, b, c purple). Numbers: 180, 18, 3.
- L3: chip set {1, 7, 10} → the 10°-70°-100° triangle drawn true to its angles beside it. Numbers: 1, 7, 10, 70, 100.
- L4: empty table, columns "smallest | other two | sets", rows will fill top-down. No numbers.

### sol1-list, 7 lines (the table builds; one row per smallest number, color per row)
- L1: row "1": header "other two add to 17", chips `2+15`, `3+14`, then a "…" and `8+9`; fill the middle chips 4+13,
  5+12, 6+11, 7+10 quickly at the "up to" so all 7 pairs show. Numbers: 1, 17, 2, 15, 3, 14, 8, 9 (the four filled-in
  pairs appear small/faint; they're the run "up to").
- L2: a bracket over the middle numbers "2 → 8", count cell `7`. Numbers: 2, 8, 7.
- L3: row "2": "add to 16", chips 3+13 … 7+9 (all five, the middle ones faint as above). Numbers: 2, 16, 3, 13, 7, 9.
- L4: a red ghost chip `8+8` with tag "repeat" (no strike: 8+8=16 is true), count cell `5`. Numbers: 8, 5.
- L5: row "3": "add to 15", chips 4+11, 5+10, 6+9, 7+8, count `4`. Numbers: 3, 15, 4, 11, 7, 8.
- L6: row "4": 5+9, 6+8, count `2`; row "5": 6+7, count `1`. Numbers: 4, 5, 9, 6, 8, 2, 1, 7.
- L7: row "6": red row `6 + 7 + 8 = 21` with tag "21 > 18, too big" (no strike). Numbers: 6, 7, 8, 21, 18.

### sol1-total, 2 lines
- L1: the count column gets a sum: `7 + 5 + 4 + 2 + 1`. Numbers: 7, 5, 4, 2, 1.
- L2: `= 19` in green, the 19 chip (C) turns green with ✓. Strong motion beat; chime at line end. Numbers: 19.

### sol2 (chapter "Solution 2: count every order, then divide"), 11 lines
- L1: title row "ordered lists" (e.g. `(1, 7, 10)` and `(10, 7, 1)` as two different lists). Numbers: shown digits only
  from the already-seen set 1, 7, 10.
- L2: three slots `first | second | third = 18 − first − second`. Numbers: 18.
- L3: staircase bars: first = 1 → bar "16 ways", first = 2 → "15 ways". Numbers: 1, 16, 2, 15.
- L4: the staircase completes down to first = 16 → "1 way"; row `16 + 15 + … + 1 = 136`. Numbers: 16, 1, 15, 136.
- L5: row "all equal: (6, 6, 6) → 1 list". Numbers: 6, 3 (said "all three"), 1 only as the count chip.
- L6: example `(2, 2, 14)`; a small strip "matching number: 1 … 8". Numbers: 2, 14, 1, 8.
- L7: 6 struck in that strip (it's the all-equal case), count `7 sets × 3 orders = 21`. Show (2,2,14), (2,14,2), (14,2,2)
  as the 3 orders. Numbers: 6, 7, 3, 21.
- L8: `136 − 1 − 21 = 114`. Numbers: 136, 1, 21, 114.
- L9: the set {1, 7, 10} fanned into its 6 orders; row `114 ÷ 6`. Numbers: 6, 114.
- L10: `= 19` green, chime at end. Numbers: 19.
- L11: "When to use it" pill: "long list, repeats quick to count". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its letter and value. Voiced card full opacity, others dimmed.
- L1–L2 (D, 27): row `19 + 7 + 1 = 27` with labels "different", "a pair", "6,6,6"; L2 strike the `= 27` card result
  and a tag "angles must all differ". Numbers L1: 27, 19, 7, 6. L2: 3.
- L3–L4 (E, 136): row `136 ordered lists`; L4 the 10-70-100 triangle with two list chips `(10, 70, 100)` and
  `(100, 70, 10)` both pointing to it; strike 136. Numbers L3: 136. L4: 10, 70, 100.
- L5–L6 (B, 16): the sol1 table mini, rows 1–3 highlighted, `7 + 5 + 4 = 16`; L6 rows 4 and 5 glow green: chips
  {4, 5, 9}, {5, 6, 7}, and the 40-50-90 triangle with a right-angle mark. Strike 16. Numbers L5: 16, 3, 7, 5, 4.
  L6: 4, 5, 9, 6, 7, 40, 50, 90.
- L7–L8 (A, 12): table mini with row 1 dimmed, `5 + 4 + 2 + 1 = 12`; L8 row 1 glows green and the 10-20-150 sliver
  triangle drawn. Strike 12. Numbers L7: 12, 1, 5, 4, 2. L8: 10, 20, 150.

### variant (chapter "Your turn: steps of fifteen"), 2 lines
New card: hero-style triangle with "?°" tags and the step bar `15°, 30°, 45°, …` labelled "×15°". L1 highlight "different"
and "15°"; L2 "How many shapes?". Numbers: 15. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Steps of fifteen: the answer"), 5 lines
- L1: `15° → 1 unit`, `180° → 12 units`. Numbers: 15, 1, 180, 12.
- L2: table row "1": 2+9, 3+8, 4+7, 5+6, count `4`. Numbers: 1, 2, 9, 3, 8, 4, 7, 5, 6.
- L3: row "2": 3+7, 4+6 (count 2); row "3": 4+5 (count 1). Numbers: 2, 3, 7, 4, 6, 5.
- L4: red row `4 + 5 + 6 = 15` tag "> 12" (no strike); then `4 + 2 + 1`. Numbers: 4, 5, 6, 15, 2, 1.
- L5: `= 7` green + "7 shapes" badge, chime at line end. Numbers: 7.

### recap (chapter "Recap"), 2 lines
- L1: card "Angles → units, then list sets of different numbers, sorted by the smallest." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="See you around!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"No Two Alike?"** Figure: the hero scalene triangle, big, three colored angle arcs
with "?°" tags, and the step bar "10° · 20° · 30° …". Never 19, no choice row, no table.

## Title / thumb candidates (picked #1)
1. `Angles in Steps of 10°: How Many Triangles? | AMC 8 Counting` (60) / "No Two Alike?"
2. `10°, 20°, 30°…: How Many Triangle Shapes? | AMC 8 Counting` (58) / "All Different?"
3. `All Angles Different, All Tens: How Many? | AMC 8 Counting` (58) / "Count the Shapes?"
4. `Triangle Angles, Multiples of 10°: How Many? | AMC 8 Counting` (61, too long) / "Steps of 10°?"
5. `No Two Angles Alike: How Many Triangles? | AMC 8 Counting` (57) / "Ten, Twenty, Thirty…?"
#1 beats #5: it carries the number (10°) and both search words "angles" and "triangles"; its thumb then sells the
"all different" twist without repeating title words. Query test: "AMC 8 triangle angles counting", "how many triangles
angles multiples of 10": key words all in the title.
