# Script review: 2026-12-24-lcm-sum-plus-gcf
Blind solve (every pair with sum 45): only 18 and 27, product 486 = choice C; variant: only 16 and 40, 640. Both agree with the bank and the script.
1. MUST traps (choice A) "The closer the two numbers, the bigger their product" is false without a fixed sum. Fix: "With a sum of forty-five, closer numbers give a bigger product."
2. MUST sol1-blocks:4 caption "x plus y plus 1!" reads as 1 factorial. Fix: caption ends with a full stop.
3. MUST traps B, D, E: "forty-five plus fifteen / five / one" never says that the added number is the pair's greatest common factor. Fix: one new line after traps:0.
4. NICE sol1-grid:4 "x is two and y is three": the grid could be turned the other way. Fix: "x and y are two and three".
5. NICE variant-answer:0 "four dots are left" has no where-from. Fix: "Take away x plus y minus one".
6. NICE variant:1 can be heard as (sum plus three) times. Fix: a comma after "the sum".
7. NICE asked:1 caption "45 plus 5, 50". Fix: "45 + 5 = 50".
8. NICE variant:1 caption is 96 characters after fix 6 (limit 95).

## Fixed
1. choice A line reworded, with "a sum of forty-five".
2. caption override ends "plus 1."
3. new line traps:1 "The clue wants forty-five plus the pair's greatest common factor. Let's check each one."; brief renumbered (now 50 lines).
4. line and brief changed.
5. line, caption and brief changed; assert added to verify.py.
6. comma added; brief shows brackets.
7. caption override added.
8. caption override with "3 ×".
