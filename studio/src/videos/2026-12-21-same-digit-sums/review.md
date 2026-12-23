# Review: 2026-12-21-same-digit-sums

Verdict: **FIXES 4 MUST + 7 NICE**. Math is right: I solved it blind and got 24. No-carry gives 1 + 3 + 5 + 7 = 16. With a
carry the only sum is 1111 (ends 11, middle 0), which gives 8 more. Variant: 1332 needs ends 12, middle 6, so 7 numbers.
`verify.py` passes ("answer 24 (choice D), variant 7"). Every trap story is true as spoken.
Packaging passes:
- Intro is 7.1 s. The question card and choices are on screen at 7.1 s.
- Title is 53 chars, hook first, ends "| AMC 8 Number Theory". It has no answer and shares no word with the thumb hook.
- Hook name (Tyler) and wording are unique in hooks.txt.
- Chapters are 0:00 / 0:53 / 2:53 / 3:47 / 4:18 / 5:10, each ≥ 10 s (Recap is 12.7 s). Description ends with "(Level 5 of 5)".
- `pinned_comment` is present and the duration is 5:23.

Answer checks:
- There is no early 24, ✓ or 16, and 24, 16 and 7 each stay on screen ≥ 3 s.
- The digits are never called A, B or C.
- The thumb reads at phone size (checked at 320 px) and shows no answer.

## Fix list

1. **MUST: sol2 L4, a skipped step and an unspoken row (builder note).** Two problems:
   - The row "20 × middle = 111k − 101k" appears while the voice only says "twenty times the middle equals ten times the
     repeated digit". The 111k / 101k are never said.
   - The step it needs, "the ends' total is k", is an unspoken row that comes AFTER it. Its reason, "(the hundreds digit)",
     is not what makes it true. The real reason is the 333 argument: the sum ends in the ends' total's last digit, and
     k + 10 is far too big.

   Fix: split L4 into two spoken lines and re-TTS them:
   - L4a: "For any of these targets, the ends add up to the repeated digit itself."
   - L4b: "So twenty times the middle equals ten times that digit."

   On screen:
   - Show the "ends' total = k" row FIRST (y 270), on "repeated digit" in L4a, with the "k = the repeated digit" label
     under it (y 360). Drop "(the hundreds digit)".
   - Then show "20 × middle = 10k" on "ten" in L4b (y 455).
   - Delete the "111k − 101k" row, or keep it only if you add "one hundred eleven times it, minus one hundred one times it"
     to the voice.
   - Shift the L5 rows to y 560 / 650.

