# Script review: 2026-12-24-sum-144-gcf-12

Blind answer 2 (A) agrees; variant 4 agrees (own enumeration).

1. **MUST** sol2-pick L0: the reason ran the wrong way: "what divides x and y divides 12" does not show that x may not share a factor with 12. Fix: L0 now uses y = 12 - x: a factor shared by x and 12 divides y too; brief and verify.py match.
2. **NICE** sol1-check L5: the jump from 24 straight to 12 was not explained. Fix: L5 now says 12 is the next factor down and divides both; brief and verify.py match.
3. **NICE** captions: 1 line(s) over 95 characters. Fix: shorten without changing the maths.

## Fixed
1. L0 now uses y = 12 - x: a factor shared by x and 12 divides y too; brief and verify.py match.
2. L5 now says 12 is the next factor down and divides both; brief and verify.py match.
3. 1 line(s) shortened to at most 95 characters (or close, under lint's 100).
