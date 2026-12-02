"""Verify c2-137 (cable cars) and every number the narration states."""
from fractions import Fraction as F
import math

def pos(t, trip, wait, start_end):
    """Position on the cable in [0,1] at time t (minutes). start_end 0 = bottom, 1 = top."""
    cyc = trip + wait
    k, r = divmod(t, cyc)
    k = int(k)
    frm = start_end if k % 2 == 0 else 1 - start_end   # end it leaves from on trip k
    if r <= trip:
        p = F(r) / trip
    else:
        p = F(1)
    return p if frm == 0 else 1 - p

def passes(trip, wait, T, step=F(1, 4)):
    """Brute force: count moments the cars are at the same point out on the cable (0<x<1)."""
    out, t = [], F(0)
    while t <= T:
        a, b = pos(t, trip, wait, 0), pos(t, trip, wait, 1)
        if a == b and 0 < a < 1:
            out.append(t)
        t += step
    # also ensure no sign change between samples is missed
    prev = None; t = F(0)
    sc = 0
    while t <= T:
        d = pos(t, trip, wait, 0) - pos(t, trip, wait, 1)
        if prev is not None and prev * d < 0:
            sc += 1
        if d != 0: prev = d
        t += step
    assert sc == len(out), (sc, out)
    return out

main = passes(6, 2, 60)
print("main pass times:", main)
assert main == [3, 11, 19, 27, 35, 43, 51, 59]
ans = len(main); assert ans == 8
choices = [7, 8, 9, 10, 15]; correct_index = 1
assert choices[correct_index] == ans
# at minute 0 the cars are at opposite ends
assert pos(0, 6, 2, 0) == 0 and pos(0, 6, 2, 1) == 1
# during waits the cars are at opposite ends
for t in [6, 7, 14, 15, 54, 55]:
    assert {pos(t, 6, 2, 0), pos(t, 6, 2, 1)} == {0, 1}
# sol1 numbers
assert 6 + 2 == 8 and 6 / 2 == 3 and 3 + 8 == 11 and 59 + 8 == 67 > 60
# sol2: 60 = 7*8 + 4, leftover 4 >= 3 -> +1
assert divmod(60, 8) == (7, 4) and 4 >= 3 and 7 + 1 == 8
# traps (as spoken)
assert 60 // 8 == 7                                   # A: 60/8 rounded down
assert 1 + ans == 9                                   # C: also counting minute zero
nowait = passes(6, 0, 60)
assert nowait[0] == 3 and nowait[1] == 9 and nowait[2] == 15 and nowait[-1] == 57 and len(nowait) == 10  # D
assert F(60, 8) == F(15, 2) and F(15, 2) * 2 == 15    # E: 7 1/2 trips per car, two cars
# variant: trip 10, wait 4, first 100 minutes
var = passes(10, 4, 100)
print("variant pass times:", var)
assert var == [5, 19, 33, 47, 61, 75, 89] and len(var) == 7
assert 89 + 14 == 103 > 100 and 10 + 4 == 14 and 10 / 2 == 5
assert divmod(100, 14) == (7, 2) and 2 < 5
print("all checks pass: answer 8 (choice B), variant 7")
