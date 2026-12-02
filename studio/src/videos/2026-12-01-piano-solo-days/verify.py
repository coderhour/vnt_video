"""Verify c1-381: Ann every 3, Ben every 4, Cal every 5 days; days 1..120; exactly one practices."""
from math import lcm

CHOICES = [40, 52, 58, 70, 94]
CORRECT_INDEX = 1

def counts(periods, N):
    days = range(1, N + 1)
    k = [sum(d % p == 0 for p in periods) for d in days]
    return {n: k.count(n) for n in range(4)}

def mult(p, N):
    return N // p

# --- main problem, brute force
c = counts((3, 4, 5), 120)
assert c[1] == CHOICES[CORRECT_INDEX] == 52
assert c[2] == 18 and c[3] == 2 and c[0] == 48
# singles / pairs / triple
a, b, cc = mult(3, 120), mult(4, 120), mult(5, 120)
assert (a, b, cc) == (40, 30, 24) and a + b + cc == 94
ab, ac, bc = mult(lcm(3, 4), 120), mult(lcm(3, 5), 120), mult(lcm(4, 5), 120)
assert (lcm(3, 4), lcm(3, 5), lcm(4, 5), lcm(3, 4, 5)) == (12, 15, 20, 60)
assert (ab, ac, bc) == (10, 8, 6) and ab + ac + bc == 24
t = mult(60, 120)
assert t == 2
# Solution 1: each person alone
ann = 40 - 10 - 8 + 2; ben = 30 - 10 - 6 + 2; cal = 24 - 8 - 6 + 2
assert (ann, ben, cal) == (24, 16, 12) and ann + ben + cal == 52
assert 40 - 10 - 8 == 22  # spoken: removed twice → add back
# brute force the per-person alone counts
assert sum(1 for d in range(1, 121) if d % 3 == 0 and d % 4 and d % 5) == 24
assert sum(1 for d in range(1, 121) if d % 4 == 0 and d % 3 and d % 5) == 16
assert sum(1 for d in range(1, 121) if d % 5 == 0 and d % 3 and d % 4) == 12
# all-three days are 60 and 120
assert [d for d in range(1, 121) if d % 60 == 0] == [60, 120]
# Solution 2: tally (singles total S1, pair total S2, triple S3); weights 1, -2, +3
for k, (s1, s2, s3) in {1: (1, 0, 0), 2: (2, 1, 0), 3: (3, 3, 1)}.items():
    val = s1 - 2 * s2 + 3 * s3
    assert val == (1 if k == 1 else 0), k
assert 3 - 2 * 3 == -3 and -3 + 3 == 0   # spoken for the all-three day
assert 2 - 2 * 1 == 0
assert 94 - 2 * 24 == 46 and 2 * 24 == 48 and 3 * 2 == 6 and 46 + 6 == 52
# also: the pattern repeats every 60 days, half of it is 26
assert counts((3, 4, 5), 60)[1] == 26 and 26 * 2 == 52

# --- traps
assert 40 == a                       # 40: Ann alone, ignoring others (choice note)
assert 94 == a + b + cc              # 94: no overlap removed (choice note)
assert 94 - 24 == 70                 # 70: pairs removed once, no add back (choice note)
union = 94 - 24 + 2
assert union == 72 == c[1] + c[2] + c[3]   # at least one practises
assert 72 - 52 == 20 == c[2] + c[3]        # duo and trio days still inside
# 58 (no choice note): remove only the pure two-person days, twice each, forget the all-three days
pure = (ab - t, ac - t, bc - t)
assert pure == (8, 6, 4) and sum(pure) == 18 == c[2]
assert 94 - 2 * 18 == 58 and 2 * 18 == 36
assert 58 - 52 == 6 == 3 * 2          # the 2 all-three days still in, 3 times each

# --- variant: every 2, 3, 5 days, days 1..60
v = counts((2, 3, 5), 60)
assert v[1] == 28
assert (60 // 2, 60 // 3, 60 // 5) == (30, 20, 12) and 30 + 20 + 12 == 62
assert (60 // 6, 60 // 10, 60 // 15) == (10, 6, 4) and 10 + 6 + 4 == 20
assert 60 // 30 == 2
assert 62 - 2 * 20 + 3 * 2 == 28 and 62 - 40 == 22 and 22 + 6 == 28
assert 28 not in (62, 30, 42)  # variant answer differs from easy wrong totals

# --- off-scale check: intro strip shows days 1..15 only; no number on it is 52 or near
strip = list(range(1, 16))
assert max(strip) < 40
print("all checks pass: answer", c[1], "variant", v[1])
