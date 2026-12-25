# Script review: 2026-12-24-twos-threes-powers-by-five
Blind answer 30 = choice D, agrees with bank and script. Variant coded from its wording: 25, agrees. Loops, sums, the -2 argument for every n from 1 to 60 and all traps recomputed.

1. MUST asked L2: "ends in zero or five. So we only need last digits" names the method before the pause. Fix: move it to the start of sol1-loops.
2. MUST sol2 L6: "It has no five in it" sounds like a claim about digits, and is false that way (512 is reached at n = 8). Fix: "Five never divides a power of two".
3. NICE sol2 L3: "one negative has no partner" comes before anyone said that negatives pair up. Fix: say "Negatives cancel in pairs" first.

## Fixed
1. Line moved and split; brief (asked, sol1-loops, not-before list) updated; verify.py asserts "last digit" is not heard before the pause.
2. Line rewritten; brief wording updated.
3. Line rewritten.
