# Script review: 2026-12-24-three-picks-equal-gaps
Blind answer 4/21 (C, 16 of 84), variant 5/33 (25 of 165): both agree with the script and the bank (own code).
1. MUST variant L2: "in order, they form an arithmetic sequence" can be heard as "in the order picked", which has a different answer. Fix: "from smallest to largest", as in the question.
2. MUST sol2 L4: "It works when..." gives one direction, but the count needs "only when" (one odd and one even end never works). Fix: "exactly when".
3. NICE sol1-steps L6: the list stops at step five without covering bigger steps. Fix: "Steps of five or more".
4. NICE traps L2 caption read "steps of one and 2". Fix: caption override.
5. NICE verify.py: trap lines not checked against the spoken text; "only when" not checked. Fix: asserts.

## Fixed
1. Variant question says "from smallest to largest, the three form...".
2. "It works exactly when the ends are both odd or both even."
3. "Steps of five or more are too big. Even from one, a step of five gives one, six, eleven."
4. Caption override added.
5. Asserts added.
