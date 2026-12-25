# Script review: 2026-12-24-shaded-corner-pdce
Blind answer: 19, index 3 (agrees with the bank, script and verify.py). Variant re-coded: 11 (agrees).

1. MUST sol1-ratio1:0, sol1-ratio2:0: "share corner B, so they have the same height" is not a true rule; the bases must also lie on one line. Say so.
2. NICE sol1-ratio1:3, sol1-ratio2:2: "x is one half of APC, which is y plus eight" can be heard as x = y + 8. Split the sentence.
3. NICE traps:0: "separate pieces" doesn't say why 14 is wrong. Say those pieces aren't shaded.
4. NICE verify.py: DP : PA and EP : PB were checked through areas only; check the lengths.

## Fixed
1. Both lines now name the shared line (AD, BE).
2. Split: "And APC is y plus 8", "And BPC is x plus 6".
3. Reworded.
4. Length asserts added.
