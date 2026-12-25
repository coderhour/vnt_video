# Script review: 2026-12-24-boxes-riding-belt

Blind answer agrees: 5 = A, variant 8. Every spoken number, rule and trap story checked by hand and code.

1. MUST verify.py, `hidden()`: the regex held literal backspace characters instead of `\b`, so the leak check could never fail. Fix: rewrite it and scan every line before each reveal.
2. MUST variant-answer L3: voice "Zero is one box" sounds wrong without the picture, and its caption said something else ("The spot at 0 is one box"). Fix: say what the caption shows.

## Fixed
1. verify.py: working leak check over all lines before both reveals; passes (no leak in the script).
2. narration.json: line changed as above.
