"""verify.py for 2026-12-01-decagon-star-tips (amc_practice_amc8_geometry_template:c1-118).

Regular n-gon; each side extended to meet the extension of the side two places along -> n-pointed star.
Everything is computed from coordinates (line intersections), then every number the narration says is checked.
"""
import math

CHOICES = [36, 72, 108, 144, 162]
CORRECT_INDEX = 2


def poly(n, R=1.0, cx=0.0, cy=0.0, start=None):
    # math coords (y up). For n=10 start at 18 deg so one side is vertical on the right (tip points right).
    if start is None:
        start = 180.0 / n
    return [(cx + R * math.cos(math.radians(start + 360.0 * k / n)), cy + R * math.sin(math.radians(start + 360.0 * k / n))) for k in range(n)]


def intersect(p1, p2, p3, p4):
    # line p1p2 with line p3p4
    x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    a = x1 * y2 - y1 * x2
    b = x3 * y4 - y3 * x4
    return ((a * (x3 - x4) - (x1 - x2) * b) / d, (a * (y3 - y4) - (y1 - y2) * b) / d)


def ang(v, a, b):
    ax, ay = a[0] - v[0], a[1] - v[1]
    bx, by = b[0] - v[0], b[1] - v[1]
    c = (ax * bx + ay * by) / math.hypot(ax, ay) / math.hypot(bx, by)
    return math.degrees(math.acos(max(-1, min(1, c))))


def star(n):
    P = poly(n)
    tips = []
    for i in range(n):
        # side i = P[i]P[i+1]; side two along = P[i+2]P[i+3]; they meet over side P[i+1]P[i+2]
        T = intersect(P[i], P[(i + 1) % n], P[(i + 2) % n], P[(i + 3) % n])
        tips.append(T)
    return P, tips


def tip_angle(n):
    P, tips = star(n)
    vals = []
    for i in range(n):
        T = tips[i]
        b1, b2 = P[(i + 1) % n], P[(i + 2) % n]
        # tip lies beyond the base side (outside the polygon), on the far side from the center
        assert math.hypot(*T) > math.hypot(*b1)
        vals.append(ang(T, b1, b2))
    assert max(vals) - min(vals) < 1e-9
    return vals[0]


def outline_angles(n):
    """Interior angles of the 2n-gon star outline (tips and dents), via signed turning."""
    P, tips = star(n)
    # order around: dent P[i+1], tip over side (P[i+1],P[i+2]) = tips[i], dent P[i+2], ...
    pts = []
    for i in range(n):
        pts.append(P[(i + 1) % n])
        pts.append(tips[i])
    m = len(pts)
    # orientation: counterclockwise (math coords)
    area = sum(pts[k][0] * pts[(k + 1) % m][1] - pts[(k + 1) % m][0] * pts[k][1] for k in range(m)) / 2
    assert area > 0
    out = []
    for k in range(m):
        a, v, b = pts[k - 1], pts[k], pts[(k + 1) % m]
        e1 = (v[0] - a[0], v[1] - a[1]); e2 = (b[0] - v[0], b[1] - v[1])
        turn = math.degrees(math.atan2(e1[0] * e2[1] - e1[1] * e2[0], e1[0] * e2[0] + e1[1] * e2[1]))
        out.append(180 - turn)  # interior angle (ccw polygon: left turn = convex)
    # simple polygon: no two non-adjacent edges cross
    def cross(p, q, r, s):
        def o(a, b, c):
            return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        return o(p, q, r) * o(p, q, s) < 0 and o(r, s, p) * o(r, s, q) < 0
    for i in range(m):
        for j in range(m):
            if abs(i - j) > 1 and {i, j} != {0, m - 1}:
                assert not cross(pts[i], pts[(i + 1) % m], pts[j], pts[(j + 1) % m])
    return out


def close(a, b):
    return abs(a - b) < 1e-9


# ---------- main question: n = 10 ----------
t10 = tip_angle(10)
assert close(t10, 108), t10
assert CHOICES[CORRECT_INDEX] == round(t10)

# Solution 1 (as spoken)
assert 10 - 2 == 8                      # eight triangles from one corner
assert 8 * 180 == 1440
assert 1440 / 10 == 144                 # each corner
P, tips = star(10)
# corner angle from coordinates
assert close(ang(P[1], P[0], P[2]), 144)
assert 180 - 144 == 36                  # outside angle at each base corner
# outside angle measured at a base corner: between base side and the extended neighbouring side, inside the tip triangle
T = tips[0]; b1, b2 = P[1], P[2]
assert close(ang(b1, T, b2), 36) and close(ang(b2, T, b1), 36)
assert 180 - 36 - 36 == 108
assert 360 / 10 == 36                   # quick check: outside angles add to 360

# Solution 2 (star outline as a 20-cornered shape)
oa = outline_angles(10)
dents, tipsA = oa[0::2], oa[1::2]
assert all(close(d, 216) for d in dents), dents
assert all(close(x, 108) for x in tipsA)
assert 144 + 72 == 216 and 216 > 180
assert (20 - 2) * 180 == 3240
assert close(sum(oa), 3240)
assert 10 * 216 == 2160
assert 3240 - 2160 == 1080
assert 1080 / 10 == 108

# Traps
assert CHOICES[0] == 36                 # A: one outside angle taken as the tip (bank note)
assert CHOICES[1] == 36 + 36 == 72      # B: two outside angles added, stopped (bank note)
assert CHOICES[3] == 180 - 36 == 144    # D: only one subtracted (bank note); also the decagon corner
assert CHOICES[4] == 3240 / 20 == 162   # E: outline treated as a REGULAR 20-gon (our story, worded "what you'd get if")
assert (20 - 2) * 180 / 20 == 162

# ---------- variant: n = 12 ----------
t12 = tip_angle(12)
assert close(t12, 120), t12
assert 12 - 2 == 10 and 10 * 180 == 1800 and 1800 / 12 == 150
assert 180 - 150 == 30 and 360 / 12 == 30
assert 180 - 30 - 30 == 120
oa12 = outline_angles(12)
assert all(close(d, 210) for d in oa12[0::2]) and all(close(x, 120) for x in oa12[1::2])

# general rule in the recap: tip = 180 - 2 * (360/n)
for n in range(7, 30):
    assert close(tip_angle(n), 180 - 2 * 360 / n), n

# ---------- figure coordinates for the builder (screen px, y down) ----------
def screen(cx, cy, R):
    Pm, Tm = star(10)
    f = lambda p: (round(cx + R * p[0], 1), round(cy - R * p[1], 1))
    return [f(p) for p in Pm], [f(t) for t in Tm]

if __name__ == "__main__":
    print("tip angle n=10:", round(t10, 6), " n=12:", round(t12, 6))
    print("outline angles n=10 (dent, tip):", round(oa[0], 6), round(oa[1], 6))
    Pv, Tv = screen(0, 0, 1)
    print("unit decagon (R=1, center 0,0, y down):", Pv)
    print("unit tips:", Tv, " tip radius:", round(math.hypot(*star(10)[1][0]), 5))
    Pv, Tv = screen(480, 470, 200)
    print("R=200 at (480,470) decagon:", Pv)
    print("tips:", Tv)
    print("OK: answer 108 (choice C), variant 120")
