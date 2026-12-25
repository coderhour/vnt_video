# Script review: 2026-12-24-sams-hundredth-zero

Blind answer: 509 (C), agrees. Variant 350, agrees.
1. MUST, traps:0-1 (A). As spoken, 20 zeros in every block incl. 1-99 reaches 100 zeros at 490, not 500 ("near 500" is a fudge). Use the story that gives 500: 100 / 20 = 5 hundreds.
2. NICE, sol2:3. Units and tens are counted; the hundreds place is never mentioned. Say its digit is never 0.
3. NICE, verify.py. A is only asserted as 5 x 20 = 100, not as 500.

## Fixed

1. Both A lines rewritten with captions; brief updated.
2. Sentence added.
3. Assert now computes 500 from the story and the true count 91.
