# Review: 2026-12-24-omar-pages-add-264

Solved blind: 19 (A); variant 18. Brute force: 264 has three runs of 2+ pages (87–89, 19–29, 9–24), only 19–29 has 6 to 14 pages; 172 has one run, 18–25.

1. MUST, traps E and asked:1. The condition that rules out 87 + 88 + 89 was only "too few", and "6 to 14 pages" had no link to the question. Name "more than 5" on the trap; light the condition on the card.
2. MUST, sol2:2. The ✗ on 249 ÷ 6 stayed about 1 s. Show it earlier and hold it into the next line.
3. MUST, sol2:3. 209 was on screen before it is spoken, and the table's other values had no reason. Show 264 − extras = what's left, say what ✗ means, keep "?" in the 11 row.
4. MUST, traps C, D, E. The strike or label stayed about 1 s or less. Hold each trap until the next choice is named.
5. MUST, sol1-odd:3. The ✓ on 11 stayed about 1 s. Hold the chips into line 4.
6. MUST, sol2:0. All six pages were labelled p, but only the first page is p.
7. MUST, question. The card's text changed weight and re-wrapped while it was being read.
8. NICE, variant-answer. 3 to 7 pairs had no "where from", "43 is odd" was not shown, and the step to 36 ÷ 2 was skipped.
9. NICE, sol1-even. No reason on screen for an odd pair sum, for "all even" failing, or for 5 and 7 pairs failing.
10. NICE, traps B. "264 is skipped" stayed about 1.5 s.
11. NICE, sol2:4. The 10 in 1 + 2 + … + 10 showed 2 s before it was spoken.
12. NICE, layout. Count chips off centre; "Your turn!" pill nearly touching the variant card; staircase close to its sum; recap text close to the caption.

## Fixed

1. Trap E: "only 3 pages, but he reads more than 5"; the condition is marked in asked:1; the variant's answer names 6 to 14 pages. verify.py asserts the full lists of runs.
2. ✗ at "doesn't", held until "seven" of the next line (3 s).
3. Table rows "7 pages: 264 − 21 = 243 ✗", legend "✗ = the count doesn't divide what's left", 11 row "264 − ? = ?" ✓. verify.py asserts every row.
4. Each trap now stays 2 s or more after its strike.
5. Chips held until the row of eleven appears.
6. Only the first tile says p.
7. Constant weight, no re-wrap.
8. "6 to 14 pages → 3 to 7 pairs", "43 is odd ✓", first + first = 43 − 7 = 36.
9. "odd number apart", "all even, but a pair adds to an odd number", "→ 264 ÷ 5", "→ 264 ÷ 7".
10. Shown right after 286, 2 s.
11. Each part appears with its word.
12. Chips centred, card, staircase and recap text moved.
