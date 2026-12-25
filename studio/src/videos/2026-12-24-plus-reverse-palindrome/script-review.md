# Script review: 2026-12-24-plus-reverse-palindrome
Blind answer (own brute force) agrees with the bank and the script; the variant answer agrees too.

1. **MUST** title "How Many Sums Do This?" asks for sums (10), but the question counts starting numbers; it is the mix-up behind trap B.
   Fix: "How Many Numbers Do This?"
2. **MUST** sol1-carry:3 to 5 test only 29 + 92; that the other pairs with total 11 also give 121 is never said.
   Fix: say it on sol1-carry:5.
3. **NICE** variant-answer:2 "two leaves seven, four leaves five" sounds like digits, not counts.
   Fix: "gives seven numbers, four gives five…".

## Fixed
- 1. Title changed in narration.json and meta.json.
- 2. Line, brief and verify.py changed.
- 3. Line and caption changed.
