"""Checks for 2026-12-25-square-folds-around-ball. Run: python3 verify.py (standard library only)."""
import json, math, re
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
S2 = math.sqrt(2)
near = lambda a, b, e=1e-6: abs(a - b) < e
sub = lambda a, b: tuple(x - y for x, y in zip(a, b))
dot = lambda a, b: sum(x * y for x, y in zip(a, b))
cross = lambda a, b: (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
norm = lambda a: math.sqrt(dot(a, a))


def rotate(p, a, b, t):
    """Rotate p about the line a-b by angle t (Rodrigues)."""
    k = sub(b, a); k = tuple(x / norm(k) for x in k); v = sub(p, a); c = cross(k, v)
    return tuple(a[i] + v[i]*math.cos(t) + c[i]*math.sin(t) + k[i]*dot(k, v)*(1-math.cos(t)) for i in range(3))


def fold(s):
    """Really fold the paper: turn each flap about its crease until B, C and D meet. Returns P and the angles."""
    A, B, C, D, M, N = [(x*s, y*s, 0.) for x, y in ((0, 0), (1, 0), (1, 1), (0, 1), (1, .5), (.5, 1))]
    t1, t2 = math.pi - math.acos(2/3), math.pi - math.acos(1/3)   # flaps at AM and NA; flap at MN
    ps = [rotate(B, A, M, -t1), rotate(C, M, N, -t2), rotate(D, N, A, -t1)]
    if ps[0][2] < 0: ps = [rotate(B, A, M, t1), rotate(C, M, N, t2), rotate(D, N, A, t1)]
    assert all(near(norm(sub(ps[0], p)), 0) for p in ps), ps
    return A, M, N, ps[0], math.degrees(t1), math.degrees(t2)


def inradius(V):
    """Biggest ball by direct search on the smallest distance to a face (no volume formula)."""
    G = tuple(sum(v[i] for v in V)/4 for i in range(3)); planes = []
    for i in range(4):
        a, b, c = [V[j] for j in range(4) if j != i]
        n = cross(sub(b, a), sub(c, a)); n = tuple(x / norm(n) for x in n)
        if dot(n, sub(G, a)) < 0: n = tuple(-x for x in n)
        planes.append((n, a))
    f = lambda p: min(dot(n, sub(p, a)) for n, a in planes)
    p, step = G, norm(sub(V[0], V[1]))
    dirs = [(x, y, z) for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1) if (x, y, z) != (0, 0, 0)]
    while step > 1e-10:
        q = max((tuple(p[i] + step*d[i] for i in range(3)) for d in dirs), key=f)
        if f(q) > f(p) + 1e-13: p = q
        else: step /= 2
    # certify the search: 4 equal distances to 4 planes of a tetrahedron = the inscribed sphere
    assert max(dot(n, sub(p, a)) for n, a in planes) - f(p) < 1e-6
    return f(p)


# question and variant, folded for real
for s, want in ((24, 3), (40, 5)):
    A, M, N, P, t1, t2 = fold(s)
    pa, pm, pn = sub(A, P), sub(M, P), sub(N, P)
    assert near(dot(pa, pm), 0) and near(dot(pa, pn), 0) and near(dot(pm, pn), 0)
    assert near(norm(pa), s) and near(norm(pm), s/2) and near(norm(pn), s/2)
    assert near(inradius([A, M, N, P]), want, 1e-5)
    vol = F(1, 3) * F(s, 2)**2 / 2 * s
    assert near(abs(dot(pa, cross(pm, pn)))/6, float(vol)) and F(3)*vol/s**2 == want == F(s, 8)

# solution 1 numbers
assert F(1, 2)*12*12 == 72 and F(1, 3)*72*24 == 576 == 24*24 == 144+144+72+216
assert near(norm(cross((-12, 12, 0), (-12, 0, 24)))/2, 216)

# solution 2, slice P(0,0) A(0,24) K(6r2,0)
AK, CK = 18*S2, 6*S2
assert near(AK + CK, 24*S2) and near(AK**2, 24**2 + CK**2)
cx, cy = 3*S2, 3
assert near(abs(24*cx + CK*cy - 24*CK)/AK, 3)                 # centre to AK
assert 18+6+24 == 48 and 24*6 == 144 and 48*3 == 144
foot = (cx + 3*24/AK, cy + 3*CK/AK)
assert near(24*foot[0] + CK*foot[1], 24*CK)

# traps
assert F(3*576*2, 576) == 6 and F(24, 3) == 8 and F(3*576, 192) == 9 and 192*3 == 576 and F(4*576, 576) == 4 and 2*3 < 12
assert F(1, 2)*20*20 == 200 and 200*40 == 8000 and 40*40 == 1600 and F(8000, 1600) == 5

# bank and script
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    d = json.loads(bank.read_text()); qs = d["questions"] if isinstance(d, dict) else d
    q = next(x for x in qs if x["id"] == "c3-007")
    assert [int(re.sub(r"\D", "", c)) for c in q["choices"]] == [3, 4, 6, 8, 9] and q["correct_index"] == 0
n = json.loads((HERE/"narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
print(len(lines), "lines")


def view(az, el=22):
    a, e = math.radians(az), math.radians(el)
    return lambda x, y, z: (round(-x*math.sin(a)+y*math.cos(a), 3), round(-math.sin(e)*(x*math.cos(a)+y*math.sin(a))+z*math.cos(e), 3))


pts = dict(P=(0, 0, 0), M=(12, 0, 0), N=(0, 12, 0), A=(0, 0, 24), K=(6, 6, 0), center=(3, 3, 3),
           t_floor=(3, 3, 0), t_PAM=(3, 0, 3), t_PAN=(0, 3, 3), t_slant=(5, 5, 4))
assert near(dot((2, 2, 1), pts["t_slant"]), 24) and near(norm(sub(pts["t_slant"], pts["center"])), 3)
for az in (35, -10):
    print("view", az, {k: view(az)(*v) for k, v in pts.items()})
print("slice: K", round(CK, 3), "center", (round(cx, 3), cy), "touch AK", tuple(round(v, 3) for v in foot), "gap to PA", round(cx-3, 3))
print("fold angles: AM and NA", round(t1, 2), "MN", round(t2, 2))
print("all checks pass")
