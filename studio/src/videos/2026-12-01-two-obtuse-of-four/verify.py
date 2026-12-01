"""Verify amc_practice_amc10_geometry_template:c5-052 (square, random P, exactly two of the
four angles APB, BPC, CPD, DPA obtuse) and the variant. Run: python3 verify.py"""
from math import pi, atan2, acos, sqrt, isclose
from fractions import Fraction

# Square side 2: A bottom-left, B bottom-right, C top-right, D top-left (maths coords, y up).
A, B, C, D = (0, 0), (2, 0), (2, 2), (0, 2)
SIDES = [(A, B), (B, C), (C, D), (D, A)]


def angle(P, X, Y):
    ux, uy = X[0] - P[0], X[1] - P[1]
    vx, vy = Y[0] - P[0], Y[1] - P[1]
    c = (ux * vx + uy * vy) / sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy))
    return acos(max(-1, min(1, c)))


def obtuse(P):
    return [angle(P, X, Y) > pi / 2 for X, Y in SIDES]


def in_circle_on_diameter(P, X, Y):
    m = ((X[0] + Y[0]) / 2, (X[1] + Y[1]) / 2)
    return (P[0] - m[0]) ** 2 + (P[1] - m[1]) ** 2 < 1  # radius 1


# --- grid brute force (midpoints of an N x N grid) ---
N = 1200
cnt = {k: 0 for k in range(5)}
var = 0
apb = 0
for i in range(N):
    for j in range(N):
        P = ((i + 0.5) * 2 / N, (j + 0.5) * 2 / N)
        o = obtuse(P)
        # Thales: obtuse <=> inside the circle on that side as diameter
        assert o == [in_circle_on_diameter(P, X, Y) for X, Y in SIDES]
        cnt[sum(o)] += 1
        if o[0] and not o[1]:
            var += 1
        if o[0]:
            apb += 1
tot = N * N
p = {k: v / tot for k, v in cnt.items()}
print("share with k obtuse angles:", p)

# Every point has 1 or 2 obtuse angles (never 0, 3 or 4)
assert cnt[0] == 0 and cnt[3] == 0 and cnt[4] == 0

answer = (pi - 2) / 2
assert abs(p[2] - answer) < 2e-3, p[2]
print("exactly two:", p[2], "exact (pi-2)/2 =", answer)

# --- exact areas ---
half_disk = pi / 2                      # radius 1
lens_half = pi / 4 - Fraction(1, 2)     # quarter disk minus right triangle (legs 1, 1)
lens = 2 * (pi / 4 - 0.5)
assert isclose(lens, pi / 2 - 1)
four_lenses = 4 * lens
assert isclose(four_lenses, 2 * pi - 4)
assert isclose(four_lenses / 4, answer)

# Solution 2 (counting): area(1) + area(2) = 4, area(1) + 2 area(2) = 4 half-disks = 2 pi
a2 = 2 * pi - 4
a1 = 4 - a2
assert isclose(a1 + 2 * a2, 4 * half_disk)
assert isclose(a2 / 4, answer)

# The lens of half-disks on AB and BC: circles centred (1,0) and (2,1) cross at B and the centre O
for Q in [(2, 0), (1, 1)]:
    assert isclose((Q[0] - 1) ** 2 + (Q[1] - 0) ** 2, 1)
    assert isclose((Q[0] - 2) ** 2 + (Q[1] - 1) ** 2, 1)
# M(1,0), B(2,0), N(2,1), O(1,1) is a unit square, so the angle at each centre is 90 degrees

# Opposite half-disks (AB centred (1,0), CD centred (1,2)) only touch at (1,1)
# Every point: at least one obtuse, since the four angles add to 360 (only the centre has four 90s)
O = (1, 1)
assert all(isclose(angle(O, X, Y), pi / 2) for X, Y in SIDES)

# --- the choices ---
choices = {
    "A": (pi - 2) / 4,
    "B": pi / 8,
    "C": (4 - pi) / 2,
    "D": (pi - 2) / 2,
    "E": pi / 4,
}
correct_index = 3
assert list(choices)[correct_index] == "D"
assert isclose(choices["D"], answer)
# A: only two of the four lenses
assert isclose(choices["A"], 2 * lens / 4)
# B: one chosen angle obtuse (APB)
assert abs(apb / tot - choices["B"]) < 2e-3
# C: exactly one obtuse angle
assert abs(p[1] - choices["C"]) < 2e-3
# E: what you'd get using the whole circle on AB (area pi) instead of the half inside the square
assert isclose(pi * 1 ** 2 / 4, choices["E"])
for k, v in choices.items():
    if k != "D":
        assert not isclose(v, answer)

# --- variant: APB obtuse but BPC NOT obtuse ---
variant = (half_disk - lens) / 4
assert isclose(variant, 0.25)
assert abs(var / tot - 0.25) < 2e-3
print("variant (APB obtuse, BPC not):", var / tot, "exact 1/4")

# --- figure P from the bank SVG: (60,56) with side 160 -> (0.75, 1.3) ---
Pf = (60 / 80, 2 - 56 / 80)
print("figure P obtuse flags [APB,BPC,CPD,DPA]:", obtuse(Pf),
      [round(angle(Pf, X, Y) * 180 / pi, 1) for X, Y in SIDES])

# --- builder sample points for the 'exploring P' demo ---
for name, P in {"near AB": (1.2, 0.35), "in AB/BC lens": (1.6, 0.6), "near centre-top": (0.9, 1.75)}.items():
    print(name, P, obtuse(P), [round(angle(P, X, Y) * 180 / pi, 1) for X, Y in SIDES])
print("all checks passed")
