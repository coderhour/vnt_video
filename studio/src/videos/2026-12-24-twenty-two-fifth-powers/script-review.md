# Script review: 2026-12-24-twenty-two-fifth-powers

Blind answer 3 = C, agrees with the bank and the script. Variant coded from its wording: 6, agrees.
Checked: every last-digit walk, 253, 45 and 90, the four trap stories (0, 5, 2, 9), over five million (22⁵ = 5,153,632).

1. MUST: sol1-look L1. "Only the last digits matter" is not true as said (they matter only for the last digit), and "the first big idea" has no second. State the exact rule.
2. MUST: sol2 L5. "Full groups of twenty just vanish" sounds like a rule about the sum itself. Say what they do: add nothing to the last digit.
3. NICE: verify.py did not check the add-and-multiply rule. Add it.

## Fixed
1. Line reworded; brief pill changed to match.
2. Line reworded with "here" and "to the last digit".
3. Asserts added; verify.py passes.
