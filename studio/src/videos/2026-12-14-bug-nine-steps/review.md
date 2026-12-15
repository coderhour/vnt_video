# Review: 2026-12-14-bug-nine-steps (Opus, fresh context)

Verdict: FIXES 2 MUST + 4 NICE. Math is right.

Math: re-solved blind. Each step flips the parity of row + column, so after 9 steps the bug is on an odd square: 12 of them
(2 + 4 + 4 + 2 for sums 1, 3, 5, 7). The largest odd sum is 7 ≤ 9 and back-and-forth hops add 2, so all 12 are reachable → B 12.
Variant 6×6, 8 steps: 18 even squares, the far corner needs 10, every other even square needs ≤ 8 → 17. verify.py passes.
Trap stories (25 / 13 / 24 / 9) are worded as "what you'd get if…" and are true as spoken. All 4 wrong choices are explained.
Packaging: intro 6.3 s, question card + choices up at 6.3 s; 4:49 total; chapters 0:00 / 0:52 / 2:12 / 3:12 / 3:49 / 4:08 / 4:29
(all ≥ 19 s) match the timeline; title 57 chars, hook first, ends "| AMC 8 Parity", no answer; thumb "Could It Land Here?" shares no
title word, reads at phone size, plain grid, no answer; description has the link, "(Level 5 of 5)" and chapters; pinned_comment set;
meta.json is valid JSON. No answer leak before sol1-reach L7 (choice B stays plain; "25 − 13" without a result until "Twelve!").
The 6×6 coloring and "10" appear only after try2.

1. **MUST** · sol2 L10 (Composition.tsx ~l.652–656): the red dashed circle goes on the far-corner tile (4,4) "8" under "Some squares
   may be too far". In THIS problem that square is not too far (8 ≤ 9). It is ruled out by its color. A kid will take it as
   "8 is out of reach". Fix: delete the `<Win from={wf(scene, 9, 'out of')}>…<circle …/>` block. If you want a visual, outline the
   whole stripe-7 tiles ((3,4), (4,3)) in green instead, with no new numbers.
2. **MUST** · sol2 L4 (l.612–613): the bug hops from tile (3,2) "5" to (3,3) "6", but the chips read "4 → 5" and "4 → 3". The picture and
   the chips don't match. Fix: change the chip texts to `5 → 6` and `5 → 4`, which match the bug's start tile (3,2). Or move the bug's
   L4 track so it starts on a "4" tile, e.g. (2,2) → (2,3).
3. **NICE** · intro hook: "Zora's bug crawls nine steps, yet it might end right next to its start!" uses the same "<Name> … , yet …"
   frame as `2026-12-14-tails-never-lead` ("Lia flips three tails in a row, yet tails never gets ahead") and
   `2026-12-14-matching-red-counts` in this batch, plus `2026-12-01-biggest-tile-four`. Reword, e.g. "Nine steps from the corner, and
   Zora's bug could stop right beside where it began!" (same fact, no size claim, no method). Then re-voice the intro and update
   hooks.txt + script.md.
4. **NICE** · recap L1 nearly repeats the near-twin `2026-11-29-knight-five-hops` recap ("The big idea: every knight move flips the
   color, so the number of moves decides the color"). Reword, e.g. "Here's the key: odd steps land on the other color, even
   steps land on the start's color." (This is exactly true for any path.) Update the recap card text to match:
   "Odd steps → other color · even steps → same color".
5. **NICE** · sol2 L10 wording ("When would you pick this one? When some squares might be out of reach…") is close to the twin's
   "…When there are few moves, and some squares may be out of reach." Reword, e.g. "When would you pick this one? When you need
   the exact step count to every square, the numbers hand it to you."
   Then change the pill text to "Need exact distances → step numbers show them".
6. **NICE** · variant-answer L2: the "6" label on tile (4,2) is shown but never spoken (the line says 10 and 8). Drop that label and keep
   only the three "8" tiles and the struck "10".

## Fixed
1. done: deleted the red dashed circle on (4,4) in sol2 L10.
2. done: chips now "5 → 6" / "5 → 4".
3. done: intro "Nine steps from the corner, and Zora's bug could stop right beside where it began!" (cue 'right beside'; hooks.txt, script.md updated).
4. done: recap L1 "Here's the key: odd steps land on the other color, even steps land on the start's color."; card "Odd steps → other color / Even steps → same color".
5. done: sol2 L10 reworded; pill "Need exact distances → step numbers show them".
6. done: dropped the unspoken "6" label in variant-answer.
Duration 290.3 s (8708 f); chapters in meta.json shifted +1 s. tts check, name_check, words.py, verify.py, stills all OK.
