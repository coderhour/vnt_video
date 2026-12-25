"""Checks for amc_practice_amc10_geometry_template:c1-659 (square on a circle, PA = 1, PC = 7, PB = ?)."""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
r2 = math.sqrt(2)
d = math.dist
near = lambda x, y: math.isclose(x, y, abs_tol=1e-9)


def angle(p, v, q):
    a = math.atan2(p[1] - v[1], p[0] - v[0]) - math.atan2(q[1] - v[1], q[0] - v[0])
    return abs(math.degrees(math.atan2(math.sin(a), math.cos(a))))


def solve(pa, pc):
    """Search the open arc AB of a unit circle for PC/PA = pc/pa, scale, and check every step of the script."""
    pt = lambda t, R=1.0: (R * math.cos(math.radians(t)), R * math.sin(math.radians(t)))
    f = lambda t: d(pt(t), pt(315)) * pa - pc * d(pt(t), pt(135))
    lo, hi = 45.0001, 134.9999  # P from B to A: PC/PA only grows, so there is one P
    ts = [45 + i / 10 for i in range(1, 900)]
    assert all(f(a) < f(b) for a, b in zip(ts, ts[1:])) and f(lo) < 0 < f(hi)
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if f(m) < 0 else (lo, m)
    R = pa / d(pt(lo), pt(135))
    A, B, C, D, P = (pt(t, R) for t in (135, 45, 315, 225, lo))
    s, pb = d(A, B), d(P, B)
    assert near(d(P, A), pa) and near(d(P, C), pc)
    # Solution 1
    assert near(angle(A, P, C), 90) and near(d(A, C), 2 * R) and near(2 * s * s, pa**2 + pc**2)
    assert near(angle(B, P, C), 45)
    k = ((B[0] - P[0]) * (C[0] - P[0]) + (B[1] - P[1]) * (C[1] - P[1])) / pc**2
    F = (P[0] + k * (C[0] - P[0]), P[1] + k * (C[1] - P[1]))
    x = d(P, F)
    assert 0 < k < 1 and near(d(B, F), x) and near(d(F, C), pc - x) and near(pb, r2 * x)
    assert near(x**2 + (pc - x)**2, s * s) and pb < s
    # Solution 2: Ptolemy on APBC
    assert near(s * pc, pa * s + pb * d(A, C))
    # Solution 3: quarter turn (counterclockwise, y up) around B
    turn = lambda p: (B[0] - (p[1] - B[1]), B[1] + (p[0] - B[0]))
    Q = turn(P)
    assert d(turn(A), C) < 1e-9 and near(d(C, Q), pa)
    assert near(d(P, Q) + d(Q, C), pc) and near(d(P, Q), r2 * pb) and near(angle(P, B, Q), 90)
    assert near(angle(P, A, B), angle(P, C, B))
    return dict(R=R, s=s, pb=pb, x=x, pd=d(P, D), A=A, B=B, C=C, D=D, P=P, F=F, Q=Q, t=lo)


m = solve(1, 7)
assert near(m["pb"], 3 * r2) and near(m["s"], 5) and near(m["x"], 3)
assert [x for x in range(-50, 50) if x * x - 7 * x + 12 == 0] == [3, 4]
assert all(2 * (x * x - 7 * x + 12) == x * x + (7 - x)**2 - 25 for x in range(-50, 50))
assert (3 * r2) < 5 < (4 * r2) and near(3 * r2, math.sqrt(18)) and near(4 * r2, math.sqrt(32))

# Bank
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-659":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)
q = find(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")))
assert q["correct_index"] == 1 and q["choices"] == [rf"\({k}\sqrt{{2}}\)" for k in range(2, 7)]

# Traps
assert near(math.sqrt(1 + 7), 2 * r2)                                  # A
assert near(m["pd"], 4 * r2)                                           # C
assert near(d(m["A"], m["C"]), 5 * r2) and 6 * r2 > 2 * m["R"]          # D, E

# Variant
v = solve(7, 17)
assert near(v["pb"], 5 * r2) and near(v["s"], 13) and near(v["x"], 5)
assert [x for x in range(-50, 50) if x * x + (17 - x)**2 == 169] == [5, 12] and 12 * r2 > 13

# Figure numbers for the brief: screen = center + scale * (x, -y)
for name, f, cx, cy, px in (("main", m, 450, 460, 290), ("variant", v, 450, 460, 290)):
    k = px / f["R"]
    print(name, f"P angle {f['t']:.3f}, scale {k:.2f} px per unit")
    for n in "ABCDPFQ":
        x, y = f[n]
        print(f"  {n} ({x:.4f}, {y:.4f}) -> ({cx + k * x:.0f}, {cy - k * y:.0f})")
for n, e in dict(A=(-2.5, 2.5), P=(-1.7, 3.1), F=(0.1, 0.7), Q=(1.9, -1.7)).items():
    assert d(m[n], e) < 1e-9

# Script contract
n = json.load(open(HERE / "narration.json"))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, max(lines, key=len)
assert sum("Vantee" in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
assert all(s["hold"] == 5 for s in n["scenes"] if s.get("kind") == "pause")
meta = json.load(open(REPO / "videos" / HERE.name / "meta.json"))
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print(len(lines), "lines,", sum(len(l.split()) for l in lines), "words; answer 3√2 (B); variant 5√2. all ok")
