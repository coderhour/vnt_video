"""Checks for 2026-12-21-four-slices-one-pizza
(amc_practice_amc10_mixed_template:c2-016): count (a,b,c,d), a<=b<=c<=d, 1/a+1/b+1/c+1/d = 1.
Run: python3 verify.py  (asserts everything the narration claims)."""
from fractions import Fraction as F


def unit(x):
    return x > 0 and x.numerator == 1


# ---- brute force (wide bounds; d is forced once a, b, c are chosen) ----
sols = []
for a in range(1, 60):
    for b in range(a, 200):
        for c in range(b, 600):
            r = 1 - F(1, a) - F(1, b) - F(1, c)
            if unit(r) and r.denominator >= c:
                sols.append((a, b, c, r.denominator))
assert len(sols) == 14, sols
choices = [12, 13, 14, 15, 16]
assert choices[2] == len(sols)  # correct_index 2 -> C, 14
EXPECTED = [(2, 3, 7, 42), (2, 3, 8, 24), (2, 3, 9, 18), (2, 3, 10, 15), (2, 3, 12, 12),
            (2, 4, 5, 20), (2, 4, 6, 12), (2, 4, 8, 8), (2, 5, 5, 10), (2, 6, 6, 6),
            (3, 3, 4, 12), (3, 3, 6, 6), (3, 4, 4, 6), (4, 4, 4, 4)]
assert sols == EXPECTED

# ---- Solution 1: bounds ----
# biggest of four slices >= 1/4 -> a <= 4; a = 1 leaves nothing -> a >= 2
assert all(2 <= s[0] <= 4 for s in sols)
by_a = {a: [s for s in sols if s[0] == a] for a in (2, 3, 4)}
assert [len(by_a[a]) for a in (2, 3, 4)] == [10, 3, 1]

# a = 2: three slices make 1/2, 1/b >= 1/6 and 1/b < 1/2 -> b in 3..6
assert F(1, 2) / 3 == F(1, 6)
assert sorted({s[1] for s in by_a[2]}) == [3, 4, 5, 6]
per_b = {b: [s for s in by_a[2] if s[1] == b] for b in (3, 4, 5, 6)}
assert [len(per_b[b]) for b in (3, 4, 5, 6)] == [5, 3, 1, 1]

# b = 3: leftover 1/6, c from 7 to 12 (1/c < 1/6, 1/c >= 1/12)
assert F(1, 2) - F(1, 3) == F(1, 6)
left = {c: F(1, 6) - F(1, c) for c in range(7, 13)}
assert left[7] == F(1, 42) and left[8] == F(1, 24) and left[9] == F(1, 18)
assert left[10] == F(1, 15) and left[11] == F(5, 66) and left[12] == F(1, 12)
# b = 4: leftover 1/4, c from 5 to 8
assert F(1, 2) - F(1, 4) == F(1, 4)
left = {c: F(1, 4) - F(1, c) for c in range(5, 9)}
assert left == {5: F(1, 20), 6: F(1, 12), 7: F(3, 28), 8: F(1, 8)}
# b = 5: leftover 3/10, c >= 5, 1/c >= 3/20 -> c <= 6
assert F(1, 2) - F(1, 5) == F(3, 10)
assert F(3, 10) / 2 == F(3, 20) and 20 / 3 < 7
assert F(3, 10) - F(1, 5) == F(1, 10) and F(3, 10) - F(1, 6) == F(2, 15)
# b = 6: leftover 1/3, c >= 6 and 1/c >= 1/6 -> c = 6
assert F(1, 2) - F(1, 6) == F(1, 3) and F(1, 3) - F(1, 6) == F(1, 6)

# a = 3: three slices make 2/3, 1/b >= 2/9 -> b <= 4
assert 1 - F(1, 3) == F(2, 3) and F(2, 3) / 3 == F(2, 9) and 9 / 2 < 5
# b = 3 leaves 1/3: c in 4..6 -> 4 (d 12), 5 fails, 6 (d 6)
assert F(2, 3) - F(1, 3) == F(1, 3)
assert F(1, 3) - F(1, 4) == F(1, 12) and F(1, 3) - F(1, 5) == F(2, 15) and F(1, 3) - F(1, 6) == F(1, 6)
# b = 4 leaves 5/12: c >= 4, 1/c >= 5/24 -> c = 4, leaves 1/6
assert F(2, 3) - F(1, 4) == F(5, 12) and 24 / 5 < 5 and F(5, 12) - F(1, 4) == F(1, 6)
# a = 4: all slices <= 1/4 and sum 1 -> all equal 1/4
assert by_a[4] == [(4, 4, 4, 4)]
assert 10 + 3 + 1 == 14


