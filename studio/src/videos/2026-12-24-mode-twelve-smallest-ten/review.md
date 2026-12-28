# Review: 2026-12-24-mode-twelve-smallest-ten
verify.py passes (8, variant 11). Every number, chip letter, equation and list on screen matches the question and the voice; no parent leftovers, no early answer.

1. MUST sol1-two L3, variant-answer L2: seats show "−1", "−2" beside a real "6" / "10", so they read as negative numbers sitting in a list of positive whole numbers. Fix: "9−1", "9−2", "9−3" and "13−1", "13−2", "13−3".
2. NICE recap L1: the card says "keep its neighbors equal", but the winning lists are 8, 8, 9 and 11, 11, 12; the voice says "as equal as the rules allow". Fix: the card says "as equal as allowed".
3. NICE variant, try2: the card's lines end in a dangling "·". Fix: three lines (numbers / clues / question), smaller seat row under it.
4. MUST asked: the scene shows the seats and the total, not the question and choices (BUILD.md). Fix: question card on top, choice row below, seats between.

## Fixed
1. Seats show "9−1", "9−2", "9−3" and "13−1", "13−2", "13−3" (52 px); brief.md updated.
2. Recap card: "keep its neighbors as equal as allowed" (64 px); brief.md updated.
3. Variant card on three lines, seat row at 0.7 below it.
4. asked: question card and choice row added, seats at 0.7 between them, 7 × 10 = 70 to the right; brief.md updated.
