# Review: 2026-12-01-decagon-star-tips

Verdict: **FIXES 0 MUST + 6 NICE**. No math errors, no answer leaks, packaging OK.

Checked:
- **Math**: I re-solved it without looking at the solution. The lines through sides P1P0 and P8P9 differ in direction by 2 × 36° = 72°, so the tip is 180° − 72° = 108° (C). For the variant, the 12-gon has 30° outside angles, so its tip is 120°. Solution 2 holds: each dent is 144 + 36 + 36 = 216, and 3240 − 2160 = 1080, which divided by 10 is 108. `verify.py` prints OK. Every trap story is true as spoken (E is worded "what you'd get if…").
- **Leaks**: before the pause there are no arcs, degree labels, 36 or 144. The figure is drawn true, which is unavoidable because a regular decagon fixes every angle (the brief accepts this). 108 first appears on sol1-answer L4, together with the ✓. The variant's 120, 150 and 30 appear only in variant-answer.
- **Packaging**: the intro is 6.7 s. The question card and choices are up at 6.7 s. The title is 58 chars, puts the hook first and ends "| AMC 8 Geometry". The thumb hook "How Pointy?" shares no word with the title and shows no answer. The description has "(Level 5 of 5)" and 7 chapters, each ≥ 23 s, matching timeline.json. `pinned_comment` is present. Duration is 5:34. The hook wording is distinct in hooks.txt.
- Every caption is ≤ 2 lines, and the stage stays above y ≈ 860.

## Fixes

1. **NICE: sol1-corner L2 (×8 counter).** The counter starts on "eight" and climbs 1→8 over 21 frames, so the voice says "eight" while the screen shows ×1…×7 (the line-end still shows ×7). Fix: drive the counter from the triangle fill: `cnt = clamp(floor((f - tStart)/4) + 1, 0, 8)` (same 4-frame step as the `Poly` starts), and show the `Win` from `tStart`. ×8 then lands with the last triangle, before "eight".
2. **NICE: recap L2 formula wraps.** `tip = 180° − 2×` sits on one line and `(outside angle)` wraps under it, leaving the "×" dangling at the end of the line. Fix: make it one nowrap row (e.g. `tip = 180^\circ - 2 \times (\text{outside angle})` at 56 px, x = 960). If it doesn't fit before x ≈ 1880, split it as two deliberate rows: `tip = 180^\circ - 2 \times \text{outside}` / `\text{outside} = \text{outside angle of the polygon}`, or drop to 52 px.
3. **NICE: sol2 L3 dent zoom.** The two amber wedges at the dent have no "36°" labels, and `= 216°` appears only at "sixteen", about 1 s before the line ends. Fix: add 48 px amber "36°" labels just outside each wedge (start at `wf(scene,2,'outside')`), so the kid sees 144 + 36 + 36 → 144 + 72 on the figure itself.
4. **NICE: variant-answer L1, "where from" for 10 triangles.** The row jumps to `10 × 180°`. Fix: start the row as `(12 - 2) \times 180^\circ = 1800^\circ` (this mirrors sol2's `(20 − 2) × 180°`); no narration change needed.
5. **NICE: try1 pause card.** The star is tiny (about 240 px wide) under the choice row, and the bottom-left stage is empty. Fix: scale the figure to R ≈ 170 centred at about (400, 660), keeping it above y ≈ 860, so the kid can study the tips during the pause.
6. **NICE: sol1-tip / sol1-answer zoom.** The top two star tips sit at y ≈ 116, right under the chapter pill (y ≈ 50–110, x 60–680). Fix: shift the zoomed group down by about 30 px, or zoom ×1.5 instead of ×1.6, so the tips clear the pill.

Also noted (no fix needed unless you want it): the hook character "Kofi" was also used in `2026-11-29-confetti-strip-cuts`. It doesn't clash inside this batch, but renaming would keep the channel's characters distinct, e.g. Kofi → Matteo (change narration intro L1, hooks.txt row, and re-voice intro).

## Fixed
1. done: sol1-corner counter now driven by triangle fill (tStart, 4-frame step).
2. done: recap formula is one row at 52 px.
3. done: sol2 dent zoom has 36 deg labels at "outside".
4. done: variant-answer row starts as (12 - 2) x 180 = 1800.
5. done: try1 star scaled to R 110 at (400,730), clear of the choice row and caption.
6. done: sol1-tip / answer zoom 1.5 so tips clear the pill.
7. skipped: optional Kofi rename.
