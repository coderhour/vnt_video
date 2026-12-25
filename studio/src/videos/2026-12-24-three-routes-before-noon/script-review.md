# Script review: 2026-12-24-three-routes-before-noon

Blind answer 15 (B): agrees with the bank, the script and verify.py. Variant recomputed: 11. Every spoken number and trap checked.

1. **MUST** sol1-lcm L3: "as many times as it shows up in any one number" (parent line) does not say it is the MOST times: 2 shows up once in 30. Fix: "keep the most copies any one number has".
2. **MUST** sol1-block L1: "when twelve and eighteen both fit" is fuzzy. Fix: "at minutes that twelve and eighteen both divide".
3. **MUST** sol1-block L5: "No moment repeats" had no reason. Fix: all three meet only at the ends of the block.
4. **MUST** traps L3: the "twenty" had no source. Fix: "seventeen plus three, minus two".
5. **MUST** variant-answer L1: "minute one hundred eighty" (L2) was never explained. Fix: L1 now says the window is three hours, 180 minutes.
6. **NICE** variant: the window ended at eleven, and the answer is 11. Fix: moved to 7:00-10:00 (same count); brief and verify.py follow.
7. **NICE** meta title: "AMC 8 LCM" names the method. Fix: "AMC 8 Number Theory".
8. **NICE** verify.py: clock times and leaks were not checked. Fix: add asserts.

## Fixed

- 1. sol1-lcm L3: done.
- 2. sol1-block L1: done.
- 3. sol1-block L5: done.
- 4. traps L3: done.
- 5. variant-answer L1: done.
- 6. variant: done.
- 7. meta title: done.
- 8. verify.py: done.

Nothing open.
