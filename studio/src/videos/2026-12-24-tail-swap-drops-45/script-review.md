# Script review: 2026-12-24-tail-swap-drops-45
Blind solve (own code) agrees with the bank, the script and the variant.

1. MUST sol1-swap: "always nine times the gap" was concluded from the single example 385; add why it holds for every digit.
2. MUST sol2 L2, L4: the same gap was never tied to the same drop, and "did we miss any" did not say why the list stops at 194.
3. NICE sol2 L7: "before you find a rule" is untrue, since solution 2 uses the gap rule.
4. NICE traps L4: "did nine minus one for the hundreds digit" is unclear when heard.
5. NICE variant-answer L2: "Tens digit three needs a ten" is cryptic.
6. NICE verify.py: several sol2 and variant lines were not checked.

## Fixed
1. New sol1-swap L5; the rule is now L6; brief updated.
2. Both lines reworded; brief updated.
3. Reworded.
4. Reworded, caption too.
5. Reworded, caption too.
6. Asserts added.
7. variant-answer L4: "times nine hundreds digits" could be heard as nine hundred; now "nine choices for the hundreds digit".
