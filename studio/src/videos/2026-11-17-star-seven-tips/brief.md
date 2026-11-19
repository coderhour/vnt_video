# Builder brief: 2026-11-17-star-seven-tips

Question `amc_practice_amc8_geometry_template:c1-128` (difficulty 5). Answer **C = 540°**. Variant answer **360°** (8 points, joined three steps away).
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). **52 lines.** `caption_digits: true` plus a small `captions` map.
Hook pattern: **surprise** (intro: slide the points, the tip total never changes).

Prompt (bank): "Seven points are placed unevenly around a circle. Each point is joined to the two points that are two steps away from it,
making the star shown. What is the sum of the seven tip angles?" Choices (letters fixed): A 180°, B 360°, C 540°, D 720°, E 900°.

## The figure (base = the bank's SVG, viewBox 240, scaled)
Screen = (140 + 3.2·x, 70 + 3.2·y) from the bank's SVG coords. Circle centre (524, 454), radius 352 (thin grey stroke).
Points, numbered 1–7 going **counterclockwise on screen** (top → upper-left → left → bottom → right), with label positions (≥ 48 px, outside the circle):

| # | bank (x, y) | screen | label at |
|---|---|---|---|
| 1 | (120, 10) | (524, 102) | (524, 42) |
| 2 | (35.7, 49.3) | (254, 228) | (208, 189) |
| 3 | (14.8, 152.2) | (187, 557) | (130, 575) |
| 4 | (75.3, 220.5) | (381, 776) | (357, 830) |
| 5 | (175, 215.3) | (700, 759) | (730, 811) |
| 6 | (228.9, 135.3) | (872, 503) | (932, 511) |
| 7 | (206.7, 52.3) | (801, 237) | (849, 200) |

Star lines (7 chords): 1–3, 3–5, 5–7, 7–2, 2–4, 4–6, 6–1 (each point joined to the points two steps away). That's exactly the bank's 7 lines.
Real tip angles (from verify.py; never shown as numbers on screen, the visual only needs them unequal):
tip1 77.5, tip2 76.0, tip3 75.0, tip4 74.0, tip5 79.5, tip6 78.0, tip7 80.0. Gaps between neighbours (arc degrees): 1→2 50, 2→3 57, 3→4 49, 4→5 54, 5→6 52, 6→7 46, 7→1 52.
The figure lives on the left (x ≈ 130–940); equation rows / cards on the right panel (x 1000–1880), one idea per row. Stage above y ≈ 860.
Tip-angle wedges: small filled arcs at each tip in primary `#0cc281` @ 40%. Turn angles: secondary `#7b61ff`. Traps red `#ef4343`.

**No running total anywhere before its line.** In particular never show 540 (or 360, 720, 900, 180 as a total) before the line that says it.

## intro — chapter "The question" (1 line, 15 words). Star on screen from frame 0.
- L0: the 7 points slide along the circle (seeded, smooth, each staying between its neighbours, so the star never changes shape type; chords
  follow the points, tip wedges redraw). A chip **"Tips added up: always the same"** with NO number.
  End back at the bank positions.

## question (6 lines)
- L0: prompt card on the right with the full bank text + choice chips A–E (180°, 360°, 540°, 720°, 900°) all up at L0 (full question by ~8 s).
- L1–L3: as read: L1 pulse the 7 points; L2 draw/flash two lines from point 1 (to 3 and to 6) to show "two steps away"; L3 pulse all 7 tip wedges.
- L4: highlight each choice chip as it's read. L5: name line, no visual change.

## asked (2 lines)
- L0: zoom/highlight ONE tip (tip 1): the narrow corner between lines 1–3 and 1–6, wedge filled.
- L1: all 7 wedges filled, slightly different sizes (they are). Goal row: `tip 1 + tip 2 + … + tip 7 = ?`

## try1 (pause, hold 5): `<Countdown seconds={5}>`, question card + star still visible.

