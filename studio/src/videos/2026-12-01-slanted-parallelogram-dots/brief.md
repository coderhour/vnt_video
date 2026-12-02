# Build brief: 2026-12-01-slanted-parallelogram-dots

AMC 8-style explainer (app-first), question `amc_practice_amc8_geometry_template:c1-388` (difficulty 5). Answer **21**
(choice C, index 2). Variant (corners (0,0), (4,2), (6,7), (2,5)) answer **14**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A parallelogram has corners at the points \((0, 0)\), \((6, 3)\), \((8, 8)\)
and \((2, 5)\). How many points with whole-number coordinates lie strictly inside it?"
Choices (in this order, lettered A–E): 17, 20, 21, 23, 24.

Hook pattern: **real-world setup / question** (a person, then the question): "Ruth draws a slanted parallelogram from four
corners. How many grid points hide inside?" No size claim, no method named, no choice ruled out.

## Figure (shared)
Math coordinate plane, y up, unit **u = 85 px**, origin at px **(220, 830)**: point (x, y) → (220 + 85x, 830 − 85y).
Axes 0…8 with tick labels 0–8 (≥ 40 px). Parallelogram O(0,0), P(6,3), Q(8,8), R(2,5): stroke `#7b61ff` 6 px, pale
purple fill. Corner labels "(0, 0)", "(6, 3)", "(8, 8)", "(2, 5)" next to each corner (outside the shape).
Right panel for equations / cards: x ≈ 1000–1880.
- No accidental right angles or parallels beyond the real ones: sides (6,3) and (2,5) are not perpendicular, nor are the
  diagonals (checked). Drawn exactly from the coordinates; it is a coordinate figure, so "to scale" is correct here.
- **Before the pause (intro → try1): NO lattice dots, no grid lines inside the plane**, only axes + ticks + corner labels,
  so nothing can be counted at a glance. The dot grid (all 81 points, light grey, r ≈ 7) fades in on sol1-setup L1.

## Global rules
- Never show 21, a ✓ on choice C, column counts, the sum "2+3+4+3+4+3+2", area 24, "8 edge dots" or Pick's rule before
  the pause. 21 first appears on sol1-right L5 (its own line "Twenty-one!"); the lead-in L4 shows the sum but NOT "= 21".
- Never show the variant's answer 14, its area 16 or edge count 6 before variant-answer. The variant/try2 cards show only
  the variant question and its figure (no choices, no dots inside).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Fractions with `\dfrac` or `1/2` (never `\tfrac`). One idea per row; never a
  chained false equation (write `64 − 40 = 24` as its own row, not `20 + 20 = 40 = …`).
- Inside dots: `#0cc281` (green-teal); edge dots: amber `#f59e0b`; corners: purple. Trap cards red `#ef4343`, correct `#21c45d`.
- Answer reveals (sol1-right L5, variant-answer L5): chime at the END of the line.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure (no dots) center-left, big. Corner labels pop in one by one in the first ~1 s. A "?" badge pulses in
the middle of the shape on "How many grid points hide inside?". Numbers: none spoken beyond "four" (4 corner labels shown).

### question, 4 lines
Figure shrinks to the left half; the full prompt card appears on the right by L1 ("Hi, I'm Vantee.") and the **choice
row (A 17, B 20, C 21, D 23, E 24) is on screen by ~8 s** (appears on L1 too, dim, then lights per value on L4).
- L2: highlight each corner in the prompt as it's said; the matching corner on the figure pulses. Numbers: 0, 0, 6, 3, 8, 8, 2, 5.
- L3: highlight "whole-number coordinates" and "strictly inside".
- L4: chips light up one by one: 17, 20, 21, 23, 24.

