# Review: 2026-12-24-numbers-in-one-circle

Re-solved first: 30, 20, 12 in the circles; lenses 10, 6, 4; middle 2; alone 16 + 8 + 4 = 28 (E). Variant: 24 + 12 + 4 = 40. verify.py agrees.

1. MUST. sol1-fill, sol1-two, sol1-rest, variant-answer: the lens counts 10, 6, 4 (14, 6, 4) stood inside the exactly-two regions, where the true counts are 8, 4, 2 (the B trap shows those in the same spots). Fix: tags outside the circles, tied to the lens tip.
2. MUST. Same scenes: "multiples of 10 = 6" and "30, 60 = 2" are false equations. Fix: an arrow in place of "=".
3. MUST. Results on screen under 2 s: "60 ÷ 5 = 12" (1 s), "20 − 10 − 4 + 2 = 8", trap D's last row and sum, trap B's "8 + 4 + 2 = 14", "84 ÷ 7 = 12", the variant's middle "2" and "= 24" (1 s). "= 2" in sol1-fill L5 had only 2.2 s. Fix: hold rows into the next line or stack them; trap D spoken last.
4. MUST. Trap B, second line (1 to 30): the picture still showed the exactly-two regions. Fix: box "1 to 30" with 8, 4, 2 alone.
5. NICE. sol1-two L1: right half empty. Fix: the overlap rows stay up until "Start with thirty".
6. NICE. sol2 L2: the dashed frame reached the second block only as the line ended. Fix: it appears on block 1 at "Sort", slides at "and the pattern", and holds.
7. NICE. asked: the dots in the diagram had no number. Fix: 9, 6 and 7 are written on them.
8. NICE. Small diagram: "1 to 60" ran over the box edge. Pause 1: the countdown ring touched the caption. Fix: both moved.
9. Checked, nothing to fix: no line or caption names a circle's colour.

## Fixed
1. Lens counts are now tags outside the circles, main question and variant.
2. All "multiples of n" rows use an arrow.
3. Every listed result now stays about 2 s or longer; traps run A, C, B, D (same voice clips, verify.py line numbers moved with them).
4. Trap B's second line shows the 1 to 30 diagram; verify.py asserts both 8, 4, 2 sets.
5. The overlap rows carry over into sol1-two.
6. The dashed frame starts earlier and holds on block 2.
7. The dots carry 9, 6 and 7.
8. The box label is inside its box; the countdown is clear of the caption and the card.
