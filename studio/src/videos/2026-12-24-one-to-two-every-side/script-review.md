# Script review: 2026-12-24-one-to-two-every-side
1. MUST sol1:3, sol1:5: "fifteen" (the area of helper triangle ADC) is the answer, spoken twice before the reveal. Use helper line BF: ABF = 2/3 of 45 = 30, then ADF = 1/3 of 30 = 10.
2. MUST sol2 last line: "the dots cut every side into equal parts" is false, each dot cuts its side 1 : 2. Say the dots sit on evenly spaced marks.
3. MUST sol2:5: the count jumps from corner A to all three corners with no reason. Say every corner has a box like that (now asserted).
4. MUST traps:2: the story starts from "fifteen" without saying it is one third of 45, and does not say 5 is only one corner. Split into two lines.
5. NICE sol1: say why ADF compares with the helper triangle by its base (same height from F).
6. NICE sol2:0: "the marks" were never made; mark every side in thirds first.
7. NICE sol2:4: say why DF halves the box (it joins opposite corners).
8. NICE sol1b:1: say why corner B is ten (same steps).

## Fixed
1. sol1 rebuilt on BF (7 lines), brief and verify.py follow; verify.py asserts the answer is not spoken early.
2. Tip line reworded.
3. Line reworded; verify.py checks the box at each corner.
4. Trap 5 is now two lines.
5. "Now measure from F" line added.
6. Sides are marked in thirds first.
7. "joins opposite corners" added.
8. "Same steps, so ten."
