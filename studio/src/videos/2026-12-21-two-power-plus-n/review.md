# Review: 2026-12-21-two-power-plus-n

I re-solved it without looking at the solution: n must be even. If n leaves remainder 2 when divided by 4, 2ⁿ ends in 4, so n must end in 6: 6, 26, 46, 66, 86. If n is a multiple of 4, 2ⁿ ends in 6, so n must end in 4: 4, 24, 44, 64, 84. That makes **10 (B)**.
For the variant, n must be odd. If n leaves remainder 1, n ends in 3: 13, 33, 53. If n leaves remainder 3, n ends in 7: 7, 27, 47. That makes **6**.
`verify.py` passes ("answer 10 | variant 6", "sol2 miss digits ok"). Other checks:
- 2⁶⁶ = 73,786,976,294,838,206,464, and adding 66 gives …530, so the hook is true.
- The sol2 miss digits 6, 4, 4, 8, 8, 2, 2, 6 are right.
- All four trap stories are true as spoken.

No answer leaks. Nothing shows 10 before sol1-six L4, and nothing shows 6 or its lists before variant-answer L3/L4/L6. There is no figure, so the scale check does not apply.

Packaging:
- The intro is 7.5 s, and the question card and choices are up at 7.5 s.
- The title is 48 characters and gives no answer.
- The thumb ("Count Them All") shares no word with the title, reads at phone size and gives no answer.
- Every chapter lasts at least 10 s (the shortest is 18 s). The video runs 5:37.
- The description has "(Level 5 of 5)". The pinned comment is there and meta.json is valid.
- The hook and the name Kendra are unique in hooks.txt.

Near-twins: no scene or line is copied from two-power-tests, modular-arithmetic ex3 or self-powers-end-six. The visuals differ: tiles and a 1–100 grid, with no remainder table or stacked rows.

Spoken results stay on screen for at least 2 s. The closest is "Ten!": its badge stays 61 frames, about 2.03 s. Nothing shows up before its animation starts. Mid frames at 30% were checked: no stray tiles, and empty pills or cards come in only with their words.

## Fixes

1. **MUST: sol1-even L4 (and L3). Kids are not told why remainder 0 means the 4th spot.** L2 says the remainder "picks its spot", but nothing says why remainder **0** lands on the **4th** spot. That is the one step a kid can't make alone. Re-voice both lines with examples:
   - L3: "Remainder two, like two, six or ten, lands on the second spot: two to the n ends in four."
   - L4: "Remainder zero, like four, eight or twelve, lands on the fourth spot: two to the n ends in six."
   - Caption L3: "Remainder 2, like 2, 6 or 10, lands on the second spot: 2ⁿ ends in 4."
   - Caption L4: "Remainder 0, like 4, 8 or 12, lands on the fourth spot: 2ⁿ ends in 6."
   - On screen, put a small grey label (Tx 52, MET) right of each pill, at x ≈ 470. Use `n = 2, 6, 10` at y = 378, at `wf(scene, 2, 'like')`. Use `n = 4, 8, 12` at y = 478, at `wf(scene, 3, 'like')`.
   - Check that the labels end before the wheel's left slot (x ≈ 1190); they should end near x ≈ 820.
2. **NICE: sol1-six. The "10" reveal is on screen for only 2.03 s, and the badge pops in from 0.** Raise the sol1-six `hold` from 0.6 to 1.0 so the reveal gets about 2.4 s.
3. **NICE: sol2 L2. Twenty is never explained.** "Both line up again every twenty steps" gives no reason. Change the second sentence to "Twenty is the first number that four and ten both divide." Update the caption to match ("…every 10 steps. 20 is the first number that 4 and 10 both divide.").
4. **NICE: sol1-six L2. Case 2's misses are not greyed.** Only 14 is greyed, while case 1 greyed 36, 56, 76 and 96. Mark 34, 54, 74 and 94 `BAD` at `wf(scene, 1, 'out')`, the same as case 1 does at "and so on".
5. **NICE: sol2 L4/L5. The rows don't say which n they test.** "16 + 4 = 20" doesn't show that this is n = 4. Add a prefix `n = 4:` (Tx 58, VIO) at `wf(scene, 3, 'four')` in the y = 325 row, and `n = 6:` at `wf(scene, 4, 'six')` in the y = 420 row. Each row then ends at about x ≈ 830, still inside the left half.
6. **NICE: sol2 L7. "1 to 100" is spoken but not shown.** Change the y = 235 row to "1 to 100 = 5 blocks of 20". Show `1 to 100 =` at `wf(scene, 6, 'one')`, ahead of the existing pieces.


## Fixed
1. done: sol1-even L3/L4 re-voiced with examples, grey `n = 2, 6, 10` / `n = 4, 8, 12` labels at x 470 (end ~x 740).
2. done: sol1-six hold 0.6 -> 1.0.
3. done: sol2 L2 reworded ("Twenty is the first number that four and ten both divide."), caption updated; the "every 20" label now keys to "twenty".
4. done: 34, 54, 74, 94 greyed at "out" in sol1-six.
5. done: `n = 4:` / `n = 6:` prefixes in sol2 rows.
6. done: "1 to 100 =" shown before "5 blocks of 20".
Voice re-checked (all lines match, name_check ok), words.json rewritten, meta chapter times updated (video now 5:37 -> 5:45 approx, last chapter 5:30). All 12 sheets read, no FAILED.
