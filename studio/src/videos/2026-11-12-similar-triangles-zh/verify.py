"""Verify every number in the similar-triangles formula video (run: python3 verify.py)."""
from fractions import Fraction as F
import math


def area(p):
    """Shoelace area (exact with Fractions/ints)."""
    s = 0
    for (x1, y1), (x2, y2) in zip(p, p[1:] + p[:1]):
        s += x1 * y2 - x2 * y1
    return abs(F(s, 2))


def inside(pt, tri, strict=True):
    (x, y), (a, b, c) = pt, tri
    def cross(o, p, q):
        return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])
    d = [cross(a, b, pt), cross(b, c, pt), cross(c, a, pt)]
    if strict:
        return all(v > 0 for v in d) or all(v < 0 for v in d)
    return all(v >= 0 for v in d) or all(v <= 0 for v in d)


def angles(tri):
    out = []
    for i in range(3):
        o, p, q = tri[i], tri[(i + 1) % 3], tri[(i + 2) % 3]
        v, w = (p[0] - o[0], p[1] - o[1]), (q[0] - o[0], q[1] - o[1])
        out.append(math.degrees(math.acos((v[0] * w[0] + v[1] * w[1]) / math.hypot(*v) / math.hypot(*w))))
    return out


def sides(tri):
    return [math.dist(tri[i], tri[(i + 1) % 3]) for i in range(3)]


# --- Hook / Example 1 (bank amc_practice_amc8_geometry_template:c1-581, d1): girl 6 ft, shadow 4 ft; tree shadow 18 ft ---
k1 = F(18, 4)
assert k1 == F(9, 2) == F(45, 10)          # "four and a half"
assert 6 * 4 == 24 and F(6, 2) == 3 and 24 + 3 == 27
tree = 6 * k1
assert tree == 27
# figure: tree base (0,0) top (0,27) tip (18,0); girl base (24,0) top (24,6) tip (28,0): rays parallel (slope -3/2)
assert F(-27, 18) == F(-6, 4) == F(-3, 2)
# Traps on the tree: flipped ratio 18*4/6 = 12 (shorter than its shadow, but the girl is taller than hers);
# adding the difference: 18-4 = 14, 6+14 = 20; adding the height: 18+6 = 24
assert F(18 * 4, 6) == 12 and 12 < 18 and 6 > 4
assert 18 - 4 == 14 and 6 + 14 == 20 and 18 + 6 == 24

# --- What it says: 3-4-5 and 6-8-10 ---
assert (F(6, 3), F(8, 4), F(10, 5)) == (2, 2, 2)
small, big = F(3 * 4, 2), F(6 * 8, 2)
assert small == 6 and big == 24 and big == 4 * small and 4 == 2 ** 2
assert all(abs(a - b) < 1e-9 for a, b in zip(angles([(0, 0), (4, 0), (0, 3)]), angles([(0, 0), (8, 0), (0, 6)])))
# two angles fix the third: 180 - a - b

# --- Proof: T = (0,0) (5,0) (2,3), scalene, not right-angled ---
T = [(0, 0), (5, 0), (2, 3)]
G = [(5, 0), (7, 3), (2, 3)]                       # T turned 180 deg about (3.5, 1.5)
assert sorted((7 - x, 3 - y) for x, y in T) == sorted(G)
aT = angles(T)
assert all(abs(a - 90) > 5 for a in aT) and len({round(s, 6) for s in sides(T)}) == 3
add = lambda tri, dx, dy: [(x + dx, y + dy) for x, y in tri]


def tiling(k):
    ups = [add(T, 5 * i + 2 * j, 3 * j) for j in range(k) for i in range(k - j)]
    downs = [add(G, 5 * i + 2 * j, 3 * j) for j in range(k - 1) for i in range(k - 1 - j)]
    return ups, downs


for k in (2, 3):
    BIG = [(0, 0), (5 * k, 0), (2 * k, 3 * k)]
    ups, downs = tiling(k)
    pieces = ups + downs
    assert len(pieces) == k * k
    assert sum(area(p) for p in pieces) == area(BIG) == k * k * area(T)
    # every sample point inside BIG lies in exactly one piece (no overlap, no gap)
    for xi in range(1, 5 * k * 7):
        for yi in range(1, 3 * k * 7):
            pt = (F(xi, 7) + F(1, 97), F(yi, 7) + F(1, 89))
            if inside(pt, BIG):
                assert sum(inside(pt, p) for p in pieces) == 1, (k, pt)
    # rows from the top: 1, 3, 5 pieces (k = 3)
    if k == 3:
        rows = [sum(1 for p in pieces if min(y for _, y in p) == 3 * j) for j in (2, 1, 0)]
        assert rows == [1, 3, 5] and sum(rows) == 9
# x2 pieces as listed in the brief
ups2, downs2 = tiling(2)
assert ups2 == [T, add(T, 5, 0), add(T, 2, 3)] and downs2 == [G]
# x3 big (0,0) (15,0) (6,9); row lines y = 3: (2,3)-(12,3), y = 6: (4,6)-(9,6). Left edge x = 2y/3, right x = 15 - y.
for y, (xl, xr) in ((3, (2, 12)), (6, (4, 9))):
    assert F(2 * y, 3) == xl and 15 - y == xr
