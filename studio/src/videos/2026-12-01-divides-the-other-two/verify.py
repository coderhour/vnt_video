"""Checks for 2026-12-01-divides-the-other-two
(amc_practice_amc10_number_theory_template:c2-034).
Ordered triples (x, y, z) of positive integers, x + y + z <= N, each dividing the sum of the other two."""
from fractions import Fraction
from itertools import permutations


def good(x, y, z):
    return (y + z) % x == 0 and (x + z) % y == 0 and (x + y) % z == 0


def brute(n):
    return [(x, y, z) for x in range(1, n + 1) for y in range(1, n + 1) for z in range(1, n + 1)
            if x + y + z <= n and good(x, y, z)]


# --- main question: brute force ---
ALL = brute(30)
assert len(ALL) == 61
choices = [22, 51, 61, 62, 66]
correct_index = 2
assert choices[correct_index] == len(ALL)

# --- every solution is a multiple of one of three shapes ---
SHAPES = [(1, 1, 1), (1, 1, 2), (1, 2, 3)]
def shape(t):
    g = min(t)
    s = tuple(sorted(v // g for v in t))
    assert all(v % g == 0 for v in t)
    return s
assert {shape(t) for t in ALL} == set(SHAPES)
# and over a much bigger range (the shapes don't depend on 30)
assert {shape(t) for t in brute(120)} == set(SHAPES)

# --- solution 1: sort x <= y <= z; x+y is z or 2z; then y | 2x, 2x is y or 2y ---
for (x, y, z) in brute(120):
    a, b, c = sorted((x, y, z))
    assert (a + b) % c == 0 and a + b <= 2 * c
    assert a + b in (c, 2 * c)
    if a + b == 2 * c:
        assert a == b == c          # all-equal family
    else:
        assert c == a + b
        assert (2 * a + b) % b == 0 and (2 * a) % b == 0 and 2 * a <= 2 * b
        assert 2 * a in (b, 2 * b)  # y = 2x -> (k,2k,3k); y = x -> (k,k,2k)
# the three shapes really work
assert all(good(*s) for s in SHAPES)
# x always divides y + z in the two z = x + y cases
for k in range(1, 20):
    assert good(k, k, 2 * k) and good(k, 2 * k, 3 * k) and good(k, k, k)

# --- counting: sizes x orders ---
def count(n):
    eq = n // 3                       # 3k <= n
    dbl = n // 4                      # 4k <= n
    ott = n // 6                      # 6k <= n
    return eq, dbl, ott, eq * 1 + dbl * 3 + ott * 6
eq, dbl, ott, tot = count(30)
assert (eq, dbl, ott) == (10, 7, 5)
assert len(set(permutations((1, 1, 2)))) == 3 and len(set(permutations((1, 2, 3)))) == 6
assert dbl * 3 == 21 and ott * 6 == 30 and tot == 61
# hook payoff: the 1,2,3 family (30) beats the 1,1,2 family (21)
fam = {s: sum(1 for t in ALL if shape(t) == s) for s in SHAPES}
assert fam == {(1, 1, 1): 10, (1, 1, 2): 21, (1, 2, 3): 30}

# --- solution 2: each divides T; 1/p + 1/q + 1/r = 1 ---
sols = set()
for p in range(2, 50):
    for q in range(p, 50):
        for r in range(q, 400):
            if Fraction(1, p) + Fraction(1, q) + Fraction(1, r) == 1:
                sols.add((p, q, r))
assert sols == {(3, 3, 3), (2, 4, 4), (2, 3, 6)}
assert Fraction(1, 4) * 3 < 1                 # p >= 4 -> sum <= 3/4
assert Fraction(2, 5) < Fraction(1, 2)        # with p = 2: q >= 5 -> 1/q + 1/r <= 2/5
# ratios T/p : T/q : T/r
ratio = lambda t: tuple(sorted(Fraction(1, v) / Fraction(1, max(t)) for v in t))
assert {ratio(s) for s in sols} == {(1, 1, 1), (1, 1, 2), (1, 2, 3)}
for (x, y, z) in ALL:
    T = x + y + z
    assert T % x == 0 and T % y == 0 and T % z == 0

# --- traps ---
assert eq + dbl + ott == 22                      # A: shapes x sizes, no orders
assert tot - eq == 51                            # B: all-equal family dropped
assert 62 > 61 and 66 > 61                       # D, E: more than the complete list

# --- variant: sum at most 40 ---
v = count(40)
assert v[:3] == (13, 10, 6) and v[3] == 13 + 30 + 36 == 79
assert len(brute(40)) == 79

print("all checks pass: answer 61, variant (<= 40) 79")
