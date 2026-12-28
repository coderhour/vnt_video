# Review: 2026-12-24-pick-till-sure-twenty
Answer 15 (D), variant 17: verify.py passes; scenes, chips, chains, boxes and trap stories match the question. No leaks, no parent leftovers.

1. MUST captions (asked:0, sol1-chains:2, variant-answer:1 and :2): a sentence ending in a number runs into one starting with a digit: "24. 4 in a chain" reads as 24.4, "16. 32 is too big", "twice 6. 3 and 12", "gives 2. 7 and 14". Fix: caption overrides with the second number as a word (voice unchanged).
2. NICE sol1-chains:0: "Dodger: 0 picked" is a counter that never moves. Fix: "Dodger: pick all you can", as spoken.
3. NICE sol2:0: the sample box "? × 2 ?" has no relation between the tiles. Fix: "? × 2 = ?".
4. NICE sol2:6: "15 picks" and "6 = 2 × 3" stay up while the voice talks about 14 safe picks, and "15 picks" repeats the chip below it. Fix: end both with line 5.

## Fixed
1. Four caption overrides in narration.json (voice and word timings unchanged; timeline.json rebuilt); verify.py reads the spelled-out numbers too.
2. Label is now "Dodger: pick all you can".
3. Sample box is now "? × 2 = ?" (box widened to fit).
4. "15 picks" and "6 = 2 × 3" end with sol2:5.
