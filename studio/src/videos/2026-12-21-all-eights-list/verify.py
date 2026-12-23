"""Verify c2-670: 8 positive whole numbers, mean 8, median 8, range 8, 8 the unique mode. Largest possible number?
Also the variant (6 numbers, mean 10, median 10, range 12, 10 unique mode) and every number the narration says."""
from collections import Counter

def lists(n, total, lo=1):
    """All non-decreasing lists of n whole numbers >= lo with the given total."""
    if n == 0:
        if total == 0:
            yield ()
        return
    for x in range(lo, total // n + 1):
        for rest in lists(n - 1, total - x, x):
            yield (x,) + rest

def ok(L, c, rng):
    n = len(L)
    med2 = L[n // 2 - 1] + L[n // 2]
    if med2 != 2 * c or L[-1] - L[0] != rng:
        return False
    cnt = Counter(L)
    return all(cnt[c] > v for k, v in cnt.items() if k != c)

# ---- main question
good = [L for L in lists(8, 64) if ok(L, 8, 8)]
best = max(L[-1] for L in good)
choices = [12, 13, 14, 15, 16]
assert best == 14 and choices.index(best) == 2, best
only14 = [L for L in good if L[-1] == 14]
assert only14 == [(6, 6, 6, 8, 8, 8, 8, 14)], only14   # the list is forced
assert sum(only14[0]) == 64 and 8 * 8 == 64
# every largest value that works
print("largest values that work:", sorted({L[-1] for L in good}))
assert {12, 13} <= {L[-1] for L in good}
# example lists spoken for choices A and B
for L in [(4, 8, 8, 8, 8, 8, 8, 12), (5, 7, 7, 8, 8, 8, 8, 13)]:
    assert sum(L) == 64 and ok(L, 8, 8), L

# Solution 1 (push the others low): three smallest = M-8, 4th+5th = 16, 6th and 7th >= 8
for M in range(9, 20):
    least = 3 * (M - 8) + 16 + 8 + 8 + M
    assert least == 4 * M + 8
assert 4 * 14 + 8 == 64 and 4 * 15 + 8 == 68
assert 7 + 7 + 7 + 8 + 8 + 8 + 8 + 15 == 68 and 68 - 64 == 4
assert 6 + 6 + 6 + 8 + 8 + 8 + 8 + 14 == 64
assert (64 - 8) / 4 == 14   # 4M + 8 <= 64 -> 4M <= 56 -> M <= 14

# Solution 2 (balance around 8): top sticks up M-8; at most 3 numbers below 8, each at most 16-M below
for M in range(9, 17):
    up, down = M - 8, 3 * (16 - M)
    assert (up <= down) == (M <= 14)
assert (14 - 8, 3 * (8 - 6)) == (6, 6)
assert (15 - 8, 3 * (8 - 7)) == (7, 3)
# the 4th and 5th cancel: a pair adding to 16 sits 0 net from 8
# only three numbers can sit below 8: the 5th..8th are >= 8
for L in good:
    assert all(x >= 8 for x in L[4:])
    assert sum(1 for x in L if x < 8) <= 4
    assert sum(x - 8 for x in L) == 0
# the balance claim: the 4th and 5th cancel, so only the first three can sit below 8 net,
# each at most 16 - M below; the top sits M - 8 above
for L in good:
    M = L[-1]
    assert (L[3] - 8) + (L[4] - 8) == 0
    assert M - 8 <= sum(8 - x for x in L[:3])
    assert all(8 - x <= 16 - M for x in L[:3])

# ---- traps
assert 8 + 8 == 16                         # E: range added to the mean
# E: with 16 the smallest is 8, all >= 8, mean 8 -> all 8s, range 0
assert 16 - 8 == 8 and 8 * 8 == 64
# D: 15 -> smallest 7 -> least sum 68 > 64
assert 15 - 8 == 7

# ---- variant: 6 numbers, mean 10, median 10, range 12, 10 the unique mode
vgood = [L for L in lists(6, 60) if ok(L, 10, 12)]
vbest = max(L[-1] for L in vgood)
assert vbest == 18, vbest
assert [L for L in vgood if L[-1] == 18] == [(6, 6, 10, 10, 10, 18)]
assert 6 * 10 == 60
# push: 2 smallest = M-12, 3rd+4th = 20, 5th >= 10, top M -> 3M - 24 + 30 = 3M + 6
for M in range(13, 25):
    assert 2 * (M - 12) + 20 + 10 + M == 3 * M + 6
assert 3 * 18 + 6 == 60 and 3 * 19 + 6 == 63
assert 6 + 6 + 10 + 10 + 10 + 18 == 60
assert (18 - 10, 2 * (10 - 6)) == (8, 8)
# spoken extras
from collections import Counter as C
c = C(only14[0]); assert (c[8], c[6]) == (4, 3)
cv = C((6, 6, 10, 10, 10, 18)); assert (cv[10], cv[6]) == (3, 2)
assert 60 - 6 == 54 and 54 / 3 == 18 and 64 - 8 == 56
# E with 16 on top: smallest 8, every number >= 8 -> lowest total 8*7 + 16 = 72 > 64 (mean > 8)
assert 7 * 8 + 16 == 72 > 64 and 4 * 16 + 8 == 72
assert 14 - 6 == 8 and (8 + 8) / 2 == 8 and 15 - 8 == 7 and 8 - 7 == 1 and 3 * 1 == 3
assert 14 - 8 == 6 and 8 - 6 == 2 and 3 * 2 == 6
assert 18 - 12 == 6 and 2 * (18 - 12) + 20 + 10 + 18 == 60
print("main:", best, only14, " variant:", vbest)
print("OK")
