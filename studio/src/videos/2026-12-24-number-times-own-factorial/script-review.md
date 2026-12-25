# Script review: 2026-12-24-number-times-own-factorial

Blind answer agrees with the bank, the script and the coded variant.

1. MUST — sol1-why L2: "now we have six, minus one" is heard as 6 − 1. Fix: say "six of them", and name what is added (five more 5!s).
2. MUST — brief Thumb: hook "Fold It Up?" hints at the cancelling method. Fix: hook "Nine Big Products".
3. NICE — variant-answer L2: "The four factorials cancel" is heard as a count of four. Fix: "Four factorial cancels".
4. NICE — traps L5: no reason why the other terms are even. Fix: "each factorial has a two inside".
5. NICE — verify.py: leak assert only matched one phrase; choice letters not read from the lines. Fix: parse both from narration.

## Fixed
- 1. sol1-why L2: say "six of them", and name what is added (five more 5!s).
- 2. brief Thumb: hook "Nine Big Products".
- 3. variant-answer L2: "Four factorial cancels".
- 4. traps L5: "each factorial has a two inside".
- 5. verify.py: parse both from narration.
- lint.py and verify.py: OK
