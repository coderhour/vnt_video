# Script review: 2026-12-24-lucas-block-tower

Blind solve (own brute force): 30 (B), agrees with the bank and the script. Variant recomputed: 12, agrees.

1. **MUST** sol2-setup L1 / sol2-drop L5: the red-green stacks are listed (2 + 2 + 2) with no reason the list is complete. Fix: say 24 orders over 4 = 6 stacks up front, and call the last case "the last two stacks".
2. **NICE** traps L4: "then one" leaves the listener asking one what. Fix: "then one at the top".
3. **NICE** brief: Must not be on screen: "no 24/2 = 12 before variant-ans L5" contradicts sol1-fix L4, which shows it. Fix: limit it to the variant scenes; also draw 4×3×2×1 = 24.
4. **NICE** verify.py: the number of red-green stacks was not checked against the spoken cases. Fix: assert 24 // 4 == 6 == 2 + 2 + 2.

## Fixed
1. Done, sol2-setup L1 / sol2-drop L5: say 24 orders over 4 = 6 stacks up front, and call the last case "the last two stacks".
2. Done, traps L4: "then one at the top".
3. Done, brief: limit it to the variant scenes; also draw 4×3×2×1 = 24.
4. Done, verify.py: assert 24 // 4 == 6 == 2 + 2 + 2.
