# Script review: 2026-12-24-thirty-factorial-three-primes

Blind answer agrees with the bank, the script and the coded variant.

1. MUST — sol1-twos L4: "Sixteen even brings a fourth" is misheard (even number / even). Fix: "Sixteen brings a fourth.".
2. MUST — variant: 26! reuses this question's a = 26. Fix: 28!: 25 + 13 + 6 = 44.
3. MUST — brief Thumb: "Count Every Prime" is untrue (7, 11, … are not counted) and tells the method. Fix: "How Many Hide?".
4. NICE — sol1-rest: no reason why the layers of 3 and 5 stop. Fix: new line: 81 and 125 are past 30.
5. NICE — sol2 L1: "until you hit zero", but the spoken chains stop before zero. Fix: "Stop before you hit zero.".
6. NICE — asked L1: "So a tells us" sounds like the article "a". Fix: "The exponent a tells us".
7. NICE — verify.py: leak and choice-letter checks missing. Fix: added.

## Fixed
- 1. sol1-twos L4: "Sixteen brings a fourth.".
- 2. variant: 28!: 25 + 13 + 6 = 44.
- 3. brief Thumb: "How Many Hide?".
- 4. sol1-rest: new line: 81 and 125 are past 30.
- 5. sol2 L1: "Stop before you hit zero.".
- 6. asked L1: "The exponent a tells us".
- 7. verify.py: added.
- lint.py and verify.py: OK
