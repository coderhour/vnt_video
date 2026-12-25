"""Verify c1-567: triangle with sides 5, 12, x (whole number), one angle > 90 degrees. How many x?"""
import math

CHOICES = [3, 4, 6, 7, 8]
CORRECT_INDEX = 2


def is_triangle(a, b, c):
    return a + b > c and a + c > b and b + c > a


def angles(a, b, c):
    """Angles (degrees) opposite a, b, c."""
    A = math.degrees(math.acos((b * b + c * c - a * a) / (2 * b * c)))
    B = math.degrees(math.acos((a * a + c * c - b * b) / (2 * a * c)))
    return A, B, 180 - A - B


def kind(a, b, c):
    s = sorted([a, b, c])
    d = s[0] ** 2 + s[1] ** 2 - s[2] ** 2
    return "acute" if d > 0 else "right" if d == 0 else "obtuse"


def obtuse(p, q):
    out = []
    for x in range(1, 200):
        if is_triangle(p, q, x):
            assert (max(angles(p, q, x)) > 90 + 1e-9) == (kind(p, q, x) == "obtuse")
            if kind(p, q, x) == "obtuse":
                out.append(x)
    return out


# main answer
tri = [x for x in range(1, 50) if is_triangle(5, 12, x)]
assert 12 - 5 == 7 and 5 + 12 == 17 and tri == list(range(8, 17))
ans = obtuse(5, 12)
assert ans == [8, 9, 10, 14, 15, 16] and len(ans) == 6 == CHOICES[CORRECT_INDEX]

# solution 1: hinge at A. A=(0,0), B=(12,0), C=5(cos t, sin t), x = CB
assert 5 ** 2 + 12 ** 2 == 25 + 144 == 169 == 13 ** 2
assert 144 - 25 == 119 and 10 ** 2 == 100 < 119 < 121 == 11 ** 2
for x in tri:
    c = (25 + 144 - x * x) / 120
    t = math.degrees(math.acos(c))
    C = (5 * c, 5 * math.sin(math.radians(t)))
    assert abs(math.dist(C, (12, 0)) - x) < 1e-9
    aA, aB, aC = angles(x, 5, 12)
    assert (aA > 90 + 1e-9) == (x > 13) and (aC > 90) == (x <= 10)
    assert aB == min(aA, aB, aC) and aB < 90 and 5 < x      # 5 is the shortest side, B the smallest angle
    print(f"x={x:2d}: hinge {t:6.2f}, C=({C[0]:7.4f}, {C[1]:.4f})  {kind(5, 12, x)}")
cx = 5 * 5 / 12                                              # right angle at C: cos t = 5/12
cy = math.sqrt(25 - cx * cx)
assert abs((0 - cx) * (12 - cx) + cy * cy) < 1e-9 and abs(math.dist((cx, cy), (12, 0)) ** 2 - 119) < 1e-9
print(f"right angle at C: C=({cx:.4f}, {cy:.4f}), t={math.degrees(math.acos(5/12)):.2f}; right angle at A: C=(0, 5)")
xs = [7 + i / 100 for i in range(1, 1000)]                   # opening the hinge: A grows, C shrinks
assert all(angles(u, 5, 12)[0] < angles(v, 5, 12)[0] and angles(u, 5, 12)[2] > angles(v, 5, 12)[2] for u, v in zip(xs, xs[1:]))

# solution 2
case1 = [x for x in tri if x <= 12 and 144 > 25 + x * x]
case2 = [x for x in tri if x >= 12 and x * x > 25 + 144]
assert case1 == [8, 9, 10] and case2 == [14, 15, 16] and len(case1) + len(case2) == 6

# traps, as spoken
assert len(case2) == 3 == CHOICES[0]                                          # A: only x longest
assert len([x for x in ans if x not in (8, 16)]) == 4 == CHOICES[1]           # B: both end values left out
assert len(ans + [13]) == 7 == CHOICES[3] and kind(5, 12, 13) == "right"      # D: 13 let in
assert len([x for x in tri if x != 13]) == 8 == CHOICES[4]                    # E: only 13 thrown out
assert kind(5, 12, 11) == kind(5, 12, 12) == "acute" and 144 < 25 + 121 and 11 ** 2 == 121 and 144 < 25 + 144

# figure before the pause: x drawn as 12.2 on a 5-12 scale; the count 6 is not the choice nearest any drawn length
assert abs(math.degrees(math.acos((169 - 12.2 ** 2) / 120)) - 80.3) < 0.1     # brief: hinge held at 80.3 degrees
for shown in (12.2,):
    assert min(CHOICES, key=lambda c: abs(c - shown)) != 6

# variant 7, 10, x
vt = [x for x in range(1, 50) if is_triangle(7, 10, x)]
assert 10 - 7 == 3 and 7 + 10 == 17 and vt == list(range(4, 17))
v = obtuse(7, 10)
v1 = [x for x in vt if x <= 10 and x * x < 100 - 49]
v2 = [x for x in vt if x >= 10 and x * x > 49 + 100]
assert 100 - 49 == 51 and 7 ** 2 == 49 < 51 < 8 ** 2 and 49 + 100 == 149 and 12 ** 2 == 144 < 149 < 13 ** 2
assert v1 == [4, 5, 6, 7] and v2 == [13, 14, 15, 16] and v == v1 + v2 and len(v) == 8
print("answer", len(ans), "variant", len(v), "all checks pass")
