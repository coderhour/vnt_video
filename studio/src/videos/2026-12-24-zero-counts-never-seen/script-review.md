# Script review: 2026-12-24-zero-counts-never-seen
Blind answer 6 (5, 11, 17, 23, 29, 30) = correct_index 2. Variant 1 to 60 -> 11, real factorials. Traps give 4, 5, 7, 8 as spoken.
1. MUST sol1-stop L2: "The rest of the multiples of five bring just one five" is false past 125 (150 brings two). Fix: limit it to the ones on the way.
2. MUST intro: "Thirty possible zero counts" sounds like counts of zero, and never says zeros of what. Fix: name the end of a factorial.
3. MUST sol2 L3: "four extra fives" has no "where from". Fix: name 25, 50, 75 and 100.
4. MUST variant: "the number of zeros" didn't say at the end of what. Fix: the parent's "Same question, bigger range." plus the full question for 1 to 60.
5. NICE verify.py: the list of extra fives must be derived. Fix: assert it.

## Fixed
1. Line changed.
2. Hook changed (still not the parent's).
3. L3 and L4 reworded ("twenty-eight zeros" moved to L4); brief sol2 updated.
4. Two lines now; brief variant updated.
5. Assert added.
