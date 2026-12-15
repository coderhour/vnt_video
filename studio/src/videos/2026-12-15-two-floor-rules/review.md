# Review: 2026-12-15-two-floor-rules (Opus, independent)

Verdict: **FIXES 3 MUST + 9 NICE**. Math re-solved blind: 6 pairs (2 positive, 4 negative), variant 3; `verify.py` passes.
Every trap story is true as spoken (C: 2 + 3 = 5 when the negative table stops at −3; B-zero: truncation gives exactly 4).
No answer leak: no running total, the D chip gets its ✓ only on "Six!", and the 1 positive / 2 negative split comes after try2.
Intro 6.4 s, question card and choices up at 6.4 s, 6:12 total, chapters all ≥ 10 s, title 57 chars, thumb clean.
Sync checked at the end of each line (frames 1996, 7670, 9132, 9458, 10423): n tag, `q ≤ 4`, `28 ≠ 36` and the variant ✓s all land on their words.

## MUST
1. **sol2-neg L1 (rule not exactly true).** "rounding down makes a negative bigger in size" is false for whole numbers, and four
   of the six answers have a whole-number x (⌊−36⌋ = −36, same size). The squeeze row `36 = |x|·q ≤ pq` even uses ≤.
   New line: "Negatives: rounding down never makes a negative smaller in size. Let p and q be the sizes of m and n."
   (caption the same). On screen: change the label `bigger in size` (SqNeg, `Label x={nl(-1.5)} y={560}`) to `never smaller in size`.
   Re-roll TTS and re-time `dropAt = w(0, 'smaller')`.
2. **sol2-neg L4 (kid jump).** "pq − p < 28, so q is at most four" skips the step that uses p ≥ 9. Visual only, no re-voice:
   move `q ≤ 4` from y 650 to y 760 and add, in the freed slot,
   `Eq x={R} y={650} start={w(3,'twenty-eight')+10} tex={9(q−1) ≤ p(q−1) < 28} size={60}` (q violet, p green).
   Everything stays above y 860.
3. **traps L4 (C, 5): the count has no "where from".** The card's heading is 5 but it shows only three ✓ (negatives). Add, like the
   "+ negative pairs ✓ ✓ ✓ ✓" tag on the 8 card:
   `<Label x={700} y={480} center={false} size={56} color={OK} start={w(3, 'early')} end={L[4]}>+ positive pairs ✓ ✓</Label>`
   (no "2 + 3" row: it isn't spoken).

## NICE
4. **Copied wording (near-twin 2026-11-30-root-hop-squares).** asked L1 opens with "The floor means: round down to a whole number."
   That sentence appears word for word in root-hop-squares. New line: "The floor rounds down to the nearest whole number.
   The floor of seven halves is three." Nothing is copied from 2026-11-12-floor-function beyond the shared terms ("times the floor of x").
5. **sol2-pos L4**: "m can only be one, two or three" leans on n ≥ 9 without showing it. Add the row `9m ≤ mn ≤ 28` (size 60) under `mn ≤ 28`
   at x 630, and push the `m = 1, 2 or 3` pill and the `tested ✓` pill down one row (~60 px, still above 860).
6. **variant-answer L1/L2**: the same jump. Add `7m ≤ mn ≤ 12` under `n > 6`, and `7(q−1) ≤ p(q−1) < 12` under `p > 6`
   (size ≥ 56). Also fix the KaTeX spacing of `n > 18− 12 = 6`: write `18 - 12` in the tex (it renders as "18– 12").
7. **sol1-pos L4 caption ≠ voice**: the voice says "Now take m as four. Then y and n are seven…" but the caption says "With m = 4, y and n are 7…".
   Caption override → "Now take m = 4. Then y and n are 7, so x = 36/7. Floor 5: it fails too."
8. **sol1-names L3**: "no mixed signs" is asserted with no reason. Under the sign boxes, add a small row
   `x·n = 36 > 0` (size 52, y 640, start at 'positive') so the kid sees why x and n share a sign (and y·m = 28 for y, m).
9. **question / intro top row**: `x⌊y⌋ = 36  y⌊x⌋ = 28` sits with a ~25 px gap and reads as one expression (sheet-00). Add a comma or widen the gap to ≥ 80 px.
   The prompt card also wraps between "=" and "36" ("x⌊y⌋ =" / "36"): put each equation in a nowrap span.
10. **Table right edge**: the negative table's rows and glow borders reach x ≈ 1890–1896 (sol1-neg L5–L7, sol2-neg L5), past the
    1880 guide. Shift the GridTable left 20 px (x 630 → 610) or trim the ✓ column by 20 px.
11. **variant L1**: the "How many pairs?" chip pops in at (1050, 420), then jumps to (100, 680) in try2. Put it at the try2 spot
    (x 100, y 680) in both scenes so it doesn't jump.
12. **variant-answer L3 caption**: "One positive pair, 2 negative pairs" mixes a word and a digit. Override → "1 positive pair, 2 negative pairs. So this time the count is…".

## Fixed
1. MUST sol2-neg L1: done (voice "never makes a negative smaller in size", label, dropAt re-keyed to 'smaller').
2. MUST sol2-neg L4: done (9(q-1) <= p(q-1) < 28 row, q <= 4 moved down).
3. MUST traps C: done ("+ positive pairs ✓ ✓" tag).
4. NICE asked L1 reworded ("The floor rounds down to the nearest whole number…"), on-screen definition + cue updated: done.
5. sol2-pos 9m <= mn <= 28 row, pills moved: done.
6. variant-answer 7m / 7(q-1) rows, "18 - 12" spacing: done.
7. sol1-pos L4 caption override: done.
8. sol1-names x·n = 36 > 0 / y·m = 28 > 0: done.
9. question top row gap 140 + nowrap equations: done.
10. negative table x 630 -> 610: done.
11. variant chip moved to the try2 spot (soft chip, same style): done.
12. variant-answer L3 caption override: done.
Chapters: Solution 2 now 3:08 (meta description updated). Total still ~6:12.
