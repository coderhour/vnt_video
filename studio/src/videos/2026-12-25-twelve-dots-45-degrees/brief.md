# Builder brief: 2026-12-25-twelve-dots-45-degrees

Question: `amc_practice_amc10_geometry_template:c1-477` (AMC 10, level 4, no figure in the bank).
Prompt: Three of the \(12\) vertices of a regular \(12\)-gon are chosen to form a triangle. For how many choices does the triangle have an angle of exactly \(45^\circ\)?
Choices: A 48, B 72, C 84, D 96, E 108. Answer **84, choice C** (index 2).
Core trick: 45° looks across 3 steps: 12 sides × 8 third corners = 96, minus the 12 triangles 45-45-90 that were counted twice.
Variant: regular 9-gon, an angle of exactly 60° → **39** (9 × 5 = 45, minus 6: three equilateral triangles counted 3 times each).
Contract: `narration.json` (58 lines) + `verify.py` (asserts every number and figure below). App-first: scenes + Thumb, do NOT render video.mp4.
Hook pattern: **surprise** (the corner moves, its angle doesn't), paid off at sol1-count L3. Sign-off: `<SignOff start={at(scene, 2, 0.4)} text="See you at the next one!" />` (0.4: the line opens with "Watch for repeats").
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

Title: "12-Gon Triangles With 45°: Think It's 96? | AMC 10 Geometry" (59). **Thumb hook: "Counted Twice?"**
Pairs considered (title hook → thumb hook):
1. "12-Gon Triangles With 45°: Think It's 96?" → "Counted Twice?" (chosen)
2. "The Corner Moves, the Angle Doesn't!" → "Still 45°?"
3. "Twelve Dots: How Many 45° Angles?" → "Think It's 96?"
4. "Hop Around the Circle: Same Angle?" → "Watch This Corner"
5. "Think It's 96? Look for Twins" → "12 Dots, One Angle"
Why 1 beats 2: it carries the search words (12-gon, triangles, 45°) and the tempting number; the thumb adds the reason to doubt it.

Related videos, don't copy their scenes: `2026-12-22-twelve-gon-acute-scalene`, `2026-12-14-twelve-gon-right-triangles` (same 12-gon, other angle
conditions; both only state the half-angle rule). New here: the x / y PROOF of the rule, the hopping corner, and the double count.

## Global rules
- Line numbers count from 0 (L0 = the first line of the scene). Stage above y ≈ 860, digits ≥ 48 px, rows end before x ≈ 1880.
- No 84 and no highlight on C before sol1-double L5 (the plain choices row is fine). No 96 as a total before sol1-count L4. No 39 before variant-answer L6, no 45 as a count there before L2.
- 45° may be written at the moving corner only from question L1 on. The intro shows the angle as a green wedge with no number.
- The intro shows only 4 stops and no choice-style count: the "eight dots" are first counted at sol1-count L3.
- The corner always JUMPS from dot to dot (cut or quick arc hop with the triangle hidden in between). Never draw a triangle whose corner is between dots.
- Colours: the three-step side primary `#0cc281`; the 45° wedge green; gaps / step arcs purple `#7b61ff`; repeats and traps red `#ef4343`; correct `#21c45d`; polygon grey `#9aa3ad`; dots `#333`.
- Reworded line → change its key in `captions` of narration.json too.

## Figure: the 12-gon
Center O = (560, 450), R = 310. Corner k at -90° + 30°·k (clockwise on screen, 0 = top): `(560 + 310cos θ, 450 + 310sin θ)`.
0 (560, 140), 1 (715, 182), 2 (828, 295), 3 (870, 450), 4 (828, 605), 5 (715, 718), 6 (560, 760), 7 (405, 718), 8 (292, 605), 9 (250, 450), 10 (292, 295), 11 (405, 182).
Panel for text: x 1000–1860. Never print the corner numbers k on screen.
**Main side = corners 11 and 2** (three steps: 11→0→1→2). Third corner P on 3…10 gives 45°, on 0 or 1 gives 135°.
Angles as (P, corner 11, corner 2), all checked:
P=3 (45, 15, 120) · 4 (45, 30, 105) · 5 (45, 45, 90) · 6 (45, 60, 75) · 7 (45, 75, 60) · 8 (45, 90, 45) · 9 (45, 105, 30) · 10 (45, 120, 15).

## Scenes
1. **intro**. Figure centered for this scene (O = (960, 450)), circle and dots, side 11–2 green, from frame 0 with P = 6. L0: P hops 6 → 4 → 9 → 7. L1: all four wedges stay as ghosts, then slide on top of each other: they match exactly. No numbers.
2. **question**. Full question card (prompt word for word) and choices row from L0, 12-gon at its shared place. L0 three dots light up, mark "12" and "three". L1 mark "exactly 45°". L2 choices pop on their words. L3 name line, no wordmark.
3. **asked**. L0: equal tick marks on the 12 sides, then the circle through the corners. L1: goal chip "at least one 45°", two "?" on the other angles. L2: the triangle (6, 11, 2) and its copy turned one step (7, 0, 3), label "2 choices".
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-steps** (chapter "Solution 1: pick a side"). L0: a dot walks the 12 steps, `360°`. L1: `360 ÷ 12 = 30`, one wedge at O (between corners 0 and 1) labelled 30°.
   L2: triangle (6, 11, 2); a view cone from P = 6 opens to the arc 11→2, the arc glows purple. L3: the center wedge 11–O–2 (90° wide, but do NOT write 90) and the wedge at P side by side, "half?" between them.
