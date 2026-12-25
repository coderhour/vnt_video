"""Verify c1-519: equilateral ABC (side 10), right isosceles BCD below BC; AD. Plus the variant and every spoken number."""
from math import sqrt, dist, isclose as eq

s2, s3 = sqrt(2), sqrt(3)
choices = [5 * s3, 5 + 5 * s2, 5 + 5 * s3, 10 * s2, 10 + 5 * s3]
correct_index = 2


def tips(side, base):
    """A above BC with AB = AC = side; D below BC with BD = CD and a right angle at D: found by bisection, not by the shortcut."""
    B, C = (0.0, 0.0), (float(base), 0.0)

    def solve(f):
        lo, hi = 0.0, 100.0
        for _ in range(200):
            m = (lo + hi) / 2
            lo, hi = (m, hi) if f(m) < 0 else (lo, m)
        return lo
    mid = base / 2                                   # equally far from B and C <=> x = base / 2
    for x in (mid - 1, mid + 1):
        assert not eq(dist((x, 3), B), dist((x, 3), C))
    h = solve(lambda y: dist((mid, y), B) - side)
    d = solve(lambda y: (mid * (mid - base)) + y * y)  # DB . DC = 0
    return B, C, (mid, h), (mid, -d), (mid, 0.0)


B, C, A, D, M = tips(10, 10)
AD = dist(A, D)
assert eq(dist(A, B), 10) and eq(dist(A, C), 10) and eq(dist(B, D), dist(C, D))
assert min(range(5), key=lambda i: abs(choices[i] - AD)) == correct_index and eq(AD, choices[2])

# solution 1
assert 10**2 - 5**2 == 75 == 25 * 3 and eq(dist(A, M), 5 * s3) and eq(dist(B, M), 5) and eq(dist(M, D), 5)
assert (180 - 90) / 2 == 45 and 180 - 90 - 45 == 45
# solution 2 (kite)
top, bottom = 10 * dist(A, M) / 2, dist(B, D) * dist(C, D) / 2
assert eq(top, 25 * s3) and eq(bottom, 25) and eq(dist(B, D)**2, 50) and eq(dist(B, D)**2 + dist(C, D)**2, 100)
assert eq(top + bottom, AD * 10 / 2) and eq((25 + 25 * s3) / 5, AD)
# traps
assert eq(dist(A, M), choices[0]) and eq(dist(A, M) + dist(B, C), choices[4])
assert eq(dist(B, D), 5 * s2) and eq(dist(M, D) + dist(B, D), choices[1]) and eq(dist(B, D) + dist(D, C), choices[3])

# off-scale figure (BC = 10, A 7 up, D 3.8 down): no labelled length used as a ruler lands nearest the answer
ab, ad = sqrt(25 + 49), 7 + 3.8
for ruler in (ab, 10):
    got = ad / ruler * 10
    assert min(range(5), key=lambda i: abs(choices[i] - got)) == 1

# variant
B, C, A, D, M = tips(17, 16)
assert 17**2 == 289 and 8**2 == 64 and 289 - 64 == 225 == 15**2
assert eq(dist(A, M), 15) and eq(dist(M, D), 8) and eq(dist(B, M), 8) and eq(dist(A, D), 23)
for ruler, val in ((sqrt(64 + 81), 17), (16, 16)):
    assert abs(14 / ruler * val - 23) > 2
print("OK: AD = 5 + 5*sqrt(3) (choice C); variant 23")
