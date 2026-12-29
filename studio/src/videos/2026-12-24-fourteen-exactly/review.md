# Review: 2026-12-24-fourteen-exactly
Solved: 192 = 2^6 x 3, choice A; variant 144. verify.py recomputes both and passes. No leftovers from the eighteen / sixteen twins, no early answer.
Motion checked frame by frame: intro bounce (48-112), sol1-build tile swaps, sol1-compare card swap: nothing collides, no wrong count.

1. MUST sol1-build:3: a red line strikes 3^6 x 2 while it is being worked out, and "= 1,458" follows: a true equation struck out. Fix: no strike, result in red.
2. MUST captions mix words and digits ("zero, 1, 2 or 3", "4 times 2 is eight!", "One and 192. 2 and 96", "2 to the fourth, times 3²"). Fix: `captions` overrides, no new voice.
3. MUST captions break inside "plus-one" and "multiple-choice", and between "2" and "to the sixth" / "or bigger", "12" and "divisors". Fix: non-breaking hyphens and spaces.
4. NICE 8,192 and 1,458 in the figures, 8192 and 1458 in the choices and captions; caption "16000" beside 16,000. Fix: 4-digit numbers as in the choices, 16,000 with a comma.
5. NICE asked:0: the last divisor chip (6) is up for only 1.8 s. Fix: hold 0.8.

## Fixed
1. Strike removed (and its unused helper).
2. Digits throughout, ordinals as 6th / 13th; audio unchanged.
3. Hyphenated words and number phrases stay on one line.
4. Same number format everywhere.
5. Hold 0.8 s, so the chip stays 2 s; chapter 0:53 re-copied into meta.json.
