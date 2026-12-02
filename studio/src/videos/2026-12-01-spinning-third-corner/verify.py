"""Checks for 2026-12-01-spinning-third-corner (amc_practice_amc10_geometry_template:c2-074).
Equilateral triangle with vertices O=(0,0,0), A=(3,3,0) and a lattice third vertex. Answer: 8 (choice D)."""
from fractions import Fraction as F
from math import isqrt


def brute(A, R=12):
    s = sum(c * c for c in A)
    pts = []
    for x in range(-R, R + 1):
        for y in range(-R, R + 1):
            for z in range(-R, R + 1):
                if (x, y, z) in ((0, 0, 0), A):
                    continue
                if x*x + y*y + z*z == s and (x-A[0])**2 + (y-A[1])**2 + (z-A[2])**2 == s:
                    pts.append((x, y, z))
    return sorted(pts)


def is_sq(n):
    return n >= 0 and isqrt(n) ** 2 == n


# --- main question: brute force (R=12 is far beyond side root 18 < 5) ---
pts = brute((3, 3, 0))
assert len(pts) == 8, pts
assert pts == sorted([(-1, 4, 1), (-1, 4, -1), (0, 3, 3), (0, 3, -3),
                      (3, 0, 3), (3, 0, -3), (4, -1, 1), (4, -1, -1)])
choices = [2, 4, 6, 8, 12]
correct_index = 3
assert choices[correct_index] == len(pts)

# side squared
assert 3**2 + 3**2 == 18

# Solution 1: subtracting the equations: (x-3)^2+(y-3)^2+z^2 - (x^2+y^2+z^2) = -6x-6y+18
for x in range(-6, 7):
    for y in range(-6, 7):
        for z in range(-6, 7):
            assert (x-3)**2 + (y-3)**2 + z**2 - (x*x + y*y + z*z) == -6*x - 6*y + 18
assert all(p[0] + p[1] == 3 for p in pts)

# Solution 1 table: z^2 = 18 - x^2 - (3-x)^2
table = {x: 18 - x*x - (3 - x)**2 for x in range(-3, 7)}
assert table[0] == 9 and table[3] == 9
assert table[1] == 13 and table[2] == 13
assert table[-1] == 1 and table[4] == 1
assert 0**2 + 3**2 == 9 and 1 + 4 == 5 and 1 + 16 == 17 and 4 + 25 == 29
assert table[-2] == 18 - 29 < 0 and table[5] < 0 and table[-3] < 0 and table[6] < 0
count1 = sum(2 if is_sq(v) and v > 0 else (1 if v == 0 else 0) for v in table.values())
assert count1 == 8
assert not any(v == 0 for v in table.values())  # no z = 0 points (no flat lattice corner)

# Solution 2: circle around midpoint M=(3/2,3/2,0), radius^2 = height^2 = 3/4 * 18 = 27/2
h2 = F(3, 4) * 18
assert h2 == F(27, 2)
for p in pts:
    x, y, z = p
    assert (x - F(3, 2))**2 + (y - F(3, 2))**2 + z*z == h2
    d = x - F(3, 2)
    assert y - F(3, 2) == -d                       # y steps the same amount the other way
    assert 2 * d * d + z * z == h2
    k = 2 * x - 3
    assert k % 2 == 1 and k * k + 2 * z * z == 27
# all solutions of k^2 + 2 z^2 = 27 with k odd
sols = [(k, z) for k in range(-7, 8) for z in range(-5, 6) if k % 2 and k*k + 2*z*z == 27]
assert len(sols) == 8
assert [27 - q for q in (1, 9, 25)] == [26, 18, 2]
assert (26 // 2, 18 // 2, 2 // 2) == (13, 9, 1)
assert 7 * 7 > 27
# symmetry: each point has 4 copies (flip z, swap x and y)
for (x, y, z) in pts:
    for q in [(x, y, -z), (y, x, z), (y, x, -z)]:
        assert q in pts

# the flat plane z = 0 has no lattice third corner (the 2 flat spots are not lattice points)
assert not any(z == 0 for _, _, z in pts)
# the two flat spots: M +/- height * unit((-1,1,0)/sqrt2)  -> x = 3/2 -/+ sqrt(27/4): irrational
assert not is_sq(27)

# --- traps ---
# B (4): only x, y from 0 to 3
assert len([p for p in pts if 0 <= p[0] <= 3 and 0 <= p[1] <= 3]) == 4
# C (6): x from 0 up only (catches (4,-1,z), misses (-1,4,z))
assert len([p for p in pts if p[0] >= 0]) == 6
# A (2): a flat drawing has exactly 2 spots for the third corner (both irrational here)
# E (12): also counting x = 1 and x = 2 rows (z^2 = 13) as if they gave +/- z
assert 8 + 2 * 2 == 12 and not is_sq(13)

# --- variant: (0,0,0) and (5,5,0) ---
vp = brute((5, 5, 0))
assert len(vp) == 4 and vp == sorted([(0, 5, 5), (0, 5, -5), (5, 0, 5), (5, 0, -5)]), vp
assert 5**2 + 5**2 == 50
vt = {x: 50 - x*x - (5 - x)**2 for x in range(-3, 9)}
assert vt[0] == 25 and vt[5] == 25
assert vt[1] == 33 and vt[4] == 33 and vt[2] == 37 and vt[3] == 37
assert vt[-1] == 13 and vt[6] == 13 and vt[-2] < 0 and vt[7] < 0
assert 1 + 16 == 17 and 4 + 9 == 13 and 1 + 36 == 37 and 4 + 49 == 53
assert all(p[0] + p[1] == 5 for p in vp)

print("all checks pass: answer 8 (D); variant answer 4")
