# Script review: 2026-12-24-equal-spokes-from-p
Blind answer (own code) agrees with the bank, the script and the variant. Variant 63 from coordinates.

1. **MUST** recap L3: three points anywhere on the circle can leave P outside the triangle, and then the pairs do not add to ninety. Fix: split in two lines, the second says "Keep P inside the triangle"; verify.py shows a failing case; brief L4 added.
2. **NICE** intro: "What's hiding at…" is the hook of 2026-12-24-three-equal-from-a. Fix: new hook "Point P is equally far from every corner. How big is C?"
3. **NICE** question / recap: some captions ran over 95 characters. Fix: trimmed, same meaning.

## Fixed
1. split in two lines, the second says "Keep P inside the triangle"; verify.py shows a failing case; brief L4 added.
2. new hook "Point P is equally far from every corner. How big is C?"
3. trimmed the captions over 95 characters, same meaning.
