# Script review: 2026-12-24-max-more-twos-than-ones

Blind answer agrees with the bank, the script and verify.py; variant recomputed from its spoken wording: agrees.

1. MUST sol2 L3: "at least five" does not follow from the tie alone; nothing says why fewer twos fail. Fix: say it.
2. MUST sol1-cases L5: at the tie the ones are not ahead, so they cannot "stay ahead"; the caption "takes away a 2 and adds 2 ones" looks like arithmetic.
3. NICE sol2 L4: "two spots out of seven for the one-steps" comes without saying there are two ones.
4. NICE sums captioned half in words ("plus 2 plus one", "One plus 21").

## Fixed
- 1. "Fewer twos means even more ones." added; assert added.
- 2. "leaves fewer twos and more ones. So none of those count."
- 3. "Five twos leave two ones" added.
- 4. Captions overrides, all digits.
