# Script review: 2026-12-24-sum-of-other-two

Blind answer agrees: 9 = B (start 2, 5, 9), variant 13. Every spoken number, rule and trap story checked by hand and code.

1. MUST verify.py, `hidden()`: the regex held literal backspace characters instead of `\b`, so the leak check could never fail. Fix: rewrite it and scan every line before each reveal.
2. MUST sol1-total L5: "So take it away from the old total": "it" could be the old number or the new one. Fix: "So take the new number away from the old total, and the old number comes back."

## Fixed
1. verify.py: working leak check over all lines before both reveals; passes (no leak in the script).
2. narration.json: line changed as above.