2. **MUST: copied wording from near-twin `2026-11-30-carry-or-no-carry`.** Three sol1-carry lines are near-verbatim:
   - L1 "…only the tens column carries… the hundreds digit gains one, so the outside digits differ" is close to the twin's
     "only the tens column carries. The hundreds digit gains one, so the ends don't match."
   - L2 "…ones column must carry… add to ten or more, and the sum has four digits" is close to "…the ones column carries.
     The outer total is ten or more, and the sum has four digits."
   - L6 "two and nine, up to nine and two. Eight numbers" is close to "Eleven splits as two and nine, up to nine and two.
     That's eight more numbers."

   Reword, re-TTS, and update the `wf()` cue words in `Carry`:
   - L1: "What if just the middle column spills over? The front digit grows by one, but the back one doesn't."
     Cues: 'carries' → 'spills', 'hundreds' → 'front', 'gains' → 'grows', 'differ' → 'doesn't', 'outside' → 'back'.
     Also rename the labels "hundreds" / "ones" to "front" / "back", or keep them and say "front digit" in the voice.
   - L2: "So the ones column has to spill over. The ends reach ten or more, and the sum grows a fourth digit."
     Cues: 'add' → 'reach', 'four' → 'fourth'. The "4 digits" chip still fits.
   - L6: "So the middle is zero. The ends make eleven: from two hundred nine to nine hundred two, eight numbers."
     Cues:
     - n0 = 'two hundred nine' (nth 0); n7 = 'nine hundred two'.
     - The "209 + 902 = 1111" row starts on 'nine hundred two'. The 209 boost goes on the first 'two'.
     - "ends' total 11" goes on 'eleven' and "8 numbers" on 'eight'.
     - Caption override: "So the middle is 0. The ends make 11: from 209 to 902, 8 numbers."

   The 1111 case and both routes are forced by the math. These three lines are the ones a viewer of both videos would hear
   as a template. Visuals are distinct (tiles and staircase vs the twin's plain column addition), so they are fine.
   `plus-reverse-99` has no copied lines or visuals.

3. **MUST: sol1-nocarry L7, counts with no "where from".** "Middle digit three gives five ways, and middle digit four
   gives seven ways" never says that the ends must add to 6 and 8. The L6 row did say "ends adding to 4" for the 3.
   - Reword L7 to: "Middle three needs ends adding to six: five ways. Middle four, ends adding to eight: seven ways."
   - On screen, add `ends' total 6` / `ends' total 8` labels in green after the "middle 3" / "middle 4" chips, like the
     middle-2 row. Use x PX+300, size 52, on 'six' / 'eight'.
   - Move "5 numbers" / "7 numbers" to x PX+620 on 'five' / 'seven'. These rows now reach about x 1560, so move the
     L8 block out of their way: `1 + 3 + 5 + 7` to (1500, 380) and `= 16` to (1500, 470). Nothing else sits right of
     x 1460 in those rows.
   - Caption override: "Middle 3 needs ends adding to 6: 5 ways. Middle 4, ends adding to 8: 7 ways."

4. **MUST: sol1-nocarry L4, the staircase digit "1" is clipped.** The 1-step is 70 px tall with a 60 px digit, 6 px
   border and padding, so the "1" sits on and through the bottom border (see the L4 still).
   - Fix: `bh = n * 90`. The tallest step then has its top at 835 − 270 = 565, clear of the L3 row at 470, and the
     number line is off by L4.
   - Use `alignItems: 'center'`, and move the "same step each time" label to y 600.

5. **NICE: sol1-carry L3, "Our sums never reach two thousand" has no reason.** Reword: "Even nine ninety-nine plus itself
   stays under two thousand. The only matching four-digit sum is one thousand one hundred eleven." Check the caption stays
   ≤ 2 lines (≤ ~100 chars). If not, keep the first sentence as is and add a small "999 + 999 = 1998" row at
   (PX, 260), size 56, on 'two thousand'.

6. **NICE: sol1-nocarry, middle digit 0 is never ruled out.** The table starts at "middle 1" and nothing says why
   middle 0 is missing (its ends would add to 0). Change L5's end to "…So the middle digit is one to four." On screen,
   change `middle ≤ 4` to `1 \le \text{middle} \le 4`, with the 1 on 'one'.

7. **NICE: sol2 L2–L3, numbers shown but not said.** "20 × (middle) ends in 0" (L2) and "101 × 3 = 303" (L3) show the 20,
   0 and 101 while the voice says only "must end in three" and "three hundred three". Either cut the rows to what is
   spoken, or reword:
   - L2: "Try three hundred thirty-three. Twenty times the middle ends in zero, so the total of the ends must end in
     three, and thirteen is far too big." If that wraps to 3 lines, split it at "zero."
   - L3: "So it's three: one hundred one times three is three hundred three, with thirty left over…"

8. **NICE: sol2 L6, the struck "111" target pill can be confused with the number 111.** 111 is one of the 24 answers
   (111 + 111 = 222). Add a muted label "target sums" (size 48) above the grid at (100, 230). It is a word label, so no
   number is added.

9. **NICE: Thumb, a stray ghost "+".** The grey "+" is at `left: 296`, about 116 px left of the ghost tiles at x 412, so
   it reads as "123 + 321 = 444 + ???". Move it to `left: 350`.
   - Optional: the 4-tile ghost sum hints that a four-digit sum exists (the trap-A case). It is not the answer, so it is
     your call. A 3-tile ghost sum (R(1)..R(3)) hides it.

10. **NICE: sol1-columns L2, the column labels are off-centre.** The left "ends' total" label straddles the hundreds and
    tens columns, and the X arrows run through the violet middle tiles under the violet outline. Centre each "ends' total"
    label under its own column, with the left label's centre at the hundreds column's centre x. Fade the mirror arrows out
    at L2 start so the three column outlines read cleanly.

11. **NICE: trap B card.** The card says "(2, 9) counted as one pair" with no context. Add "in the 1111 case" after it
    (size 48, red) so it is clear the merge is only in the carry case. That is what "16 plus 4" says.

Checked and fine:
- asked: 112 + 211 = 323 is right, and the example chips 444/555 are labelled only "all digits equal".
- try1 and try2 keep the question card visible. The try2 card shows only the variant, with no choices.
- Variant L1: 2 → max 382 < 400 is true.
- No text below 48 px. Nothing on the stage below y 860; the lowest is the 209 + 902 = 1111 row at about 830.
- No caption is over 2 lines.
- The red speck under the "7" badge in variant-answer L5 is confetti, not a stray shape.

## Fixed
1. done: sol2 L4 split into two spoken lines (ends' total = k, then 20 x middle = 10k); 111k-101k row dropped; L5 rows shifted.
2. done: carry L1, L2, L6 reworded (front/back labels, spills, 209 to 902); cues updated.
3. done: nocarry L7 reworded, ends' total 6 / 8 labels, counts at PX+650, sum row moved to one line at y 770 (the x 1500 block collided with "3 numbers").
4. done: staircase bh = 90, centred digits, label y 600.
5. done: carry L3 reworded + 999 + 999 = 1998 row.
6. done: L5 "one to four", 1 <= middle <= 4.
7. done: sol2 L2 and L3 reworded and split (more lines), rows now spoken.
8. done: "target sums" label.
9. done: thumb "+" at left 350; ghost sum now 3 tiles (hides the four-digit hint).
10. done: column labels centred under their columns; mirror arrows fade at L2.
11. done: "in the 1111 case" added on trap B (chip and labels nudged up).
Voice: all lines match, name_check ok, words.json regenerated, meta description chapters updated. No mp4 render.
