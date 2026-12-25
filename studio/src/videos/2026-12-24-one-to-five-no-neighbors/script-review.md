# Script review: 2026-12-24-one-to-five-no-neighbors
Blind answer 14 = choice C = script. Variant from its spoken wording: 36 = script. All rows, forced steps and the map checked by code.
1. MUST sol2:5 "A good row visits every dot once": false as a description, since every row of the five digits visits every dot once; the parent's "along the lines" was lost. Fix: say the row walks the lines.
2. MUST variant-sol:1 caption "the last 3 go in any of 6 orders": reads as the number 3, which is one of the tiles. Fix: "the last three".
3. MUST verify.py, sol2 / traps / variant-sol: spoken numbers and the 6 + 6 splits were not all recomputed. Fix: add asserts.
4. NICE chapters and description say "five new numbers", but only 7 is new. Fix: "a new set".
## Fixed
1. sol2:5 is now "A good row walks the lines, each dot once. Around the ring: five starts, two directions, ten trips."
2. Caption override changed; spoken line unchanged.
3. Added `said(...)` asserts for sol1, sol1-middle, sol2, traps and variant-sol, plus 6 rows per start and per block.
4. Two chapter names and the meta.json description changed.
