# Builder brief: 2026-12-01-snipped-triangle-hexagons

Question `amc_practice_amc10_geometry_template:c2-037`. Answer **23 (choice B)**. 60 lines. Hook: trap-first (133).
Variant: perimeter 30 → 42. Sign-off challenge: perimeter 36 (= 69, verified, never shown).
Sign-off: `<SignOff text="Now try perimeter 36 without me!" />`.
Line numbers below are global, 0-based (the order in narration.json).

## The figure (maths coords, y up, unit u ≈ 52 px; scale to fit)
Hexagon sides in order (side 1 … side 6) = **6, 3, 4, 4, 5, 2**, walking counter-clockwise, turning 60° left each time.
Vertices: V0 (2, 0), V1 (8, 0), V2 (9.5, 2.598), V3 (7.5, 6.062), V4 (3.5, 6.062), V5 (1, 1.732).
Side 1 = V0V1 (bottom, 6), side 2 = V1V2 (3), side 3 = V2V3 (4), side 4 = V3V4 (top, 4), side 5 = V4V5 (5), side 6 = V5V0 (2).
It has no symmetry at all (verify.py checks it), so it doesn't hint at a special case. Label sides with small circled
"1"…"6" tags (side numbers) and, when needed, the lengths in a separate slot; never let the two kinds of labels collide.
- **Triangle 1** (extend sides 1, 3, 5; points up): A (0, 0), B (11, 0), C (5.5, 9.526). Side T = 11.
  Corner snips: at A size 2 (= side 6), at B size 3 (= side 2), at C size 4 (= side 4). Snip total 9.
- **Triangle 2** (extend sides 2, 4, 6; points down): (11.5, 6.062), (−1.5, 6.062), (5, −5.196). Side 13.
  Snips = sides 1, 3, 5 = 6, 4, 5. Snip total 15.
Both triangles together need x from −1.5 to 11.5 and y from −5.2 to 9.5: show them one at a time or shrink the figure
for line 18–20 so it stays above y ≈ 860 px.

## Scenes
**intro (0–1)** Figure on screen from frame 0 (hexagon, side lengths shown). Line 0: big red trap chip "133?" with a
strike on "It's wrong". Line 1: the hexagon briefly ghosts into a few turned/flipped copies (3–4 copies max, side by side,
not overlapping) all labelled with the same hexagon → "same hexagon, many lists".

**question (2–7)** Full question card with the figure by ~8 s: "Every angle is 120°. Whole-number sides, perimeter 24.
How many different hexagons? Turned or flipped copies are the same." 120° arcs at all six corners on line 2. Choice row
(A 11, B 23, C 34, D 44, E 133) on lines 5–6. Line 7: name line.

**asked (8–9)** Highlight (Mark) "120°", "whole numbers", "24" on line 8; on line 9 show a hexagon and its flipped copy
with "=" between them, and "shapes, not lists".

**try1 (10)** PauseCard, `<Countdown seconds={5}>`, question still visible.

**sol1-snip (11–17)** Chapter "Solution 1: Snip a triangle".
- 12: extend sides 1, 3, 5 (dashed lines growing out of V0V1, V2V3, V4V5) until they meet at A, B, C.
- 13: at each new corner mark the two 60° angles (outside angle 180 − 120 = 60 shown as a small sum "180° − 120° = 60°"),
  shade the three little corner triangles; each one's third side is a hexagon side (sides 6, 2, 4 = 2, 3, 4).
- 14: the whole Triangle 1 (side T = 11) with the three corners shaded as "snips".
- 15: zoom the corner at A (snip 2): the two edge pieces of length 2 fade out (−4, red), the hexagon side 2 lights up (+2, green).
- 16: equation row `\text{perimeter} = 3T - (\text{snip total})` and for the figure `3 \times 11 - 9 = 24`.
- 17: rotate/flip the snipped triangle (step through the 3 rotations, then 1 flip; snips move with the triangle) to show
  only the three snip SIZES matter.

**sol1-two (18–22)**
- 18–19: fade Triangle 1, extend sides 2, 4, 6 instead → Triangle 2 (points down, side 13), its snips = sides 1, 3, 5.
- 20: two chips: "Triangle 1: snips 2 + 3 + 4 = 9", "Triangle 2: snips 6 + 4 + 5 = 15".
- 21: "9 + 15 = 24" (all six sides once).
- 22: rule chip "use the lighter snip: total ≤ 12".

