# Script review: 2026-12-24-sevens-digit-sum-seven

Blind answer 6 = choice D, agrees with the bank and the script. Variant recomputed: 5, agrees.

1. NICE sol2:5: "can't go past fourteen, because the digits only add to seven" is a jump. Fix: say the top case: all seven in the tens place, 2 x 7 = 14 (sol2:6 then points back to it).
2. MUST sol2:7: the list 700, 511, 322, 133 gives no reason to stop at three tens. Fix: add "Four tens is too much." (2 x 4 = 8 > 7); brief follows.
3. MUST verify.py: typed lists, the spoken jump list was not checked. Fix: verify.py now reads the spoken lists back from the captions and compares them with the computed ones.

## Fixed
1. sol2:5: done.
2. sol2:7: done.
3. verify.py: done.
