# Review: 2026-12-21-seventy-digit-sum

Verdict: **FIXES 2 MUST + 8 NICE** (no math error).

Math: re-solved blind. Powers of 3 mod 7: 3, 2, 6, 4, 5, 1; powers of 5: 5, 4, 6, 2, 3, 1; 100 = 16·6 + 4, so 4 + 2 = 6 (E).
Variant: 2 mod 9: 2, 4, 8, 7, 5, 1 and 5: 5, 7, 8, 4, 2, 1. Spot 4 is 7 + 4 = 11, which leaves 2. `verify.py` passes. 3^100 + 5^100 has 70 digits and the ribbon digits are correct.
Every trap story is true as spoken: C = 3^100 alone → 4, B = 5^100 alone → 2, A = 8^100 → 1, D = third spots 6 + 6 = 12 → 5.
No answer leaks: E turns green only on "Six!", `4 + 2 = ?` is shown before it, and the variant shows `11 − 9 = ?` before "Two!".
Timing: every "late" item on the 0.93 line stills (asked 6, ÷ 7 tag, fives bead 4, "7" pill, "35 + 1", the "= 6" row, variant "9?",
twos bead 6) was re-checked 12 frames after its spoken word, and all of them are on screen then. They land on the word, not
before it. Question card and choices are up by 8 s, the intro is 6.3 s, the chapters are all ≥ 10 s and the length is 5:25.
Thumb: readable at 320 px, with no answer.

## Fixes

1. **MUST, sol2 L7 (kid jump: 5^99 never computed).** The line starts from "six times five" with no reason why 5^99 leaves 6.
   The only "leaves 6" pill on screen belongs to 3^99. Split L7 into two lines:
   - L7a: "Five to the ninety-ninth is thirty-three cubes too, so it also leaves six."
     On screen: a violet row `5^{99} = 125 \times 125 \times \cdots \times 125` (56 px) in the empty right half
     (x 1000, y 120 full-frame, level with the `3^{99}` row), "33 of them" brace under it, and its own violet "leaves 6" pill
     at x 1000, y 240. The `6 × 5 = 30` row then reads as "that 6, times 5".
   - L7b: "Six times five is thirty, which leaves two. Four plus two, six again!" (the existing rows `6 × 5 = 30`, "leaves 2",
     `4 + 2 = 6`, retimed to L7b).
2. **MUST, sol2 L3 (kid jump: where the 6 comes from).** L1–L2 show 27 and 125 as "one short". Then L3 suddenly multiplies
   6 × 6, and "27 leaves 6" is never said. Reword L3 to:
   "Six is one short too. Two one-short numbers multiply to one over: six times six is thirty-six."
   Caption with digits ≈ 90 chars, 2 lines. Keep the `6 × 6 = 36` row and the "35 + 1" number line. Add a small orange label
   "6 = 7 − 1" (52 px) left of the 6×6 number line at the start of the line. The "one over thirty-five" wording now lives only on
   screen ("35 + 1"). If you want it spoken, keep the old tail and make it a separate line.
3. NICE, sol2 L5: "thirty-three cubes" has no "where from". Add the row `99 = 3 \times 33` (56 px) right of "33 of them"
   (x ≈ 640, y ≈ 175 of the tile → full-frame x 1280, y 350) on the word "thirty-three", or say
   "Ninety-nine is thirty-three threes, so three to the ninety-ninth is thirty-three cubes."
4. NICE, sol1-laps L1: the row order is upside down from the speech. `100 = 96 + 4 steps left` sits ABOVE `16 × 6 = 96`, but
   "sixteen laps make ninety-six" is said first. Swap their y (`16 × 6 = 96` at y 200, `100 = 96 + 4 steps left` at y 285 in
   the two `EqSplit` calls, Composition.tsx ~L416–417).
