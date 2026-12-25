# Script review: 2026-12-24-robot-left-fifty-right-twenty
Blind answer 24 = bank (D). Variant coded from its wording: 15.

1. MUST traps L3: "the next left turn sweeps right past north" sounds like a right turn. Reword.
2. NICE sol2 L5: "net turn" is not explained yet. Say "each pair turns".
3. NICE variant-answer L5: "less than a full turn" does not rule out a stop back at zero. Say the stops are past north too.
4. NICE verify.py: more spoken numbers matched.

## Fixed
- 1: "swings past north"
- 2: "When each pair turns thirty degrees, like the numbers on a clock."
- 3: "past north but short of a full turn"
- 4: asserts added
