# Script review: 2026-12-24-ali-bea-five-coins
Blind answer 193/512 (D), variant 93/256: both agree with the script. Every trap done as spoken gives its own choice; no he / she.
1. NICE piles:0: never says that exactly five heads is a tie, but piles:4 relies on it. Fix: say it.
2. NICE variant-answer:0 caption: "zero to 4" mixes word and digit. Fix: "0 to 4".
3. MUST answer:3 and variant-answer:4: captions "512!" and "256!" read as factorials. Fix: no "!" after the number.

## Fixed
1. piles:0 reworded; brief labels the middle bar "tie" (verify.py already asserts tie = exactly five heads).
2. Caption override changed.
3. Both reveal lines reworded.
