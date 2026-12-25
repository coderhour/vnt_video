# Script review: 2026-12-24-double-sides-lose-fifteen

Blind answer agrees with the bank and the script; variant re-solved by separate code and agrees.

1. MUST intro L1: "Double a polygon's sides, and every outside angle loses 15" is untrue as a general rule. Fix: "this regular polygon's sides".
2. MUST meta.json description: same false general claim. Fix: "this regular polygon".
3. NICE traps L5: "twice too big" is unclear. Fix: "double what we need".
4. NICE traps L6: "gives 45, then half of that" does not say what the half is. Fix: the gap is half of that.
5. NICE brief.md: "parent" was never named. Fix: name it.
6. NICE verify.py: reveal() did not check for leaks as its docstring says; choices were typed only. Fix: leak check + bank comparison.

## Fixed

1. Applied as written above.
2. Applied as written above.
3. Applied as written above.
4. Applied as written above.
5. Applied as written above.
6. Applied as written above.
