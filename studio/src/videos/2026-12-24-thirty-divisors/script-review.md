# Script review: thirty-divisors
Blind answer (own code): 720, B. Agrees with correct_index and the script; variant recomputed too: 180.

1. MUST sol1-recipe:4 caption "4 times 2 is 8!" reads as a factorial. Fix: caption override with a period.
2. NICE sol2:1 "Forty-eight is four twos and a three" sounds like a sum. Fix: "In primes, …".
3. NICE sol2:3 caption "3 twos and 2 threes" does not match the "four 2s" style beside it. Fix: override.

No leaks; five shapes, the two giant bounds and all trap numbers checked.

## Fixed
1. Caption override (spoken line unchanged, voice reusable).
2. Words added.
3. Caption override.
