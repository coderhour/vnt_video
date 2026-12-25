# Script review: kai-six-flips
Blind answer (own brute force): 21/64, index 3, agrees with bank and script. Variant 24/32 = 3/4 agrees.

1. MUST traps 1: "13 for FIVE flips, but the question has six" never says why 13 is over 64 (stopping at five gives 13/32). Fix: say 64 is the total for SIX.
2. NICE verify.py: the variant's rule was only checked as a sum. Fix: check that each ending T / TH / THH sits after ANY shorter good list.
3. NICE brief trap A: name the six-flip total 64.

No leaks found; every other number, trap letter, gap count and caption checked.

## Fixed
1. traps 1 is now "Thirteen counts the good lists for FIVE flips. But sixty-four counts all the lists for SIX." + caption (same line in both six-flip videos).
2. Asserts added, verify.py passes.
3. Brief updated.
4. Variant changed (it repeated six-flips-heads-apart's): now five flips, never FOUR heads in a row, 29/32; verify.py, brief and description updated.
