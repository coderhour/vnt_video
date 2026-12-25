# Script review: jo-climbs-escalator
Blind answer 60 → C, agrees with the bank and the script. Variant 84, agrees.
Variant recomputed by separate code. Leaks checked (hook, title, thumb, lines before each reveal): none.

1. MUST: variant L1, L3. Never said which way the escalator moves ("a different moving escalator") or that its speed is the same both times. Fix: say both.
2. MUST: question L2, variant L1. "Twice that speed" pointed at a speed that was never mentioned; the prompt says "a steady speed". Fix: say it.
3. NICE: traps L4. 50 was the only trap in the scene without its letter (A, D and E have theirs). Fix: "Choice B, fifty".
4. NICE: verify.py checked few of the spoken numbers. Fix: more `said()` checks.
5. NICE: sol2 L3. Caption over 95 characters. Fix: "carried" for "must have carried".

## Fixed
1. variant L1 and L3 reworded; brief's variant scene updated.
2. question L2 and variant L1 now say "at a steady speed".
3. traps L4 names choice B.
4. `said()` checks added.
5. sol2 L3 shortened.
