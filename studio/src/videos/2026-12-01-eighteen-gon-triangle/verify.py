"""Verify amc_practice_amc10_geometry_template:c2-073 (regular 18-gon, three diagonal lines form a triangle).

Run: python3 verify.py   (asserts everything the narration claims)
"""
import itertools, math

def vert(n, k, start=90.0):
    """Vertex A_k of a regular n-gon on the unit circle, A_1 at the top, labels going clockwise (math coords, y up)."""
    a = math.radians(start - 360.0 / n * (k - 1))
    return (math.cos(a), math.sin(a))

def inter(p1, p2, p3, p4):
    x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    assert abs(d) > 1e-9, "parallel lines"
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))

def ang(p, q, r):
    """angle at q in triangle p q r, degrees"""
    v1 = (p[0] - q[0], p[1] - q[1]); v2 = (r[0] - q[0], r[1] - q[1])
    c = (v1[0] * v2[0] + v1[1] * v2[1]) / math.hypot(*v1) / math.hypot(*v2)
    return math.degrees(math.acos(max(-1, min(1, c))))

def triangle(n, lines):
    P = {k: vert(n, k) for k in range(1, n + 1)}
    L = [(P[a], P[b]) for a, b in lines]
    X12 = inter(*L[0], *L[1]); X13 = inter(*L[0], *L[2]); X23 = inter(*L[1], *L[2])
    return X12, X13, X23, (ang(X13, X12, X23), ang(X12, X13, X23), ang(X12, X23, X13))

def arc(n, i, j):
    """arc in degrees going clockwise (increasing label) from A_i to A_j"""
    return ((j - i) % n) * 360.0 / n

# ---------------- main question ----------------
n = 18
step = 360 / n
assert step == 20  # each side cuts off a 20 degree arc
lines = [(1, 6), (2, 11), (4, 16)]
X12, X13, X23, (a12, a13, a23) = triangle(n, lines)
print("crossings (unit circle, y up): A1A6∩A2A11", X12, " A1A6∩A4A16", X13, " A2A11∩A4A16", X23)
print("triangle angles at those crossings:", round(a12, 6), round(a13, 6), round(a23, 6))
assert abs(a12 - 60) < 1e-6 and abs(a13 - 50) < 1e-6 and abs(a23 - 70) < 1e-6
angles = sorted([a12, a13, a23])
assert abs(angles[-1] - 70) < 1e-6
choices = [50, 60, 70, 80, 110]
correct_index = 2
assert choices[correct_index] == round(angles[-1])
print("largest angle = 70 -> choice C, matches correct_index 2")

# all three crossings are inside the circle (each pair of chords really crosses)
for X in (X12, X13, X23):
    assert math.hypot(*X) < 1

# ---------------- Solution 1: crossing chords = half the sum of the arcs ----------------
# A1A6 x A2A11: arcs A1->A2 (20) and A6->A11 (100)
assert arc(n, 1, 2) == 20 and arc(n, 6, 11) == 100
s1 = (arc(n, 1, 2) + arc(n, 6, 11)) / 2
assert s1 == 60 and 180 - s1 == 120
# A1A6 x A4A16: arcs A4->A6 (40) and A16->A1 (60)
assert arc(n, 4, 6) == 40 and arc(n, 16, 1) == 60
s2 = (arc(n, 4, 6) + arc(n, 16, 1)) / 2
assert s2 == 50 and 180 - s2 == 130
# the other pair of arcs gives the partner angle: A1->A4 (60) and A6->A16 (200)
assert (arc(n, 1, 4) + arc(n, 6, 16)) / 2 == 130
# A2A11 x A4A16: arcs A2->A4 (40) and A11->A16 (100)
assert arc(n, 2, 4) == 40 and arc(n, 11, 16) == 100
s3 = (arc(n, 2, 4) + arc(n, 11, 16)) / 2
assert s3 == 70 and 180 - s3 == 110
# which of each pair is inside the triangle: only one pick sums to 180
picks = [c for c in itertools.product((60, 120), (50, 130), (70, 110)) if sum(c) == 180]
assert picks == [(60, 50, 70)], picks
print("sol1: pairs {60,120},{50,130},{70,110}; only 60+50+70 = 180")

