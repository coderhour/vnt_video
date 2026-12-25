# Script review: 2026-12-24-three-2025-by-eleven
Blind answer agrees with correct_index, the script and the variant.

1. NICE sol1-rounds L0: "all leave one" gives the answer four lines before its reveal. Fix: "all end a round".
2. NICE verify.py: nothing checked that each spoken "Choice X, number" is under its own letter. Fix: derive it from the choices.
3. NICE traps, the "one/two extra steps" line: "is what three would give" sounds like the number 3. Fix: "three extra steps".

## Fixed
1. sol1-rounds L0 now ends "all end a round".
2. verify.py checks every trap letter against the choices.
3. traps line now says "three extra steps".
