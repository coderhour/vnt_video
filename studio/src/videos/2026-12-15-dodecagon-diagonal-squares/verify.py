"""verify.py for 2026-12-15-dodecagon-diagonal-squares (amc_practice_amc10_geometry_template:c2-043).

Regular 12-gon inscribed in a circle of radius 3. Sum of the squares of all diagonals (sides excluded).
Brute force over all vertex pairs (exact, sympy), then every number the narration says is checked:
solution 1 (sort by jump), solution 2 (pair opposite corners: right angle on a diameter), the traps,
the hexagon variant, and the figure coordinates for the builder.
"""
import itertools
import math
import sympy as sp

r3 = sp.sqrt(3)
CHOICES = [1080 - 108 * r3, sp.Integer(1080), 1080 + 108 * r3, sp.Integer(1296), 1512 - 108 * r3]
CORRECT_INDEX = 2


def verts(n, R):
    # math coords, y up; vertex 0 at (R, 0), counter-clockwise
    return [(R * sp.cos(2 * sp.pi * k / n), R * sp.sin(2 * sp.pi * k / n)) for k in range(n)]


def d2(p, q):
    return sp.nsimplify(sp.simplify((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2))


def jump(i, j, n):
    k = abs(i - j) % n
    return min(k, n - k)


# ---------- brute force ----------
n, R = 12, 3
V = verts(n, R)
pairs = list(itertools.combinations(range(n), 2))
assert len(pairs) == 66
diag = [(i, j) for i, j in pairs if jump(i, j, n) > 1]
assert len(diag) == 54 == n * (n - 3) // 2 == 12 * 9 // 2
total = sp.simplify(sum(d2(V[i], V[j]) for i, j in diag))
answer = 1080 + 108 * r3
assert sp.simplify(total - answer) == 0, total
# exactly one choice matches
match = [i for i, c in enumerate(CHOICES) if sp.simplify(c - total) == 0]
assert match == [CORRECT_INDEX], match
# float sanity
fl = sum(((math.cos(2 * math.pi * i / 12) - math.cos(2 * math.pi * j / 12)) ** 2 +
          (math.sin(2 * math.pi * i / 12) - math.sin(2 * math.pi * j / 12)) ** 2) * 9 for i, j in diag)
assert abs(fl - (1080 + 108 * math.sqrt(3))) < 1e-9

# ---------- solution 1: sort by jump ----------
sq = {}
cnt = {}
for i, j in pairs:
    k = jump(i, j, n)
    v = d2(V[i], V[j])
    if k in sq:
        assert sp.simplify(sq[k] - v) == 0  # same jump -> same length
    sq[k] = v
    cnt[k] = cnt.get(k, 0) + 1
assert cnt == {1: 12, 2: 12, 3: 12, 4: 12, 5: 12, 6: 6}
assert 12 * 4 + 6 == 54
assert sp.simplify(sq[1] - (18 - 9 * r3)) == 0
assert sq[2] == 9 and sq[3] == 18 and sq[4] == 27 and sq[6] == 36
assert sp.simplify(sq[5] - (18 + 9 * r3)) == 0
# jump 2: every second corner = regular hexagon, side = radius 3
hexa = [V[k] for k in range(0, 12, 2)]
assert all(d2(hexa[a], hexa[(a + 1) % 6]) == 9 for a in range(6))
# jump 3: square with diagonal = diameter 6 -> side^2 + side^2 = 36
assert 2 * sq[3] == 36
# jump 4: equilateral triangle; right angle on the diameter V0-V6 at V4: jump4^2 + jump2^2 = 36
assert d2(V[0], V[4]) + d2(V[4], V[6]) == d2(V[0], V[6]) == 36
assert 36 - 9 == 27
# jump 5 by coordinates: V5 at 150 deg = (-3*sqrt3/2, 3/2)
assert sp.simplify(V[5][0] + 3 * r3 / 2) == 0 and sp.simplify(V[5][1] - sp.Rational(3, 2)) == 0
across = 3 + 3 * r3 / 2
up = sp.Rational(3, 2)
assert sp.simplify(sp.expand(across ** 2) - (9 + 9 * r3 + sp.Rational(27, 4))) == 0
assert up ** 2 == sp.Rational(9, 4)
assert sp.Rational(27, 4) + sp.Rational(9, 4) == 9
assert sp.simplify(across ** 2 + up ** 2 - (18 + 9 * r3)) == 0
# 30-60-90: hypotenuse 3, short leg 3/2, long leg 3*sqrt3/2
assert sp.simplify(up ** 2 + (3 * r3 / 2) ** 2 - 9) == 0
# the add-up
parts = [12 * 9, 12 * 18, 12 * 27, 12 * (18 + 9 * r3), 6 * 36]
assert parts[:3] == [108, 216, 324] and parts[4] == 216
assert sp.simplify(parts[3] - (216 + 108 * r3)) == 0
assert 108 + 216 + 324 + 216 + 216 == 1080
assert sp.simplify(sum(parts) - answer) == 0

# ---------- solution 2: pair opposite corners ----------
for p in range(n):
    opp = (p + 6) % n
    assert d2(V[p], V[opp]) == 36
    others = [q for q in range(n) if q not in (p, opp)]
    assert len(others) == 10
    for q in others:  # right angle on diameter q-q' seen from p
        assert sp.simplify(d2(V[p], V[q]) + d2(V[p], V[(q + 6) % n]) - 36) == 0
    per = sp.simplify(sum(d2(V[p], V[q]) for q in range(n) if q != p))
    assert per == 216 == 5 * 36 + 36 and 5 * 36 == 180
all_pairs = sp.simplify(sum(d2(V[i], V[j]) for i, j in pairs))
assert all_pairs == 1296 == 12 * 216 // 2 == n * n * R * R
# side from jump 5: V0, V1, V6 -> right angle at V1 on diameter V0-V6
assert sp.simplify(d2(V[0], V[1]) + d2(V[1], V[6]) - 36) == 0
assert jump(1, 6, 12) == 5
side2 = 36 - (18 + 9 * r3)
assert sp.simplify(side2 - (18 - 9 * r3)) == 0
assert sp.simplify(12 * side2 - (216 - 108 * r3)) == 0
assert sp.simplify(1296 - (216 - 108 * r3) - answer) == 0
assert 1296 - 216 == 1080

# ---------- traps ----------
assert sp.simplify(CHOICES[3] - all_pairs) == 0                          # D: kept the sides
assert sp.simplify(CHOICES[4] - (1296 + 12 * side2)) == 0                # E: added the sides
assert sp.simplify(CHOICES[1] - (1296 - 12 * 18)) == 0                   # B: side^2 = 18 (dropped root 3)
assert sp.simplify(CHOICES[0] - (1296 - 12 * (18 + 9 * r3))) == 0        # A: side^2 = 18 + 9 root 3 (mixed up)
assert sp.simplify(CHOICES[0] - (1080 - 108 * r3)) == 0
assert sp.simplify(sp.Integer(1296) + 216 - 108 * r3 - (1512 - 108 * r3)) == 0
# side is the shortest segment -> smaller square
assert float(18 - 9 * r3) < float(18 + 9 * r3)
assert min(float(v) for v in sq.values()) == float(sq[1])

# ---------- variant: regular hexagon, radius 2 ----------
n2, R2 = 6, 2
W = verts(n2, R2)
p2 = list(itertools.combinations(range(n2), 2))
dg2 = [(i, j) for i, j in p2 if jump(i, j, n2) > 1]
assert len(dg2) == 9
vt = sp.simplify(sum(d2(W[i], W[j]) for i, j in dg2))
assert vt == 120
per2 = sp.simplify(sum(d2(W[0], W[q]) for q in range(1, n2)))
assert per2 == 48 == 16 + 2 * 16
assert sp.simplify(sum(d2(W[i], W[j]) for i, j in p2)) == 144 == 6 * 48 // 2
assert d2(W[0], W[1]) == 4 and 6 * 4 == 24 and 144 - 24 == 120
short = [d2(W[i], W[j]) for i, j in dg2 if jump(i, j, 6) == 2]
long_ = [d2(W[i], W[j]) for i, j in dg2 if jump(i, j, 6) == 3]
assert short == [12] * 6 and long_ == [16] * 3 and 72 + 48 == 120

# ---------- figure coordinates (screen px, y down) ----------
CX, CY, RP = 480, 470, 210  # 70 px per unit
print("12-gon, center (%d,%d), R=%d px (radius 3 -> 70 px/unit); vertex k at 30k deg, k=0 on the right:" % (CX, CY, RP))
for k in range(12):
    a = 2 * math.pi * k / 12
    print("  V%d = (%.1f, %.1f)" % (k, CX + RP * math.cos(a), CY - RP * math.sin(a)))
print("total =", total, "~", float(total))
print("jump squares:", {k: sp.simplify(v) for k, v in sq.items()}, "counts:", cnt)
print("variant (hexagon R=2):", vt)
print("all checks pass")
