# Script review: 2026-12-24-maria-skips-one-angle
Blind solve (own code, before opening the files): 170 (D), 14 sides; variant 100. Agrees with correct_index, the script and the variant.

1. MUST sol1 L10: rules out only the next multiple, 2340; nothing about the ones after it. Fix: the line now adds that later multiples skip even more; verify.py checks it.
2. NICE intro: same pattern as the hook of the sibling 2026-12-24-two-obtuse-angles-left-out ("Can we still ..."). Fix: new hook "Maria added up the angles but missed one. How big is it?"

## Fixed
1. the line now adds that later multiples skip even more; verify.py checks it.
2. new hook "Maria added up the angles but missed one. How big is it?"
