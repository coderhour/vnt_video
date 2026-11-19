"""Verify 2026-11-17-mean-median-up-2 (amc_practice_amc8_mock_test_template:c2-668).

Five positive whole numbers, mean 10. A sixth whole number is added; the mean and the
median both go up by exactly 2. Greatest possible median of the original five?
"""
from fractions import Fraction as F

CHOICES = [12, 13, 14, 16, 18]
CORRECT_INDEX = 1


def median(xs):
    s = sorted(xs)
    n = len(s)
    return F(s[n // 2]) if n % 2 else F(s[n // 2 - 1] + s[n // 2], 2)


def lists5(total, lo=1):
    """All non-decreasing 5-tuples of whole numbers >= lo with the given sum."""
    def rec(k, start, left):
        if k == 1:
            if left >= start:
                yield (left,)
            return
        for v in range(start, left // k + 1):
            for rest in rec(k - 1, v, left - v):
                yield (v,) + rest
    yield from rec(5, lo, total)


def solve(mean, up, lo=1, distinct=False, use_median=True):
    total = 5 * mean
    best, ex = None, None
    for L in lists5(total, lo):
        if distinct and len(set(L)) < 5:
            continue
        for x in range(0, 300):  # sixth whole number (brute force, not assumed)
            M = L + (x,)
            if F(sum(M), 6) != mean + up:
                continue
            if use_median and median(M) != median(L) + up:
                continue
            if best is None or L[2] > best:
                best, ex = L[2], (L, x)
    return best, ex


# --- the answer, brute force
ans, ex = solve(10, 2)
print("answer:", ans, "example:", ex)
assert ans == 13 and CHOICES[CORRECT_INDEX] == ans
print("-> choice", "ABCDE"[CORRECT_INDEX])

# --- Solution 1 numbers
assert 5 * 10 == 50 and 10 + 2 == 12 and 6 * 12 == 72 and 72 - 50 == 22
# the sixth number is forced to be 22 in every valid list
xs = {x for L in lists5(50) for x in [72 - 50] if median(L + (x,)) == median(L) + 2}
assert xs == {22}
# in every valid list, 22 sits after d and d = c + 4
for L in lists5(50):
    if median(L + (22,)) == median(L) + 2:
        a, b, c, d, e = L
        assert 22 >= d and d == c + 4, L
# 22 at/before c would force c >= 22, so c + d + e >= 66 > 50
assert 3 * 22 == 66 > 50
# cheapest list 1, 1, c, c+4, c+4 = 3c + 10 <= 50
assert all(1 + 1 + c + (c + 4) + (c + 4) == 3 * c + 10 for c in range(30))
assert 50 - 10 == 40 and F(40, 3) == 13 + F(1, 3)
assert 1 + 1 + 13 + 17 + 17 == 49 and 1 + 1 + 13 + 17 + 18 == 50
M = (1, 1, 13, 17, 18, 22)
assert median(M) == 15 == F(13 + 17, 2) == 13 + 2 and F(sum(M), 6) == 12
assert median((1, 1, 13, 17, 18)) == 13

# --- Solution 2: test the choices from the top (cheapest list 3c + 10)
for c, s in [(18, 64), (16, 58), (14, 52), (13, 49)]:
    assert 1 + 1 + c + (c + 4) + (c + 4) == s
    assert (s <= 50) == (c == 13)
    # and brute force agrees: some valid list with median c exists iff cheapest <= 50
    ok = any(L[2] == c and median(L + (22,)) == c + 2 for L in lists5(50))
    assert ok == (s <= 50), c
assert 1 + 1 + 18 + 22 + 22 == 64

# --- Traps
# E 18: 22 right after the median: (c + 22)/2 = c + 2 -> c = 18, then d, e > 22
assert F(18 + 22, 2) == 20 == 18 + 2
assert 1 + 1 + 18 + 23 + 23 > 50
# D 16: ignore the median rule -> 1, 1, 16, 16, 16
ans_d, ex_d = solve(10, 2, use_median=False)
assert ans_d == 16 and 1 + 1 + 16 + 16 + 16 == 50, ex_d
assert median((1, 1, 16, 16, 16, 22)) == 16
# C 14: allow zeros -> 0, 0, 14, 18, 18
ans_c, ex_c = solve(10, 2, lo=0)
assert ans_c == 14 and 0 + 0 + 14 + 18 + 18 == 50, ex_c
# A 12: all five different -> 1, 2, c, c+4, c+5 = 3c + 12 <= 50
ans_a, ex_a = solve(10, 2, distinct=True)
assert ans_a == 12, ex_a
assert 1 + 2 + 12 + 16 + 19 == 50 and 1 + 2 + 13 + 17 + 18 == 51
print("traps: A", ans_a, ex_a, "| C", ans_c, ex_c, "| D", ans_d, ex_d)

# --- Variant: mean 12, both go up by 3
v, vex = solve(12, 3)
print("variant:", v, vex)
assert v == 15
assert 5 * 12 == 60 and 12 + 3 == 15 and 6 * 15 == 90 and 90 - 60 == 30
for L in lists5(60):
    if median(L + (30,)) == median(L) + 3:
        assert 30 >= L[3] and L[3] == L[2] + 6, L
assert all(1 + 1 + c + 2 * (c + 6) == 3 * c + 14 for c in range(30))
assert 60 - 14 == 46 and F(46, 3) == 15 + F(1, 3)
assert 1 + 1 + 15 + 21 + 21 == 59 and 1 + 1 + 15 + 21 + 22 == 60
assert median((1, 1, 15, 21, 22, 30)) == 18 == 15 + 3
print("all checks pass")
