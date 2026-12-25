# Script review: 2026-12-24-grandpa-digits-flipped
Blind solve (own code) agrees with the bank, the script and the variant.

1. MUST sol1-swap: "nine times the gap" was concluded from the single example 52; add why it holds for every digit.
2. NICE sol1-check L2: 60 swapped is 06; say why the grandson is 6.
3. NICE intro: "he" could mean the grandson; say Grandpa.
4. NICE verify.py: variant-answer lines 1-3 and the trap clues were not checked.

## Fixed
1. New sol1-swap L5 (ten of it / one of it); the rule is now L6; brief updated.
2. Line and caption reworded; brief updated.
3. "How old is Grandpa?"
4. Asserts added.
