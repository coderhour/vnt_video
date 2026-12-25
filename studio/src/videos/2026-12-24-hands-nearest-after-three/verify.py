"""c1-665: whole minute from 3:00 to 3:59 with the hands closest."""
from fractions import Fraction as F

def small(t):
    """exact smaller angle, t = minutes after 12:00 (may be a Fraction)"""
    g = (F(6) * t - F(t) / 2) % 360
    return min(g, 360 - g)
# speeds
MIN, HOUR = F(360, 60), F(360, 12 * 60)
GAIN = MIN - HOUR
assert (MIN, HOUR, GAIN) == (6, F(1, 2), F(11, 2)) and F(360, 12) == 30

choices, ci = [15, 16, 17, 18, 20], 1
A = {m: small(180 + m) for m in range(60)}
assert [m for m in A if A[m] == min(A.values())] == [choices[ci]]
meet = F(90) / GAIN
assert meet == F(180, 11) == 16 + F(4, 11) and 17 - meet == F(7, 11) and 3 * 30 == 90
assert A[16] == F(4, 11) * GAIN == 2 and A[17] == F(7, 11) * GAIN > 2
# after the meeting: opens to a half turn, then shrinks, still > 120 at 3:59
after = [A[m] for m in range(17, 60)]
top = after.index(max(after))
assert after[:top + 1] == sorted(after[:top + 1]) and after[top:] == sorted(after[top:], reverse=True)
assert (90 + 180) / GAIN < 60 and 120 < A[59] < 180
assert all(A[m] > A[m + 1] for m in range(16))
# solution 2: doubled gap
for m in range(60):
    d = abs(180 - 11 * m); assert F(min(d, 720 - d), 2) == A[m]
assert 11 * 16 == 176 and 180 - 176 == 4 and 11 * 17 == 187 and 187 - 180 == 7
# traps
assert 90 / MIN == 15 and A[15] == HOUR * 15 == F(15, 2)
assert A[17] == F(7, 2) and F(90, 5) == 18 and A[18] == 9 and GAIN * 18 - 90 == 9
assert (4 * 30) / MIN == 20 and A[20] == 20
# variant 6:00 to 6:59
V = {m: small(360 + m) for m in range(60)}
assert [m for m in V if V[m] == min(V.values())] == [33]
assert 6 * 30 == 180 and 11 * 32 == 352 and 360 - 352 == 8 and 11 * 33 == 363 and 363 - 360 == 3 and 32 < 180 / GAIN < 33 and V[33] == F(3, 2)
print("all checks passed")