5. NICE, sol1-laps L7→L8 (stray shapes): the `Confetti` at (1560, 640) still drifts over the `5^4 = 625` / `625 = 623 + 2`
   rows and the caption during L8 (frame 4520). Move it to x 1800, y 420 (right of the `= 6`, clear of the rows) or end it
   ≤ 20 frames after "E". The same applies to the variant-answer confetti at (1700, 640): move it to x 1820, y 640, clear of the
   "remainder 2" badge.
6. NICE, traps L1 / A card: "Eight to the hundredth leaves one" has no reason given. Reword L3 to "Choice A, one, is what you'd get if you
   added the bases first. Eight leaves one, so every power of eight does." Add a row `8 → leaves 1` on the A card above
   `8^{100}` leaves 1.
7. NICE, copied wording within the batch (ninety-nine-products). sol2 L1 "Here's a faster way." is word for word the same as
   ninety-nine-products sol2 L1, and recap L1 "The big idea: remainders of powers go in laps." echoes its "The big idea:
   remainders can repeat in blocks." Change them to: sol2 L1 "Now a shortcut that skips the strips. Three cubed is
   twenty-seven: twenty-eight minus one." and recap L1 "Remember this: remainders of powers run in laps."
   Title: all three remainder videos in this batch use `<expression> …: Remainder? | AMC 8 Number Theory`
   (fifth-powers-eleven, ninety-nine-products and this one), which reads as template content. Use option 4 from brief.md:
   `Two Giant Powers, One Small Leftover | AMC 8 Remainders` (55 chars). The thumb "70 Digits Long!" shares no word with it.
   The query test still passes through description line 1 ("3^100 + 5^100 … divided by 7"). (The `81 = 77 + 4` row also
   appears in the near-twin power-tower-mod-7 variant, but it is the forced check of 3^4, so keep it.)
8. NICE, variant L2 / variant card: there is a wide gap between `2^{100}` and `+ 5^{100}`, and the card wraps "is divided by 9?"
   onto line 2 at a different text size from the KaTeX. Render the expression as one `Tex` (`2^{100} + 5^{100}`) like the
   question card, and widen the card to 1500 px (x 210) so it wraps after "+ 5^{100} is".
9. NICE, try1: the prompt card is narrowed and wraps to "…is divided / by 7?". Widen it to fit one line (it fits at 900 px in
   the question scene), or move the countdown ring right (x ≥ 1560) so the card can keep its width.
10. NICE, sol1-laps L8 hold: "6 < 7 ✓ already a remainder" stays only 1.93 s after "dividing". Raise sol1-laps `hold` 0.5 → 0.7
    so it reaches 2 s. (sol1-three's "3^6 leaves 1" tag: 1.9 s, add 0.1 s to its hold too.)

Not issues: the 46 px ribbon is the intro's decoration, as brief.md allows. The thumb ribbon is faint and the hook reads at
phone size. The hook and the name Abby are unique in hooks.txt.

## Fixed
1. done: sol2 split into L7a (5^99 row, brace, violet "leaves 6") and L7b (6 x 5, leaves 2, 4 + 2 = 6).
2. done: sol2 L3 reworded, "6 = 7 - 1" label added; "35 + 1" now keyed to "thirty-six".
3. done: `99 = 3 x 33` row on "thirty-three" (ends when 5^99 starts).
4. done: laps L1 rows swapped (16 x 6 = 96 above).
5. done: both Confetti moved (1800,420 and 1820,640).
6. done: traps L3 reworded, `8 -> leaves 1` row added to the A card (layout tightened).
7. done: sol2 L1, recap L1 and the title (Two Giant Powers, One Small Leftover | AMC 8 Remainders; hooks.txt row appended; narration.json + meta.json).
8. done: variant card is one Tex, width 1500, wraps after "is".
9. done: try1 prompt card widened to 1560.
10. done: holds raised (sol1-laps 0.7, sol1-three 0.6).
Chapter times in meta.json description updated (3:39, 4:16, 4:33, 5:08); length 5:30; verify.py passes.
