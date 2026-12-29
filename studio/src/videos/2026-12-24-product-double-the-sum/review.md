# Review: 2026-12-24-product-double-the-sum

Solved blind by brute force over 10–99 (0 digits included: 10, 20, … 90 all fail both rules): 36, 44, 63 → 3 = choice C; variant 27, 34, 43, 72 → 4. Matches verify.py, bank and scenes. Every product, sum and table cell checked; the small pieces (1×4, 2×2, 4×1; 1×6, 2×3, 3×2, 6×1) are drawn to scale with the areas stated.

1. MUST: sol1-rest L1–L5: the table says `7 × ◻`, the voice says "five times", and nothing links them. Fix: right panel shows `7 × ◻ − 2 × ◻ = 14` (the taken part red), then `5 × ◻ = 14`, for every row; the table's product appears with its tens digit, not on "five times".
2. MUST: sol1-rest: the old equation stayed 45 frames into the next line, on top of the new one. Fix: hand over exactly when the next tens digit is said.
3. MUST: sol1-rest L7: choice row runs to x ≈ 1912. Fix: size 48.
4. MUST: sol2-left L1: "area 4" is on screen under 1 s. Fix: hold the rectangle until "one by four", then an "area 4" label.
5. MUST: variant-answer L3: "= 6" is on screen under 1 s, and nothing shows why 5 + 1. Fix: hold it, add `whole = sum + 5` over `strips = sum − 1`, then an "area 6" label.
6. MUST: recap L1: "factor pairs" runs under the `4 × 1` chip. Fix: chips higher.
7. MUST: "not drawn to scale" is pale grey, and the "area 4" piece looks like 20 squares. Fix: darker, bolder note.
8. MUST: sol2-left L3: result chips almost touch the caption and all pop at the end. Fix: figure higher, each number with its pair.
9. MUST: traps A, B, D: the punch line shows for 1.3–1.9 s, then a blank card. Fix: hold each into the next choice.
10. NICE: sol2-cut L2: the second "1 and 2: too small" floats beside the figure. Fix: put it by the "ones digit" label; both leave before the sides swap back.
11. NICE: sol2-cut L5–L6: the two strip chips have no plus sign and "= the whole rectangle" sits on the caption. Fix: `+ 2 × tens`, column higher.
12. NICE: sol1-small L1: empty screen, and "tens product" reads as one heading. Fix: digits 1–9 listed as they are said, columns spaced.
13. NICE: `6 +  2 × ◻` and `5 +1` spacing; question card mixes two weights before the highlights; intro empty at frame 0; asked chip below 860; try2 chip touches its card. Fixed in place.

sol2-cut L1's new wording checked against `git show HEAD:`: same claim (width = tens, height = ones, area = product).

## Fixed

1. Fixed as described.
2. Fixed as described.
3. Fixed as described.
4. Fixed as described.
5. Fixed as described.
6. Fixed as described.
7. Fixed as described.
8. Fixed as described.
9. Fixed as described.
10. Fixed as described.
11. Fixed as described.
12. Fixed as described.
13. Fixed as described.

No narration change. All lines re-rendered (end and middle) and looked at after the last edit to each scene.
