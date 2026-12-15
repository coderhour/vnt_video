"""Checks for 2026-12-15-clock-shift-subsets (amc_practice_amc10_counting_template:c2-036).

Question: how many subsets of {1..12} (empty set included) have a sum that is a multiple of 13?
Choices: A 312, B 315, C 316 (correct_index 2), D 320, E 328.
"""
from itertools import combinations
from math import comb

CHOICES = [312, 315, 316, 320, 328]
CORRECT_INDEX = 2


def piles(n, m):
    """Subsets of {1..n} sorted by sum mod m (brute force over all 2^n)."""
    out = [0] * m
    for mask in range(1 << n):
        s = sum(i + 1 for i in range(n) if mask >> i & 1)
        out[s % m] += 1
    return out


# ---- brute force: the answer -------------------------------------------------
P = piles(12, 13)
ans = P[0]
assert sum(P) == 4096 == 2 ** 12
assert ans == 316, ans
assert CHOICES[CORRECT_INDEX] == ans
assert ans == (2 ** 12 + 12) // 13
# every other remainder pile holds exactly 315 (sol1 L "every other remainder", traps)
assert all(P[r] == 315 for r in range(1, 13))
assert 316 + 12 * 315 == 4096
# 4096 / 13 rounded down is 315 (trap B), and leaving out the empty set gives 315 (bank note)
assert 4096 // 13 == 315 and ans - 1 == 315
print("answer 316 ok; piles:", P)

# ---- solution 1: add 0, shift around a 13-spot clock ---------------------------
U = list(range(13))  # 0..12


def shift(S):
    return frozenset((x + 1) % 13 for x in S)


example = frozenset({2, 5, 9})
assert sum(example) == 16 and sum(shift(example)) == 19 and shift(example) == {3, 6, 10}
cyc = [example]
for _ in range(12):
    cyc.append(shift(cyc[-1]))
assert shift(cyc[-1]) == example  # 13 shifts = home
rems = [sum(S) % 13 for S in cyc]
assert rems == [3, 6, 9, 12, 2, 5, 8, 11, 1, 4, 7, 10, 0], rems
assert cyc[12] == {1, 4, 8} and sum(cyc[12]) == 13
assert len(set(cyc)) == 13
# a k-subset's sum moves by k mod 13 per shift (wrap 12 -> 0 included)
for k in range(14):
    for S in combinations(U, k):
        S = frozenset(S)
        assert (sum(shift(S)) - sum(S) - k) % 13 == 0
# jumps of k on a 13-clock (k = 1..12) never come home early: 13 is prime
for k in range(1, 13):
    assert all((j * k) % 13 != 0 for j in range(1, 13))
    assert len({(j * k) % 13 for j in range(13)}) == 13
# cycles: every subset of {0..12} except empty and full lies in a cycle of exactly 13 with one sum-0 member
seen = set()
n_cycles = 0
fixed = []
for mask in range(1 << 13):
    S = frozenset(i for i in range(13) if mask >> i & 1)
    if S in seen:
        continue
    orbit = [S]
    while shift(orbit[-1]) != S:
        orbit.append(shift(orbit[-1]))
    seen.update(orbit)
    if len(orbit) == 1:
        fixed.append(S)
        continue
    assert len(orbit) == 13
    assert sorted(sum(T) % 13 for T in orbit) == list(range(13))
    n_cycles += 1
assert sorted(map(len, fixed)) == [0, 13]
assert 2 ** 13 == 8192 and 8192 - 2 == 8190 and 8190 // 13 == 630 == n_cycles
assert sum(range(13)) == 78 == 6 * 13
big = piles13 = [0] * 13
for mask in range(1 << 13):
    big[sum(i for i in range(13) if mask >> i & 1) % 13] += 1
assert big[0] == 632 == 630 + 2
assert all(big[r] == 630 for r in range(1, 13))
assert 632 // 2 == 316 and 630 // 2 == 315
print("solution 1 (shift) ok: 630 cycles, 632 with zero, halve -> 316")

# ---- solution 2: size-by-size ladder ------------------------------------------
a = [0] * 13
for k in range(13):
    for S in combinations(range(1, 13), k):
        if sum(S) % 13 == 0:
            a[k] += 1
assert a == [1, 0, 6, 16, 39, 60, 72, 60, 39, 16, 6, 0, 1], a
per = [comb(13, k) // 13 for k in range(1, 7)]
assert [comb(13, k) for k in range(1, 7)] == [13, 78, 286, 715, 1287, 1716]
assert per == [1, 6, 22, 55, 99, 132]
for k in range(1, 13):
    assert comb(13, k) % 13 == 0
    assert a[k] + a[k - 1] == comb(13, k) // 13
# ladder steps as spoken
assert 1 - 1 == a[1] == 0
assert 6 - 0 == a[2] == 6
assert 22 - 6 == a[3] == 16
assert 55 - 16 == a[4] == 39
assert 99 - 39 == a[5] == 60
assert 132 - 60 == a[6] == 72
# pairs adding to 13
assert sorted(S for S in combinations(range(1, 13), 2) if sum(S) == 13) == [(1, 12), (2, 11), (3, 10), (4, 9), (5, 8), (6, 7)]
# mirror: complement of a good subset is good (78 = 6 x 13)
assert sum(range(1, 13)) == 78
assert all(a[k] == a[12 - k] for k in range(13))
assert 2 * (1 + 0 + 6 + 16 + 39 + 60) == 244 and 244 + 72 == 316 == sum(a)
print("solution 2 (ladder) ok:", a)

# ---- variant: subsets of {1..6}, sum a multiple of 7 ----------------------------
V = piles(6, 7)
assert V[0] == 10, V
assert 2 ** 7 == 128 and 128 - 2 == 126 and 126 // 7 == 18 and 18 + 2 == 20 and 20 // 2 == 10
assert all(V[r] == 9 for r in range(1, 7))
good = [S for k in range(7) for S in combinations(range(1, 7), k) if sum(S) % 7 == 0]
assert len(good) == 10
print("variant ok: 10 subsets:", good)

# ---- wrong choices -----------------------------------------------------------
for c in CHOICES:
    if c != 316:
        assert c != P[0]
# with twelve piles of 315, only 316 is left for the zero pile
assert 4096 - 12 * 315 == 316
print("all checks passed")
