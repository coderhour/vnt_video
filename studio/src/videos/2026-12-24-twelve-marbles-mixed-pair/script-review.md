# Script review: 2026-12-24-twelve-marbles-mixed-pair

Blind answer agrees with the bank and the script; variant recomputed by separate code.

1. MUST sol1-product L6 and variant-answer L5: the answer is buried in a long line with the blue count. Give it its own short line after a "The number of red marbles is…" line.
2. MUST sol2: stops at 3 because it matches, but 9 matches too. Test the other choices as well.
3. NICE "there's more blue than red": "there are".
4. NICE trap caption "6 times 6, 36" reads as a list.
5. NICE length: merge the traps for 2 and 4 to keep 46 lines.
6. NICE verify.py: assert the new lines; brief.md: new line numbers.

## Fixed

1. Both reveals have their own line ("Three red marbles!", "Five red marbles!").
2. New sol2 L6: 4 gives 64, and 8 or 9 would be more red than blue.
3. Grammar fixed throughout.
4. Caption is now 6 × 6 = 36.
5. Traps for 2 and 4 share one line.
6. verify.py and brief.md updated.
