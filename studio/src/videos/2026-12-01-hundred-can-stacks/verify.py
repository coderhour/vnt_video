"""Checks for 2026-12-01-hundred-can-stacks (amc_practice_amc10_algebra_template:c4-085).

Count arithmetic sequences of >= 3 positive integers with a positive integer common difference
and sum 100. Answer 20 (choice C, correct_index 2). Variant: sum 50 -> 8.
"""


def seqs(S, amin=1, dmin=1, nmin=3):
    """Brute force: every (n, a, d) with n terms, first term a, step d, sum S."""
    out = []
    for n in range(nmin, S + 2):
        for d in range(dmin, S + 1):
            for a in range(amin, S + 1):
                terms = [a + k * d for k in range(n)]
                s = sum(terms)
                if s == S:
                    out.append((n, a, d, terms))
                if s > S:
                    break
    return out


def by_len(lst):
    r = {}
    for n, *_ in lst:
        r[n] = r.get(n, 0) + 1
    return r


# ---- main question ----
main = seqs(100)
assert len(main) == 20
assert by_len(main) == {4: 8, 5: 9, 8: 2, 10: 1}
choices = [18, 19, 20, 22, 27]
assert choices.index(len(main)) == 2  # correct_index 2 -> choice C

# Solution 1: pair the ends. n * (first + last) = 2 * 100 for every sequence.
for n, a, d, t in main:
    assert n * (t[0] + t[-1]) == 200
    # every mirror pair has the same sum
    for i in range(n):
        assert t[i] + t[n - 1 - i] == t[0] + t[-1]

# example on screen: 7, 10, 13, 16
ex = [7, 10, 13, 16]
assert ex[0] + ex[3] == ex[1] + ex[2] == 23 and sum(ex) == 46 == 4 * 23 // 2

# length limit: smallest sum of n terms is 1 + 2 + ... + n
assert sum(range(1, 14)) == 91 and sum(range(1, 15)) == 105
assert all(n <= 13 for n, *_ in main)
# lengths 3..13 dividing 200
assert [n for n in range(3, 14) if 200 % n == 0] == [4, 5, 8, 10]
assert 200 == 2 * 2 * 2 * 5 * 5

# five terms: first + last = 40, middle term 20, first = 20 - 2d >= 1 -> d = 1..9
five = sorted(t for n, a, d, t in main if n == 5)
assert all(t[2] == 20 for t in five)
assert [t[1] - t[0] for t in five] == list(range(9, 0, -1)) or sorted(t[1] - t[0] for t in five) == list(range(1, 10))
assert [18, 19, 20, 21, 22] in five and [16, 18, 20, 22, 24] in five and [2, 11, 20, 29, 38] in five
assert 20 - 2 * 10 == 0  # step 10 would start at zero

# four terms: middle pair adds to 50, sits half a step either side of 25 -> d even, d = 2..16
four = [(d, t) for n, a, d, t in main if n == 4]
assert sorted(d for d, _ in four) == list(range(2, 17, 2))
assert [22, 24, 26, 28] in [t for _, t in four] and [1, 17, 33, 49] in [t for _, t in four]
assert all(t[1] + t[2] == 50 for _, t in four)
assert 25 - 3 * 18 / 2 < 1  # step 18 would start at -2

# eight terms: first + last = 25 (odd) -> 7 steps odd -> d odd; d = 1, 3
eight = sorted((d, t) for n, a, d, t in main if n == 8)
assert eight == [(1, list(range(9, 17))), (3, [2, 5, 8, 11, 14, 17, 20, 23])]
assert 25 - 7 * 5 == -10  # step 5: two first terms would be -10

# ten terms: first + last = 20, 2a + 9d = 20 -> d even; d = 2 only
ten = [t for n, a, d, t in main if n == 10]
assert ten == [list(range(1, 20, 2))]
assert 20 - 9 * 4 < 0  # step 4 is already too big

assert 8 + 9 + 2 + 1 == 20

# Solution 2: blocks. sum = n * top + T * step with T = 0 + 1 + ... + (n - 1)
T = {n: n * (n - 1) // 2 for n in range(3, 14)}
assert T[4] == 6 and T[5] == 10 and T[6] == 15 and T[7] == 21 and T[8] == 28 and T[10] == 45
for n, a, d, t in main:
    assert n * a + T[n] * d == 100
# excluded lengths: n and T(n) share a factor that does not divide 100
reason = {3: 3, 6: 3, 7: 7, 9: 9, 11: 11, 12: 3, 13: 13}
for n, f in reason.items():
    assert n % f == 0 and T[n] % f == 0 and 100 % f != 0, n
    assert by_len(main).get(n, 0) == 0
# five rows: 5 top + 10 step = 100 -> top + 2 step = 20
assert all(a + 2 * d == 20 for n, a, d, t in main if n == 5)
# four rows: 4 top + 6 step = 100
assert all(4 * a + 6 * d == 100 for n, a, d, t in main if n == 4)

# ---- traps ----
# E 27: allow step 0 (flat lists of >= 3 equal terms): +7
flat = seqs(100, dmin=0)
assert len(flat) == 27
flat_only = [t for n, a, d, t in flat if d == 0]
assert len(flat_only) == 7 and sorted(len(t) for t in flat_only) == [4, 5, 10, 20, 25, 50, 100]
assert [20] * 5 in flat_only
# A 18: forget the two eight-term lists
assert 20 - 2 == 18
# B 19: forget the ten-term list (odd numbers 1..19)
assert 20 - 1 == 19 and sum(range(1, 20, 2)) == 100
# D 22: five-term step run from 0 to 10 (11 values) instead of 1 to 9
assert len(range(0, 11)) == 11 and 8 + 11 + 2 + 1 == 22
assert [20 - 2 * 10 + 10 * k for k in range(5)] == [0, 10, 20, 30, 40]  # step 10 starts at zero

# ---- variant: sum 50 ----
var = seqs(50)
assert len(var) == 8 and by_len(var) == {4: 4, 5: 4}
assert sum(range(1, 10)) == 45 and sum(range(1, 11)) == 55  # at most 9 terms
assert [n for n in range(3, 10) if 100 % n == 0] == [4, 5]
assert sorted(t[0] for n, a, d, t in var if n == 5) == [2, 4, 6, 8] and all(t[2] == 10 for n, a, d, t in var if n == 5)
assert sorted(d for n, a, d, t in var if n == 4) == [1, 3, 5, 7]
assert sorted(a for n, a, d, t in var if n == 4) == [2, 5, 8, 11]
assert [2, 9, 16, 23] in [t for n, a, d, t in var]

print("all checks pass: answer 20 (C); variant 8")
