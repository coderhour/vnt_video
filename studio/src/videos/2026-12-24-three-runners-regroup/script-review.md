# Script review: 2026-12-24-three-runners-regroup

Blind answer agrees: 600 = E, variant 240 (halfway round, 720 m = 1 1/2 laps). Every spoken number, rule and trap story checked by hand and code.

1. MUST verify.py, `hidden()`: the regex held literal backspace characters instead of `\b`, so the leak check could never fail. Fix: rewrite it and scan every line before each reveal.

## Fixed
1. verify.py: working leak check over all lines before both reveals; passes (no leak in the script).
