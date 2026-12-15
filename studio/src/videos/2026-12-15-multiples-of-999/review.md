# Review: 2026-12-15-multiples-of-999 (Opus, independent)

Verdict: FIXES 3 MUST + 7 NICE. Math is correct.

Math: re-solved blind. A+B+C must be 999/1998/2997 (0 is excluded because the number is positive), and each of those has digit sum 27.
Digit sum = 27 + 9 x carries, so no carries, so every column sums to 9: 55^3 = 166,375 (B). Variant 55^2 = 3025. verify.py: ALL OK, traps OK.
Trap stories check out: E = 999,999,999/999 = 1,001,001; D = E - 1; C = C(1001,2) = 500,500; 009+009+981 has digit sum 36; A = C(10,2)^3 = 45^3.
Packaging: title 57 chars, thumb "Under a Billion?" shares no word with the title, chapters 0:00/1:01/3:33/4:06/4:50/5:38 all at least 10 s,
"(Level 5 of 5)", pinned_comment present, 5:59 total, intro 7.0 s. Question card and choices appear at 7.3 s, before they are read:
this is accepted, because the "card + choices by ~8 s" rule wins. No leaks: 55, 166,375, the check mark on B and 3025 all appear on or after their lines.
Solver note on Solution 2: it shares Solution 1's whole route and only re-counts the 55. It is short (33 s) and gives a real second
counting method, so it is accepted as is.

## MUST
1. **intro L1 (hook)**: "Can you beat Clementine?" is the same shape as "Can you outsmart Bob?" (keep-flip-or-reroll). 22 hooks in
   hooks.txt open with "Can you". Clementine also has done nothing that a viewer could "beat". New line (12 words):
   "Clementine found one. How many multiples of 999 have digit sum 27?"
   Spoken: "Clementine found one. How many multiples of nine hundred ninety-nine have digit sum twenty-seven?"
   Keep the shimmer strip. Do NOT let it settle on a real example: 234 315 450 would hint that the columns add to 9.
   Re-check that the intro is at most 8 s and update the hooks.txt row.
2. **sol1-blocks L4**: kid jump. The screen shows `number = left × 1,000,000 + middle × 1000 + right` and the multipliers turning into ×1,
   but the voice never says it. It goes straight to "So the number is a multiple… exactly when…". Split L4 into two lines:
   - L4: "The number is left times a million, plus middle times a thousand, plus right." (shows the `number =` row)
   - L5: "Each of those leaves remainder one. So it's a multiple of nine hundred ninety-nine exactly when its blocks add up to a multiple too."
     (on this line: the multipliers fade to ×1, then the `left + middle + right` row and the "multiple of 999 too" pill)
   Caption map: "1,000,000" stays as the spoken "a million" (no digits needed). Move the existing ×1 cue from L4 to L5.
3. **recap L2**: "Every carry adds nine to the digit sum" contradicts sol1-carries L3 ("The digit sum drops by nine, every time"), and
   stated as a general rule it is false: a carry lowers the digit sum of the sum. New line: "When you add the blocks, each carry drops the digit
   sum by nine. No carries means each column adds to exactly nine." New red card text: "each carry: −9 when you add the blocks".

## NICE
4. **sol1-carries L2–L3 (near-twin wording)**: "five plus seven is twelve" and "a ten in one column … one in the next … drops by nine"
   nearly repeat 2026-12-15-times-eleven-no-carry sol1-carry ("five plus seven is twelve… A ten in one column became a one in the
   next. So the digit sum drops by nine."). Change L2 to "Look: eight plus six is fourteen. The digits had sum fourteen, but fourteen has
   digit sum five." On screen: `8 + 6 = 14`, "digit sum: 14", "14 has digit sum 5". Change L3 to "A carry swaps ten in one column for a one next door.
   That's nine gone, every time." In the L3 visual, set the ones box to 4 (from 14), not 0, so it continues the example.
5. **sol1-carries L1–L3 grid**: 120 / 305 / 241 = 666 is never spoken, and the "carry?" pill sits under a sum that has no carry. Make the
   grid cells blank (light tiles with no digits) and the sum row "? ? ?", or remove the grid and let the 8 + 6 example fill the scene.
6. **sol1-sums L1**: why the block sum can't be 0 is never said. New line: "The number is positive, and three blocks add to at most three times nine
   hundred ninety-nine." Change the row to `0 < left + middle + right ≤ 3 × 999`.
7. **sol2 L4**: why it is "over two" is never said. New line: "Eleven times ten, over two because the bars look alike, is fifty-five again!"
8. **sol1-blocks L4/L5 layout**: after the multipliers collapse to ×1, the row "same remainder as left × 1 … + middle × 1 … + right"
   leaves wide gaps (about 120–180 px) where 1,000,000 / 1000 used to be. Re-space the terms so the gaps close up (animate x with the fade).
9. **sol1-columns L2**: the third column's digits and its "9" only finish after the word "zero" (frame 280 of the line, still grey at
   the end of the line). Start the column-3 fill at the word "four" (line frame 262) so it lands while it is being spoken.
10. **traps L6**: the label "spots: 10 is one too few" reads awkwardly and fades in late. Change it to "10 spots: one too few" and show it at
   "instead of eleven".

## Fixed
1. MUST intro hook: done ("Clementine found one. How many multiples of nine hundred ninety-nine have digit sum twenty-seven?", intro 6.9 s, no "guess"; hooks.txt row appended with `>>`).
2. MUST sol1-blocks kid jump: done (L4 "left times a million…", L5 "Each of those leaves remainder one." and L6 the "multiple too" line, split in two to keep captions at 2 lines; ×1 fade moved to L5).
3. MUST recap carry rule: done (two lines, red card "each carry: −9 when you add the blocks"; meta description "each carry drops the digit sum by 9").
4. NICE carries L2-L3 rewording (no longer copies times-eleven-no-carry): done (8 + 6 = 14; ones box 14 -> 4).
5. NICE carries grid: done (blank tiles, "? ? ?" sums).
6. NICE sums L1 "positive": done (row `0 < left + middle + right ≤ 3 × 999`).
7. NICE sol2 "over two": done (line + on-screen "÷ 2: the two bars look alike").
8. NICE blocks row gaps: done (span widths animate with the ×1 fade).
9. NICE columns cues: done (cell cues re-keyed in reading order, column sums land on four/five/zero).
10. NICE traps L6 label: done ("10 spots: one too few" at "instead of").
Duration 6:13 (373.6 s); chapters re-copied into meta.json; voice check, name_check, words.json, meta json all pass; no mp4 render.
