"""Checks for 2026-12-15-parabola-area-fifteen (amc_practice_amc10_geometry_template:c5-067).
P_n = (n, n^2), n = 1..10. How many triangles with corners among them have area exactly 15?
Choices 4, 9, 10, 18, 22; correct_index 3 -> 18."""
from fractions import Fraction as F
from itertools import combinations

PTS = {n: (n, n * n) for n in range(1, 11)}
CHOICES = [4, 9, 10, 18, 22]


def area(A, B, C):  # shoelace, exact
    return abs(F((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]), 2))


# 1. Brute force answer
tri = list(combinations(range(1, 11), 3))
assert len(tri) == 120
hits = [t for t in tri if area(*(PTS[i] for i in t)) == 15]
assert len(hits) == 18 and CHOICES.index(18) == 3
# no three points collinear -> every pick is a real triangle
assert all(area(*(PTS[i] for i in t)) > 0 for t in tri)

# 2. Solution 1: vertical cut. Example P1, P2, P4.
A, B, C = PTS[1], PTS[2], PTS[4]
slope = F(C[1] - A[1], C[0] - A[0])
assert slope == 5 and (C[1] - A[1], C[0] - A[0]) == (15, 3) and slope == 1 + 4
chord_at_2 = A[1] + slope * (2 - 1)
assert chord_at_2 == 6 and B[1] == 4 and chord_at_2 - B[1] == 2 == 1 * 2
assert F(1, 2) * 2 * 3 == 3 == area(A, B, C)
# general: chord slope = a + c, segment = (b-a)(c-b), area = 1/2 * p*q*(p+q)
for a, b, c in tri:
    s = F(c * c - a * a, c - a)
    assert s == a + c
    seg = a * a + s * (b - a) - b * b
    assert seg == (b - a) * (c - b) > 0           # B is BELOW the chord: segment goes UP from B
    assert (a + c) * b - a * c - b * b == (b - a) * (c - b)
    p, q = b - a, c - b
    assert area(PTS[a], PTS[b], PTS[c]) == F(1, 2) * seg * (c - a) == F(1, 2) * p * q * (p + q)
    # shifting the triangle along does not change the area
    if c < 10:
        assert area(PTS[a + 1], PTS[b + 1], PTS[c + 1]) == area(PTS[a], PTS[b], PTS[c])

# 3. p*q*(p+q) = 30; p*p < 30 so p <= 5
sols = [(p, q) for p in range(1, 31) for q in range(1, 31) if p * q * (p + q) == 30]
assert sorted(sols) == [(1, 5), (2, 3), (3, 2), (5, 1)]
assert all(p * p < 30 and p <= 5 for p, q in sols)
assert 1 * 5 * 6 == 30 and 2 * 3 * 5 == 30 and 3 * 2 * 5 == 30 and 5 * 1 * 6 == 30
assert 30 % 4 != 0  # p = 4 fails
# placements: width w -> 10 - w spots (left corner P1 .. P(10-w))
def spots(w, N=10):
    return sum(1 for a in range(1, N + 1) if a + w <= N)
assert spots(5) == 5 and spots(6) == 4
assert 5 + 5 + 4 + 4 == 18 == len(hits)
by_gaps = {}
for a, b, c in hits:
    by_gaps[(b - a, c - b)] = by_gaps.get((b - a, c - b), 0) + 1
assert by_gaps == {(2, 3): 5, (3, 2): 5, (1, 5): 4, (5, 1): 4}

# 4. Solution 2: sort by width. area = 1/2 * w * p*q with p + q = w
table = {w: sorted({F(1, 2) * w * p * (w - p) for p in range(1, w)}) for w in range(2, 10)}
assert table[2] == [1] and table[3] == [3] and table[4] == [6, 8]
assert table[5] == [10, 15] and table[6] == [15, 24, 27]
assert max(table[4]) == 8 < 15                     # widths <= 4 too small
assert all(max(table[w]) <= 8 for w in (2, 3, 4))
assert min(table[7]) == F(1, 2) * 7 * 6 == 21 > 15  # widths >= 7 too big (lopsided = smallest)
for w in range(7, 10):
    assert min(table[w]) == F(1, 2) * w * (w - 1) > 15
    assert min(table[w]) == min(F(1, 2) * w * p * (w - p) for p in range(1, w))
# width 5: p*q = 6 -> (2,3),(3,2); width 6: p*q = 5 -> (1,5),(5,1)
assert [(p, 5 - p) for p in range(1, 5) if p * (5 - p) == 6] == [(2, 3), (3, 2)]
assert [(p, 6 - p) for p in range(1, 6) if p * (6 - p) == 5] == [(1, 5), (5, 1)]

# 5. Traps
assert len(sols) == 4                                   # A: counts gap pairs
assert 5 + 4 == 9                                       # B: mirror pairs merged
assert 5 + 5 == 10                                      # C: misses (1,5),(5,1)
assert (11 - 5) + (11 - 5) + (11 - 6) + (11 - 6) == 6 + 6 + 5 + 5 == 22  # E: 11 - width spots

# 6. Variant: same ten points, area exactly 6 -> 12
var = [t for t in tri if area(*(PTS[i] for i in t)) == 6]
assert len(var) == 12
vs = [(p, q) for p in range(1, 13) for q in range(1, 13) if p * q * (p + q) == 12]
assert sorted(vs) == [(1, 3), (3, 1)]
assert spots(4) == 6 == 10 - 4 and 6 + 6 == 12
print("all checks passed: answer 18 (D), variant 12")
