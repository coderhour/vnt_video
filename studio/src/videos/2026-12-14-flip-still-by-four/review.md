# Review: 2026-12-14-flip-still-by-four (Opus, independent)

Verdict: FIXES 2 MUST + 5 NICE. Math correct.

Math: re-solved blind (ends even since number and flip are both multiples of 4; odd sum gives an odd middle; odd tens gives ones digit 2/6;
pairs (2,6), (6,2), (6,6) give 276, 672, 636 = 3, B). verify.py passes. Variant (sum 13): 292, 256, 652, 616 = 4, correct.
Trap stories true as spoken (A = drop 636, C = all 4 pairs, E = 3 × 2, D = needs 2 more). No answer leak before sol1-pairs L8 or
variant-answer L4; nothing about odd/even/2-6 before the pause. Packaging: intro 7.7 s, question card + choices at ~8 s, title 59 chars,
thumb "Flip It. Still Works?" shares no word with the title and reads at phone size, chapters 0:55/2:39/3:20/4:05/4:51 (all ≥ 10 s),
"(Level 5 of 5)", pinned_comment present, JSON valid, 5:10 total. "Yael" and the hook are unique in hooks.txt.

1. **MUST** sol1-rule L1 (spoken vs shown). "Seventy" is spoken at line frame +122, but `70` (row `68 + 2 = 70` and the 70 dot/label)
   only appears at +195/+198 ("plus"/"two"), 2.4 s late. `68` is shown but never spoken.
   Fix: replace the two `EqSplit` rows (y 290 and 400) with one row at y=290:
   `parts={[[T\`70 =\`, wf(scene,0,'seventy')], [T\`4 \\times 17\`, wf(scene,0,'four')], [T\`+ 2\`, wf(scene,0,'plus')]]}`.
   Move the 70 dot to `wf(scene,0,'seventy')`, and label the 68 dot `4 × 17` (52 px, shown at `wf(scene,0,'seventeen')`) instead of `68`.
   Move "the gap: 72 or 76" (x 560, y 300) to y=400 so it doesn't sit on the new row.
2. **MUST** variant-answer L2–L3 (kid test: where does the 4 come from?). The ladder says ends 4 / 8 / 12 → middle 9 / 5 / 1, then four
   tiles pop in a separate row. Nothing shows that ends 8 makes TWO numbers (2+6 and 6+2) while 4 and 12 make one each.
   Fix (no new numbers): at L3 start fade out the flip pair (x ≈ 300–720), then put each tile, at its spoken word, LEFT of its ladder
   row (ladder rows centred at y ≈ 505 / 605 / 705, text starts x ≈ 1020): 292 at x 700 in the "ends 4" row, 256 at x 400 and 652 at
   x 700 in the "ends 8" row, 616 at x 700 in the "ends 12" row, with a short grey arrow to the row. Keep the big "4" on L4 (move the
   4 tiles to its row as now, or leave them in the ladder and put the "4" at x 400, y 200).
3. **NICE** variant-answer L2 caption reads "…middle is 9, 5 or one." (caption_digits missed "one"). Make the caption "9, 5 or 1"
   (the screen shows 1).
4. **NICE** traps L7: "Every other pair failed the test" — only one other pair exists. New line: "Choice D, five, would need two more
   numbers. The only other pair, two and two, failed." (re-voice; the grid already marks (2, 2) red).
5. **NICE** near-twin copy (`2026-11-19-reverse-multiples-4`): recap L1 is nearly its line ("The big idea: to test a multiple of four,
   look only at the last two digits."), sol1-test L1 too, and the sign-off echoes "Flip a few numbers yourself"; "Have a great week!"
   is also the sign-off of `2026-11-29-twos-threes-fives`. New recap L1: "The big idea: for four, skip the hundreds and check the
   ending." (card: "÷ 4 → check the ending"). New sign-off: "Test a few house numbers both ways tonight. Until the next flip!"
   (SignOff text "Until the next flip!").
6. **NICE** sol1-rule L3: "Every odd tens digit works this way" is shown only for 7. Add one line before it: "Ten, thirty, fifty,
   seventy and ninety are each two past a multiple of four." with a row of 5 chips (10 30 50 70 90, 56 px) at y 400, each at its word.
   (Video is 5:10, room enough.)
7. **NICE** traps L5: "six" and "three times two" are spoken, but the row shows `3 × 2` without `= 6` until L6. Show `= 6` at
   `wf(scene,4,'two')`.

## Fixed
1. done: sol1-rule L1 one row `70 = 4 × 17 + 2` on the words; 70 dot at "seventy", 68 dot labelled `4 × 17`; gap label moved to y=400.
2. done: variant-answer tiles sit left of their ladder rows (292 / 256+652 / 616) with grey arrows; ladder stays through L3-L4; "4" badge moved to x400,y240.
3. done: caption override "9, 5 or 1" (narration.json `captions`).
4. done: traps L7 reworded; grid starts at "only", (2,2) red at "two and two".
5. done: recap L1 + card "÷ 4 → check the ending", sign-off "Test a few house numbers both ways tonight. Until the next flip!" (SignOff "Until the next flip!").
6. done: new sol1-rule line 3 (ten, thirty, fifty, seventy, ninety) with 5 chips at y 400; later line indices shifted.
7. done: `= 6` now at "two" (offset 0).
Voice check all match, name_check ok, words.json rebuilt, meta chapters updated (new total 5:15), no text under 48 px.
