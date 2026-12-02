"""Verify amc_practice_amc10_algebra_template:c2-032 (answer 54, choice B) and the variant (990).

f(x) = 2x on [0, 1/2], 2 - 2x on [1/2, 1]  (the "robot doubles its distance, bouncing off the far wall" map).
Count x in [0,1] with f^6(x) = x but f(x) != x, f^2(x) != x, f^3(x) != x.
"""
from fractions import Fraction as F
from itertools import product


def f(x):
    return 2 * x if x <= F(1, 2) else 2 - 2 * x


def fn(x, n):
    for _ in range(n):
        x = f(x)
    return x


def fixed_points(n):
    """Exact solutions of f^n(x) = x: f^n is linear on each [k/2^n, (k+1)/2^n]; solve each piece."""
    N = 2 ** n
    sols = set()
    for k in range(N):
        a, b = F(k, N), F(k + 1, N)
        ya, yb = fn(a, n), fn(b, n)
        # piece is the line through (a,ya),(b,yb); intersect with y = x
        slope = (yb - ya) / (b - a)
        assert abs(slope) == N and {ya, yb} == {0, 1}  # each piece spans full height 0..1
        x = (ya - slope * a) / (1 - slope)
        if a <= x <= b:
            sols.add(x)
    return sols


# Graph facts used in the video
counts = {n: len(fixed_points(n)) for n in range(1, 11)}
for n, c in counts.items():
    assert c == 2 ** n, (n, c)
print("solutions of f^n(x)=x:", counts)

# Cross-check by independent rational search: fixed points of f^n are 2k/(2^n - 1) or 2k/(2^n + 1)
for n in (1, 2, 3, 6):
    cand = {F(2 * k, 2 ** n - 1) for k in range(2 ** n)} | {F(2 * k, 2 ** n + 1) for k in range(2 ** n + 1)}
    brute = {x for x in cand if 0 <= x <= 1 and fn(x, n) == x}
    assert brute == fixed_points(n), n

S1, S2, S3, S6 = (fixed_points(n) for n in (1, 2, 3, 6))
print("f(x)=x:", sorted(S1))
print("f(f(x))=x:", sorted(S2))
print("f^3(x)=x:", sorted(S3))

# Nesting facts used on screen
assert S1 <= S2 and S1 <= S3 and S2 <= S6 and S3 <= S6
assert S2 & S3 == S1  # back after 2 and after 3 => back after 1

ans = {x for x in S6 if fn(x, 1) != x and fn(x, 2) != x and fn(x, 3) != x}
assert len(ans) == 54
assert 64 - 8 - 4 + 2 == 54
print("answer:", len(ans))

# Solution 2: sort by first return time
def period(x):
    for k in range(1, 100):
        if fn(x, k) == x:
            return k


from collections import Counter
per = Counter(period(x) for x in S6)
print("first return times among the 64:", dict(per))
assert per == {1: 2, 2: 2, 3: 6, 6: 54}
assert 54 % 6 == 0 and 54 // 6 == 9   # 9 loops of 6
assert 6 % 3 == 0 and 2 % 2 == 0      # two loops of 3, one loop of 2
# exact-2 loop: 2/5 <-> 4/5 ; fixed points 0, 2/3
assert S1 == {F(0), F(2, 3)}
assert S2 - S1 == {F(2, 5), F(4, 5)} and f(F(2, 5)) == F(4, 5) and f(F(4, 5)) == F(2, 5)
# the 3-loops
loops3 = sorted(S3 - S1)
print("exact period 3:", loops3)
assert loops3 == [F(2, 9), F(2, 7), F(4, 9), F(4, 7), F(6, 7), F(8, 9)]
assert [f(F(2, 7)), f(F(4, 7))] == [F(4, 7), F(6, 7)] and f(F(6, 7)) == F(2, 7)
assert [f(F(2, 9)), f(F(4, 9))] == [F(4, 9), F(8, 9)] and f(F(8, 9)) == F(2, 9)
# one example 6-loop for the screen
x = F(2, 63)
orbit = [fn(x, k) for k in range(7)]
print("example 6-loop:", orbit)
assert orbit[6] == x and period(x) == 6

# Wrong choices
traps = {"A": 64 - 8 - 4, "C": 64 - 8, "D": 64 - 4, "E": 64 - 2}
assert traps == {"A": 52, "C": 56, "D": 60, "E": 62}
choices = [52, 54, 56, 60, 62]
assert choices.index(54) == 1  # correct_index 1

# No double counting at corners: corners are at x = k/2^n with value 0 or 1; y = x there only at x = 0
for n in (1, 2, 3, 6):
    N = 2 ** n
    hits = [F(k, N) for k in range(N + 1) if fn(F(k, N), n) == F(k, N)]
    assert hits == [0], (n, hits)

# Variant: f applied 10 times = x, but f(x), f(f(x)), f^5(x) != x
S10, S5 = fixed_points(10), fixed_points(5)
assert len(S10) == 1024 and len(S5) == 32
assert S5 & S2 == S1
var = {x for x in S10 if fn(x, 1) != x and fn(x, 2) != x and fn(x, 5) != x}
assert len(var) == 1024 - 32 - 4 + 2 == 990
assert Counter(period(x) for x in S10) == {1: 2, 2: 2, 5: 30, 10: 990}
assert 990 % 10 == 0
print("variant:", len(var), " (traps: 1024-32-4 =", 1024 - 32 - 4, ", 1024-32 =", 1024 - 32, ")")
print("ALL CHECKS PASS")
