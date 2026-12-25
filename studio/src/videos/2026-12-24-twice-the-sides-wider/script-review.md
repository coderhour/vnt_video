# Script review: 2026-12-24-twice-the-sides-wider

Blind answer agrees with the bank and the script; variant re-solved by separate code and agrees.

1. NICE traps L4: "twice too big" is unclear. Fix: "double what we need".
2. NICE traps L5: "gives 45, then half of that" does not say what the half is. Fix: the gap is half of that.
3. NICE brief.md Thumb: hook repeated the title word "Corners". Fix: "What Shape Is R?".
4. NICE verify.py: reveal() did not check for leaks; choices were typed only. Fix: leak check + bank comparison.

## Fixed

1. Applied as written above.
2. Applied as written above.
3. Applied as written above.
4. Applied as written above.