# ---- Solution 2: rectangle / factor trick: 1/c + 1/d = 1/n  <=>  (c-n)(d-n) = n^2 ----
def pairs_unit(n, cmin):
    """(c, d) with c <= d, c >= cmin, 1/c + 1/d = 1/n via factor pairs of n^2."""
    out = []
    for p in range(1, n + 1):
        if (n * n) % p == 0 and p <= n * n // p:
            c, d = p + n, n * n // p + n
            if c >= cmin:
                out.append((c, d))
    return out


def pairs_brute(t, cmin):
    out = []
    for c in range(cmin, 1000):
        r = t - F(1, c)
        if unit(r) and r.denominator >= c:
            out.append((c, r.denominator))
    return out


for n in range(1, 15):
    assert pairs_unit(n, 1) == pairs_brute(F(1, n), 1), n
# algebra step: cd - 6c - 6d + 36 = (c-6)(d-6)
for c in range(1, 30):
    for d in range(1, 30):
        assert c * d - 6 * c - 6 * d + 36 == (c - 6) * (d - 6)
assert pairs_unit(6, 3) == [(7, 42), (8, 24), (9, 18), (10, 15), (12, 12)]
assert pairs_unit(4, 4) == [(5, 20), (6, 12), (8, 8)]
assert pairs_unit(3, 1) == [(4, 12), (6, 6)]
assert pairs_unit(3, 6) == [(6, 6)]          # a=2, b=6: c >= 6
assert pairs_unit(3, 3) == [(4, 12), (6, 6)]  # a=3, b=3
assert pairs_unit(2, 4) == [(4, 4)]           # a=4, b=4 (3,6 is too small)
# the non-unit leftovers need testing by hand: 3/10 and 5/12
assert pairs_brute(F(3, 10), 5) == [(5, 10)]
assert pairs_brute(F(5, 12), 4) == [(4, 6)]

# ---- traps ----
assert len([s for s in sols if s != (4, 4, 4, 4)]) == 13            # B: forgot 4,4,4,4
assert len([s for s in sols if s not in [(2, 5, 5, 10), (3, 4, 4, 6)]]) == 12  # A: skipped non-unit leftovers
# D: forgot c >= b at a=2, b=6 -> (2,6,4,12) counted, a repeat of (2,4,6,12)
assert sorted((2, 6, 4, 12)) == [2, 4, 6, 12] and (2, 4, 6, 12) in sols
assert 14 + 1 == 15
# E: also at a=4, b=4: 1/c+1/d = 1/2 gives (3,6) -> (4,4,3,6), a repeat of (3,4,4,6)
assert pairs_unit(2, 1) == [(3, 6), (4, 4)]
assert sorted((4, 4, 3, 6)) == [3, 4, 4, 6] and (3, 4, 4, 6) in sols
assert 14 + 2 == 16
# example in the "asked" scene
assert F(1, 2) + F(1, 4) + F(1, 8) + F(1, 8) == 1

# ---- variant: 1/a + 1/b + 1/c = 3/4, a <= b <= c ----
var = []
for a in range(1, 60):
    for b in range(a, 600):
        r = F(3, 4) - F(1, a) - F(1, b)
        if unit(r) and r.denominator >= b:
            var.append((a, b, r.denominator))
assert var == [(2, 5, 20), (2, 6, 12), (2, 8, 8), (3, 3, 12), (3, 4, 6), (4, 4, 4)], var
assert F(3, 4) / 3 == F(1, 4) and F(1, 1) > F(3, 4)  # a <= 4, a != 1
assert F(3, 4) - F(1, 2) == F(1, 4) and pairs_unit(4, 2) == [(5, 20), (6, 12), (8, 8)]
assert F(3, 4) - F(1, 3) == F(5, 12) and F(5, 12) / 2 == F(5, 24) and 24 / 5 < 5
assert F(5, 12) - F(1, 3) == F(1, 12) and F(5, 12) - F(1, 4) == F(1, 6)
assert F(3, 4) - F(1, 4) == F(1, 2) and pairs_unit(2, 4) == [(4, 4)]
assert 3 + 2 + 1 == len(var) == 6

print("all checks pass: answer 14 (C); variant 6")