## sol1 — chapter "Solution 1: walk the star"
- L0: number labels 1–7 appear one by one around the circle (counterclockwise on screen).
- L1: an ant (small dot/arrow marker) walks 1 → 3 → 5 → 7 → 2 → 4 → 6 → 1, tracing each chord as it goes; the walk order appears as a row
  `1 → 3 → 5 → 7 → 2 → 4 → 6 → 1`, each number lighting up as the ant reaches it.
- L2: at a crossing (any interior intersection) show the ant going straight through; at a tip show a small left-turn arrow. "always to the left" = counterclockwise turns on screen (verified).
- L3: row `7 lines × 2 points = 14 points`. On the circle, a counter of points passed (step from point to point, not a tween through fractions).
- L4: row `14 = 2 × 7` → "2 laps around the middle". Lap counter 1, 2 (steps).
- L5: a heading arrow (in a small dial on the right) that has turned through 2 full spins: row `2 × 360° = 720°` appears on this line.
  **Do not animate a cumulative-degrees counter** through 360/540: if you show the turn total, show only laps (1, 2) and then 720 when said.

## sol1-tip
- L0: zoom on tip 1. Ant arrives along line 6→1. Dashed extension of line 6→1 beyond point 1 ("the way the ant was heading").
- L1: the dashed ray and the incoming line marked as one straight line, label `180°`.
- L2: the new line 1→3 splits it: green wedge = tip angle (between the incoming line back toward 6 and the line to 3), purple wedge = turn
  (between the dashed ray and the line to 3). Labels "tip", "turn".
- L3: row `turn = 180° − tip`. Briefly widen the tip (illustrative, schematic) and show the turn shrinking — then snap back.
- L4: row `(180° − tip 1) + … + (180° − tip 7) = 720°`, then `7 × 180° − (all 7 tips) = 720°`.
- L5: row `7 × 180° = 1260°` and `1260° − 720°`.
- L6: `= 540°` → Answer badge, chip C highlighted green, chime at END of line.

## sol2 — chapter "Solution 2: use the circle"
- L0: tip 1's two lines (to 3 and to 6) highlighted; the far piece of circle from 3 to 6 (through 4 and 5) thickened in green.
- L1: label it "arc"; small note "whole circle = 360°".
- L2: rule card: "corner on the circle → angle = half of its arc" (words, not "inscribed angle subtends").
- L3: mini side-figure: an angle with corner on a circle opening onto a semicircle (diameter endpoints): `180° arc → 90°`, right-angle mark.
- L4: back to tip 1: arc 3→6 split by points 4, 5 into **3 gaps**, gap ticks 3–4, 4–5, 5–6 highlighted; row `tip 1's arc = 3 gaps`.

## sol2-add
- L0: highlight the gap 4→5 (thick, amber). Draw in turn the arcs of tips 7, 1 and 2 (tip 7: lines to 2 and 5, arc 2→5; tip 1: arc 3→6;
  tip 2: lines to 4 and 7, arc 4→7), each one covering 4→5. Labels "tip 7", "tip 1", "tip 2". (Verified: exactly these three.)
- L1: every gap gets a "×3" tag.
- L2: three stacked rings / the circle drawn 3 times; row `3 × 360° = 1080°`.
- L3: row `all 7 tips = half of 1080° = 540°` → answer chip again, chime at end.
- L4: card "Pick it when you need ONE tip's angle"; "walk → only the total".

