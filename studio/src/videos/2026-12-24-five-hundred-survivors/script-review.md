# Script review: 2026-12-24-five-hundred-survivors
Blind answer 134 = choice D, agrees with bank and script. Variant coded from its wording: 58, agrees. All counts, traps and the 6 tail survivors recomputed.

1. NICE captions: "1 to 20. 6 of those" and "10: 50. 3 and 5" read like decimals (20.6, 50.3). Fix: write the second number as a word.
2. NICE caption: "From one to 30, 8 survive" mixes a word and digits. Fix: "From 1 to 30, eight survive".
3. NICE verify.py: the "last 20 / six survive" line was not matched to the script. Fix: assert it.

## Fixed
1. Two caption overrides added; spoken lines unchanged.
2. Caption override added.
3. Assert added.
