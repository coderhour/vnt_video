"""Verify 2026-11-29-two-size-corners (amc_practice_amc8_geometry_template:c1-135).

Every interior angle of a convex polygon is 108 or 162 degrees, both used.
Sum of all possible numbers of sides?  Answer 50 (choice B, index 1).
Variant: angles 90 or 150, both used -> 24.
Also builds real convex polygons for each case (coordinates for the builder) and
checks every number the narration says.
"""
import json, math, os

CHOICES = [42, 50, 55, 70, 75]
CORRECT_INDEX = 1


def cases(A, B, allow_zero=False, nmax=200):
    """Brute force: a corners of A, b corners of B, angle sum (n-2)*180."""
    lo = 0 if allow_zero else 1
    out = []
    for a in range(lo, nmax):
        for b in range(lo, nmax):
            n = a + b
            if n >= 3 and A * a + B * b == (n - 2) * 180:
                out.append((a, b, n))
    return out


# ---- main question ----
main = cases(108, 162)
sides = sorted({n for _, _, n in main}, reverse=True)
assert sides == [17, 14, 11, 8], sides
assert sum(sides) == 50
assert CHOICES[CORRECT_INDEX] == 50

# exterior-angle route as narrated
assert 180 - 108 == 72 and 180 - 162 == 18
assert 72 % 18 == 0 and 360 % 18 == 0 and 72 // 18 == 4 and 360 // 18 == 20
ext = [(x, y) for x in range(1, 30) for y in range(1, 30) if 72 * x + 18 * y == 360]
assert ext == [(x, 20 - 4 * x) for x in (1, 2, 3, 4)]
assert [(x, y, x + y) for x, y in ext] == [(1, 16, 17), (2, 12, 14), (3, 8, 11), (4, 4, 8)]
assert sorted((a, b, n) for a, b, n in main) == sorted((x, y, x + y) for x, y in ext)
assert 4 * 5 == 20  # X = 5 -> Y = 0, out
assert 17 + 14 + 11 + 8 == 50

# solution 2: the trade
assert 18 * 20 == 360 and 180 - 360 / 20 == 162     # all-162 shape = 20 sides
assert 4 * 18 == 72                                  # four small turns = one big
chain = [20 - 3 * k for k in range(6)]
assert chain == [20, 17, 14, 11, 8, 5]
assert 5 * 72 == 360 and 180 - 360 / 5 == 108        # all-108 shape = 5 sides
withzero = sorted({n for _, _, n in cases(108, 162, allow_zero=True)}, reverse=True)
assert withzero == chain
assert 17 + 8 == 25 and 14 + 11 == 25 and 2 * 25 == 50
# octagon check
assert 4 * 108 == 432 and 4 * 162 == 648 and 432 + 648 == 1080
assert (8 - 2) * 180 == 6 * 180 == 1080

# traps (none from bank choice_notes: all worded "what you'd get if")
assert 50 + 20 + 5 == 75      # keep both one-size shapes
assert 50 + 20 == 70          # keep the 20-gon
assert 50 + 5 == 55           # keep the pentagon
assert 17 + 14 + 11 == 42     # stop one case early (miss the octagon)
assert sorted({75, 70, 55, 42, 50}) == sorted(CHOICES)

# ---- variant: 90 or 150 ----
var = cases(90, 150)
vs = sorted({n for _, _, n in var}, reverse=True)
assert vs == [10, 8, 6], vs
assert sum(vs) == 24 == 10 + 8 + 6
assert 180 - 90 == 90 and 180 - 150 == 30 and 90 // 30 == 3 and 360 // 30 == 12
assert [(x, 12 - 3 * x) for x in (1, 2, 3)] == [(1, 9), (2, 6), (3, 3)]
assert 12 - 3 * 4 == 0