### asked, 2 lines
- L1: the dot grid briefly flashes ONE dot only: (3, 4) with label "(3, 4)", placed on the plane, then fades. Numbers: 3, 4.
  (Point (3,4) is inside; show it as a neutral grey dot, not green, so it isn't counted as a hint.)
- L2: a dot on an edge: show (4, 2) on the bottom edge in amber with a red ✗ and the note "on an edge → doesn't count".
  (4, 2) is an edge point; the coordinate label is not spoken, so don't print it: just the dot + ✗.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row + figure (no dots) still visible.

### sol1-setup (chapter "Solution 1: count column by column"), 2 lines
- L1: the full dot grid fades in (light grey, 9×9). Numbers: none.
- L2: vertical guide lines at x = 1…7 draw in, left to right (thin, dashed). Label "x = 1" and "x = 7". Numbers: 1, 7.

### sol1-left, 6 lines
Right panel: a column tally table `x | dots` filled row by row.
- L1: on the left part, draw rise markers: bottom edge step "2 across, 1 up" (from (0,0) to (2,1)), top edge step
  "2 across, 5 up" (from (0,0) to (2,5)). Numbers: 1, 2, 5.
- L2: highlight line x = 1; mark where the edges cross it: small labels `1/2` (bottom) and `5/2` (top). Numbers: 1, 1/2, 5/2.
- L3: dots (1,1), (1,2) turn green; tally row `x = 1 | 2`. Numbers: 1, 2.
- L4: line x = 2: edges at 1 and 5: dots (2,1) and (2,5) turn amber (they sit ON the edges). Numbers: 2, 1, 5.
- L5: dots (2,2), (2,3), (2,4) turn green; tally `x = 2 | 3`. Numbers: 2, 3, 4, 3.
- L6: line x = 3: labels `3/2` and `11/2`; dots (3,2)…(3,5) turn green; tally `x = 3 | 4`. Numbers: 3, 3/2, 11/2, 4.

### sol1-right, 5 lines
- L1: mark the center (4, 4) with a small star; the parallelogram (outline ghost) spins 180° around it and lands on itself
  (strong but short motion beat). Numbers: 4, 4.
- L2: colored arcs pair columns 7↔1, 6↔2, 5↔3 (one pair per phrase); copy the counts: dots on x=7 (2), x=6 (3), x=5 (4)
  turn green in sync, tally rows `x = 7 | 2`, `x = 6 | 3`, `x = 5 | 4`. Numbers: 7, 1, 6, 2, 5, 3.
- L3: line x = 4: edges at 2 and 6; dots (4,3), (4,4), (4,5) turn green; tally `x = 4 | 3`. Numbers: 4, 2, 6, 3, 5, 3.
  (Sort the tally to x = 1…7 order when all rows are in.)
- L4: row `2 + 3 + 4 + 3 + 4 + 3 + 2` (NO "= 21" yet). Numbers: those.
- L5: `= 21` appended, choice C turns green with ✓ (strong motion beat, chime at end). Numbers: 21.
Check: green dots total 21: x=1: y 1–2; x=2: 2–4; x=3: 2–5; x=4: 3–5; x=5: 3–6; x=6: 4–6; x=7: 6–7.

### sol2-area (chapter "Solution 2: Pick's rule"), 3 lines
Dots dim to light grey. 
- L1: an 8×8 box (dashed) around the figure from (0,0) to (8,8); row `8 × 8 = 64`. Numbers: 8, 64.
- L2: shade the three pieces below-right in light red, one per phrase: triangle (0,0)-(6,0)-(6,3) "9", rectangle
  (6,0)-(8,0)-(8,3)-(6,3) "6", triangle (6,3)-(8,3)-(8,8) "5"; row `9 + 6 + 5 = 20`. Numbers: 9, 6, 5, 20.
- L3: the same three pieces above-left: triangle (0,0)-(2,5)-(0,5) "5", rectangle (0,5)-(2,5)-(2,8)-(0,8) "6", triangle
  (2,5)-(8,8)-(2,8) "9"; label "20". Rows `20 + 20 = 40` then `64 − 40 = 24`, and an "area = 24" badge. Numbers: 20, 64, 40, 24.

### sol2-edge, 3 lines
- L1: on side (0,0)→(6,3), a hopping arrow "2 across, 1 up" lands on (2,1), (4,2), (6,3) (amber dots). Numbers: 0, 0, 6, 3, 2, 1.
- L2: step counter "3 steps" on that side; side (6,3)→(8,8) gets one single hop arrow, label "1 step". Numbers: 3, 6, 3, 8, 8.
- L3: all 8 edge dots amber: (0,0), (2,1), (4,2), (6,3), (8,8), (6,7), (4,6), (2,5); side labels 3, 1, 3, 1; row
  `3 + 1 + 3 + 1 = 8`. Numbers: 3, 1, 8.

### sol2-pick, 5 lines
Right panel card "Pick's rule".
- L1: card title "Pick's rule — corners on grid dots". Numbers: none.
- L2: `\text{Area} = I + \dfrac{B}{2} - 1` with "I = inside dots" (green) and "B = edge dots" (amber). Numbers: 2, 1.
- L3: `I = \text{Area} - \dfrac{B}{2} + 1`. Numbers: 2, 1.
- L4: rows `8 ÷ 2 = 4`, then `24 − 4 + 1 = 21`, "21 again!" in green. Numbers: 24, 8, 4, 1, 21.
- L5: "When to use it" pill: "big shape → Pick's rule". Numbers: none.

### traps (chapter "Common traps"), 5 lines
One red card per wrong choice, headed by its letter + value; voiced card full opacity.
- L1 (E 24): "area = 24 ≠ dots" with a little square vs dot icon. Numbers: 24.
- L2 (B 20): row `24 − 4 = 20`, a ghost "+ 1" struck as "missing". Numbers: 20, 24, 4, 1.
- L3 (A 17): row `24 − 8 + 1 = 17`, tag "all 8, not half". Numbers: 17, 8, 24, 1.
- L4–L5 (D 23): L4 the figure with only the 4 corners amber. L5 row `24 − 2 + 1 = 23`, then the 4 middle edge dots
  (2,1), (4,2) on the bottom long side and (4,6), (6,7) on the top long side pop in amber, a "2 more" tag on each long
  side, and the `24 − 2 + 1 = 23` row gets struck. Numbers L4: 23, 4. L5: 24, 2, 1.

### variant (chapter "Your turn: a new parallelogram"), 2 lines
New figure, same coordinate mapping but unit 95 px, origin (220, 830): corners (0,0), (4,2), (6,7), (2,5), labelled.
No dots, axes 0–7 (y), 0–6 (x). L1 highlight corners as said; L2 "How many inside?". Numbers: 0, 0, 4, 2, 6, 7, 2, 5.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New parallelogram: the answer"), 5 lines
- L1: 6×7 box; row `6 × 7 = 42`. Numbers: 6, 7, 42.
- L2: pieces: below-right triangle (0,0)-(4,0)-(4,2) "4", rectangle (4,0)-(6,0)-(6,2)-(4,2) "4", triangle
  (4,2)-(6,2)-(6,7) "5"; above-left the mirror set; rows `2 × (4 + 4 + 5) = 26` and `42 − 26 = 16`. Numbers: 4, 5, 26, 16.
- L3: edge dots amber: (0,0), (2,1), (4,2), (6,7), (4,6), (2,5); side labels 2, 1, 2, 1; row `2 + 1 + 2 + 1 = 6`.
  Numbers: 4, 2, 1, 6.
- L4: row `16 − 3 + 1` (no "= 14" yet). Numbers: 16, 3, 1.
- L5: `= 14`, green badge "14 inside" (chime at line end); optionally the 14 inside dots fade in green.
  (Inside dots: x=1: y 1–2; x=2: y 2–4; x=3: y 2–5; x=4: y 3–5; x=5: y 5–6 → 2 + 3 + 4 + 3 + 2 = 14; don't print this sum.)
  Variant edge dots (exactly 6): (0,0), (2,1), (4,2), (6,7), (4,6), (2,5).

### recap (chapter "Recap"), 3 lines
- L1: card `I = \text{Area} - \dfrac{B}{2} + 1` with words "inside = area − half the edge dots + 1". Numbers: 1.
- L2: two icons: "area → box minus corners", "edge dots → count the steps". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Let the rule count for you!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Many Hide?"**. Figure: the slanted parallelogram big on the axes with its
4 corner labels, a few "?" marks inside; NO lattice dots inside, never 21, no choice row.

## Title + thumb pairs (picked #1)
1. `Grid Points Inside a Slanted Parallelogram | AMC 8 Geometry` (59) + "How Many Hide?"  ← picked
2. `(0,0), (6,3), (8,8), (2,5): How Many Inside? | AMC 8 Geometry` (62, too long) + "Count the Dots?"
3. `Strictly Inside: How Many Grid Points? | AMC 8 Geometry` (55) + "Slanted Shape?"
4. `Lattice Points in a Parallelogram? | AMC 8 Pick's Theorem` (57) + "How Many Hide?"
5. `Ruth's Parallelogram: Dots Inside? | AMC 8 Geometry` (51) + "Edges Don't Count!"
#1 beat #4: carries "grid points" + "parallelogram" (what parents type) without naming the method in the hook.
