# Review: 2026-12-21-three-or-four-runs

Verdict: **FIXES 1 MUST + 6 NICE**. No math error.

Math: I re-solved it without looking first. Runs of 3 give 3k for k ≥ 2, which is 6..99, so 32. Runs of 4 give 4k + 6, which is 10..98, so 23.
Both: multiples of 3 that are 2 more than a multiple of 4 and at least 10, so 18, 30, …, 90, which is 7 (6 has no 4-run). 32 + 23 − 7 = 48 (C).
Solution 2: per 12 the marks are {2, 3, 6, 9, 10, 12}, so 6 per row; 8 rows give 48; minus 2 and 3 gives 46; plus 98 and 99 gives 48. All correct.
Variant: odd 3..59 = 29, multiples of 3 from 6..60 = 19, odd multiples of 3 from 9..57 = 9, so 39. Correct. `verify.py` passes.
Traps D 55 / A 41 / B 47 / E 62 are all true as spoken.

No answer leak before the pause. Card and choices are up at 6.0 s; intro is 6.0 s; chapters match `timeline.json` (each ≥ 10 s); meta.json is valid; length is about 4:40.
Title: 56 chars, hook first, no answer. The thumb hook shares no key word with the title. The hook and the name Victor are not used anywhere else in `hooks.txt`.

Builder's question (sol1-both L3: rungs 22/26/30 with ✓/✗ before they're spoken): **OK as built.** The marks run on
"every third rung is a multiple of three" (frames L3+45…+110), so they are the picture of that sentence. 22/26 are never
results, and 30 is a rung label that L4 then speaks. No fix needed.

## Fixes

1. **MUST: sol1-three L5, where 32 comes from.** The four ladder gets its "where from" (`(98 − 10) ÷ 4 + 1 = 23`), but
   "32 rungs" is just stated. A kid who divides 99 ÷ 3 gets 33 and is stuck. Fix: reword L5 (re-voice this line only) to
   **"That's every multiple of three from six to ninety-nine. The runs start at one through thirty-two: thirty-two rungs."**
   Visual: at "one" show a small teal label `starts: 1` beside the bottom run (left of rung 6, under `1 + 2 + 3`'s old spot,
   x ≈ CX − 155, y = y(0), side "l", 48 px), and at "thirty-two" show `starts: 32` beside the top rung (left of the
   `32 + 33 + 34` label, or underline the `32` in that label in teal). Then the existing `32 rungs` chip. Keep the
   "multiples of 3 / from 6 to 99" labels as they are.

2. NICE: traps L2 (A 41), the KaTeX spacing. `T\`55 - 7\`` + `T\`- 7 =\`` renders as "55 − 7 −7 =" (the second minus
   is set as unary). Fix: make the second part `T\`{} - 7 =\``, or give the first part a trailing `\,`.

3. NICE: traps L2, the late `41` in the row. The result shows on "ladder" (frame 170), only about 0.5 s before the card dims. Show it on
   `wf(scene, 1, 'twice')` instead (same frame as "− 7 ="), so it reads fully before L3.

4. NICE: thumb. The brief asked for ladder rails and the `5+6+7` / `3+4+5+6` labels on the linked 18s. The pills alone
   read as a list, not as two ladders. Also the "1–100" tag overlaps the top edge of the left `18` pill. Fix: draw the two
   pairs of rails (teal / amber, 8 px) behind the pill columns, put `5+6+7` under/left of the left 18 and `3+4+5+6`
   right of the right 18 at ≥ 48 px (or drop them if they crowd; the rails matter more), and move the `1–100` tag up
   about 30 px (or right to sit above the link line) so it clears the pill. At phone scale the hook reads fine.

5. NICE: variant-answer L1–L3, the count chips touching the top rungs. The `29`, `19` and `9 shared` chips at y = 255 touch the
   tops of the 59 / 60 / 57 rungs (the `9 shared` chip covers the 57 rung's top border). Fix: place each chip to the right
   of its ladder's top rung instead (x = XA + 170 / XB + 170 / XC + 170, y = top rung y, left-aligned). Check that
   XC + 170 + chip width stays under x ≈ 1880. Or keep x and lower all three ladders by 24 px (stays above 860).

6. NICE: variant-answer L1–L2, the variant counts have no "where from". Optional visual-only help, no new spoken
   numbers: under the 29 chip a small muted label "odd: 3, 5, … 59", and under 19 "6, 9, … 60". Skip it if it crowds.

7. NICE: sol2 L2, "repeats every twelve" has no reason given. Optional reword (re-voice): **"Threes repeat every three, fours every
   four, so together they repeat every twelve."** Show "3 × 4 = 12" in the chip area only if the line is changed.

## Fixed
1. MUST sol1-three L5: done. Split into two lines ("That's every multiple of three from six to ninety-nine." / "The first number goes from one up to thirty-two: thirty-two rungs."; "runs start" mis-heard as "rungs"), `starts: 1` / `starts: 32` labels, chip on the second thirty-two.
2. traps KaTeX spacing: done (`{} - 7 =`).
3. traps 41 timing: done (on "twice" +8 frames).
4. thumb: done (rails in teal/amber, pills lowered 25 px, 1-100 tag clear; 5+6+7 / 3+4+5+6 labels dropped, no room).
5. variant-answer chips: done (chips y 228, headers y 150, clear of the top rungs).
6. variant counts "where from": skipped (crowds).
7. sol2 L2: done (reworded, "3 × 4 = 12" label).
