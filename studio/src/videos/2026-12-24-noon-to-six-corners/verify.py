"""amc_practice_amc8_mock_test_template:c2-715: right angles strictly between 12:00 noon and 6:00 PM."""
from fractions import Fraction as F
rel = lambda t: F(11, 2) * t % 360            # minute hand ahead of hour hand, t = minutes after noon

def moments(target, lo, hi):                  # strictly inside (lo, hi)
    return [t for t in (F(2, 11) * (target + 360 * k) for k in range(13)) if lo < t < hi]
right = lambda lo, hi: sorted(moments(90, lo, hi) + moments(270, lo, hi))
def scan(lo, hi, n=20):                       # independent: count sign changes of (separation - 90), hands stepped 1/n minute
    def sep(i):
        d = abs(F(6 * i, n) % 360 - F(i, 2 * n) % 360); return min(d, 360 - d)
    s = [sep(i) - 90 for i in range(lo * n, hi * n + 1)][1:-1]
    return sum(1 for a, b in zip(s, s[1:]) if a * b < 0) + sum(x == 0 for x in s)

choices = [5, 6, 10, 11, 12]
R = right(0, 360)
assert len(R) == scan(0, 360) == 11 == choices[3]
hm = lambda t: (int(t // 60) or 12, int(t % 60 + F(1, 2)))      # nearest minute
print([hm(t) for t in R])
# solution 1
C = moments(0, 0, 360)
assert [int(c // 60) for c in C] == [1, 2, 3, 4, 5] and hm(C[0]) == (1, 5)
q = F(90) / F(11, 2); assert 16 < q < F(33, 2)
assert hm(C[2]) == (3, 16) and C[2] - q == 180 and round(q) == 16
P = [x for c in C for x in (c - q, c + q)]
assert len(P) == 10 and all(0 < x < 360 for x in P) and set(R) - set(P) == {q}   # ten, plus the one after noon
nxt = moments(0, 360, 420)[0]; assert hm(nxt) == (6, 33) and nxt - q > 360
assert rel(0) == 0 and 0 - q < 0
# solution 2
assert 360 - 30 == 330 and 6 * 330 == 1980 and 1980 - 90 == 1890 and F(1890, 180) == F(21, 2)
assert all((F(11, 2) * t - 90) % 180 == 0 for t in R)
assert [rel(t) for t in R] == [90 if i % 2 == 0 else 270 for i in range(11)]     # ahead, behind, ahead, ...
# traps
per = [sum(t // 60 == h for t in R) for h in range(6)]
assert per == [2, 2, 1, 2, 2, 2] and 2 * 6 == 12 and sum(p == 2 for p in per) > 3
assert [hm(t) for t in R if t // 60 == 2] == [(2, 27)] and 180 in R
assert hm(R[0]) == (12, 16) and hm(R[-1]) == (5, 44) and len(R) - 1 == 10
assert len(C) == 5
# variant: noon to 4:00
v = right(0, 240)
assert len(v) == scan(0, 240) == 7 and 4 * 330 == 1320 and 1320 - 90 == 1230 and 6 * 180 == 1080 <= 1230 < 7 * 180
assert rel(240) not in (90, 270) and rel(360) not in (90, 270)
print('OK: 11 (index 3); variant 7')
