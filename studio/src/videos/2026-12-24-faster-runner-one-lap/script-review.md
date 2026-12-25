# Script review: 2026-12-24-faster-runner-one-lap

Blind answer 5 (B): agrees with the bank, the script and verify.py. Variant recomputed: 9. Every spoken number and trap checked.

1. **MUST** intro: "Fifteen minutes one way, three the other" is unclear when heard without a picture. Fix: new hook: they meet often but pass rarely.
2. **MUST** traps L3: "a third of a lap in three" ends without a unit. Fix: "a third of that lap" (the shared lap of traps L1).
3. **NICE** verify.py: sol1-same was not checked, and no leak check. Fix: add both; before the reveal "five" is only "five laps" or "five times as long".

## Fixed

- 1. intro: done.
- 2. traps L3: done.
- 3. verify.py: done.

Left as is: "five laps" is spoken before "Five minutes!". It is another quantity and the solution needs it; the brief always labels it "laps".
