"""Verify c1-769: coin radius 1 rolls around the outside of a 3-4-5 triangle. Area it passes over."""
import math
import numpy as np

PI = math.pi
CHOICES = [24, 24 + PI, 36, 24 + 4 * PI, 48 + 4 * PI]
CORRECT_INDEX = 3


def seg_dist(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    t = np.clip(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1)
    return np.hypot(px - (ax + t * dx), py - (ay + t * dy))


def inside(px, py, poly):
    # convex polygon, counter-clockwise
    ok = np.ones_like(px, dtype=bool)
    n = len(poly)
    for i in range(n):
        ax, ay = poly[i]; bx, by = poly[(i + 1) % n]
        ok &= (bx - ax) * (py - ay) - (by - ay) * (px - ax) >= 0
    return ok


def swept_area(poly, r, h=0.004):
    """Brute force: grid points outside the polygon within 2r of it (the coin's center stays at distance r,
    so the coin covers exactly the outside points at distance <= 2r)."""
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    m = 2 * r + 0.1
    X, Y = np.meshgrid(np.arange(min(xs) - m, max(xs) + m, h), np.arange(min(ys) - m, max(ys) + m, h))
    d = np.full(X.shape, np.inf)
    for i in range(len(poly)):
        d = np.minimum(d, seg_dist(X, Y, *poly[i], *poly[(i + 1) % len(poly)]))
    cover = (d <= 2 * r) & ~inside(X, Y, poly)
    return cover.sum() * h * h


def coin_covers_check(poly, r, n=4000):
    """Every outside point at distance <= 2r really is touched by some coin position: simulate the coin's
    center path (distance r from the polygon) and check sampled points."""
    rng = np.random.default_rng(1)
    # center path samples
    cs = []
    k = len(poly)
    for i in range(k):
        a = np.array(poly[i]); b = np.array(poly[(i + 1) % k]); c = np.array(poly[(i + 2) % k])
        e = b - a; nrm = np.array([e[1], -e[0]]) / np.linalg.norm(e)  # outward for CCW
        for t in np.linspace(0, 1, 400):
            cs.append(a + t * e + r * nrm)
        e2 = c - b; n2 = np.array([e2[1], -e2[0]]) / np.linalg.norm(e2)
        a1, a2 = math.atan2(nrm[1], nrm[0]), math.atan2(n2[1], n2[0])
        if a2 < a1: a2 += 2 * math.pi
        for th in np.linspace(a1, a2, 400):
            cs.append(b + r * np.array([math.cos(th), math.sin(th)]))
    cs = np.array(cs)
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    P = np.column_stack([rng.uniform(min(xs) - 2 * r, max(xs) + 2 * r, n), rng.uniform(min(ys) - 2 * r, max(ys) + 2 * r, n)])
    d = np.full(n, np.inf)
    for i in range(k):
        d = np.minimum(d, seg_dist(P[:, 0], P[:, 1], *poly[i], *poly[(i + 1) % k]))
    out = ~inside(P[:, 0], P[:, 1], poly)
    want = out & (d <= 2 * r - 0.01)
    far = out & (d >= 2 * r + 0.01)
    dist_to_center = np.min(np.hypot(P[:, None, 0] - cs[None, :, 0], P[:, None, 1] - cs[None, :, 1]), axis=1)
    assert np.all(dist_to_center[want] <= r + 0.005), "some band point is not covered"
    assert np.all(dist_to_center[far] > r), "coin covers a point beyond the band"


# ---- main question: legs 3 (vertical) and 4 (horizontal), hypotenuse 5 ----
TRI = [(0, 0), (4, 0), (0, 3)]  # CCW
assert math.hypot(4, 3) == 5
r = 1
coin_covers_check(TRI, r, n=1500)
brute = swept_area(TRI, r)
exact = 2 * r * (3 + 4 + 5) + PI * (2 * r) ** 2
print("brute", brute, "exact", exact)
assert abs(brute - exact) < 0.05
best = min(range(5), key=lambda i: abs(CHOICES[i] - brute))
assert best == CORRECT_INDEX and abs(CHOICES[3] - exact) < 1e-12
assert abs(CHOICES[3] - CHOICES[2]) > 0.5  # 36 vs 36.57: brute force separates them
assert abs(brute - 36) > 0.4

# ---- numbers spoken ----
assert 3 * 2 == 6 and 4 * 2 == 8 and 5 * 2 == 10 and 6 + 8 + 10 == 24  # strips, coin's width 2
assert (3 + 4 + 5) * 2 == 24 and 3 + 4 + 5 == 12
# corner wedges: angle outside each corner = 360 - 90 - 90 - corner angle = 180 - corner angle
A = math.degrees(math.atan2(3, 4)); B = math.degrees(math.atan2(4, 3))  # angles at (4,0) and (0,3)
assert abs(A + B + 90 - 180) < 1e-9
wedges = [180 - 90, 180 - A, 180 - B]
assert abs(sum(wedges) - 360) < 1e-9  # three times 180 = 540, minus 180 = 360
assert 3 * 180 == 540 and 540 - 180 == 360
assert 2 * 2 == 4  # circle radius 2: pi times 2 times 2 = 4 pi
assert wedges[0] == 90  # right-angle corner gets a quarter circle
# Solution 2: center path length times coin's width
path = (3 + 4 + 5) + 2 * PI * r  # 12 + 2 pi
assert abs(path * 2 - exact) < 1e-12  # (12 + 2pi) * 2 = 24 + 4pi
# check with the triangle as a whole: rounded outline minus triangle
assert 3 * 4 / 2 == 6
assert abs((6 + 24 + 4 * PI) - 6 - exact) < 1e-12

# ---- traps AS SPOKEN ----
assert 2 * 12 == 24                              # A: strips only, corners left out (bank)
assert abs(24 + PI * 1 * 1 - CHOICES[1]) < 1e-12  # B: corner circle radius 1 (bank)
assert 24 + 4 * 3 == 36                          # C: "if you used three for pi"
assert 4 * 3 == 12 and 4 * PI > 12              # "four pi is a bit more than twelve"
assert 12 * 4 == 48 and abs(48 + 4 * PI - CHOICES[4]) < 1e-12  # E: strips 4 wide (both sides of each edge)

# ---- variant: coin radius 2 around a square of side 5 ----
SQ = [(0, 0), (5, 0), (5, 5), (0, 5)]
rv = 2
coin_covers_check(SQ, rv, n=1500)
vb = swept_area(SQ, rv)
vex = 2 * rv * 20 + PI * (2 * rv) ** 2
print("variant brute", vb, "exact", vex, "= 80 + 16 pi")
assert abs(vb - vex) < 0.08
assert 4 * 5 == 20 and 20 * 4 == 80 and 2 * 2 == 4 and 4 * 4 == 16
assert abs(vex - (80 + 16 * PI)) < 1e-12
assert 4 * 90 == 360  # four quarter circles

# ---- off-scale figure check (pre-pause drawing, px) ----
# drawn: leg "3" = 210 px vertical, leg "4" = 320 px horizontal, coin radius 45 px (band 90 px wide)
L3, L4, R = 210, 320, 45
L5 = math.hypot(L3, L4)
band_px = (L3 + L4 + L5) * 2 * R + PI * (2 * R) ** 2
for name, unit in [("side 3", L3 / 3), ("side 4", L4 / 4), ("side 5", L5 / 5), ("coin radius", R)]:
    a = band_px / unit ** 2
    near = min(range(5), key=lambda i: abs(CHOICES[i] - a))
    print(f"drawn area with {name} as ruler: {a:.1f} -> nearest choice {'ABCDE'[near]}")
    assert near not in (2, 3), name  # never lands nearest the answer (or 36, its neighbour)
# triangle area as ruler (drawn triangle area = 6)
a = band_px / (L3 * L4 / 2) * 6
near = min(range(5), key=lambda i: abs(CHOICES[i] - a))
print(f"drawn area with triangle area 6 as ruler: {a:.1f} -> {'ABCDE'[near]}")
assert near not in (2, 3)
# drawn shape must not look 3-4-5 to scale: ratio 4/3 = 1.333 vs drawn 1.524
assert abs(L4 / L3 - 4 / 3) > 0.15
print("ALL OK: answer D = 24 + 4pi, variant = 80 + 16pi")
