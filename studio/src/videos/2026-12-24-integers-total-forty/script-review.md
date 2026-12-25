# Script review: 2026-12-24-integers-total-forty
Blind solve (own code): 80 (E), agrees with the bank and the script. Variant recomputed from its spoken wording: 60, agrees.

1. MUST variant-answer L5: "It's our first puzzle with every sign flipped" is untrue: the first puzzle totals 40, the flipped variant totals 30. Fix: say the flipped total is thirty.
2. MUST brief Thumb: hook "Add More, Stay 40?" with tiles 6 to 10 gives away the method and rules out choice A. Fix: neutral hook, "?" tiles.
3. NICE brief question L4: highlights words about zero, which this prompt doesn't have (parent leftover). Fix: "(negative numbers allowed)".
4. NICE verify.py: no check of the variant's limits. Fix: assert every list with total -30 stays in -30..29.

## Fixed
1. Variant-answer L5 reworded; brief scene note matches.
2. Thumb hook is "Forty, But How Many?" with blank tiles.
3. Brief question L4 corrected.
4. verify.py checks the variant's range and the spoken flipped total.
