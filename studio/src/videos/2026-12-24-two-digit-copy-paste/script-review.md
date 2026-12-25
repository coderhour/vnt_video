# Script review: two-digit-copy-paste

Blind solve (own code, before opening the script): 8 (C); variant 6. (The variant was solved separately, from its spoken wording.) Agrees with the bank, the script and the variant.

1. NICE sol2 L1: "share no factor" is not exactly true (1 is shared).
2. MUST 48 lines, over the 46 limit: cut the 2424 test and merge the last two lines of solution 2.
3. NICE sol2 L3: "so it's a multiple of four" sounds like a fact -> "the block must be".

## Fixed
- 1: "except one" added; verify.py checks the common factors and the 24 trap list.
- 2: both cuts made (46 lines); verify.py and brief follow.
- 3: reworded.