# cut-off triangles above the lines: 1 copy (sides x1) and 4 copies (sides x2) = the x2 triangle slid to the apex
top1, top2 = [(4, 6), (9, 6), (6, 9)], [(2, 3), (12, 3), (6, 9)]
assert top1 == add(T, 4, 6) and top2 == add([(0, 0), (10, 0), (4, 6)], 2, 3)
assert area(top1) == area(T) and area(top2) == 4 * area(T)
for tri, kk in ((top1, 1), (top2, 2), ([(0, 0), (15, 0), (6, 9)], 3)):
    assert all(abs(s / t - kk) < 1e-9 for s, t in zip(sides(tri), sides(T)))
    assert all(abs(a - b) < 1e-9 for a, b in zip(angles(tri), aT))

# --- Example 2 (bank amc_practice_amc8_geometry_template:c1-601, d3): base 15, height 10, square on the base ---
# Coordinates: B(0,0), C(15,0), A(6,10), foot H(6,0).
sol = [F(x) for x in range(0, 31) if F(x, 15) == F(10 - x, 10)]
assert sol == [6]
x = F(6)
assert 150 * x / 15 == 10 * x and 150 * (10 - x) / 10 == 15 * (10 - x) == 150 - 15 * x
assert 10 + 15 == 25 and F(150, 25) == 6
# square corners on AB and AC at height 6
xAB = F(6, 10) * 6                      # AB: x = 0.6 y
xAC = 6 + F(9, 10) * (10 - 6)           # AC: x = 6 + 0.9 (10 - y)
assert xAB == F(18, 5) and xAC == F(48, 5) and xAC - xAB == 6
# check: top triangle 6 wide, 4 tall: 6/15 = 4/10 = 2/5 = k (< 1)
assert F(6, 15) == F(4, 10) == F(2, 5) and F(2, 5) < 1
# wrong choices: 10 = height, 15 = base (too big to fit); 30 > base 15; 5: 5/15 = 1/3 != 5/10 = 1/2
assert 30 > 15 and F(5, 15) != F(10 - 5, 10)
# BC pieces with the square: 3.6, 6, 5.4 -> no 5 or 10 shows up as a length in the figure
assert (xAB, x, 15 - xAC) == (F(18, 5), 6, F(27, 5))

# --- Example 3 (bank amc_practice_amc8_mixed_template:c1-724, d4): trapezoid, [DPC] = 9, [APB] = 25 ---
assert F(25, 9) == F(5, 3) ** 2
r = F(3, 5)                               # DP : PB = CP : PA = 3 : 5 (D<->B, C<->A, P<->P)
apd = r * 25
assert apd == 15 and F(3 * 25, 5) == 15
total = 9 + 25 + 15 + 15
assert total == 64
# coordinates (non-isosceles on purpose): A(0,0) B(10,0) C(7,8) D(1,8)
A, B, C, D = (0, 0), (10, 0), (7, 8), (1, 8)
P = (F(35, 8), F(5))
# P on AC and on BD
assert P == (F(5, 8) * 7, F(5, 8) * 8) == (10 + F(5, 8) * (1 - 10), F(5, 8) * 8)
assert area([D, P, C]) == 9 and area([A, P, B]) == 25
assert area([A, P, D]) == 15 and area([B, P, C]) == 15 and area([A, B, C, D]) == 64
# DP : PB = 3 : 5 measured
assert abs(math.dist(D, P) / math.dist(P, B) - 0.6) < 1e-12
# DP : PA is NOT 3 : 5 (trap four: match by angles, not by position)
assert abs(math.dist(D, P) / math.dist(P, A) - 0.6) > 0.01
# wrong choices: 34 = 9 + 25; 68 = 9 + 25 + 17 + 17 (17 halfway between 9 and 25); 50 = 2 * 25; 60 = 4 * 15
assert 9 + 25 == 34 and (9 + 25) // 2 == 17 and 9 + 25 + 17 + 17 == 68 and 2 * 25 == 50 and 4 * 15 == 60

# --- Pro tips ---
# side pieces: 15 * 15 = 9 * 25 in any trapezoid (check a few shapes)
assert 15 * 15 == 9 * 25 == 225
for (ab, dc, h, dx) in ((10, 6, 8, 1), (7, 3, 5, 2), (12, 4, 3, -1)):
    A_, B_, D_, C_ = (0, 0), (ab, 0), (dx, h), (dx + dc, h)
    t = F(ab, ab + dc)                     # P = A + t (C - A)
    P_ = (t * C_[0], t * C_[1])
    a1, a2 = area([A_, P_, B_]), area([D_, P_, C_])
    s1, s2 = area([A_, P_, D_]), area([B_, P_, C_])
    assert s1 == s2 and s1 * s1 == a1 * a2
# volume: double a cube's edge -> 2*2*2 = 8 small cubes
assert 2 * 2 * 2 == 8 == 2 ** 3
print("all checks pass")
