# Script review: 2026-12-24-six-red-four-blue

Blind answer 35 (own brute force) matches the bank, the script and verify.py. Variant 20 recomputed. Every spoken number, trap story, brief and meta checked.

1. MUST sol2:3: "With the glue on, any order works" is false: the bare blue placed before a glued blue touches it. Fix: say the bare blue has to be the last blue, then choose the four places.
2. MUST brief sol2: steps shift by one line; show why the bare blue is last.
3. NICE verify.py: assert that loose tile orders can break the rule and that the last-blue version never does.

## Fixed
1. sol2:3 replaced by two lines (sol2:3 and sol2:4).
2. brief sol2 steps renumbered and redrawn.
3. verify.py asserts added, reveal index moved to sol2:6.
