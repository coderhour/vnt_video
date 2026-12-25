# Script review: 2026-12-24-ab-words-no-triples

Blind answer 26 (C) agrees; variant 48 agrees (own enumeration).

1. **NICE** sol2-count L0: the list by number of doubles gave no reason to stop at three. Fix: L0 now says three doubles fill all six letters; verify.py asserts it.
2. **NICE** traps L1: "two choices, six times" can be heard as 2 x 6 = 12. Fix: now "two choices for each letter".
3. **NICE** captions: 4 line(s) over 95 characters. Fix: shorten without changing the maths.

## Fixed
1. L0 now says three doubles fill all six letters; verify.py asserts it.
2. now "two choices for each letter".
3. 4 line(s) shortened to at most 95 characters (or close, under lint's 100).
