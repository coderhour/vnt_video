# Review: 2026-12-24-lift-smallest-mode-fourteen

Solved fresh: 4 (B), the only list with 4 is 4, 6, 12, 14, 14; variant 9 (9, 11, 18, 21, 21). Both confirmed by brute force.
3, 7, 12, 14, 14 is a valid list (total 50, median 12, only mode 14), just not the largest. The bank's note on A already says so; "does not follow" is its note on D.

1. MUST sol2 L1: the stage is empty until "biggest", the last word. Bring the choice column in at "second way".
2. MUST recap L1: the card "split what's left evenly" is the choice C trap itself (5 and 5). Write "split what's left as evenly as the clues allow".
3. NICE asked L3: tally of 3 tiles for 14 and 2 for "other" can be counted as three 14s, which is impossible. Use plain tall / short bars.
4. NICE sol1-seats L4: the two ghost 14s vanish, then come back as real ones. Keep them until "both hold".
5. NICE sol1-seats L2: "every 14 goes here" is wider than its bracket and hangs off to the right. Centre it.
6. NICE variant-answer L1, L3: the caption breaks as "twenty-" / "ones". Caption overrides "two 21s".
7. NICE brief: it credited the "does not follow" note to choice A. Corrected.

## Fixed

1. Choice column now enters at "second way".
2. Card reads "split what's left as evenly as the clues allow" (52 px).
3. Tally is two plain bars.
4. Ghost 14s stay until they turn solid.
5. Bracket labels are centred on the bracket.
6. Captions "two 21s" and "Two 10s"; audio, words.json and chapter times unchanged.
7. brief.md corrected (the bank's note on A was fixed in vnt 93ef4dfe2, Dec 24).
