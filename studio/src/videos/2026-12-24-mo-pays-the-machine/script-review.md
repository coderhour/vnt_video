# Script review: mo-pays-the-machine
Blind answer 44 → D, agrees with the bank and the script. Variant 75, agrees.
Variant recomputed by separate code. Leaks checked (hook, title, thumb, lines before each reveal): none.

1. NICE: sol2 L5-L8 captions. "the ways for 0, 2." reads like a list, not a result. Fix: "10 cents: 1 + 1 = 2 ways" and full sums in the other rows (captions only, spoken lines unchanged).
2. NICE: intro. "How many ways can you feed this machine?" has no amount, so it has no answer. Fix: name forty cents.
3. NICE: verify.py did not tie the trap lines and choices to derived values. Fix: more `said()` checks.

## Fixed
1. Four caption overrides show full sums.
2. Intro reworded.
3. `said()` checks added.
