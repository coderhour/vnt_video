# Script review: 2026-12-24-ring-no-radius-given

Blind solve (own code, before opening the script): agrees with the bank and the script; variant agrees too.

1. MUST captions: "64π!" and "49π!" end a number with "!" (reads as a factorial). Use a full stop.
2. NICE sol2 L1: "no radius is given, so the answer must be the same" trusts the question instead of the maths. Solution 1 has just proved it; say so. (Same edit in the sibling.)
3. NICE sol1-ring L3: a circle is not "pi times its radius squared", its area is. (Same edit in the sibling.)
4. NICE verify.py: "the two triangles match", "farther from the center" and the ring sizes in sol2 were trivial or missing. Add real coordinates.
5. NICE brief thumb "Radius Missing!" repeats the title's "Radius". Use "Is 16 Enough?".

## Fixed
1. captions are now 64π. and 49π.
2. sol2 L1 rests on solution 1 (same line in the sibling).
3. sol1-ring L3 says "area" (same line in the sibling).
4. verify.py uses real distances and areas for four rings.
5. thumb hook is now "Is 16 Enough?".
