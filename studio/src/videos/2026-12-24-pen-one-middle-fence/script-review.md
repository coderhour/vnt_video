# Script review: 2026-12-24-pen-one-middle-fence
Blind solve (own code): 416 with W = 16, L = 26; agrees with the bank and the script. Variant (70 m) from its spoken wording: 204, W = 12.

1. MUST variant-answer:2 says 3W is a multiple of six with no reason for the new total (it needs W even). Fix: say W is even again.
2. NICE verify.py did not check that every W is even for 70 m.

## Fixed
1. Line reworded, caption override updated.
2. Assert added.
