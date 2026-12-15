# Review: 2026-12-14-squares-miss-gray (Opus, fresh eyes)

Verdict: **FIXES 0 MUST + 4 NICE**. The math is correct. I re-solved it blind: 20+12+6+2 = 40 squares in all, 1+4+6+2 = 13 cover gray, 27 miss (C).
The misses also add up directly: 19+8+0+0. Variant: 30 squares, 10 covers, 20 miss. `verify.py` passes ("answer 27 variant 20 OK").
Every trap story is true as spoken: 13 = the covers, 40 = never subtracted, 28 = 40 − 12 (gray itself forgotten), 26 = 40 − 13 − 1 (gray removed twice).

Checked and fine:
- **Leaks:** no 27, 40, 13 or ✓ before sol1-answer. The 2×2 `×n` counter is capped at 11 until "twelve", and the same holds for 3×3 and 4×4. The variant's 20, 30 and 10 appear only after the pause.
- **Timing:** intro is 7.2 s, and the full card and choices are up by about 7.5 s.
- **Reveals:** the 27 badge, confetti and chime come at the end of the line, and the C chip turns green with a ✓.
- **Packaging:** title is 57 chars. The thumb "Which Ones Escape?" shares no word with the title, reads at phone size and shows no answer. Chapters are all ≥ 10 s and match the timeline. The description has "(Level 5 of 5)", `pinned_comment` is present, meta.json is valid, and the run is 4:52.
- **Hook:** "Remy" and the wording are unique in hooks.txt.
- **Near-twins:** cover-middle-squares and rectangles-dodge-corners share only template lines (name line, pause prompts) and no visuals. Their row and column bars are not reused here.

## Fixes

1. NICE: sol1-covers L6, the two 4×4 outlines. Both red 4×4s stay drawn together at line end, and their union reads as one red 4×5 rectangle. Fix: end the first 4×4 (top-left r1c1) when the second (r1c2) appears, so only one live outline shows at a time. If both must show, draw the second one `dashed` so they read as two squares.
2. NICE: sol1-covers L4→L5, the "2 ways" chip. "2 ways" ends at L5 start (`end={L(4)}`), and "3 ways" replaces it in the same slot just as the voice says "two times three". Fix: keep "2 ways" through L5 (`end={L(5)}`) and move "3 ways" below it to y = 500 (x 715), so both factors of `2 × 3 = 6` are on screen.
3. NICE: sol2 L5, a kid jump. "Every three by three reaches row two and column three" gives no reason. Fix: keep the wording and add a small note under the grid, 48 px violet at x 140, y 760, during L5: "3 of 4 rows always include row 2". The amber row and column band then carries the rest. If a reworded line is acceptable instead: "A three by three is three rows tall, so it always reaches row two."
4. NICE: variant-answer L3, the same jump ("All four three by three squares reach it"). Fix: while the 3×3s hop, add a muted label at 48 px under the covers list, at x 720, y 780 (full-frame px). That keeps it below the `1 + 4 + 4 + 1 = 10` row (about y 660–720) and above y 860. Text: "any 3 rows include row 2". Show it only during L3.

## Fixed
1. done: second 4x4 outline dashed (reads as two squares).
2. done: "2 ways" kept through line 5, "3 ways" moved to y 500.
3. done: "3 of 4 rows always include row 2" note in sol2 line 5.
4. done: "any 3 rows include row 2" label in variant-answer line 3.
No narration changes; no re-TTS needed. Sheets checked on the changed frames.
