"""Verify amc_practice_amc8_mock_test_template:c2-581: two different points of the 4x4 grid (x, y in 0..3); chance the midpoint has
whole coordinates.  Choices 1/6, 1/5, 1/4, 4/15, 1/3, correct_index 1 (1/5). Variant: 3x3 grid -> 2/9."""
from fractions import Fraction as F
from itertools import combinations, product
from collections import Counter
CH = [F(1, 6), F(1, 5), F(1, 4), F(4, 15), F(1, 3)]
kind = lambda p: (p[0] % 2, p[1] % 2)


def whole(p, q):
    return all(F(a + b, 2).denominator == 1 for a, b in zip(p, q))


P = list(product(range(4), repeat=2)); pairs = list(combinations(P, 2)); good = [t for t in pairs if whole(*t)]
assert len(P) == 16 and len(pairs) == 120 == 16 * 15 // 2 and 16 * 15 == 240 and len(good) == 24
assert F(24, 120) == F(1, 5) == CH[1]
for p, q in pairs:
    assert whole(p, q) == (kind(p) == kind(q))                                   # same colour rule
    if whole(p, q): assert ((p[0] + q[0]) // 2, (p[1] + q[1]) // 2) in P           # whole midpoint = one of the 16 dots
# parity lines
assert 1 + 3 == 4 and 4 / 2 == 2 and 1 + 2 == 3 and F(3, 2).denominator != 1
assert Counter(map(kind, P)) == {(0, 0): 4, (0, 1): 4, (1, 0): 4, (1, 1): 4}
# first dot (0,0)
assert {q for q in P if q != (0, 0) and whole((0, 0), q)} == {(2, 0), (0, 2), (2, 2)}
assert all(sum(whole(p, q) for q in P if q != p) == 3 for p in P) and F(3, 15) == F(1, 5)
# solution 2
assert len(list(combinations(range(4), 2))) == 6 == 4 + 2 and 4 * 6 == 24
# traps as spoken
assert F(sum(whole(p, q) for p in P for q in P), 256) == F(4, 16) == F(1, 4) == CH[2]     # same dot allowed
xs = list(combinations(range(4), 2)); gx = [t for t in xs if sum(t) % 2 == 0]
assert len(xs) == 6 and gx == [(0, 2), (1, 3)] and F(2, 6) == F(1, 3) == CH[4]             # only x, two different x-values
assert any(p[0] == q[0] and p != q for p, q in good)                                        # two points can share the same x
assert F(sum(whole((0, 0), q) for q in P), 15) == F(4, 15) == CH[3]                                                                  # first dot kept in its own group of 4
assert F(1, 6) * 15 == F(5, 2) and F(1, 6) == CH[0]                                         # two and a half partners
# variant
V = list(product(range(3), repeat=2)); vp = list(combinations(V, 2)); vg = [t for t in vp if whole(*t)]
c = Counter(map(kind, V))
assert len(V) == 9 and c == {(0, 0): 4, (0, 1): 2, (1, 0): 2, (1, 1): 1} and kind((1, 1)) == (1, 1)
assert {p for p in V if kind(p) == (0, 0)} == {(0, 0), (0, 2), (2, 0), (2, 2)}
assert len(vg) == 6 + 1 + 1 == 8 and len(vp) == 9 * 8 // 2 == 36 and F(8, 36) == F(2, 9)
# neutral pre-pause example pair: (0,0) and (3,1), hollow marker between dots
assert not whole((0, 0), (3, 1))
print('OK: 1/5 (choice B), variant 2/9')
