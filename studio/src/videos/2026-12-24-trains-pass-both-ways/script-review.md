# Script review: 2026-12-24-trains-pass-both-ways

Blind answer agrees: 24 = D, variant 27. Every spoken number, rule and trap story checked by hand and code.

1. MUST verify.py, `hidden()`: the regex held literal backspace characters instead of `\b`, so the leak check could never fail. Fix: rewrite it and scan every line before each reveal.
2. NICE variant L4: no unit asked for, but the answer is in meters per second. Fix: "How fast is the faster train, in meters per second?"

## Fixed
1. verify.py: working leak check over all lines before both reveals; passes (no leak in the script).
2. narration.json: line changed as above.
