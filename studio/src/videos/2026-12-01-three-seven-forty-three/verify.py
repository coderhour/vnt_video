"""Verification for amc_practice_amc10_algebra_template:c4-071.
a1 = 3, a_{n+1} = a_n^2 - a_n + 1.  Sum of 1/a_n = ?  Bank answer: index 1 = 1/2."""
from fractions import Fraction as F

def terms(a1, k):
    a = [a1]
    for _ in range(k - 1):
        a.append(a[-1] ** 2 - a[-1] + 1)
    return a

# --- the question -------------------------------------------------------
a = terms(3, 8)
assert a[:5] == [3, 7, 43, 1807, 3263443]
assert 3**2 - 3 + 1 == 7 and 7**2 - 7 + 1 == 43 and 43**2 - 43 + 1 == 1807
assert 43**2 == 1849 and 1849 - 43 + 1 == 1807

# Solution 1: partial sums and the gap to one half
S = F(0)
partial = []
for t in a:
    S += F(1, t)
    partial.append(S)
assert partial[0] == F(1, 3)
assert partial[1] == F(10, 21)
assert partial[2] == F(451, 903)
for n in range(len(a) - 1):
    gap = F(1, 2) - partial[n]
    assert gap == F(1, a[n + 1] - 1), n          # gap = 1/(next term - 1)
    assert gap > 0                                # every partial total stays below 1/2
assert [F(1, 2) - p for p in partial[:3]] == [F(1, 6), F(1, 42), F(1, 1806)]
assert 6 == 7 - 1 and 42 == 43 - 1 and 1806 == 1807 - 1
# gaps go to zero: after 8 terms the gap is astronomically small
assert F(1, 2) - partial[-1] < F(1, 10**100)

# Solution 2: split the half, 1/n = 1/(n+1) + 1/(n(n+1))
for n in range(1, 200):
    assert F(1, n) == F(1, n + 1) + F(1, n * (n + 1))
    assert F(1, n) - F(1, n + 1) == F(1, n * (n + 1))
assert F(1, 2) == F(1, 3) + F(1, 6)
assert F(1, 6) == F(1, 7) + F(1, 42)
assert F(1, 42) == F(1, 43) + F(1, 1806)
# kept bottom a: leftover bottom (a-1)a = a^2 - a, next kept bottom = a^2 - a + 1 = the rule
for t in range(2, 500):
    assert (t - 1) * t == t * t - t
    assert (t - 1) * t + 1 == t * t - t + 1
# Telescoping identity: 1/a_n = 1/(a_n - 1) - 1/(a_{n+1} - 1)
for n in range(len(a) - 1):
    assert F(1, a[n]) == F(1, a[n] - 1) - F(1, a[n + 1] - 1)

# Compare with the bank
choices = [F(1, 3), F(1, 2), F(2, 3), F(3, 4), F(1)]
correct_index = 1
limit = F(1, a[0] - 1)
assert choices[correct_index] == limit == F(1, 2)
assert abs(float(partial[-1]) - 0.5) < 1e-15

# Trap stories ("what you'd get if ...")
assert choices[0] == F(1, a[0])                   # A: only the first pour
assert choices[2] == F(1, 3) / (1 - F(1, 2))      # C: if each pour were half the one before
assert F(1, 7) < F(1, 2) * F(1, 3)                 # ...but 1/7 is less than half of 1/3
assert all(c > F(1, 2) for c in choices[2:])       # C, D, E all exceed every partial total's ceiling

# --- variant: a1 = 4, same rule -> 1/3 ----------------------------------
v = terms(4, 8)
assert v[:3] == [4, 13, 157]
assert 4**2 - 4 + 1 == 13 and 13**2 - 13 + 1 == 157
assert F(1, 3) - F(1, 4) == F(1, 12) and 12 == 13 - 1
assert F(1, 12) == F(1, 13) + F(1, 156) and 156 == 157 - 1
Sv = sum(F(1, t) for t in v)
assert F(1, 3) - Sv == F(1, v[-1] ** 2 - v[-1])   # gap after 8 terms = 1/(a9 - 1)
assert 0 < F(1, 3) - Sv < F(1, 10**100)
# general: sum = 1/(a1 - 1)
for a1 in range(2, 12):
    t = terms(a1, 9)
    s = sum(F(1, x) for x in t)
    assert 0 < F(1, a1 - 1) - s < F(1, 10**30)

print("all checks passed: answer 1/2 (index 1); variant 1/3")
