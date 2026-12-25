# Script review: 2026-12-24-three-more-sides-wider

Blind answer agrees with the bank and the script; variant re-solved by separate code and agrees.

1. MUST sol1-table L5: "twelve and fifteen sides ... so P has" says the answer before its reveal line. Fix: "The next choice turns thirty degrees...".
2. MUST brief.md sol1-table: the row with 12 was shown on L5, before the reveal. Fix: "?" until L6.
3. NICE sol1-table L1: also says "twelve" before the reveal (as Q's count). Fix: "three more sides"; brief row shows 9 + 3.
4. NICE intro: "its corners open six degrees" can be heard as corners of 6 degrees. Fix: "each corner grows six degrees".
5. NICE brief.md Thumb: hook repeated the title word "Polygon". Fix: "Who Is P?".
6. NICE verify.py: one vacuous assert (sides - 0 > 1), the pass message came before the last asserts, reveal() did not check for leaks. Fix: all three, plus bank comparison.

## Fixed

1. Applied as written above.
2. Applied as written above.
3. Applied as written above.
4. Applied as written above.
5. Applied as written above.
6. Applied as written above.
