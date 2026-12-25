# Script review: 2026-12-24-two-rows-four-dots-lines

Blind answer 18 (B) and variant 17 agree with the bank and the script.

1. MUST sol2:3: the repeats are taken only from the rows, but nothing says crossing pairs never repeat a line. Say so.
2. NICE intro:0: "How many different lines can you draw?" has no limit as heard. Ask for lines that join the dots.
3. NICE variant-answer:5: ten pairs in the bottom row has no "where from", and eleven appears unexplained. Show the sums.

## Fixed
1. sol2:3 now opens "Only pairs in the same row can share a line."; verify.py asserts it.
2. intro:0 now ends "How many different lines can join them?"
3. Split into two lines (2 + 1 = 3, 4 + 3 + 2 + 1 = 10), and the last line adds 2 + 9 = 11; verify.py derives the row pairs, brief line numbers updated.
