# Review: 2026-12-01-last-digit-up-front

Math: checked blind and it's correct. 3(100L + F) = 4(10F + L) gives 296L = 37F, so F = 8L. F must have two digits, so L = 2…9:
162, 243, 324, 405, 486, 567, 648, 729, which is **8** (C). Variant: 4(1000L + F) = 7(10F + L) gives 3993L = 66F, then 121L = 2F,
so L is even. That gives 1212, 2424, 3636, 4848, which is **4**. `verify.py` passes. Every trap story is true as spoken (D matches the bank's choice_note; A/B/E are
worded "what you'd get if").
Packaging: OK. Intro 6.5 s; question card and choices are on screen by about 8.5 s. Title is 60 chars. Thumb hook "A Third Bigger?" shares no words with the
title and shows no answer. Chapters 0:00/0:53/2:32/3:25/4:06/4:31/5:30 match timeline.json, each ≥ 10 s. "(Level 5 of 5)" and pinned_comment are present.
Duration 5:51. Hook name "Arjun" is unique in hooks.txt. No answer leak: the 8 count and C ✓ arrive only on "Eight!", and the 4 count only on "Four numbers!".

## Fixes

1. **MUST: sol2 L1 + variant-answer L1–L5: the TTS rewording "L times …" reads backwards against the screen.**
   Solution 1 says "three hundred times L" / "two hundred ninety-six times L" (number first, the same order as `300L`, `296L`). Solution 2 and
   the variant answer switch to "L times eighty", "L times four thousand", "L times seven", "F times two". The KaTeX
   rows say `80L`, `4000L`, `7L`, `2F`, so the caption and the row read in opposite orders. variant-answer L2 even mixes both orders in one
   sentence ("L times 4000 plus 4 F equals 70 F plus L times 7"). Use the number-first form, which Solution 1 shows TTS handles:
   - sol2 L1: "Here's a faster view. F is eight times L, so the number is eighty times L, plus L, which is eighty-one times L."
   - variant-answer L1: "Now the front F has three digits. Old number: ten F plus L. New number: one thousand times L, plus F."
   - variant-answer L2: "Four times the new equals seven times the old: four thousand times L plus four F equals seventy F plus seven times L."
   - variant-answer L3: "That leaves three thousand nine hundred ninety-three times L equals sixty-six F."
   - variant-answer L4: "Divide both sides by thirty-three: one hundred twenty-one times L equals two F."
   - variant-answer L5: see item 2.
   Update the `wd(...)` word cues in Composition.tsx for these lines (e.g. sol2 `'eighty'`/`'eighty-one'` still match). Re-run `tts.py --check`.
   If one line mishears, reword only that line. Solution 1 already passes `--check` with two templates that keep the screen order:
   "<number> times L" ("three hundred times L") and "<number> F" ("ten F"). Use one of those before going back to "L times".

2. **MUST: variant-answer L5: the reason L must be even is missing.** "F is half of L times 121, so L must be even" skips
   that F is a whole number and 121 is odd ("half of L times 121" is also ambiguous to hear). Split into two lines:
   - L5a: "F is one hundred twenty-one times L, over two. And F has to be a whole number."
   - L5b: "One hundred twenty-one is odd, so the last digit L must be even: two, four, six or eight."
   On screen: keep `F = \dfrac{121L}{2}` on L5a and add a small grey note "121 is odd" (≥ 52 px, right of the fraction, about x 1400, y 150) on L5b's
   "odd". Then the "L must be even: 2 4 6 8" chips come in on L5b's numbers.

3. **MUST: traps L3 (choice E): the story leaves the kid at 9, not 8.** The card counts "0 … 9 → 10 values" and strikes only the 0.
   The voice says "But L can't be zero", and ten minus one is nine (choice D). The 1 chip also stays green right after trap D showed that L = 1 fails.
   New L3: "Choice E, ten: that's what you'd get if you let L run over all ten digits. But L can't be zero, and L equal to one fails too."
   On screen: strike/grey the 0 chip on "zero" (as now) and the 1 chip on "one" (`wd(scene, 2, 'one')`), and add a red "L = 1 fails" note under "L can't be 0"
   (≥ 52 px, about x 100, y 360 inside the card). The new line is about 125 chars, which wraps to 3 caption lines, so split it after "digits." into two narration lines.

4. **NICE: variant-answer L4: the ÷ 33 has no "where from".** A kid can't see that 3993 = 33 × 121. Add a line before L4:
   "Both sides share thirty-three. Three thousand nine hundred ninety-three is thirty-three times one hundred twenty-one."
   On screen, put the row `3993 = 33 \times 121` (and `66 = 33 \times 2` if you add "and sixty-six is thirty-three times two" as its own line)
   beside the `÷ 33` pill, at about x 700 on the same y.

5. **NICE: try1 pause card: stray 385 tiles.** The half-scale `Hop` (`cx={560} y={745}`) sits jammed under the C/D chips and looks
   misplaced. Either delete it from `Pause`, or move it under the question card on the left, centered on the card (`cx={340} y={760}`) and clear of the choice row.

6. **NICE: sol2 L3: "seed pair" shows only one member.** When 108 replaces 081 at x 100, y 670, the pair is gone. Keep both:
   `081 → 108` as one label (081 grey, 108 green) at x 100, y 670, and move "the seed pair" to x 480.

7. **NICE: recap L3 sign-off duplicates the batch's "house number" closers** (sofia-climbing-digits, halfway-digit-numbers,
   even-digit-sum-nine all use house numbers). New line: "Pick any three-digit number, hop its last digit to the front, and compare. Keep those digits moving!"
   (update the hooks.txt row's sign-off too).

8. **NICE: recap L1: the hop is still in mid-flight when the line ends.** The hop starts on "after", near the end, so the teal tile is still overlapping the first
   purple tile at the line's last frame, and the `Hop` ends at L2. Start it earlier (`hopAt={wd(scene, 0, 'before')}`) so it lands while the line is still playing.

## Fixed
1. done: number-first wording in sol2 L1 and variant-answer (all lines); word cues re-keyed from words.json.
2. done: variant-answer L5 split into two lines (whole number / 121 is odd), "121 is odd" note at x 1400 and the 2 4 6 8 chips on L5b.
3. done: traps E split into two lines; 1 chip struck on "one", red "L = 1 fails" note under "L can't be 0"; all later trap line indices shifted.
4. done: added "Both sides share thirty-three..." and "And sixty-six is thirty-three times two." lines with 3993 = 33 x 121 and 66 = 33 x 2 rows beside the / 33 pill.
5. done: removed the stray half-scale Hop from the try1 pause card.
6. done: 081 -> 108 kept together at x 100/290, "the seed pair" moved to x 560.
7. done: recap sign-off reworded ("Pick any three-digit number, move its last digit ..."; "hop" was misheard as "pop"); hooks.txt row and meta chapters updated.
8. done: recap hop now starts on "before" (arrow on "place").
