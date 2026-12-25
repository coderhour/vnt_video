# Script review: 2026-12-24-cars-slow-zone-gap

Blind answer agrees: 24 = E, variant 75. Every spoken number, rule and trap story checked by hand and code.

1. MUST verify.py, `hidden()`: the regex held literal backspace characters instead of `\b`, so the leak check could never fail. Fix: rewrite it and scan every line before each reveal.

## Fixed
1. verify.py: working leak check over all lines before both reveals; passes (no leak in the script).
