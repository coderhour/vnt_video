# Script review: 2026-12-24-coin-rounds-six-by-four

Blind answer: 20 + 2π (B), agrees with the bank and the script. Recomputed variant: 26 + 4π. No wrong number, rule or trap found.

1. MUST intro: "A coin rolls around a rectangle." is also the first sentence of the sibling 2026-12-24-coin-around-8-by-5. New hook.
2. MUST sol1-sides L2: "moves the same distance as the coin" gives no reason for the 6. Say that the center stays right above the touching spot.
3. NICE sol2 L4: caption mixes "2" and "length one". Add an override.
4. NICE verify.py: only the total path was measured. Measure the straight parts and the corners apart.
5. NICE brief.md: no entry for the intro scene.

## Fixed
1. hook is now "Watch the dot in this coin's center. How far will it travel?"
2. line rewritten.
3. caption override added.
4. split_path added: 20 and 2π, 26 and 4π.
5. intro entry added.
