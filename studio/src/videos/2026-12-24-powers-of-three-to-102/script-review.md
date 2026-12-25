# Script review: 2026-12-24-powers-of-three-to-102

1. Blind answer 2 (B), variant 4: both agree with the bank and the script. Every spoken number checked, all 25 groups included.
2. MUST asked L2 (before the pause) says the remainder is the ones digit and "That's all we need": it names the method and rules out choice E, twelve. Move it after the pause.
3. NICE verify.py: trap numbers, the variant exponent and the rule "ones digit of a sum" are not checked.

## Fixed

- 2: asked L2 is now a neutral line; sol1 L1 gives the ones-digit fact, the later sol1 lines, verify.py and brief moved down by one.
- 3: asserts added.