# ---- real convex polygons exist for every case ----
def build(turns):
    """Unit sides, then fix two sides so it closes; returns vertices or None."""
    n = len(turns)
    dirs, th = [], 0.0
    for t in turns:
        dirs.append(th)
        th += math.radians(t)
    u = [(math.cos(d), math.sin(d)) for d in dirs]
    best = None
    for i in range(n):
        for j in range(i + 1, n):
            L = [1.0] * n
            rx = sum(v[0] for v in u); ry = sum(v[1] for v in u)
            det = u[i][0] * u[j][1] - u[i][1] * u[j][0]
            if abs(det) < 1e-9:
                continue
            s = (-rx * u[j][1] + ry * u[j][0]) / det
            t = (-u[i][0] * ry + u[i][1] * rx) / det
            L[i] += s; L[j] += t
            if min(L) > 0.3:
                score = max(L) / min(L)
                if best is None or score < best[0]:
                    best = (score, L)
    if best is None:
        return None
    L = best[1]
    pts, x, y = [], 0.0, 0.0
    for k in range(n):
        pts.append((x, y))
        x += L[k] * u[k][0]; y += L[k] * u[k][1]
    assert abs(x) < 1e-9 and abs(y) < 1e-9
    return pts, L


def spread(a, b, big, small):
    """Spread the big turns evenly among the small ones."""
    n = a + b
    pos = {round(k * n / a) for k in range(a)} if a else set()
    assert len(pos) == a
    return [big if k in pos else small for k in range(n)]


def interior_angles(pts):
    n = len(pts); out = []
    for k in range(n):
        p, q, r = pts[k - 1], pts[k], pts[(k + 1) % n]
        v1 = (p[0] - q[0], p[1] - q[1]); v2 = (r[0] - q[0], r[1] - q[1])
        c = (v1[0] * v2[0] + v1[1] * v2[1]) / math.hypot(*v1) / math.hypot(*v2)
        cross = v1[0] * v2[1] - v1[1] * v2[0]
        out.append((math.degrees(math.acos(max(-1, min(1, c)))), cross))
    return out


figs = {}
for name, A, B, lst in [("main", 108, 162, main), ("variant", 90, 150, var)]:
    for a, b, n in lst:
        turns = spread(a, b, 180 - A, 180 - B)
        if A == 108 and a == 4:
            turns = [72, 18] * 4       # alternating octagon: closes with equal sides
        res = build(turns)
        assert res, (name, a, b)
        pts, L = res
        angs = interior_angles(pts)
        signs = {c > 0 for _, c in angs}
        assert len(signs) == 1                      # convex (all turns same way)
        got = sorted(round(x) for x, _ in angs)
        assert got == sorted([A] * a + [B] * b), got
        # fit into a 600 x 600 box, y down, centred at (0,0)
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        sc = 560 / max(max(xs) - min(xs), max(ys) - min(ys))
        cx = (max(xs) + min(xs)) / 2; cy = (max(ys) + min(ys)) / 2
        figs[f"{name}-{n}"] = {
            "big": a, "small": b, "sides": n,
            "angles": [A if abs(x - A) < 1 else B for x, _ in angs],
            "points": [[round((p[0] - cx) * sc, 1), round(-(p[1] - cy) * sc, 1)] for p in pts],
        }
# the two one-size shapes (traps / trade chain ends): regular 20-gon and pentagon
for n in (20, 5):
    pts = [(math.cos(2 * math.pi * k / n - math.pi / 2), math.sin(2 * math.pi * k / n - math.pi / 2)) for k in range(n)]
    angs = interior_angles(pts)
    assert all(abs(x - (162 if n == 20 else 108)) < 1e-6 for x, _ in angs)
    figs[f"regular-{n}"] = {"sides": n, "points": [[round(p[0] * 280, 1), round(p[1] * 280, 1)] for p in pts]}

# equal-side alternating octagon really has equal sides
o = figs["main-8"]["points"]
ls = [math.dist(o[k], o[(k + 1) % 8]) for k in range(8)]
assert max(ls) - min(ls) < 1, ls

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "polygons.json")
json.dump(figs, open(out, "w"), indent=1)
print("cases:", main, "sum", sum(sides))
print("variant:", var, "sum", sum(vs))
print("wrote", out, "with", list(figs))
print("ALL CHECKS PASS")
