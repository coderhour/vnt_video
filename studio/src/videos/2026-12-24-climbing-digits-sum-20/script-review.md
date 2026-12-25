# Script review: 2026-12-24-climbing-digits-sum-20
Blind answer and variant answer agree with the script.

1. MUST, list20 L7: caption "6!" reads as a factorial. Fix: "Six numbers!".
2. MUST, traps L1: caption ends "9!". Fix: "No digit goes past nine."
3. NICE, bottom L0: "smallest rising number" needs its range. Fix: "smallest rising five-digit number".

## Fixed
1-3. Lines reworded, captions updated, verify.py checks 12345 is the smallest.
