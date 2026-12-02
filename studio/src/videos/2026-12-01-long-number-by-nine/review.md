# Review: 2026-12-01-long-number-by-nine

Verdict: **FIXES 1 MUST + 6 NICE**. No math errors.

Math: I re-solved it without looking at the answer: 1 + … + 2026 = 1013 × 2027. 1013 leaves 5 and 2027 leaves 2, so the product leaves 10, which leaves **1** (B). `verify.py` passes (answer 1, variant 6, 6997 digits).
Variant: 1275 has digit sum 15, which leaves 6. All 4 trap stories are true as spoken: 2027 alone gives 2; 5 + 2 = 7; 1 + … + 2025 = 2025 × 1013 leaves 0; 6997 has digit sum 31, which leaves 4.
Packaging: the question card and choices are up at 7.6 s, and the intro is 6.5 s. The title is 57 characters, puts the hook first and gives no answer. The thumb hook ("Too Long to Divide?") shares no word with the title. All 7 chapters are at least 10 s, the description ends "(Level 5 of 5)", the pinned comment is there and the video runs 5:43.
Answer leaks checked: none. The B ✓ appears only on sol1-blocks L5, the empty slot holds until "one", and the variant's 6 appears only on variant-answer L5. The asked-scene dots show 4 loose, not 1. There is no figure, so the off-scale check doesn't apply.

## Fixes

1. **MUST: sol2 L3, "where from" is missing for 1013 pairs.** The line says "That's one thousand thirteen pairs", but nothing says why there are 1013.
   New line: "Two thousand twenty-six numbers make one thousand thirteen pairs, so the sum is one thousand thirteen times two thousand twenty-seven."
   Caption override: "2026 numbers make 1013 pairs, so the sum is 1013 times 2027."
   On screen: change the "1013 pairs" row (sol2, x≈310) to `2026 ÷ 2 = 1013` + "pairs". Fade in `2026 ÷ 2` on the first "twenty-six" and `= 1013 pairs` on the first "thirteen".
   After the change, re-run `tts.py --check` and `name_check.py`, and re-copy the chapter times into meta.json.

2. **NICE: sol1-blocks L3, the block slide doesn't show the 225.** The highlight box slides from row 1 to row 2, then into empty space at y=406, where it crosses the row-2 digits (10–18 look struck through for most of the line). Nothing on screen counts the blocks.
   Fix: stop the slide at R2Y (drop the third keyframe `406`, i.e. `[R1Y, R1Y, R2Y, R2Y]`). Then add a chip "× 225" (GRN, size 52) at x≈485, y≈470, next to the ⋮, starting at `w(2,'twenty-five',2)`.

3. **NICE: answer confetti covers working rows.** In sol1-blocks L5 the confetti at (1695, 780) sprays over `2 + 0 + 2 + 6 = 10` (y 620–720). In variant-answer L5 it covers the "remainder 6" pill and `… = 15`.
   Fix: move the sol1-blocks confetti to x≈1760, y≈860 (below the slot). Move the variant-answer confetti to the right of the `15 − 9 = 6` slot (x≈1600, y≈640).

4. **NICE: the tape header ends mid-number.** The header reads `123456789101112131415161…`: the last "1" is the first digit of 17, so the string seems to show a number "161".
   Fix: in the tape component, set `win = 23` (ends at …1516, then "…").

5. **NICE: thumb tints are out of step.** Row 3 (`'415161718'`) starts with the 4 of 14, so the alternating tints pair "41", "51", "61" instead of 15, 16, 17. That breaks the "numbers inside the string" idea.
   Fix: `ROWS = ['123456789', '1011121314', '1516171819']` (each row starts on a number boundary; cells past the edge are clipped anyway), with `tint = (ri === 0 ? i : Math.floor(i / 2)) % 2 === 0` (drop the running `g`).

6. **NICE: sol1-rule L4, "Hundreds and thousands work the same way" has no reason.** 2026 needs the thousands case.
   Suggested line: "So twenty-three leaves two plus three, five. A thousand is nine hundred ninety-nine plus one, so bigger places work the same way."
   Show `1000 = 999 + 1` in place of the grey "hundreds, thousands: same" note (y≈790, size 52), on "thousand".

7. **NICE: sol2 L7, the "when to use it" rule is vague.** "When the list doesn't end just past a full block of nine" doesn't say why pairing would help.
   Clearer line: "When would you pick this one? When the list ends far from a full block, with lots of leftovers to add."
   Pill text: "lots of leftovers past the last full block".

## Fixed
1. done: sol2 L3 reworded, `2026 ÷ 2 = 1013 pairs` row keyed to words, caption override added.
2. done: slide stops at R2Y; "× 225" chip added.
3. done: both confetti moved off the working rows.
4. done: tape win = 23.
5. done: thumb rows and tints fixed.
6. done: sol1-rule L4 reworded; `1000 = 999 + 1` on "thousand".
7. done: sol2 L7 reworded; pill text changed.
Also: moved the sol2 L3 rows up 15-25 px (clear of the caption); chapters re-copied into meta.json (+5 s from sol2 on); words.json regenerated.
