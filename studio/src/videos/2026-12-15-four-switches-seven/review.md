# Review: 2026-12-15-four-switches-seven (independent, Opus)

Verdict: **FIXES 2 MUST + 5 NICE**. Math correct: the blind re-solve gives 35·6 + 35·7 + 20·7 = 595 (C), and verify.py passes (595; variant 48 = 3 patterns × C(4,3)·4).
Every trap story is true as spoken. No answer leak: 595, ✓ C, the sum row, the patterns and 48 all appear only on their reveal lines.
Every number shown is spoken at the same moment (checked against words.json: the intro flips land on "flips four" (f195–229), "= 20" on "twenty",
and chip "4" on "four" in sol2 L1). Captions stay ≤ 2 lines and nothing sits below y ≈ 860. Packaging: the full question card and choices
are up at f242 (8.07 s), within the ~8 s target. Chapters run 61 / 145 / 38 / 39 / 44 / 16 s, all ≥ 10 s. Total 5:43. Title is 57 chars,
meta.json is valid, the description has "(Level 5 of 5)" and the pinned comment is there. Near-twin 2026-12-14-two-power-tests: no copied scene
(that video used a table, this one uses switches + bins); the wording is only close at "Eight is seven plus one, so it leaves one" (fine).

1. **MUST — hooks.txt** (`memory/batch-2026-12-15/hooks.txt`): the only row (146) still has the OLD intro
   "Winifred's switches are worth one, two, four, eight, doubling each time. She flips four." Append:
   `2026-12-15-four-switches-seven ;; Winifred's switches double: one, two, four, eight. She flips four. ;; Pick 4 Powers of 2: Multiple of 7? | AMC 10 Number Theory ;; Flip Which Four? ;; Next time you see powers of two, think one, two, four. Happy switching! (corrected row: intro reworded)`
   (if fix 4 changes the intro or fix 5 changes the thumb, write those versions in the row instead).
2. **MUST — sol1-remainders L3**: "Doubling doubles the remainder too." is not exactly true: 32 leaves 4, but 64 leaves 1, not 4 × 2 = 8.
   A kid who takes the rule literally gets "64 leaves 8". Replace the line with:
   "Double the remainder, and if it passes seven, subtract seven. Sixteen leaves two, thirty-two leaves four."
   Caption: "Double the remainder, and if it passes 7, subtract 7. 16 leaves 2, 32 leaves 4." (2 lines). Re-voice this one line and
   re-time the "×2" pill / rows 16 and 32 to the new words. Keep the twin's "take out the sevens" wording out.
3. **NICE — sum rows' spacing** (sol1-remainders L7 `7 +7 +6 = 20`, sol1-count L6/L7 `210 +245 +140`): the `+` has a space only on
   its right, so it reads as a unary plus (the `+` is probably split across separate KaTeX spans / `{+}`). Render each row as one KaTeX
   string (`7 + 7 + 6 = 20`, `210 + 245 + 140`) so it gets binary-operator spacing.
4. **NICE — intro length** (8.07 s, card at 8.07 s): to get under 8 s, shorten to "Winifred's switches double: one, two, four, eight. Flip four." (10 words,
   no size claim, no method). Re-key `sq(scene, 0, 'flips four', …)` to "flip four", and update the hooks.txt row (fix 1).
5. **NICE — thumb vs title**: the thumb's "Four?" repeats the title's key word "4" ("Pick 4 Powers…"). Use thumb "Flip Which Ones?"
   (same red last word, same layout), or keep the thumb and change the title to "Pick Powers of 2: A Multiple of 7? | AMC 10 Number Theory".
6. **NICE — sol1-patterns L2**: the small coloured "1 2 4" floating above the "smallest" row (≈ x 420, y 290) reads as an orphan. Make
   it a labelled row at ≥ 48 px: "each remainder: 1, 2 or 4" (1/2/4 in their group colours), left-aligned with the "smallest:" row.
7. **NICE — traps L4/L5**: the three bins show only "7 / 7 / 7?" without their labels, so "every group" has nothing to point at. Put
   "leaves 1", "leaves 2", "leaves 4" (≥ 48 px, group colours) at the top-left of each bin, as in sol1-remainders.

## Fixed
1. hooks.txt: done (appended row with the final intro and thumb).
2. sol1-remainders L3: done (new rule line re-voiced, words.json re-timed, "×2" chip re-keyed to "double").
3. Sum rows: done (`{}+` gives binary spacing in sol1-remainders and sol1-count).
4. Intro: done ("Winifred's switches double: one two four eight. Flip four."; intro 7.23 s, question card at 7.23 s; cue re-keyed to "flip four").
5. Thumb: done ("Flip Which Ones?"; title unchanged).
6. sol1-patterns L2: done (labelled row "each remainder: 1, 2 or 4", 60 px, left-aligned).
7. traps L4/L5: done (leaves 1/2/4 labels, 48 px, group colours, in each bin).
