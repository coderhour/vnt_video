# Review: 2026-12-24-five-flips-triple-run
Answer 1/2 (D), variant 19/32: verify.py passes; every on-screen number, label and choice letter matches. No parent leftovers, no early answer.
1. MUST variant-answer: "4 × 3 ÷2 = 6" is unevenly spaced and ends right beside the card's "2^6 = 64" row. Fix: even spacing, narrower blocks, a clear gap.
2. NICE question / try1: the choice fractions touch the chip edges. Fix: more padding.
3. NICE blocks:5-6: 16/32 sits on the card's bottom edge. Fix: move it up.
4. NICE asked:4: the P formula nearly fills its card. Fix: 56 px.
5. NICE traps:3: "Forgotten … 16 − 2 = 14" shows before it is spoken. Fix: cue it to "forgot".

## Fixed
1. `\div\;2`, blocks 76 px per unit, card at x 1396.
2. Chip padding 18 px.
3. Fraction row at y 402.
4. Formula at 56 px.
5. Cued to "forgot".
