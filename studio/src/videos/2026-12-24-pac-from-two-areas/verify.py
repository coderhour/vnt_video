"""Verify 2026-12-24-pac-from-two-areas (amc_practice_amc8_geometry_template:c1-868): answer 10, variant 11"""
import json, math
from fractions import Fraction as F
B = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"
Q = next(q for q in json.load(open(B))["questions"] if q["id"] == "c1-868")
near = lambda a, b: abs(a - b) < 1e-9
nums = lambda q: [int(c.strip("\\()")) for c in q["choices"]]
c = nums(Q); assert c == [2, 8, 10, 28, 30] and Q["correct_index"] == 2

def tri(p, q, r): return F(abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])), 2)

def solve(w, h, pab, pbc):
    """Every P on a quarter-unit grid inside the rectangle with the two given areas."""
    A, B_, C_, D = (0, 0), (w, 0), (w, h), (0, h)
    hits = [P for P in ((F(i, 4), F(j, 4)) for i in range(1, 4 * w) for j in range(1, 4 * h))
            if tri(P, A, B_) == pab and tri(P, B_, C_) == pbc]
    assert len(hits) == 1; P = hits[0]
    return P, dict(PAB=tri(P, A, B_), PBC=tri(P, B_, C_), PCD=tri(P, C_, D), PDA=tri(P, D, A), PAC=tri(P, A, C_), ABC=tri(A, B_, C_))

P, t = solve(12, 8, 18, 20)
assert P == (7, 3) and t["PAC"] == 10 == c[2]
# solution 1
assert 12 // 2 * 3 == 18 and 8 // 2 * 5 == 20 and 12 - 5 == 7 and F(8, 12) * 6 == 4 and P[0] > 6 and P[1] < 4 and P[1] < F(8, 12) * P[0]
assert t["ABC"] == 48 and 18 + 20 == 38 and 48 - 38 == 10 and t["PAB"] + t["PBC"] + t["PAC"] == 48
# solution 2: opposite pair = half; on D's side (or on AC) PAB + PBC >= 48
assert t["PBC"] + t["PDA"] == 48 and t["PDA"] == 28 == t["PAB"] + t["PAC"] and 28 - 18 == 10
for i in range(1, 48):
    for j in range(1, 32):
        p = (F(i, 4), F(j, 4)); s = tri(p, (0, 0), (12, 0)) + tri(p, (12, 0), (12, 8))
        assert (s < 48) == (p[1] < F(2, 3) * p[0])
# traps, each from its own story
assert [t["PBC"] - t["PAB"], t["PDA"] - t["PBC"], t["PAC"], t["PDA"], t["PCD"]] == c
assert 8 - 3 == 5 and 6 * 5 == 30
# variant
P2, v = solve(10, 6, 10, 9)
assert P2 == (7, 2) and v["ABC"] == 30 and 10 + 9 == 19 < 30 and v["PAC"] == 11
# off-scale figures before the pauses: rectangle 900 x 640, P at u across, v up (fractions)
def ruler(w, h, u, vv): return tri((F(u) * w, F(vv) * h), (0, 0), (w, h))
m = ruler(12, 8, F(48, 100), F(33, 100)); assert min(c, key=lambda k: abs(k - m)) == 8 and F(33, 100) < F(48, 100)
mv = ruler(10, 6, F(55, 100), F(30, 100)); assert abs(mv - 11) > 3
# the drawn figures, read from Composition.tsx: P where the areas say in every true-scale one, and each area label on its own triangle
import os, re
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Composition.tsx")).read()
NUM = r"([\d.]+)"
FIGS = {m[0]: [float(x) for x in m[1:]] for m in re.findall(rf"const (\w+)(?:: Fx)? = \{{ ox: {NUM}, oy: {NUM}, ux: {NUM}, uy: {NUM}, W: {NUM}, H: {NUM}, p: \[{NUM}, {NUM}\]", SRC)}
assert set(FIGS) == {"FQ", "FS", "FV", "FVT", "TRAP", "R", "TF"}
OFF = {"FQ": (12, 8, .48, .33), "TF": (12, 8, .48, .33), "FV": (10, 6, .55, .30)}
for n, (ox, oy, ux, uy, w, h, x, y) in FIGS.items():
    if n in OFF:
        assert (w, h) == OFF[n][:2] and near(x, OFF[n][2] * w) and near(y, OFF[n][3] * h)
    else:
        assert ux == uy and ((w, h, x, y) == (12, 8, 7, 3) or (n == "FVT" and (w, h, x, y) == (10, 6, 7, 2)))
        px = {"A": (ox, oy), "B": (ox + ux * w, oy), "C": (ox + ux * w, oy - uy * h), "D": (ox, oy - uy * h), "P": (ox + ux * x, oy - uy * y)}
        for name, area in (v if n == "FVT" else t).items():
            a, b, c_ = (px[k] for k in name)
            assert near(abs((b[0] - a[0]) * (c_[1] - a[1]) - (c_[0] - a[0]) * (b[1] - a[1])) / 2 / ux / uy, area)
labels = re.findall(r"cen\((\w+), '(\w+)'\).*?text=\"(\d+)\"", SRC) + [(f, "PAC", x) for f, x in re.findall(r"pacAt\((\w+)\).*?text=\"(\d+)\"", SRC)]
assert len(labels) >= 15
for fig, name, text in labels:
    # a scene's local F is FVT only in VAnswer, whose areas are 10, 9, 11
    ok = {"FV": [v], "FVT": [v], "F": [t, v]}.get(fig, [t])
    assert any(d[name] == int(text) for d in ok), (fig, name, text)
COLS = {"PAB": "BLU", "PBC": "AMB", "PAC": "GRN", "PDA": "VIO", "PCD": "GRY"}
for name, col in re.findall(r"<Tri F=\{[^}]*\} name=\"(\w+)\" color=\{(\w+)\}", SRC):
    assert col == COLS.get(name, col) or (name, col) == ("PBC", "RED"), (name, col)
print("all checks pass: 10; variant 11; rulers", float(m), float(mv))
