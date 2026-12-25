"""Verify c1-625: DE parallel to BC in a 10, 15, 20 triangle with equal perimeters. Plus the variant and every spoken number."""
from fractions import Fraction as F
from math import sqrt, dist, isclose as eq

choices, correct_index = [10, 12, 15, 16, 18], 4


def walks(ab, ac, bc, k):
    top = k * ab + k * ac + k * bc
    return top, (1 - k) * ab + bc + (1 - k) * ac + k * bc


def measured(ab, ac, bc, k):
    """the same two perimeters from coordinates"""
    x = (ab**2 + bc**2 - ac**2) / (2 * bc)
    B, C, A = (0, 0), (bc, 0), (x, sqrt(ab**2 - x * x))
    D = tuple(a + k * (b - a) for a, b in zip(A, B))
    E = tuple(a + k * (c - a) for a, c in zip(A, C))
    return dist(A, D) + dist(D, E) + dist(E, A), dist(D, B) + dist(B, C) + dist(C, E) + dist(E, D), dist(D, E)


def solve(ab, ac, bc):
    """walk the cut down in steps of 1/1000 of the way: exactly one equal spot"""
    hits = [F(i, 1000 * 3) for i in range(1, 3000) if len(set(walks(ab, ac, bc, F(i, 3000)))) == 1]
    assert len(hits) == 1
    d = [walks(ab, ac, bc, F(i, 100)) for i in range(1, 100)]
    assert all(p[0] - p[1] < q[0] - q[1] for p, q in zip(d, d[1:]))   # so no other spot in between
    return hits[0]


k = solve(10, 15, 20)
assert k == F(9, 10) and 20 * k == 18 == choices[correct_index]
t, b, de = measured(10, 15, 20, 0.9)
assert eq(t, b) and eq(de, 18) and eq(t, 40.5)
# solution 1
assert 10 + 15 + 20 == 45 and F(45, 2) == k * 10 + k * 15 and 10 + 15 == 25
assert F(45, 2) / 25 == F(45, 50) == F(9, 10) and F(20, 10) * 9 == 18
# solution 2: perimeters are linear in k, so two points fix them
for j in (F(1, 3), F(3, 4)):
    assert walks(10, 15, 20, j) == (45 * j, 45 - 5 * j) and (1 - j) * 25 + 20 + 20 * j == 45 - 5 * j
assert F(45, 50) == k
# traps
w = {c: walks(10, 15, 20, F(c, 20)) for c in choices}
assert w[10] == (F(45, 2), F(85, 2)) and w[12] == (27, 42) and w[16] == (36, 41) and w[18] == (F(81, 2), F(81, 2))
assert F(12, 20) == F(3, 5) and F(16, 20) == F(4, 5) and w[15][0] != w[15][1]
assert (1 - k) * 25 == F(5, 2) == F(25, 10) and F(5, 2) + 20 + 18 == F(81, 2) == F(9, 10) * 45
# off-scale figure: cut at 0.58 reads nearest 12, measured against each labelled side
P, Q, R = (112.5, 30), (30, 117.1), (270, 117.1)
de = 0.58 * dist(Q, R)
for side, val in ((dist(P, Q), 10), (dist(P, R), 15), (dist(Q, R), 20)):
    assert min(choices, key=lambda c: abs(c - de / side * val)) == 12

# variant
v = solve(17, 19, 12)
assert v == F(2, 3) and 12 * v == 8 and 17 + 19 + 12 == 48 and 17 + 19 == 36 and F(24, 36) == v
t, b, de = measured(17, 19, 12, 2 / 3)
assert eq(t, b) and eq(t, 32) and eq(de, 8) and 8 not in choices and abs(0.45 * 12 - 8) > 2
print("OK: DE = 18 (choice E); variant 8")
