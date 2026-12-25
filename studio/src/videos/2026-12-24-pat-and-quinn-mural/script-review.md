# Script review: pat-and-quinn-mural
Blind answer 6 → B, agrees with the bank and the script. Variant 12, agrees. No narration changes needed.
Variant recomputed by separate code. Leaks checked (hook, title, thumb, lines before each reveal): none.

1. NICE: verify.py did not tie the solution 2, trap A/D and question lines to derived values. Fix: more `said()` checks.

## Fixed
1. `said()` checks added.
