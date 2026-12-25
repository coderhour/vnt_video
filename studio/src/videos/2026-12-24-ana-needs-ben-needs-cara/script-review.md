# Script review: 2026-12-24-ana-needs-ben-needs-cara

Blind answer (own brute force) = bank answer = script answer; variant re-counted by a separate brute force: agrees.

1. **MUST** sol2 L2: "over twenty-four orders" has no "where from"; solution 1 only ever halves pairs. Fix: split in two lines: seat four in order, then divide by 4 × 3 × 2 × 1 = 24 orders. verify.py and brief.md renumbered.
2. **NICE** sol2, three of six: "over six orders" is not tied to anything. Fix: "over the six orders of three people".
3. **NICE** verify.py: the "six people" for the three free seats was typed, not derived. Fix: now counted from the rule-breaking committees.

## Fixed
1. split in two lines: seat four in order, then divide by 4 × 3 × 2 × 1 = 24 orders. verify.py and brief.md renumbered.
2. "over the six orders of three people".
3. now counted from the rule-breaking committees.