## traps — chapter "Common traps". One red card per choice, each with its working:
- L0: D `720°` = the ant's total turn (turns, not tips): purple turn wedges, red strike over "= tips". Strike the whole equation if you show one.
- L1: E `900°` = `1260° − 360°` (only one turn taken away). Strike the full row.
- L2: E again: `(7 − 2) × 180° = 900°`, a seven-sided shape's corners (draw the convex heptagon through the 7 points, faint), then "a star isn't one" (strike the row).
- L3: A `180°`: small five-pointed star (5 points on a circle, joined two steps away); "its walk also circles twice".
- L4: row `5 × 180° − 720° = 180°` (true for the five-star; label it "five-pointed star", not ours).
- L5: B `360°` = "what you'd get adding a seven-sided shape's turns: one lap": the faint convex heptagon from L2 (through points 1–7 in order)
  with its 7 purple turn arrows, row `heptagon's turns = 1 lap = 360°`, then a red strike and "But we want tips!". Do NOT say/show
  anything like "a star can't total 360" (the variant's answer is 360).

## variant — chapter "Your turn: an eight-pointed star"
Figure: 8 uneven points, maths angles (y up) 90, 130, 178, 222, 265, 318, 355, 40 degrees on the same circle → screen (centre (524, 454), r 352):
1 (524, 102), 2 (298, 184), 3 (172, 442), 4 (262, 690), 5 (493, 805), 6 (786, 690), 7 (875, 485), 8 (794, 228).
Lines: each point to the points THREE steps away: 1–4, 4–7, 7–2, 2–5, 5–8, 8–3, 3–6, 6–1 (one closed path; verified tips sum 360).
- L0: points appear. L1: draw the star; card "8 points, joined 3 steps away. Sum of the 8 tip angles?" No number besides 8 and 3.

## try2 (pause, hold 5): countdown 5, variant star visible.

## variant-sol
- L0: row `8 lines, 3 points each`. L1: `8 × 3 = 24 = 3 × 8` → "3 laps". L2: `3 × 360° = 1080°`.
- L3: `8 × 180° = 1440°`. L4: `1440° − 1080° = 360°` answer badge, chime at end.
- L5: on the 8-star, tip 1's lines go to 4 and 6 (three each way); the far arc 4→6 = 2 gaps highlighted. Row `arc = 2 gaps`.
- L6: `arcs cover circle twice = 720°`, `half = 360° ✓`.

## recap — chapter "Recap"
- L0: rule card `turn = 180° − tip`. L1: `tips = 180° × (number of tips) − 360° × (laps)`. L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy star-gazing!" />`.

## Numbers on screen per line (shown == said)
intro: none (no digits; "7 points" may be implicit in the figure). question L1 "7"; L2 "2 steps"; L3 "7"; L4 the five choices.
sol1 L0 1–7; L1 1,3,5,7,2,4,6; L3 2, 7, 14; L4 14, 2, 7; L5 2, 360, 720. sol1-tip L1 180; L3 180; L4 7, 180, 7, 720; L5 7, 180, 1260, 720; L6 540, C.
sol2 L1 360; L3 180, 90; L4 1, 3, 6, 3. sol2-add L0 3, 4, 5, 7, 1, 2; L1 3; L2 7, 3, 360, 1080; L3 1080, 540.
traps L0 720; L1 900, 1260, 360; L2 900, 7, 2, 180; L3 180, 5; L4 5, 180, 720; L5 360 (and "7" in the shape's label).
variant L0 8; L1 2, 3, 8. variant-sol L0 3, 8; L1 24, 3, 8; L2 3, 360, 1080; L3 8, 180, 1440; L4 1440, 1080, 360; L5 3, 2; L6 8, 720, 360.
recap L0 180; L1 180, 360.

## Thumb (`Thumb` export on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"7 tips, one total?"** Figure: the bank star, big, with the 7 tip wedges filled green. No numbers, no answer, no choices.

## meta.json text
- title (66 chars): `AMC 8 Practice: Seven-Pointed Star Angles — Same Total Every Time?`
- description:
  ```
  AMC 8 practice problem on the tip angles of a seven-pointed star, solved by walking the star and with inscribed angles on a circle. (Level 5 of 5)
  Seven points sit unevenly on a circle, so every tip is a different size. Can you still find their total?
  Walk the star like an ant, count how many times you circle the middle, then check it with arcs.
  Then try an eight-pointed star on your own.

  <chapter lines from tts.py>
  ```
- pinned_comment: `Seven points sit unevenly on a circle, and each is joined to the two points two steps away, making a star. What is the sum of the seven tip angles? Comment your answer before you watch the solution!`
