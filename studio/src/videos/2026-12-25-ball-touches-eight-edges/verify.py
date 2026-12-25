"""Checks every number in narration.json / brief.md, and prints the 3D view points for the builder."""
import itertools as it
import json
from pathlib import Path

import numpy as np

R2, R3, R6 = 2 ** .5, 3 ** .5, 6 ** .5
eq = lambda a, b: abs(a - b) < 1e-9
P = lambda *c: np.array(c, float)


def seg(p, a, b):
    """Distance from p to segment ab, and where along it the nearest point is (0..1)."""
    t = np.clip((p - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1)
    return np.linalg.norm(p - a - t * (b - a)), t


def plane(p, a, b, c):
    n = np.cross(b - a, c - a)
    return abs((p - a) @ n) / np.linalg.norm(n)


def only_ball(edges):
    """Equal tangent stretches from each corner: solve them, then the center. Asserts both are unique."""
    names = sorted({k for e in edges for k in e})
    M = np.array([[k in e for k in names] for e in edges], float)
    L = [np.linalg.norm(PT[a] - PT[b]) for a, b in edges]
    t, _, rank, _ = np.linalg.lstsq(M, L, rcond=None)
    assert rank == len(names) and np.allclose(M @ t, L)
    t = dict(zip(names, t))
    rows, rhs, touch = [], [], []
    for a, b in edges:
        d = (PT[b] - PT[a]) / np.linalg.norm(PT[b] - PT[a])
        q = PT[a] + t[a] * d
        touch.append(q)
        rows.append(d)
        rhs.append(d @ q)  # center lies in the plane through the touch point, square to the edge
    c, _, rank, _ = np.linalg.lstsq(np.array(rows), rhs, rcond=None)
    r = [np.linalg.norm(c - q) for q in touch]
    assert rank == 3 and np.allclose(r, r[0])
    return c, r[0], t


# ---- the question
O, V, W = P(0, 0, 0), P(0, 0, 3 * R2), P(0, 0, -3 * R2)
PT = dict(front=P(-3, -3, 0), right=P(3, -3, 0), back=P(3, 3, 0), left=P(-3, 3, 0), top=V, bottom=W)
base = ["front", "right", "back", "left"]
ring = [(base[i], base[(i + 1) % 4]) for i in range(4)]
edges = ring + [("top", b) for b in base]
assert len(edges) == 8 and all(eq(np.linalg.norm(PT[a] - PT[b]), 6) for a, b in edges)
c, r, t = only_ball(edges)
assert np.allclose(c, O) and eq(r, 3) and all(eq(v, 3) for v in t.values())
assert all(np.allclose(seg(O, PT[a], PT[b]), (3, .5)) for a, b in edges)

q = next(x for x in json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json"))["questions"]
         if x["id"] == "c5-060")
assert q["correct_index"] == 1 and q["choices"][1] == r"\(3\)"

# brute force: slide the center along the middle line; only O gives equal distances to all 8 segments
for z in np.linspace(-12, 12, 24001):
    d = [seg(P(0, 0, z), PT[a], PT[b])[0] for a, b in edges]
    assert max(d) - min(d) > 1e-6 or abs(z) < 1e-6

# solution 1
assert eq(np.linalg.norm(PT["front"] - PT["back"]), 6 * R2) and eq((3 * R2) ** 2, 18) and eq(36 - 18, (3 * R2) ** 2)
assert all(eq(np.linalg.norm(PT[k]), 3 * R2) for k in base + ["top"])

# solution 2: octahedron = three 6x6 squares centered at O, holding all 12 edges once
squares = [base, ["top", "front", "bottom", "back"], ["top", "left", "bottom", "right"]]
sides = set()
for s in squares:
    p = [PT[k] for k in s]
    assert all(eq(np.linalg.norm(p[i] - p[i - 1]), 6) for i in range(4))
    assert eq(np.linalg.norm(p[0] - p[2]), 6 * R2) and eq(np.linalg.norm(p[1] - p[3]), 6 * R2)
    assert np.allclose(sum(p) / 4, O)
    sides |= {frozenset((s[i], s[i - 1])) for i in range(4)}
assert len(sides) == 12 and all(frozenset(e) in sides for e in edges)

# wrong choices: A face distance, C face middle to corner, D corner distance, E face height
face = [PT["top"], PT["front"], PT["right"]]
assert eq(plane(O, *face), R6) and eq(3 * 3 * R2 / (3 * R3), R6) and R6 < 3
assert eq(np.hypot(2, R2), R6) and eq(2 / 3 + R2 / (3 * R2), 1)  # trap A touch point (2, root 2) on the slice side
assert eq(np.linalg.norm(sum(face) / 3 - face[0]), 2 * R3)
assert eq(seg(PT["top"], PT["front"], PT["right"])[0], 3 * R3) and eq(27 + 9, 36)

# ---- the variant: regular tetrahedron with edge 4 root 2, inside a cube of side 4
cube = {f"c{i}{j}{k}": P(4 * i - 2, 4 * j - 2, 4 * k - 2) for i, j, k in it.product((0, 1), repeat=3)}
PT.update(cube)
tet = ["c000", "c110", "c101", "c011"]
tedges = list(it.combinations(tet, 2))
assert len(tedges) == 6 and all(eq(np.linalg.norm(PT[a] - PT[b]), 4 * R2) for a, b in tedges)
c, r, t = only_ball(tedges)
assert np.allclose(c, O) and eq(r, 2)
mids = {tuple(np.round((PT[a] + PT[b]) / 2, 9) + 0.0) for a, b in tedges}
assert mids == {tuple(2.0 * s * v) for v in np.eye(3) for s in (1, -1)}  # the 6 cube face centers


# ---- view points for the brief: turned 25 degrees, seen from 20 degrees above
ct, st, cp, sp = *(f(np.radians(25)) for f in (np.cos, np.sin)), *(f(np.radians(20)) for f in (np.cos, np.sin))
view = lambda p: tuple(float(v) for v in np.round((p[0] * ct - p[1] * st, p[2] * cp + (p[0] * st + p[1] * ct) * sp), 3))
eye = P(-st * cp, -ct * cp, sp)


def show(name, pts, faces):
    mid = sum(pts.values()) / len(pts)
    seen = {}
    for f in faces:
        p = [pts[k] for k in f]
        n = np.cross(p[1] - p[0], p[2] - p[0])
        n = n if n @ (p[0] - mid) > 0 else -n
        for i in range(len(f)):
            e = tuple(sorted((f[i], f[i - 1])))
            seen[e] = seen.get(e, False) or bool(n @ eye > 1e-9)
    print(name, {k: view(p) for k, p in pts.items()})
    print("  solid :", [f"{a}-{b}" for (a, b), v in seen.items() if v])
    print("  dashed:", [f"{a}-{b}" for (a, b), v in seen.items() if not v])


tri = lambda tip: [[tip, a, b] for a, b in ring]
show("pyramid", {k: PT[k] for k in base + ["top"]}, tri("top") + [base])
show("octahedron", {k: PT[k] for k in base + ["top", "bottom"]}, tri("top") + tri("bottom"))
print("touch points", {f"{a}-{b}": view((PT[a] + PT[b]) / 2) for a, b in edges})
show("cube", cube, [[f"c{s}{j}{k}" for j, k in ((0, 0), (0, 1), (1, 1), (1, 0))] for s in (0, 1)]
     + [[f"c{j}{s}{k}" for j, k in ((0, 0), (0, 1), (1, 1), (1, 0))] for s in (0, 1)]
     + [[f"c{j}{k}{s}" for j, k in ((0, 0), (0, 1), (1, 1), (1, 0))] for s in (0, 1)])
show("tetrahedron in the cube", {k: PT[k] for k in tet}, list(it.combinations(tet, 3)))
a = 4 * R2
stand = {f"b{i}": P(a / R3 * np.cos(w), a / R3 * np.sin(w), -a / (2 * R6)) for i, w in enumerate(np.radians([-95, 25, 145]))}
stand["tip"] = P(0, 0, a * R6 / 4)
assert all(eq(np.linalg.norm(p - s), a) for p, s in it.combinations(stand.values(), 2))
assert all(eq(np.linalg.norm((p + s) / 2), 2) for p, s in it.combinations(stand.values(), 2))
show("tetrahedron standing (ball center at 0,0)", stand, list(it.combinations(stand, 3)))

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass,", len(lines), "lines")
