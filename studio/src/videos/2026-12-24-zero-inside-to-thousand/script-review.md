# Script review: 2026-12-24-zero-inside-to-thousand

Blind answer agrees: 181 (C); variant 124.

1. MUST asked L1 caption: automatic digits give "At least 1 0 means 1 0 or more", which reads as 10. Fix: caption override with "one zero".
2. NICE traps L4: "ninety of those" has no "where from". Fix: say nine plus eighty-one.
3. NICE captions: "not 0 5" and "10 minus one". Fix: "05", "minus 1".

## Fixed

1. Caption override added.
2. Line now says "Nine plus eighty-one makes ninety more to take away."; verify.py asserts 9 + 81.
3. Both captions fixed.