6. **sol1-half** (the proof; the strongest visual). P = 6. L0: radii O–6, O–11, O–2 with equal tick marks. L1: line 6–O–0 straight through the center, dashed beyond O.
   L2: left triangle (6, O, 11) tinted; angle x at P (between P–O and P–11) and x at corner 11. L3: outside angle 11–O–0 labelled `2x`; panel: `\text{third angle} = 180 - 2x`, then `\text{outside} = 180 - (180 - 2x) = 2x`.
   L4: right triangle (6, O, 2) tinted, y at P and at corner 2, `2y` at 0–O–2. L5: panel `\text{center} = 2x + 2y`, `\text{corner} = x + y`; label "inscribed angle rule", small note "center angle across the same gap, even past 180°".
   Letters only (true sizes x = 15°, y = 30°: x and y are drawn unequal, keep it so). Zoom the figure if x is cramped.
7. **sol1-three**. L0: `30 ÷ 2 = 15`, chip "15° per step". L1: `45 = 15 × 3`, three purple step arcs light up between 11 and 2; box "45° ↔ 3 steps".
8. **sol1-count**. L0: side slides (jumping step by step, faint ghosts) through its 12 places, counter ×12, ends at 11–2. L1: dots 0 and 1 light grey, then a red cross. L2: P = 0, view cone across the long way (nine step arcs 2→11), `15 × 9 = 135`.
   L3: P hops 3, 4, …, 10 with a counter 1…8, wedge 45° each time. L4: `12 × 8 = 96`, then a red "twice?" stamp.
9. **sol1-double**. Triangle (0, 3, 9): right angle at 0, 45° at 3 and 9 (it looks across 9→0 and 0→3). L0: both 45° wedges, sides 0–3 and 9–0 turn green. L1: two small copies, "from side 1", "from side 2", then they merge, red ×2.
   L2: gap pills 3, 3, 6, then `15 × 6 = 90` at corner 0. L3: the triangle turns in 30° jumps, its right corner visits all 12 dots, counter ×12. L4: `96 - 12` only, no result. L5: `96 - 12 = 84`, choice C green, chime at the END of the line.
10. **sol2** (chapter "Solution 2: list the angles"). Table on the right, one row per pair: angles | spots × orders | count. L0: `45 + ? + ? = 180`, `? + ? = 135`. L1: chips 15, 30, 45, …, 120; chip "multiples of 15".
    L2: rows appear on their words: `15, 120` · `30, 105` · `45, 90` · `60, 75`. L3: row 60, 75 glows, triangle P = 6 on the figure, side 11–2 green, ×12. L4: P = 6 then its mirror P = 7 (60 and 75 swap), `12 × 2 = 24`.
    L5: rows 15/120 and 30/105 get 24 too, small thumbs of P = 3 / 10 and P = 4 / 9; `3 × 24 = 72`. L6: row 45/90 gets 12 (thumb of triangle (0, 3, 9)), `72 + 12 = 84` with a check. L7: two cards "side = fast", "list = no repeats".
11. **traps**. One red card per choice. L0: 96 = `12 × 8`, "12 counted twice". L1: 72 = `96 - 12 - 12`, a 45-45-90 triangle comes back from the bin. L2: 108 = `96 + 12`. L3: 48 = `4 × 12`, then the mirror pair P = 6 / P = 7.
12. **variant**. Regular 9-gon, center (560, 450), R 310, corner k at -90° + 40°·k. L0: three dots light up. L1: mark "exactly 60°". No triangle drawn.
13. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, 9-gon and question visible.
14. **variant-answer**. Main side = corners 8 and 2 (8→0→1→2), third corner on 3, 4, 5, 6, 7. L0: `360 ÷ 9 = 40`, `40 ÷ 2 = 20`. L1: `60 = 20 × 3`, side ×9. L2: P hops 3…7, counter 5, `9 × 5 = 45`.
    L3: `180 - 60 - 60 = 60`. L4: equilateral triangles (0, 3, 6), (1, 4, 7), (2, 5, 8) in turn, each using three new dots, `9 ÷ 3 = 3`. L5: one of them with its three green sides, tally "1 real + 2 extra", `3 × 2 = 6`. L6: `45 - 6 = 39`, chime at the end.
15. **recap**. L0: center wedge and corner wedge on P = 6, "center ÷ 2", "angle → steps". L1: chip "same triangle twice?" beside the triangle (0, 3, 9). L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Counted Twice?"** at 96 px on two lines ("Twice?" in red). Figure, big: circle, 12 dots, triangle (0, 3, 9) with its two 45° corners as green wedges labelled 45°, sides 0–3 and 9–0 thick green. No 84, no 96, no choices.
