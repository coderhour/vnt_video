"""Checks for 2026-12-25-ten-corner-sliced-cube (amc_practice_amc10_mixed_template:c1-979).
Run: python3 verify.py   (--px prints the pixel tables used in brief.md)
Cube with one corner sliced off -> 9 space diagonals (choice C). Variant: sliced triangular prism -> 2."""
import json, re, sys
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent
T, W = F(3, 10), F(2, 5)
CUBE = dict(A=(0,0,0), B=(1,0,0), C=(1,1,0), D=(0,1,0), E=(0,0,1), F=(1,0,1), G=(1,1,1), H=(0,1,1))
SLICED = {k: v for k, v in CUBE.items() if k != "F"} | dict(P=(1-T,0,1), Q=(1,0,1-T), R=(1,T,1))
PRISM = dict(A=(0,0,0), B=(6,0,0), C=(5,6,0), a=(0,0,5), b=(6,0,5), c=(5,6,5))
SPRISM = {k: v for k, v in PRISM.items() if k != "b"} | dict(P=(6-6*W,0,5), Q=(6,0,5-5*W), R=(6-W,6*W,5))

def faces(V):
    """Faces of the convex hull, as sets of corner names, from the coordinates alone (exact)."""
    out = set()
    for p, q, r in combinations(V, 3):
        u, v = ([F(x)-F(y) for x, y in zip(V[k], V[p])] for k in (q, r))
        n = (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])
        s = {k: sum(a*(x-y) for a, x, y in zip(n, V[k], V[p])) for k in V}
        if min(s.values()) >= 0 or max(s.values()) <= 0:
            out.add(frozenset(k for k in s if s[k] == 0))
    return out

def count(V):
    fs = faces(V)
    pairs = [frozenset(p) for p in combinations(V, 2)]
    on = {p: sum(p <= f for f in fs) for p in pairs}
    space = {"".join(sorted(p)) for p in pairs if on[p] == 0}
    edges = sum(n == 2 for n in on.values())          # an edge lies on 2 faces, a face diagonal on 1
    fdiag = sum(n == 1 for n in on.values())
    assert max(on.values()) == 2 and len(V) - edges + len(fs) == 2
    assert fdiag == sum(len(f)*(len(f)-3)//2 for f in fs)
    return len(pairs), edges, fdiag, space, sorted(len(f) for f in fs)

n0 = count(CUBE)
assert n0[:3] == (28, 12, 12) and n0[3] == {"AG", "BH", "CE", "DF"}
n1 = count(SLICED)
assert n1[:3] == (45, 15, 21) and n1[4] == [3, 4, 4, 4, 5, 5, 5]
assert n1[3] == {"AG", "BH", "CE"} | {"CP", "DP", "DQ", "HQ", "AR", "DR"} and len(n1[3]) == 9
assert 45 - 12 - 21 == 12                             # trap D
p0, p1 = count(PRISM), count(SPRISM)
assert p0[1] == 9 and not p0[3]                       # a whole prism has none
assert p1[:3] == (28, 12, 14) and p1[4] == [3, 3, 4, 4, 5, 5]
assert p1[3] == {"CP", "AR"}                          # variant 2; top new corners to the bottom

def px(V, a, b, u, x0, y0):
    return {k: (round(x0+u*(float(x)+a*float(y))), round(y0-u*(float(z)+b*float(y)))) for k, (x, y, z) in V.items()}
if "--px" in sys.argv:
    print("sliced cube", px(SLICED | {"F": CUBE["F"]}, .52, .36, 430, 130, 800))
    print("sliced prism", px(SPRISM | {"b": PRISM["b"]}, .6, .4, 75, 130, 800))

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert set(n.get("captions", {})) <= set(lines)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def walk(x):
        if isinstance(x, dict):
            if x.get("id") == "c1-979" and "choices" in x: yield x
            x = list(x.values())
        if isinstance(x, list):
            for v in x: yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    ch = [int(re.sub(r"\D", "", c)) for c in q["choices"]]
    assert ch == [4, 6, 9, 12, 15] and ch[q["correct_index"]] == 9
print("all checks pass;", len(lines), "lines")