**sol1-rows (23–29)** Right panel table, rows build one per line.
- 23: `3T - s = 24 \Rightarrow s = 3T - 24` (s = snip total, a multiple of 3). Show the letter s on screen only; voice says "snip total".
- 24: header row: snip total 3 | 6 | 9 | 12, with T = 9 | 10 | 11 | 12 beneath.
- 25: small note "two snips < s ≤ T → middle piece ≥ 1".
- 26: row "3: {1,1,1} → 1".
- 27: row "6: {4,1,1} {3,2,1} {2,2,2} → 3" (chips appear as said).
- 28: row "9: 7 ways" with the 7 triples in small chips grouped by smallest part: {1,1,7} {1,2,6} {1,3,5} {1,4,4} | {2,2,5} {2,3,4} | {3,3,3}.
- 29: row "12: 12 ways": {1,1,10} {1,2,9} {1,3,8} {1,4,7} {1,5,6} | {2,2,8} {2,3,7} {2,4,6} {2,5,5} | {3,3,6} {3,4,5} | {4,4,4}.
  Keep the count column "1, 3, 7, ?" — do NOT write the total yet (answer reveal is line 34).

**sol1-tie (30–34)**
- 30: highlight row 12 in amber, "?" "counted twice?".
- 31: generic hexagon with side tags 1–6 (use any k = 0 example, e.g. sides 4, 3, 5, 4, 3, 5 — opposite sides equal) and rows
  `\text{side }6 + 1 + 2 = 12`, `\text{side }1 + 2 + 3 = 12`.
- 32: cancel sides 1 and 2 in both → `\text{side }6 = \text{side }3`; then arrows between all three opposite pairs.
- 33: both triangles of that hexagon side by side with the same snip chips.
- 34: total `1 + 3 + 7 + 12 = 23`, Answer reveal on B (chime at END of line).

**sol2 (35–44)** Chapter "Solution 2: Opposite sides". Back to the figure hexagon (6, 3, 4, 4, 5, 2) with Triangle 1.
- 35: highlight Triangle 1's three big sides, each "= T".
- 36: row `6 + 1 + 2 \text{ (sides)} = 2 + 3 + 4` written as `\text{s}_6 + \text{s}_1 + \text{s}_2 = \text{s}_2 + \text{s}_3 + \text{s}_4`.
- 37: `\cancel{s_2}` on both sides (strike both) → `s_1 - s_4 = s_3 - s_6`; with the figure numbers: `6 - 4 = 4 - 2`.
- 38: also show faintly the third one `= s_5 - s_2` (`5 - 3`), all "= k = 2"; arrows across the hexagon from 1↔4, 3↔6, 5↔2.
- 39: rotate the hexagon one step (60°): the gap flips sign, so we can always make k ≥ 0.
- 40: `(\text{short sides}) \times 2 + 3k = 24` (figure: 2 × 9 + 6 = 24).
- 41: `3k` even and `3k \le 18` → k ∈ {0, 2, 4, 6}.
- 42–43: table: k = 0 → short total 12 → 12; k = 2 → 9 → 7; k = 4 → 6 → 3; k = 6 → 3 → 1.
- 44: "= 23", same rows as Solution 1 (put them side by side briefly).

**traps (45–51)** Red trap cards, one per choice, with the sum on each card:
- E 133: "every ordered list"; line 46 show one hexagon → up to 12 lists (6 turns × 2 flips).
- D 44: "133 ÷ 3 ≈ 44.3"; line 48: copies per hexagon vary: chip row "1, 2, 3, 6 or 12 copies".
- C 34: "turns only, no flips"; line 50: "or both triangles per hexagon: 11 × 2 + 12 = 34".
- A 11: "1 + 3 + 7 = 11" with row 12 greyed out.

**variant (52), try2 (53), variant-sol (54–57)** Chapter "Your turn: a variant". "Perimeter 30". PauseCard 5 s.
- 54: "snip total ≤ 15, steps of 3" → T = 11, 12, 13, 14, 15.
- 55: rows 3, 6, 9, 12 → 1, 3, 7, 12; new row 15.
- 56: "15: 19 ways", grouped by smallest part: 7 + 5 + 4 + 2 + 1 (no need to list all 19 chips; a compact grouped list is fine).
- 57: `1 + 3 + 7 + 12 + 19 = 42`, answer badge 42 (chime at end).

**recap (58–59)** Chapter "Recap". Three icons/steps: "snip a big triangle" → "keep the lighter snip (≤ half the perimeter)" →
"list snip sizes row by row". Line 59: SignOff `text="Now try perimeter 36 without me!"`.

## Thumb
Chip "AMC 10 Practice". Hook (96 px, red "133" ): **"Think It's 133?"** Figure: the hexagon (6, 3, 4, 4, 5, 2) big, with
Triangle 1 dashed around it and the three corner snips shaded, 120° arcs on two corners. No answer, no choices.
Title is "How Many 120° Hexagons Have Perimeter 24? | AMC 10 Geometry" — the thumb shares no word with it.
