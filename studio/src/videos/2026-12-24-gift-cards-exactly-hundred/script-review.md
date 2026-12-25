# Script review: gift-cards-exactly-hundred
Blind answer 11 (A) and variant 10: agree. All 11 + 10 combinations relisted, both sorts recounted.
1. MUST sol2 L6: "that's one way each" for leftovers 11, 8, 5, 2 has no reason. Split the line and say odd amounts take one five, even ones none.
2. MUST sol1-list L5: the list of threes stops at two with no reason. Add "Four threes is twelve, too much."
3. NICE variant-answer L3: same gap. Add "Six threes is eighteen, too much."

## Fixed
1. sol2 L6 split into L6 + L7 (old L7 is now L8); verify.py asserts the odd/even rule; brief updated.
2. sol1-list L5, its caption, verify.py and brief updated.
3. variant-answer L3, its caption, verify.py and brief updated.
