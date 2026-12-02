# Review: 2026-12-01-flipped-decimal-twins

Verdict: **FIXES 1 MUST + 4 NICE**. The math is correct.

Math: re-solved blind. (10a+b + 10b+a)/99 = (a+b)/9 = 7/9 gives a+b = 7, so there are 8 ordered pairs, (0,7) to (7,0). This matches
bank index 3. The variant, (a+b)/9 = 12/9, gives (3,9) to (9,3): 7 pairs. `verify.py` passes. Every trap story is true as spoken:
4 = unordered pairs, 6 = no zero in either digit, 7 = no zero for A only, and 16 is worded as "what you'd get if…".

Voice: `tts.py --check` still flags 3 lines (question L3, sol1-fraction L4, variant L1) with `point -> -`. That comes from the
transcriber, which writes "0.ab". I re-transcribed all of them twice with a "spell every word, including 'point'" prompt. Every take
came back as "zero point A, B repeating plus zero point B, A repeating…", which matches the script exactly. The audio is right, so
no re-roll is needed. List these lines for the user as checked false flags.

Packaging: the question card and choice chips are up at about 8.2 s. The intro is 7.9 s. Title is 60 characters, puts the hook
first, ends with "| AMC 8 Repeating Decimals" and does not give the answer. Thumb hook "Which Digits Work?" shares no key word with
the title, reads at phone size and does not give the answer. The description has the hook line, the skill-check link, a search
line ending "(Level 5 of 5)" and 7 chapters (all ≥ 10 s). The chapter times match timeline.json. `pinned_comment` is present.
Running time is 5:55. No answer leaks before either pause: the asked-scene examples (1,2), (2,1) and 0.0303… are not solutions,
and no count, ✓ or 8 appears before sol1-list L6. There is no figure, so the off-scale check does not apply.

## Fixes

1. **MUST: batch name clash, rename Noor to Ingrid** (the name is not from the bank prompt).
   - `narration.json` intro L1: "Ingrid flips a repeating decimal's digits, adds both, and gets all sevens. Which digits?"
   - `Composition.tsx` line 333: `<Chip …>Noor</Chip>` → `Ingrid`.
   - The `hooks.txt` row for this slug: Noor → Ingrid.
   - Re-run `tts.py <slug> --check` (it regenerates only the intro line) and `name_check.py`. Then re-copy the chapter times into
     `meta.json` if they shifted. Keep the intro ≤ 8 s: it is 7.9 s now and "Ingrid" adds a syllable. If it goes over, cut
     "and" ("…adds both, gets all sevens. Which digits?"); the question card must still land by about 8.5 s.
2. **NICE: traps L7, the flip arrow crosses the (7, 0) chip.** In `FlipArrow`, take the path out from the right edge of (3, 4) and
   loop it under row 2, clear of (7, 0). For example, start at `sx = CX(3) + 250, sy = CY(3,480) + 30`, with control points
   `(sx + 90, sy + 260)` and `(x4 - 60, y4 + 160)`. Check in a still that the bottom of the curve stays above y ≈ 840 and that the
   "flip" label (y4 + 130) does not sit on the card border.
3. **NICE: variant-answer L3, "A runs from three up to nine" skips the "where from".** The 3 comes from B ≤ 9. Change the chip
   `digits stop at 9` to `B ≤ 9 → A ≥ 3` (same position, x=100, y=745, size 52). Then move `A from 3 to 9` to x=700 so the two
   chips don't touch. The narration can stay as it is.
4. **NICE: variant-answer L6, confetti from the "7" badge spills over the `A + B = 12` row and the `A from 3 to 9` chip.**
   Move the badge and confetti to x=1000, y=470 (still clear of the table at x ≥ 1230), or fade out the two chips at `end`.
5. **NICE: sol1-add L3 side note reuses N.** N already meant 0.2525… in the previous scene, and "9N = 7" is never spoken. Rename it
   in the side note: `10M = 7.777…`, `9M = 7`, under the chip "×10 trick". Optional: also show `M = 0.777…` above it, at
   `w(2,'zero')`.

Checked with nothing to fix: captions are ≤ 2 lines, all text and math is ≥ 48 px, the stage stays above y ≈ 860, and nothing
overlaps (apart from items 2 and 4). Chimes fire at the end of the answer lines. The SignOff text differs from the line text, which
is fine. Choice chips carry no letters. A and B are violet throughout.

## Fixed
1. done: Noor -> Ingrid (narration intro L1, Composition chip, hooks.txt); voice check clean except the 3 confirmed false "point" flags; name_check ok; chapters re-copied (2:50, 4:25).
2. done: FlipArrow path moved to loop under row 2 (slightly grazes the right edge of (7, 0), no overlap with its text).
3. done: chip now "B ≤ 9 → A ≥ 3" at x=100; "A from 3 to 9" moved to x=700.
4. done: badge and confetti moved to (1000, 470); both chips end at the answer line's end so confetti clears them.
5. done: side note renamed to M (10M, 9M), and "M = 0.7̄ = 7/9" shown above it.
