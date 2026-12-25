# Script review: 2026-12-24-three-45-by-eleven
Blind answer agrees with correct_index, the script and the variant.

1. NICE sol1-hunt L0: "just above" is fuzzy (27 is also above 22), so "Not quite!" has no clear reason. Fix: "one more than a multiple of eleven".
2. NICE brief Thumb: "Got 22 Digits?" doesn't say what is asked. Fix: "22 Digits by Hand?".
3. NICE verify.py: nothing checked that each spoken "Choice X, number" is under its own letter. Fix: derive it from the choices.

## Fixed
1. sol1-hunt L0 now says "one more than a multiple of eleven".
2. Thumb hook changed in brief.md.
3. verify.py checks every trap letter against the choices.
