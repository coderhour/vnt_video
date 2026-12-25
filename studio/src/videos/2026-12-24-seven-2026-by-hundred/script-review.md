# Script review: 2026-12-24-seven-2026-by-hundred
Blind answer agrees with correct_index, the script and the variant.

1. MUST variant-answer L0: the list never says that 43 itself is the first spot, so "the third spot" of the spoken list 49, 07, 01 would be 1, not 7. Fix: "Forty-three is first." and the brief puts 43 in spot 1.
2. NICE sol2 L4: the rule about endings in 01 has no reason. Fix: tie it to keeping two digits.
3. NICE verify.py: nothing checked that each spoken "Choice X, number" is under its own letter. Fix: derive it from the choices.
4. NICE traps, the "one/two extra steps" line: "is what three would give" sounds like the number 3. Fix: "three extra steps".

## Fixed
1. variant-answer L0 starts "Forty-three is first."; brief.md draws it in spot 1; verify.py checks the spoken order.
2. sol2 L4 now gives the reason (keep two digits).
3. verify.py checks every trap letter against the choices.
4. traps line now says "three extra steps".