# rim angles used to explain the rule (proof scene): at crossing P of A1A6 and A2A11,
# triangle P A2 A6: angle at A6 = angle A1 A6 A2 = half arc A1A2 = 10, angle at A2 = angle A6 A2 A11 = half arc A6A11 = 50
P = {k: vert(n, k) for k in range(1, n + 1)}
assert abs(ang(P[1], P[6], P[2]) - 10) < 1e-9
assert abs(ang(P[6], P[2], P[11]) - 50) < 1e-9
# exterior angle at P equals 10 + 50 = 60 (angle A2 P A1 ... the angle between A1P and A2P at P that faces arc A1A2)
assert abs(ang(P[1], X12, P[2]) - 60) < 1e-9
# each one-step arc gives 10 degrees at the rim
for k in range(3, 19):
    assert abs(ang(P[1], P[k], P[2]) - 10) < 1e-9

# ---------------- Solution 2: label sums (turning chords) ----------------
def direction(n, i, j):
    a, b = vert(n, i), vert(n, j)
    return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180

def line_angle(d1, d2):
    d = abs(d1 - d2) % 180
    return min(d, 180 - d)

# chords with the same label sum are parallel (A1A6 || A2A5 || A3A4; mod 18 too)
for s in range(3, 2 * n):
    ds = [direction(n, i, s - i) for i in range(1, n + 1) if 1 <= s - i <= n and s - i != i]
    for d in ds:
        assert line_angle(d, ds[0]) < 1e-6
assert line_angle(direction(n, 1, 6), direction(n, 2, 5)) < 1e-9
assert line_angle(direction(n, 1, 6), direction(n, 3, 4)) < 1e-9
# moving one end one step turns the chord by 10 degrees
for i in range(1, n + 1):
    for j in range(1, n + 1):
        k = j % n + 1
        if len({i, j, k}) == 3:
            assert abs(line_angle(direction(n, i, j), direction(n, i, k)) - 10) < 1e-6
# general: angle between chords = 10 x (difference of sums), folded to <= 90
def by_sums(n, l1, l2):
    d = (sum(l1) - sum(l2)) * 180 / n % 180
    return min(d, 180 - d)
for l1, l2 in itertools.combinations(lines, 2):
    assert abs(by_sums(n, l1, l2) - line_angle(direction(n, *l1), direction(n, *l2))) < 1e-6
sums = [sum(l) for l in lines]
assert sums == [7, 13, 20]
assert (13 - 7) * 10 == 60 and (20 - 13) * 10 == 70 and (20 - 7) * 10 == 130 and 180 - 130 == 50
print("sol2: sums 7, 13, 20 -> 60, 70, 130 (-> 50)")

# ---------------- traps ----------------
# 110 = the outside partner of 70; 50 smallest; 60 middle; 80 is not made by any pair of these lines
made = set()
for v in (s1, s2, s3):
    made |= {v, 180 - v}
assert made == {50, 60, 70, 110, 120, 130}
assert 80 not in made and 110 in made
# one way to get 80: pairing the wrong arcs for A2A11 x A4A16, i.e. A16->A2 (80) and A4->A11 (140)? no: (80+140)/2 = 110.
# record the honest statement only: 80 is not an angle between any two of the three lines.

# ---------------- variant ----------------
nv = 12
vlines = [(1, 5), (2, 9), (3, 11)]
Y12, Y13, Y23, va = triangle(nv, vlines)
print("variant 12-gon angles:", [round(x, 6) for x in va], "crossings", Y12, Y13, Y23)
assert sorted(round(x, 6) for x in va) == [45, 60, 75]
for Y in (Y12, Y13, Y23):
    assert math.hypot(*Y) < 1
# sol1 on the variant: each side = 30 degree arc
assert 360 / nv == 30
assert (arc(nv, 1, 2) + arc(nv, 5, 9)) / 2 == 75      # A1A5 x A2A9: arcs 30 + 120
assert (arc(nv, 3, 5) + arc(nv, 11, 1)) / 2 == 60     # A1A5 x A3A11: arcs 60 + 60
assert (arc(nv, 2, 3) + arc(nv, 9, 11)) / 2 == 45     # A2A9 x A3A11: arcs 30 + 60
assert [c for c in itertools.product((75, 105), (60, 120), (45, 135)) if sum(c) == 180] == [(75, 60, 45)]
# sol2 on the variant: sums 6, 11, 14, 15 degrees per unit
assert [sum(l) for l in vlines] == [6, 11, 14]
assert (11 - 6) * 15 == 75 and (14 - 11) * 15 == 45 and (14 - 6) * 15 == 120 and 180 - 120 == 60
print("variant largest angle = 75")
print("all checks passed")
