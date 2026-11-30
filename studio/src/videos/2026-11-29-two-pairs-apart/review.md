# Review: 2026-11-29-two-pairs-apart (independent, Opus)

Verdict: **FIXES: 3 MUST + 5 NICE**. The math is right: 1/3 (D) and the variant 2/5. verify.py passes. I re-solved both blind.
Packaging passes. The intro is 6.2 s and the question card and choices are up at about 6.5 s. Chapters match timeline.json and each is at least 10 s.
The title is 52 characters. The thumb hook "Who Sits Where?" shares no word with the title, reads at 25% size and does not show the answer.
The description includes "(Level 5 of 5)" and `pinned_comment` is present.

Builder's open questions:
- **Pause cards**: try1 shows the full question, all 5 choices and the countdown, with no overlap. try2 shows the full six-chair question (the variant has no choices), which is correct.
- **Traps L1** ("uses only the first rule, and forgets the second one"): it is clear in context. The `asked` scene set the rule order (Ben/Ann first), Solution 1 kept it, and the screen names both rules: the solid chip "Ben ✕ next to Ann" plus 1/2, and the faded "Cal ✕ next to Dee" chip with "forgotten!". No change needed.
- **Thumb** (re-stilled now): OK. See NICE 8.

## MUST

1. **traps L3 (Choice A), Composition.tsx `Traps`, the `chance they DO touch` Label**: the text is centred at `x={CX + 270}`, so its left edge lands on the card's red border at x = 110 and the "c" is clipped/overlapping.
   Fix: keep the `↑` Label at `x={CX + 270}`. Change the text Label to `x={CX + 60} center={false}`, which left-aligns it under the equation.
2. **sol2-row L4, Composition.tsx `SolRow`**: the green counting digits "4 3 2 1" (from L3, above the boxes) stay on screen while the seat numbers "1 2 3 4" appear below the same boxes. Seat 1 then has a 4 over it and seat 4 has a 1, so a kid can misread which seat is which.
   Fix: give the `nums.map(...)` Labels `end={labelAt}` so they fade out as "Where can Ann and Ben sit apart?" starts. The 4×3×2×1 = 24 equation on the left stays.
3. **variant-answer L2, "Cal and Dee can take six different pairs of them"**: the 6 has no "where from". The five-seat case drew all 3 pairs, but here only a "6 pairs" chip appears.
   Fix, visual only, so no TTS change: from `wf(scene, 1, 'six')`, draw the 6 pairs among Ben's 4 empty seats (seats 1, 3, 4, 5 with Ben at 2) one after another, about 6 frames apart, as thin amber chords/arcs on `TF_H`:
   - 1–3, 1–4, 1–5, 3–4, 3–5, 4–5;
   - use `lines` for the chords and `arcs` for the touching neighbours 3–4 and 4–5;
   - the counter chip can stay.

   If you prefer it spoken, split the line instead. "Wherever Ben lands, four seats are left." becomes one line, and "Cal and Dee can take six pairs: four times three, over two." becomes another, with `4 \times 3 \div 2 = 6` shown at RX, y = 705.

## NICE

4. **sol2-count L1→L2 jump**: L2 says "So the pairs must take turns" right after the ends case fails, but it never says why the other two placements work.
   Fix: in L2's `Win`, briefly flash the sol2-row brackets for 1&3 and 2&4 in green with "✓". Or add a line: "Seats one and three, or two and four, leave Cal and Dee apart."
5. **sol2-row L2 end**: at the end of "…act like a row", the table and Eve have faded and only 4 bare boxes are left, with box 4 still sliding into box 3. Keep a grey "Eve" chip with a small label "touches both ends" left of the row, at about (1120, BOXY), until L3. This keeps the circle → row link visible.
6. **sol1-multiply L3 and variant-answer L6, confetti**: in both, the confetti covers the answer at the reveal: the green D chip in sol1, and the 2/5 Slot in the variant.
   Fix: move it off the answer. In `SolMul`, use `<Confetti x={1400} y={560} …/>`. In `VarAnswer`, use `<Confetti x={1450} y={300} …/>`.
7. **traps L2 (Choice C)**: the green 2/3 at `top: -185` almost touches the numerator of the struck 1/2 below it. Use `top: -200`.
8. **Thumb**: each name chip is wider than its seat circle, so grey ring arcs show above and below every chip and look like halos. In `Thumb`, pass `look={() => null}` to `Table`, so no seat circles are drawn and only the chips and the disc remain. Or shrink the chips' padding to `2px 14px`.

## Checked, no issue
- Every trap story is true as spoken.
  - E and C are bank choice_notes.
  - A is worded "what you'd get if" (½ × ⅓, where ⅓ is the touch chance from the 3 pairs).
  - B is worded "might come from".
  - Every wrong choice is explained.
- No answer leaks:
  - 1/3 appears only at "One over three!". The D chip turns green and the chime plays at the end of that line.
  - The variant's 2/5 appears only after "gives…". Its slot shows "?" until then.
  - The pause tables show seatings that don't satisfy the rules, so they hint nothing.
- Spoken numbers and the screen match line by line: 4 seats, 2 touch, 2/4 = 1/2; 3 pairs, 2/3; 4·3·2·1 = 24; brackets 1&3, 2&4, 1&4; 2·2·2 = 8; 8/24; 3/5; 4/6 = 2/3.
- The variant's two cases are correct: with Ben 2 seats away the touching pairs are 3–4 and 4–5; with Ben straight across they are 1–2 and 4–5.
- Layout:
  - every caption is at most 2 lines;
  - nothing sits below y ≈ 860 (the recap's amber card ends at about 830);
  - the maths is at least 48 px.
- The intro shuffle finishes (frame 150) before the cut (frame 186).

## Fixed
1. MUST 1 (traps A label): done, left-aligned at CX+60, arrow kept.
2. MUST 2 (green digits): done, digits fade at the seat-number line (`end={labelAt}`).
3. MUST 3 (six pairs): done, 6 amber chords/arcs drawn from "six" on the variant table.
4. NICE 4: done, green 1&3 / 2&4 brackets with check marks after the pairs fill the row.
5. NICE 5: done, grey Eve chip + "touches both ends" kept beside the row.
6. NICE 6: done, confetti moved off both answers.
7. NICE 7: done, top -200.
8. NICE 8: done, Thumb Table uses `look={() => null}`.
No narration change (words.json re-run only); no render.
