"""Verify c1-571: triangle with sides 6, 8, x (whole number), all angles acute. How many x?"""
import math

CHOICES = [2, 3, 4, 5, 11]
CORRECT_INDEX = 2


def is_triangle(a, b, c):
    return a + b > c and a + c > b and b + c > a


def angles(a, b, c):
    """Angles (degrees) opposite a, b, c by the law of cosines."""
    A = math.degrees(math.acos((b * b + c * c - a * a) / (2 * b * c)))
    B = math.degrees(math.acos((a * a + c * c - b * b) / (2 * a * c)))
    return A, B, 180 - A - B


def kind(a, b, c):
    s = sorted([a, b, c])
    d = s[0] ** 2 + s[1] ** 2 - s[2] ** 2  # exact integer test
    return "acute" if d > 0 else "right" if d == 0 else "obtuse"


def count_acute(p, q, rng=range(1, 200)):
    out = []
    for x in rng:
        if not is_triangle(p, q, x):
            continue
        # brute force with real angles, and exact integer test must agree
        ang = angles(p, q, x)
        acute_float = all(t < 90 - 1e-9 for t in ang)
        assert acute_float == (kind(p, q, x) == "acute"), (p, q, x)
        if kind(p, q, x) == "acute":
            out.append(x)
    return out


# ---- main answer ----
tri = [x for x in range(1, 50) if is_triangle(6, 8, x)]
assert tri == list(range(3, 14)), tri          # 8-6=2 < x < 14
acute = count_acute(6, 8)
assert acute == [6, 7, 8, 9], acute
assert CHOICES[CORRECT_INDEX] == len(acute) == 4
print("triangles x =", tri, "->", len(tri), "values (trap E = 11)")
print("acute x =", acute, "-> answer", len(acute), "= choice C")

# ---- hook: acute vs obtuse ----
kinds = {x: kind(6, 8, x) for x in tri}
obtuse = [x for x in tri if kinds[x] == "obtuse"]
right = [x for x in tri if kinds[x] == "right"]
assert obtuse == [3, 4, 5, 11, 12, 13] and right == [10]
print("obtuse x =", obtuse, "(6 values); right x =", right, "-> obtuse wins 6 to 4")

# ---- solution 1: hinge picture. A=(0,0), B=(8,0), C = 6(cos t, sin t); x = BC ----
assert 6 ** 2 + 8 ** 2 == 100 and math.isqrt(100) == 10            # right angle at A -> x = 10
assert 8 ** 2 - 6 ** 2 == 28                                        # right angle at C -> x^2 = 28
assert 5 ** 2 == 25 < 28 < 36 == 6 ** 2                             # so x >= 6
for x in range(3, 14):
    cos_t = (36 + 64 - x * x) / 96
    t = math.degrees(math.acos(cos_t))
    Cx, Cy = 6 * cos_t, 6 * math.sin(math.radians(t))
    angA, angB, angC = angles(x, 6, 8)  # opposite x (at A), opposite 6 (at B), opposite 8 (at C)
    assert abs(math.dist((Cx, Cy), (8, 0)) - x) < 1e-9
    assert angB < 90  # angle at B (across from 6) never the biggest
    assert (angA < 90) == (x < 10) and (angC < 90) == (x * x > 28)
    print(f"x={x:2d}: hinge {t:6.2f} deg, C=({Cx:7.4f},{Cy:6.4f}), A={angA:6.2f} B={angB:5.2f} C={angC:6.2f}  {kinds[x]}")
# exact boundary C for x^2 = 28: cos t = 72/96 = 0.75 -> C = (4.5, sqrt(15.75)); CA . CB = 0
Cx, Cy = 4.5, math.sqrt(36 - 4.5 ** 2)
assert abs((0 - Cx) * (8 - Cx) + Cy * Cy) < 1e-9
print(f"right angle at C: C=(4.5, {Cy:.4f}); right angle at A: C=(0, 6)")
# angle at A grows with x; angle at C shrinks with x (monotone, so 'between the right triangles' is exact)
xs = [3 + i / 100 for i in range(1, 1099)]
aA = [angles(x, 6, 8)[0] for x in xs]
aC = [angles(x, 6, 8)[2] for x in xs]
assert all(u < v for u, v in zip(aA, aA[1:])) and all(u > v for u, v in zip(aC, aC[1:]))

# ---- solution 2: longest-side test, two cases ----
case1 = [x for x in tri if x <= 8 and 64 < 36 + x * x]   # 8 longest
case2 = [x for x in tri if x >= 8 and x * x < 36 + 64]   # x longest
assert case1 == [6, 7, 8] and case2 == [8, 9]
assert sorted(set(case1) | set(case2)) == acute
# biggest angle is across from the longest side
for x in tri:
    ang = dict(zip((x, 6, 8), angles(x, 6, 8)))
    assert max(ang, key=ang.get) == max(x, 6, 8) or x == 8
print("case 1 (8 longest):", case1, " case 2 (x longest):", case2, " union:", acute)

# ---- traps ----
assert len(case1) == 3                                  # B: only case 1
assert len(case2) == 2                                  # A: only case 2
assert len(case1) + len(case2) == 5                     # D: 8 counted twice
assert len([x for x in tri if 6 <= x <= 10]) == 5       # D: letting x = 10 (right triangle) in
assert len(tri) == 11                                   # E: every triangle
print("traps: A=2 (case 2 only), B=3 (case 1 only), D=5 (3+2 or x=10 included), E=11 (all triangles)")

# ---- variant: sides 5, 12, x ----
vtri = [x for x in range(1, 50) if is_triangle(5, 12, x)]
assert vtri == list(range(8, 17))
v = count_acute(5, 12)
v1 = [x for x in vtri if x <= 12 and x * x > 144 - 25]
v2 = [x for x in vtri if x >= 12 and x * x < 25 + 144]
assert 144 - 25 == 119 and 10 ** 2 == 100 < 119 < 121 == 11 ** 2 and 25 + 144 == 169 == 13 ** 2
assert v1 == [11, 12] and v2 == [12] and v == [11, 12]
print("variant 5,12,x: case1", v1, "case2", v2, "-> acute x =", v, "->", len(v), "values")
print("all checks pass")
