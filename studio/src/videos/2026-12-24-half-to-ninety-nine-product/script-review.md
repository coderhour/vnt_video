# Script review: half-to-ninety-nine-product
Blind answer 0.0796 → C (0.08), agrees with the bank and the script. Variant 0.1612 → 1/6, agrees.
Variant recomputed by separate code. Leaks checked (hook, title, thumb, lines before each reveal): none.

1. MUST: sol2 L8. Solution 2 found both bounds but never returned to the choices, so it had no conclusion. Fix: "Same floor, same ceiling: choice C again!"
2. MUST: traps L4. "Fifty small shrinks" is false: the first factor halves the product. Fix: "fifty shrinks add up".
3. NICE: verify.py defined `said()` but never called it, so spoken numbers were unchecked. Fix: check them against derived values.
4. NICE: brief, Thumb. "Guess the Product" repeats the title's "Guess". Fix: "Where Does It Land?"
5. NICE: traps L3. Caption over 95 characters. Fix: drop "down".

## Fixed
1. sol2 L8 reworded; brief's ✓ on chip C moved from L7 to L8.
2. traps L4 reworded.
3. `said()` checks added.
4. Thumb hook changed.
5. traps L3 shortened.
