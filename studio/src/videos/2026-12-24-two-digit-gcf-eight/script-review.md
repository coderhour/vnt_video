# Script review: blind answer agrees with the bank, the script and the variant

1. MUST, sol1-pairs L0: the list of splits of 30 never says why it stops. Add the flip line.
2. MUST, sol2 L1: "one number must be a multiple of sixteen" had no reason. Say where the LCM's sixteen comes from.
3. NICE, variant-answer L1: 2×30 and 6×10 are dropped silently. Say they share a two.
4. NICE, sol2 last line: tip line cut for length (49 lines).

## Fixed
- 1: flip line added as sol1-pairs L1; brief renumbered, verify asserts it.
- 2: line split in two with the reason; brief renumbered, verify asserts exactly one number has the 16.
- 3: line added as variant-answer L2; brief renumbered, verify derives the skipped splits.
- 4: tip line and its card removed.
