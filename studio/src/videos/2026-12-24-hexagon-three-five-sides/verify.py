"""Checks every number in the video. Run from anywhere: python3 verify.py (prints figure coordinates)."""
import json
from math import acos, asin, cos, degrees, dist, isclose, pi, radians, sin, sqrt
from pathlib import Path

r3 = sqrt(3)
near = lambda a, b: isclose(a, b, abs_tol=1e-9)


def area(p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def angle(p, a, b):
    u, v = (a[0] - p[0], a[1] - p[1]), (b[0] - p[0], b[1] - p[1])
    return degrees(acos((u[0] * v[0] + u[1] * v[1]) / dist(p, a) / dist(p, b)))


def cyclic(sides):
    """Blind solve, no 120-degree idea: bisect R until the six arcs close the circle, then add up O-triangles."""
    f = lambda R: sum(2 * asin(s / 2 / R) for s in sides) - 2 * pi
    lo, hi = max(sides) / 2, 100
    assert f(lo) > 0 > f(hi)  # centre is inside the hexagon
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if f(m) > 0 else (lo, m)
    t, pts = 0, []
    for s in sides:
        pts.append((lo * cos(t), lo * sin(t)))
        t += 2 * asin(s / 2 / lo)
    return lo, pts


def figure(s, l):
    """Hexagon cut from the big triangle (0,0)-(2s+l,0), long side at the bottom, counter-clockwise."""
    p, d = [(s, 0.0)], 0
    for i, n in enumerate((l, s) * 3):
        p.append((p[-1][0] + n * cos(radians(60 * i)), p[-1][1] + n * sin(radians(60 * i))))
    assert near(dist(p[0], p[6]), 0)
    return p[:6]


# main question: sides 3, 5, 3, 5, 3, 5
R, pts = cyclic([3, 5] * 3)
ans = area(pts)
assert near(ans, 47 * r3 / 2) and near(R, 7 / r3)

# solution 1
P = figure(3, 5)
O = (5.5, 11 * r3 / 6)
assert all(near(dist(O, p), R) for p in P) and near(area(P), ans)
assert [round(dist(a, b), 9) for a, b in zip(P, P[1:] + P[:1])] == [5, 3] * 3
assert all(near(angle(P[i], P[i - 1], P[(i + 1) % 6]), 120) for i in range(6))
assert all(near(dist(P[i], P[(i + 2) % 6]), 7) for i in range(6))
assert near(degrees(2 * asin(3 / 2 / R) + 2 * asin(5 / 2 / R)), 120)
flap = area([P[0], P[1], P[2]])
assert near(P[2][0] - P[1][0], 3 / 2) and near(P[2][1], 3 * r3 / 2) and near(flap, 15 * r3 / 4)
assert (13 / 2) ** 2 == 169 / 4 and near((3 * r3 / 2) ** 2, 27 / 4) and (169 + 27) / 4 == 49
mid = area([P[0], P[2], P[4]])
assert near(mid, 49 * r3 / 4) and near(mid + 3 * flap, 94 * r3 / 4) and near(94 * r3 / 4, ans)

# solution 2
big = [(0, 0), (11, 0), (5.5, 11 * r3 / 2)]
assert near(area(big) - 3 * 9 * r3 / 4, ans) and 11**2 - 3 * 3**2 == 94

# bank answer and every wrong choice
val = [45 * r3 / 4, 49 * r3 / 4, 47 * r3 / 2, 24 * r3, 47 * r3]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c5-056":
                return x
            x = list(x.values())
        return next((r for v in x if (r := find(v))), None) if isinstance(x, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 2 and "47\\sqrt3}{2}" in q["choices"][2]
assert [i for i, v in enumerate(val) if near(v, ans)] == [2]
assert near(val[0], 3 * flap) and near(val[1], mid) and near(val[4], 2 * ans)
assert near(val[3], 6 * 4**2 * r3 / 4) and near(val[3] - ans, r3 / 2) and 6 * 4 == 3 * 3 + 3 * 5
assert round(val[4]) == 81 and round(area(big)) == 52

# variant: sides 2, 4, 2, 4, 2, 4
_, v = cyclic([2, 4] * 3)
assert near(area(v), 13 * r3) and 8**2 - 3 * 2**2 == 52 and near(area(figure(2, 4)), 13 * r3)
assert near(7 * r3 + 3 * 2 * r3, 13 * r3)  # solution 1 agrees: side^2 = 28, flaps 2*sqrt3 each

# lesson script limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n.get("captions", {})) <= set(lines)


def show(name, f, tri, u, c, o):
    px = lambda p: (round(c[0] + u * (p[0] - o[0]), 1), round(c[1] - u * (p[1] - o[1]), 1))
    print(name, f"{u} px/unit, centre {c}, R = {u * dist(o, f[0]):.1f}")
    print("  hexagon", *map(px, f))
    print("  big triangle", *map(px, tri))


show("MAIN", P, big, 80, (535, 480), O)
show("SOL2", P, big, 66, (535, 570), O)
show("VARIANT", figure(2, 4), [(0, 0), (8, 0), (4, 4 * r3)], 90, (535, 570), (4, 4 / r3))
print("all checks pass; lines:", len(lines))
