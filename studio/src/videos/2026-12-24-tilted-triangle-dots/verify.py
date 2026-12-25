"""verify.py for amc_practice_amc8_mock_test_template:c2-578 (lattice points inside a triangle). Brute force + every spoken number."""
from fractions import Fraction as F
from math import gcd


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def cls(P, q):  # 1 inside, 0 edge, -1 outside (corners counterclockwise)
    s = [cross(P[i], P[(i + 1) % 3], q) for i in range(3)]
    return 1 if min(s) > 0 else 0 if min(s) == 0 else -1


def scan(P):
    pts = [(x, y) for x in range(-1, 15) for y in range(-1, 12)]
    return [p for p in pts if cls(P, p) == 1], [p for p in pts if cls(P, p) == 0]


def steps(P):
    return [gcd(P[(i + 1) % 3][0] - P[i][0], P[(i + 1) % 3][1] - P[i][1]) for i in range(3)]


T = [(0, 0), (12, 5), (3, 9)]
choices, correct_index = [43, 44, 45, 46, 47], 2
I, B = scan(T)
A = F(cross(*T), 2)
assert len(I) == choices[correct_index] == 45 and len(B) == 5 and A == F(93, 2)
assert (3, 4) in I

# Solution 1: rows
left = lambda y: F(y, 3)
right = lambda y: F(12, 5) * y if y <= 5 else 12 - F(9, 4) * (y - 5)
assert F(12, 5) == 2 + F(2, 5) and right(9) == left(9) == 3
rows = {y: sorted(x for x, yy in I if yy == y) for y in range(0, 10)}
spoken = {1: (1, 2, 2), 2: (1, 4, 4), 3: (2, 7, 6), 4: (2, 9, 8), 5: (2, 11, 10), 6: (3, 9, 7), 7: (3, 7, 5), 8: (3, 5, 3)}
for y, (a, b, n) in spoken.items():
    assert rows[y] == list(range(a, b + 1)) == [x for x in range(13) if left(y) < x < right(y)] and len(rows[y]) == n
assert not rows[0] and not rows[9]
assert (left(1), right(1)) == (F(1, 3), 2 + F(2, 5)) and (left(2), right(2)) == (F(2, 3), 4 + F(4, 5)) and right(3) == 7 + F(1, 5)
assert left(3) == 1 and left(6) == 2 and right(5) == 12
assert (right(4), right(6), right(7), right(8)) == (F(48, 5), 9 + F(3, 4), F(15, 2), F(21, 4))
assert 2 + 4 + 6 + 8 + 10 == 30 and 7 + 5 + 3 == 15 and 30 + 15 == 45

assert F(9, 4) == 2 + F(1, 4)

# Solution 2: box, edge steps, Pick
assert 12 * 9 == 108 and F(12 * 5, 2) == 30 and F(9 * 4, 2) == 18 and F(3 * 9, 2) == F(27, 2)
assert (12 - 3, 9 - 5) == (9, 4) and 108 - 30 - 18 == 60 and 60 - F(27, 2) == F(93, 2) == A
assert steps(T) == [1, 1, 3] and set(B) == {(0, 0), (1, 3), (2, 6), (3, 9), (12, 5)}
assert A == len(I) + F(len(B), 2) - 1
assert A - F(5, 2) == F(88, 2) == 44 and 44 + 1 == 45

assert gcd(12, 5) == gcd(9, 4) == 1 and gcd(3, 9) == 3
# Traps
assert A - F(5, 2) == 44                       # forgot the plus one
assert A - F(5, 2) - 1 == 43                   # took one away
assert A - F(3, 2) + 1 == 46                   # only the 3 corners as edge dots
assert len(I) + len({(1, 3), (2, 6)} & set(B)) == 47   # two left-edge dots counted as inside

# Variant
V = [(0, 0), (8, 3), (2, 6)]
VI, VB = scan(V)
assert (len(VI), len(VB), F(cross(*V), 2)) == (19, 6, 21)
assert 8 * 6 == 48 and (F(8 * 3, 2), F(6 * 3, 2), F(2 * 6, 2)) == (12, 9, 6) and 12 + 9 + 6 == 27 and 48 - 27 == 21
assert steps(V) == [1, 3, 2] and 21 - 3 + 1 == 19
print('edge dots', B, 'variant edge dots', VB)
print('variant rows', {y: sorted(x for x, yy in VI if yy == y) for y in range(1, 6)})
print('all checks pass: 45 (index 2), variant 19')
