# Script review: 2026-12-24-digits-multiply-to-twelve

Blind answer 19 = choice D, agrees with the bank and the script. Variant recomputed: 11, agrees.

1. MUST sol2:6: "three times, three plus two: fifteen" is heard as 3 x 3 + 2 = 11. Fix: "Three ways plus two ways is five, for each of three boxes.".
2. NICE variant-answer:1: one-digit numbers are skipped without a word. Fix: add "One digit can't be twenty."; brief follows.
3. MUST verify.py: spoken tiles and sets were not checked. Fix: verify.py now reads the spoken lists back from the captions and compares them with the computed ones.

## Fixed
1. sol2:6: done.
2. variant-answer:1: done.
3. verify.py: done.
