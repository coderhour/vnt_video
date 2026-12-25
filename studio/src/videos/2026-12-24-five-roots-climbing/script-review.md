# Script review: 2026-12-24-five-roots-climbing
Blind solve: c = fourth root of 5 (C), variant cube root of 6; agrees with the bank and the script. All other lines, traps, brief numbers and meta checked: fine.

1. MUST, asked L1 (before the pause): the one root explained was the fourth root of five, the answer. Fix: explain the fifth root of six.
2. MUST, sol1-ab L3: "Two and three both go into six" did not say where 2 and 3 come from (they are also the numbers under the roots). Fix: they are the copies each root needs.
3. NICE, verify.py: nothing stopped the answer from being singled out before the reveal.

## Fixed
1. Line, caption, brief and verify changed.
2. Line and caption changed.
3. before() now rejects the answer from `asked` to the reveal.
