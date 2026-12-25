# Script review: 2026-12-24-flip-still-by-twelve
Blind answer (own brute force) agrees with the bank and the script; the variant answer agrees too.

1. **MUST** sol1-test:2 caption "For 4, 100 is 4 times 25" reads as the number 4,100.
   Fix: caption override "For four: 100 is 4 times 25".
2. **MUST** sol2:2 gives the ends each middle digit needs without saying why; solution 2 never mentions the test for 3.
   Fix: "To reach a multiple of three, middles zero and six need ends that add to twelve."
3. **NICE** sol2:5 caption "need 8, 2 numbers each" reads as a list.
   Fix: "need 8: two numbers each".

## Fixed
- 1. Caption added, voice line unchanged.
- 2. Line, caption and brief changed; verify.py checks that exactly one end sum fits each middle digit.
- 3. Caption changed.
