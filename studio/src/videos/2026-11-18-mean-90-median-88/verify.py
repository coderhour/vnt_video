"""Verify 2026-11-18-mean-90-median-88 (amc_practice_amc8_mock_test_template:c2-666).

Twelve whole-number scores 0..100, mean 90, median 88. Lowest possible lowest score?
Choices: A 28, B 40, C 52, D 64, E 76; bank correct_index = 2 (C 52).
"""
from fractions import Fraction

CHOICES = [28, 40, 52, 64, 76]
CORRECT_INDEX = 2


def min_lowest(n, mean, median, top=100):
    """Brute force over every sorted list of n whole scores in 0..top (bitset DP on sums).
    Returns the smallest possible lowest score with the given mean and median."""
    total = n * mean
    assert total == int(total)
    total = int(total)
    vals = range(top + 1)
    for s1 in vals:
        # f[v] = bitmask of reachable sums of a sorted prefix ending at value v
        f = [0] * (top + 1)
        f[s1] = 1 << s1
        for pos in range(2, n + 1):
            g = [0] * (top + 1)
            run = 0
            for v in vals:
                run |= f[v]  # any prefix ending at u <= v
                g[v] = run << v
            if n % 2 == 1 and pos == (n + 1) // 2:
                g = [g[v] if v == median else 0 for v in vals]
            if n % 2 == 0 and pos == n // 2 + 1:
                # pair (pos-1, pos) must sum to 2*median: rebuild g from f with u + v = 2*median
                g = [0] * (top + 1)
                for u in vals:
                    v = 2 * median - u
                    if 0 <= v <= top and v >= u and f[u]:
                        g[v] |= f[u] << v
            f = g
        if any((m >> total) & 1 for m in f):
            return s1
    return None


ans = min_lowest(12, 90, 88)
print("brute-force lowest:", ans)
assert ans == 52 and CHOICES[CORRECT_INDEX] == ans

# Witness list
best = [52] + [88] * 6 + [100] * 5
assert sorted(best) == best and sum(best) == 1080 and len(best) == 12
assert Fraction(best[5] + best[6], 2) == 88 and Fraction(sum(best), 12) == 90

# Solution 1 numbers
assert 12 * 90 == 1080
assert 5 * 100 == 500
assert 2 * 88 == 176
assert 4 * 88 == 352
assert 500 + 176 + 352 == 1028
assert 1080 - 1028 == 52
# split 87 / 89 instead: the four below each lose a point -> lowest goes UP by four
split = 1080 - 500 - (87 + 89) - 4 * 87
assert split == 56 and split - 52 == 4
# sixth > 88 forces seventh < sixth
for s6 in range(89, 101):
    assert 176 - s6 < s6
# every allowed sixth score: lowest = 1080 - 500 - 176 - 4*s6, smallest at s6 = 88
assert min(1080 - 500 - 176 - 4 * s6 for s6 in range(0, 89)) == 52

# Solution 2: balance around 90
up = 5 * (100 - 90)
down = 6 * (90 - 88)  # second through seventh
assert (up, down, up - down) == (50, 12, 38)
assert 90 - 38 == 52

# Traps
assert 100 - 88 == 12
assert [CHOICES[i + 1] - CHOICES[i] for i in range(4)] == [12] * 4
# A 28: total from the median instead of the mean
assert 12 * 88 == 1056 and 1056 - 1028 == 28
# B 40: seventh score pushed to 100 -> six hundreds, five 88s (2nd..6th)
assert 1080 - 600 - 5 * 88 == 40
assert Fraction(88 + 100, 2) == 94  # median broken
# D 64: middle pair taken as 7th and 8th -> four hundreds, seven 88s (2nd..8th)
assert 1080 - 4 * 100 - 7 * 88 == 64
# E 76: the sixth score if the seventh were 100
assert 176 - 100 == 76
for v, k in [(28, None), (40, 6), (64, 4)]:
    if k is not None:
        assert 1080 - k * 100 - (11 - k) * 88 == v

# Variant: nine students, mean 90, median 86 -> median is the 5th score
v = min_lowest(9, 90, 86)
print("variant lowest:", v)
assert v == 66
assert 9 * 90 == 810 and 4 * 100 == 400 and 3 * 86 == 258
assert 810 - 400 - 86 - 258 == 66
assert 400 + 86 + 258 == 744 and 4 * 86 == 344 and 810 - 400 - 344 == 66
vb = [66] + [86] * 4 + [100] * 4
assert sorted(vb) == vb and sum(vb) == 810 and vb[4] == 86
# balance check for the variant
assert 4 * 10 == 40 and 4 * 4 == 16 and 40 - 16 == 24 and 90 - 24 == 66

print("all checks passed")

# Trap working as spoken
assert 6 * 100 + 5 * 88 == 1040 and 1080 - 1040 == 40
assert 4 * 100 + 7 * 88 == 1016 and 1080 - 1016 == 64
print("trap working checked")
