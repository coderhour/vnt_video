# Review: 2026-12-01-round-table-hats

Verdict: FIXES 2 MUST + 6 NICE. Math is correct.

Math: I re-solved it without looking first. A 6-cycle with 3 colors has (k−1)^n + (k−1) = 2^6 + 2 = 66 colorings. Solution 1's cases give
24 + 36 + 6 and Solution 2's chain gives 6 → 18 → 30 → 66. The variant (C4, 4 colors) gives 3^4 + 3 = 84 = 36 + 48. `verify.py` passes.
Every trap story is true as spoken, and A/B are worded "what you'd get if…". No answer leaks: 66, the ✓, 96, the row and the glue
step don't appear before their lines, and the variant cards show no 84. There are no lengths, so the off-scale check doesn't apply.
Packaging passes: question card + choices are up by ~6.6 s, the intro is 5.5 s, the title is 57 chars, the thumb hook shares no
title word, the chapters match timeline.json (0:56 / 2:25 / 3:40 / 4:14 / 5:06, all ≥ 10 s), the description has "(Level 5 of 5)",
pinned_comment is present and the duration is 5:22. Every caption is ≤ 2 lines and no text is < 48 px.

## Fixes

1. **MUST: choice letters are missing on screen.** `ChoiceRow` (Composition.tsx ~l.277) shows only "48 64 66 96 729", but the
   voice says "That's choice C." (sol1-total L2) and the brief asks for lettered chips. The kid can't map C to a chip. Fix: render
   each chip as `{'ABCDE'[i]}  {c}` (letter in muted `C.muted`, same font size ≥ 48), e.g. "A 48", "C 66 ✓". This applies to
   every ChoiceRow (question, try1, sol1-total). Check that the wider row still ends before x ≈ 1880 on the question card. If it
   doesn't, set `gap` to 12 and `padding` to '8px 20px'.
2. **MUST: variant scene overlap.** The color dots `<Dots4 x={1050} y={545}>` (l.701) sit on the bottom of the "4 hat colors"
   pill (`Chip y={430}`): at L1/L2 the dots cover the pill's lower border and the bottom of the letters. Fix: `Dots4 y={575}`,
   move "no neighbors match" Chip to `y={650}` and "how many ways?" Chip to `y={755}` (bottom stays < 860).
3. NICE: kid jump in sol2-chain L2/L3. "a row of four makes twenty-four" / "a row of five makes forty-eight" gives no
   "where from" on screen. Fix (keeps shown == said): reword L2 to "Four seats: a row of four is three times two cubed, twenty-four.
   Minus six, that's eighteen." and L3 to "Five seats: a row of five is three times two to the fourth, forty-eight. Minus
   eighteen, that's thirty." Then show rows `\mathrm{row}(4) = 3 \times 2^{3} = 24` and `\mathrm{row}(5) = 3 \times 2^{4} = 48`
   at size 60 (they fit before x 1880). This needs a re-voice of those 2 lines.
4. NICE: sol2-glue L2 doesn't show why the glued table is a valid 5-table. Add a small teal Label under the pentagon
   (x 420, y 760, size 48), shown from the word "leaves": "seat 5 ≠ seat 6, seat 2 ≠ seat 1". These numbers are seat numbers
   already said in L1/L2. Or say it: append "Seat five still differs from it, and so does seat two." to L2 (re-voice).
5. NICE: traps L5 row `3 × 2 × 2 × 2 × 2 \cancel{× 1} = 48` (l.672). With "× 1" struck, the row still ends "= 48", which looks
   like the fix gives 48 again. Fix: drop the `= 48` part from this row, and put a teal Label "× 1 → sometimes × 2" (size 52) at
   (900, 560) from the word "two".
6. NICE: sol1-total L2. The left case column (24 / + 36 / + 6 with an empty underline) stays next to the new `24 + 36 + 6 = 66`
   row, so the sum is shown twice and the column is never finished. Fix: fade the column out at `wd(scene, 1, 'sixty-six')`, or
   put a green `66` under its line instead of the separate row.
7. NICE: hook wording overlap. "Mateo" already leads the hook of 2026-11-29-garden-path-equal, and "Guess the Count!" is the
   thumb hook of 2026-11-29-square-minus-square. Fix: rename Mateo → Odile (not used in hooks.txt) in the intro line, the
   "Mateo's table" label and the hooks.txt row, and change the end to "How many ways?" Example: "At Odile's round table,
   neighbors never share a hat color. How many ways?" Re-voice the intro, and change the intro pill text to match.
8. NICE: the thumb figure is cramped. The seat circles overlap the table rim, and the dashed "?" hat of the lower-left seat runs
   into the upper-left seat's circle. Fix in `Thumb`: shrink seat radius by ~15 % (or raise the seat ring radius by ~30 px), so
   each seat and its hat stand clear of its neighbors at phone size.

Round-table-committee (same batch) has no Composition.tsx yet, so I can't compare its visuals. Its wording differs: other method
names ("break the circle open"), other hook. One line is close: asked L2, "seat ten and seat one are neighbors too" vs ours
"seat six sits right next to seat one, too". That is natural for the problem. Whoever builds committee should use a different
table drawing (e.g. top-down chairs, not this hat-seat hexagon) and not reuse the `Table` component's look.

## Fixed
1. MUST choice letters: done (ABCDE chips in every ChoiceRow, gap 12 / padding 20; question row ends ~x 1865).
2. MUST variant overlap: done (Dots4 y 575, chips y 650 / 755).
3. NICE chain L2/L3: done (re-voiced, rows show 3 x 2^3 = 24 and 3 x 2^4 = 48; lines below nudged down).
4. NICE glue label: done (teal "seat 5 != seat 6, seat 2 != seat 1" from "leaves").
5. NICE traps L5: done (dropped "= 48", added teal "x 1 -> sometimes x 2" at "two").
6. NICE total column: done (fades at "sixty-six").
7. NICE hook: done (Odile, "How many ways?", intro pill, hooks.txt row; re-voiced).
8. NICE thumb: done (tr 130, sr 228, r 52).
New duration 327.3 s (5:27); chapters re-copied into meta.json.
