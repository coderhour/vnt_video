"""Verify c2-023 (amc_practice_amc10_geometry_template): squares outward on a 13-14-15 triangle, hexagon through
the six outer corners. Every number the narration says is checked here, against coordinates and the bank."""
import json
import math
from pathlib import Path

SLUG = Path(__file__).resolve().parent.name
Q = "amc_practice_amc10_geometry_template:c2-023"
close = lambda a, b: abs(a - b) < 1e-9
add = lambda p, q: (p[0] + q[0], p[1] + q[1])
sub = lambda p, q: (p[0] - q[0], p[1] - q[1])
ccw = lambda v: (-v[1], v[0])
cw = lambda v: (v[1], -v[0])
near = lambda p, q: close(p[0], q[0]) and close(p[1], q[1])


def area(pts):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))) / 2


def angle(p, v, q):
    a, b = sub(p, v), sub(q, v)
    return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b)))


def hexagon(tri):
    """tri counterclockwise; outward normal of p->q is the clockwise turn. Order: over p, over q for each side."""
    out = []
    for p, q in zip(tri, tri[1:] + tri[:1]):
        n = cw(sub(q, p))
        out += [add(p, n), add(q, n)]
    return out


def gaps(tri):
    """Gap at vertex i: vertex, outer corner of the side arriving, outer corner of the side leaving."""
    h = hexagon(tri)
    return [[tri[i], h[(2 * i - 1) % 6], h[2 * i]] for i in range(3)]


def convex(p):
    k = len(p)
    t = [(p[(i+1) % k][0]-p[i][0])*(p[(i+2) % k][1]-p[i][1]) - (p[(i+1) % k][1]-p[i][1])*(p[(i+2) % k][0]-p[i][0]) for i in range(k)]
    return all(x > 0 for x in t)


# ---- main question ----
B, C, A = (0, 0), (14, 0), (5, 12)
T = [B, C, A]
assert [math.dist(A, B), math.dist(B, C), math.dist(C, A)] == [13, 14, 15]
H, G = hexagon(T), gaps(T)
assert H == [(0, -14), (14, -14), (26, 9), (17, 21), (-7, 17), (-12, 5)] and convex(H)
choices = [590, 674, 842, 926, 1010]
assert area(H) == 926 == choices[3]
for up in Path(__file__).resolve().parents:            # the bank, when this machine has it
    f = up / "vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json"
    if f.exists():
        bank = json.loads(f.read_text())
        bank = bank if isinstance(bank, list) else next(v for v in bank.values() if isinstance(v, list) and v and "prompt" in v[0])
        q = next(q for q in bank if q["id"] == "c2-023")
        assert q["correct_index"] == 3 and [int(c.strip("\\()")) for c in q["choices"]] == choices
        print("bank checked")
        break

# pieces
assert (13**2, 14**2, 15**2) == (169, 196, 225) and 169 + 196 + 225 == 590
assert len({13, 14, 15}) == 3                            # the three squares are all different
assert 5**2 + 12**2 == 13**2 and 9**2 + 12**2 == 15**2 and 5 + 9 == 14
assert 14 * 12 / 2 == 84 == area(T)
assert [area(g) for g in G] == [84, 84, 84]
assert 590 + area(T) + sum(map(area, G)) == area(H)      # the pieces tile the hexagon
# angles: gap + triangle = 180 at every corner
assert 360 - 90 - 90 == 180
for i in range(3):
    v, p, q = G[i]
    assert close(angle(p, v, q) + angle(T[i-1], v, T[(i+1) % 3]), 180)
# gap at B: base 14 (down), stretched up; height from (-12,5) lands at (0,5): legs 5, 12, long side 13
assert set(G[0][1:]) == {(0, -14), (-12, 5)}
assert math.dist((-12, 5), (0, 5)) == 12 and math.dist(B, (0, 5)) == 5 and math.dist(B, (-12, 5)) == 13
assert close(angle((0, 5), B, (-12, 5)), angle(A, B, C))
# gap at C: base 14, height from (26,9) lands at (14,9): legs 9, 12, long side 15
assert set(G[1][1:]) == {(14, -14), (26, 9)}
assert math.dist((26, 9), (14, 9)) == 12 and math.dist(C, (14, 9)) == 9 and math.dist(C, (26, 9)) == 15
assert close(angle((14, 9), C, (26, 9)), angle(A, C, B))
# gap at A: base 15 for the gap and the middle triangle, equal heights
assert set(G[2][1:]) == {(17, 21), (-7, 17)} and math.dist(A, (17, 21)) == 15 and math.dist(A, (-7, 17)) == 13
assert close(2 * area(G[2]) / 15, 2 * area(T) / 15)
assert 4 * 84 == 336 and 590 + 336 == 926

# solution 2: quarter turn (clockwise at B) puts 13 on BA and 14 on the line CB, past B
assert near(cw((-12, 5)), A) and near(cw((0, -14)), (-14, 0))
assert area([(-14, 0), B, A]) == 84
# general: at every corner one side lands on a triangle side, the other on the stretched other side
for i in range(3):
    v, p, q = G[i]
    prev, nxt = sub(T[i-1], v), sub(T[(i+1) % 3], v)
    assert near(cw(sub(p, v)), prev) or near(ccw(sub(p, v)), prev)
    t = cw if near(cw(sub(p, v)), prev) else ccw
    assert near(t(sub(q, v)), (-nxt[0], -nxt[1]))

# ---- traps ----
assert choices[0] == 590
assert choices[1] == 590 + 84
assert choices[2] == 590 + 3 * 84
assert choices[4] == 590 + 5 * 84
shapes = [tuple(sorted(round(math.dist(a, b), 6) for a, b in zip(g, g[1:] + g[:1]))) for g in G]
assert len(set(shapes)) == 3                             # three different gap shapes

# ---- variant: 5, 5, 6 ----
V = [(0, 0), (6, 0), (3, 4)]
assert sorted(math.dist(a, b) for a, b in zip(V, V[1:] + V[:1])) == [5, 5, 6]
HV = hexagon(V)
assert 25 + 25 + 36 == 86 and 3 + 3 == 6 and 3**2 + 4**2 == 5**2
assert 6 * 4 / 2 == 12 == area(V) and [area(g) for g in gaps(V)] == [12, 12, 12]
assert 4 * 12 == 48 and 86 + 48 == 134 == area(HV) and convex(HV)

# ---- script format ----
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and len(set(lines)) == len(lines) and set(n["captions"]) <= set(lines)


def px(pts, scale, cx, cy, ref):
    xs, ys = [p[0] for p in ref], [p[1] for p in ref]
    mx, my = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    return [(round(cx + (x - mx) * scale), round(cy - (y - my) * scale)) for x, y in pts]


print("main 18 px/unit @ (960,460): B C A", px(T, 18, 960, 460, H), "outer", px(H, 18, 960, 460, H))
print("  feet: base BC", px([(5, 0)], 18, 960, 460, H), "gap B", px([(0, 5)], 18, 960, 460, H), "gap C", px([(14, 9)], 18, 960, 460, H), "turned", px([(-14, 0)], 18, 960, 460, H))
print("variant 42 px/unit @ (960,450): B C A", px(V, 42, 960, 450, HV), "outer", px(HV, 42, 960, 450, HV), "foot", px([(3, 0)], 42, 960, 450, HV))
print("ALL CHECKS PASS: 926 (D); variant 134;", len(lines), "lines")
