# Review: 2026-12-01-triangle-sail-cloth

Verdict: **FIXES 3 MUST + 3 NICE**. The math is correct.

Math check: I re-solved it without looking first. 17² − 8² = 15², 25² − 20² = 15², 8 + 20 = 28, and ½·28·15 = **210** (C).
For the variant: 13 → 5-12-13, 20 → 12-16-20, 5 + 16 = 21, and ½·21·12 = **126**. Sol 2 also checks out: 625 − 289 = 336, 336/28 = 12,
28 − 2x = 12 → x = 8, then h² = 225. `verify.py` prints ALL OK. The off-scale check passes: the drawn figure implies about 137, and
nothing lands nearest 210 or 126. The largest angle is about 81°, so "no right angle" and "the height lands inside" are true. Every
trap story is true as spoken (168 and 196 are worded "what you'd get if"). Nothing leaks: the choice chips are equal until
sol1-area L3, and 15, 8 and 20 first appear in sol1-triples. Duration is 5:17. The chapters match the timeline and each is at
least 10 s. The title is 54 chars. The thumb reads at phone size, shares no word with the title and has no answer. The
pinned_comment is present. Yuki doesn't clash with any other hook.

## Fixes

1. **MUST: intro is 8.27 s, over the 8 s limit** (narration.json `intro`). Replace the line with
   `"Yuki's sail has sides seventeen, twenty-five and twenty-eight. How much cloth?"` (3 fewer words, about 7.3 s; still no size
   claim and no method). Re-TTS that line. Update `script.md` and the hooks.txt row to match. Fallback with no re-TTS: set the
   intro's `"hold": 0`, which gives about 7.97 s, but that is too tight to rely on.

2. **MUST: the "forgot ½" chip clips its fraction** (traps L3, Composition.tsx line 530). The `\dfrac{1}{2}` is taller than the chip:
   the "1" and the "2" cut through the red pill's top and bottom borders. Fix: use
   `<Tex tex={T\`\text{forgot} \div 2\`} size={56} .../>`, which is one line and still reads as the trap. Or keep the `\dfrac` and
   give the chip enough vertical padding to fully contain it (check it at full scale).

3. **MUST: the kid can't see where "28 − 2x" comes from** (sol2 L6→L7, Composition.tsx `Win from={L6} to={L8}`). The panel shows
   "(difference) × (sum)" and "sum = … = 28", then jumps to `(28 − 2x) × 28 = 336`. The difference is never worked out.
   Add a row `\text{difference} = (28 - x) - x = 28 - 2x` at y = 500 (size 52; check that it ends before x ≈ 1860), starting at
   `wf(scene, 6, 'twenty-eight', 0, -10)` (the start of L7). Move the `(28 − 2x) × 28 = 336` row to y = 600 and the `336 ÷ 28 = 12`
   row to y = 700. The card ends at y = 830, so all three fit.

4. **NICE: where 64 comes from** (sol2 L9). "289 minus 64" appears after the x = 8 rows have left the screen. Add a small grey row
   `x^2 = 8^2 = 64` at y = 185 timed to `wf(scene, 8, 'sixty-four')`, and move the three rows down by 100 (185→285→385→485; the
   Note at y 540 → 600). Or re-voice L9 as "Then the height squared is two hundred eighty-nine minus eight squared, sixty-four,
   which is two hundred twenty-five. The height is fifteen."

5. **NICE: make the rule exactly true** (sol2 L6). "A difference of two squares is their difference times their sum" is
   ambiguous: their means the numbers, not the squares. Re-voice as: "A difference of two squares is the numbers' difference
   times their sum. Here the sum is just twenty-eight."

6. **NICE: sign-off** (recap L3 + `SignOff text`, Composition.tsx line 652). "Bye for now!" is already used by 11 videos,
   3 of them in this batch's hooks.txt. Use the sail theme: "...picture its height dropping down. Smooth sailing!" and
   `text="Smooth sailing!"`. Re-TTS L3 and update the hooks.txt row.

Minor, no action needed: in the `asked` scene, "Want: area = …" renders in the KaTeX serif while "Know:" uses Nunito. In
sol1-split L3–L5 the "height" label touches the green height line. Nudging it 10 px right would be cleaner.

## Fixed
1. done: intro re-voiced ("Yuki's sail has sides ... How much cloth?"), script.md + hooks.txt updated.
2. done: chip now `forgot ÷ 2` (fits the pill).
3. done: added `diff = (28 - x) - x = 28 - 2x` row at y=500 (size 50, x shifted 25 left to fit the card), other rows moved to 600 / 700.
4. done: sol2 L9 re-voiced ("minus eight squared, sixty-four"), row shows 289 - 8^2 (= 64) = 225.
5. done: sol2 L6 re-voiced ("the numbers' difference times their sum").
6. done: sign-off "Smooth sailing!" (recap L3 + SignOff), hooks.txt updated.
