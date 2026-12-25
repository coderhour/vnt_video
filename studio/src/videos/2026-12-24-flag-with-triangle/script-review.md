# Script review: 2026-12-24-flag-with-triangle

Blind answer 48 (A), agrees. Variant coded from its wording: 540, agrees. All other lines, counts and traps checked: true.

1. MUST: variant L2: five colors and five regions, but only the border rule was carried over, so a kid may think every color must be used (120, not 540). Say all the other rules stay the same.
2. NICE: traps, choice D: did not say what is wrong with letting the bottom stripe be any color.
3. NICE: variant-answer L3: the three choices of the last two stripes were never said before the product.
4. NICE: verify.py: nothing checked that the triangle reaches all the stripes of both figures.

## Fixed

1. variant L2 reworded.
2. now "if the bottom stripe could match its neighbors" (4 x 3 x 2 x 4 = 96).
3. the line now ends "so they have three choices too".
4. asserts added.
