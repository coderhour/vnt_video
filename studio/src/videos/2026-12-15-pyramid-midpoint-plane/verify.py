"""Verify amc_practice_amc10_mock_test_template:c2-126 (pyramid cut by the plane through the
midpoints of AB, BC, VA). Answer 9/23 (choice D, index 3). Variant (third point 1/4 of the way
from A up to V) answer 1. Exact clipping with Fractions for several apex positions (the ratio
must not depend on the apex), a Monte Carlo cross-check, every spoken number, caption lengths,
and the figure projection used in brief.md."""
from fractions import Fraction as F
import json, os, random, math

def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def add(a, b): return tuple(x + y for x, y in zip(a, b))
def mul(a, k): return tuple(x * k for x in a)
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def lerp(a, b, t): return add(a, mul(sub(b, a), t))
def tvol(p, q, r, s): return abs(dot(sub(q, p), cross(sub(r, p), sub(s, p)))) / 6

def clip_tet(tet, f):
    """Tetrahedra making up the part of tet with f >= 0 (f affine)."""
    ins = [p for p in tet if f(p) >= 0]
    out = [p for p in tet if f(p) < 0]
    cut = lambda a, b: lerp(a, b, f(a) / (f(a) - f(b)))
    if not ins: return []
    if not out: return [tet]
    if len(ins) == 1:
        a = ins[0]; return [(a, cut(a, out[0]), cut(a, out[1]), cut(a, out[2]))]
    if len(ins) == 3:  # whole minus the cut-off corner
        o = out[0]; c = [cut(o, p) for p in ins]
        # prism ins[0..2] / c[0..2] split into 3 tets
        a, b, cc = ins; a2, b2, c2 = c
        return [(a, b, cc, c2), (a, b, b2, c2), (a, a2, b2, c2)]
    a, b = ins; c, d = out
    ac, ad, bc, bd = cut(a, c), cut(a, d), cut(b, c), cut(b, d)
    return [(a, b, ac, ad), (b, ac, ad, bd), (b, ac, bc, bd)]

def plane_f(p, q, r, ref):
    n = cross(sub(q, p), sub(r, p))
    s = 1 if dot(n, sub(ref, p)) >= 0 else -1
    return lambda x: s * dot(n, sub(x, p))

def solve(V, k_frac=F(1, 2)):
    """Volumes (D side, B side) of pyramid V-ABCD (side 2) cut by plane through M, N, and the
    point on VA at fraction k_frac from A."""
    A, B, C, D = (F(0), F(0), F(0)), (F(2), F(0), F(0)), (F(2), F(2), F(0)), (F(0), F(2), F(0))
    M, N, K = lerp(A, B, F(1, 2)), lerp(B, C, F(1, 2)), lerp(A, V, k_frac)
    fD = plane_f(M, N, K, D)
    fB = lambda x: -fD(x)
    tets = [(A, B, C, V), (A, C, D, V)]
    vD = sum(tvol(*t) for T in tets for t in clip_tet(T, fD))
    vB = sum(tvol(*t) for T in tets for t in clip_tet(T, fB))
    tot = sum(tvol(*T) for T in tets)
    assert vD + vB == tot
    return vD, vB, tot, fD

bank_choices = [F(5, 27), F(7, 25), F(9, 32), F(9, 23), F(7, 9)]
correct_index = 3
apexes = [(F(1), F(1), F(9, 5)), (F(0), F(0), F(3)), (F(3, 7), F(-5, 2), F(11, 4)), (F(5), F(2), F(1))]
for V in apexes:
    vD, vB, tot, _ = solve(V)
    small, big = min(vD, vB), max(vD, vB)
    assert vB == small and small / big == bank_choices[correct_index], (V, small / big)
    assert vB / tot == F(9, 32) and vD / tot == F(23, 32)
print("answer 9/23 = choice D (index 3), for every apex tried")

# Monte Carlo cross-check (floats), right pyramid
random.seed(1)
V = (1.0, 1.0, 1.8)
M, N, K = (1, 0, 0), (2, 1, 0), (0.5, 0.5, 0.9)
n = cross(sub(N, M), sub(K, M)); sD = dot(n, sub((0, 2, 0), M))
inside = hitD = 0
for _ in range(400000):
    p = (random.uniform(0, 2), random.uniform(0, 2), random.uniform(0, 1.8))
    s = 1 - p[2] / 1.8  # half-width of the square slice at height z is s
    if abs(p[0] - 1) <= s and abs(p[1] - 1) <= s:
        inside += 1
        if dot(n, sub(p, M)) * sD > 0: hitD += 1
mc = (inside - hitD) / hitD
assert abs(mc - 9 / 23) < 0.01, mc
print("Monte Carlo ratio", round(mc, 4))

# ---- Solution 1 numbers, as spoken (side 2, pyramid = 32 blocks) ----
# line MN: y = x - 1 ; X on line DA (x=0): (0,-1); Y on line DC (y=2): (3,2)
X, Y = (F(0), F(-1)), (F(3), F(2))
assert X[1] == X[0] - 1 and Y[1] == Y[0] - 1
AX, DX, CY, DY = F(1), F(3), F(1), F(3)
assert AX == 0 - X[1] and DX == 2 - X[1] and CY == Y[0] - 2 and DY == Y[0]
# face VAD: K mid VA; line through K parallel to AD hits VD at midpoint W, KW = AD/2 = 1
KW, XD = F(2, 2), DX
assert KW / XD == F(1, 3)
# QW = QD/3 ; WD = QD - QW = 2/3 QD ; WD = VD/2  ->  QD = 3/4 VD
QD = F(1, 2) / (1 - F(1, 3))
assert QD == F(3, 4)
# check Q against exact geometry: plane meets VD at 3/4 from D
for V in apexes:
    _, _, _, fD = solve(V)
    D = (F(0), F(2), F(0))
    t = fD(D) / (fD(D) - fD(V))
    assert t == F(3, 4), t
    # plane meets VC at its midpoint T
    C = (F(2), F(2), F(0))
    assert fD(C) / (fD(C) - fD(V)) == F(1, 2)
blocks = 32
base_xdy = F(1, 2) * 3 * 3
assert base_xdy == F(9, 2) and base_xdy / 4 == F(9, 8)
big = blocks * F(9, 8) * F(3, 4)
assert big == 27
corner_base = F(1, 2) * 1 * 1
assert corner_base == F(1, 2) and corner_base / 4 == F(1, 8)  # spoken: one half divided by four, one over eight
corner = blocks * F(1, 8) * F(1, 2)
assert corner == 2
pD = big - corner - corner; pB = blocks - pD
assert (pD, pB) == (23, 9) and F(pB, pD) == F(9, 23)

# ---- Solution 2 (split along VAC; D is the FRONT corner, B the hidden back one) ----
half = blocks // 2
assert half == 16
tipB = half * F(1, 2) * F(1, 2)            # back half V-A-B-C: tip V-B-K-T, VK, VT halves, VB whole
assert tipB == 4
# rest of the back half = pyramid B-MNTK; diagonal MT splits the parallelogram MNTK into two equal triangles
# (area MNT = area MTK = half of MNTK), same apex B -> TBMN and KBMT have equal volume
Mp, Np, Kp, Tp, Bp = (F(1), F(0), F(0)), (F(2), F(1), F(0)), (F(1, 2), F(1, 2), F(9, 10)), (F(3, 2), F(3, 2), F(9, 10)), (F(2), F(0), F(0))
# (apex V = (1, 1, 9/5): K, T are the midpoints of VA, VC)
assert tvol(Tp, Bp, Mp, Np) == tvol(Kp, Bp, Mp, Tp)       # TBMN and KBMT: equal volume
# TBMN: base BMN = 1/4 of ABC (BM = BN = 1 of side 2: 1/2 * 1 * 1 = 1/2 of ABC area 2), height half of VABC's
areaBMN, areaABC = F(1, 2), F(2)
assert areaBMN / areaABC == F(1, 4)
tTBMN = half * F(1, 4) * F(1, 2)           # spoken: 16 x 1/4 x 1/2 = 2
assert tTBMN == 2
assert 2 + 2 == 4                           # spoken: two halves of two make four
assert 4 + 4 == 8                           # spoken: four plus four is eight (back piece, hidden-corner B side)
assert tipB + 2 * tTBMN == 8
tip_front = half * F(1, 2) * F(1, 2) * F(1, 4)  # front half V-A-C-D: tip V-K-T-Q, edges 1/2, 1/2, 1/4
assert F(1, 2) * F(1, 2) * F(1, 4) == F(1, 16) and tip_front == 1
assert 8 + tip_front == 9 and blocks - 9 == 23
# exact check of the back half (VABC) split 8 / 8 (B side)
Vr = apexes[0]
A, B, C = (F(0), F(0), F(0)), (F(2), F(0), F(0)), (F(2), F(2), F(0))
_, _, tot, fD = solve(Vr)
back = sum(tvol(*t) for t in clip_tet((A, B, C, Vr), lambda x: -fD(x)))
assert back / tot == F(8, 32)
# the front half (VACD) holds only the 1-block tip on the B side
Dd = (F(0), F(2), F(0))
frontB = sum(tvol(*t) for t in clip_tet((A, C, Dd, Vr), lambda x: -fD(x)))
assert frontB / tot == F(1, 32)
# ---- Traps (as spoken) ----
assert F(blocks - big, big) == F(5, 27)              # both corners kept: 27 vs 5
assert F(blocks - (big - 2), big - 2) == F(7, 25)   # one corner removed: 25 vs 7
assert F(9, 32) == F(pB, blocks)                     # small vs whole
bigmid = blocks * F(9, 8) * F(1, 2)
assert bigmid == 18 and bigmid - 4 == 14 and blocks - 14 == 18 and F(14, 18) == F(7, 9)
for i, c in enumerate(bank_choices):
    assert (c == F(9, 23)) == (i == correct_index)

# ---- Variant: third point 1/4 of the way from A up to V ----
for V in apexes:
    vD, vB, tot, fD = solve(V, F(1, 4))
    assert vD == vB, (vD, vB)
    D = (F(0), F(2), F(0))
    assert fD(D) / (fD(D) - fD(V)) == F(1, 2)
# as spoken: parallel line through the point is 3/4 of AD = 3/2, half of XD; W at 1/4 up VD
par = F(3, 4) * 2
assert par == F(3, 2) and par / XD == F(1, 2)
# QW = QD/2, WD = QD/2 = VD/4 -> QD = VD/2
assert F(1, 4) / (1 - F(1, 2)) == F(1, 2)
# spoken: QW = QD/2 and WD = QD/2 (QD = QW + WD); WD = 1/4 VD -> QD = 1/2 VD
QDv = F(1, 2); WDv = F(1, 4); assert WDv == QDv / 2 and QDv == 2 * WDv
vbig = blocks * F(9, 8) * F(1, 2); vcorner = blocks * F(1, 8) * F(1, 4)
assert vbig == 18 and vcorner == 1 and vbig - 1 - 1 == 16 and blocks - 16 == 16  # spoken: eighteen minus one minus one
print("variant answer 1 (equal halves)")

# ---- caption lengths ----
here = os.path.dirname(os.path.abspath(__file__))
nj = os.path.join(here, "narration.json")
if os.path.exists(nj):
    nar = json.load(open(nj))
    caps = nar.get("captions", {})
    n = 0
    for sc in nar["scenes"]:
        for ln in sc["lines"]:
            n += 1
            cap = caps.get(ln, ln)
            for tag in ("<short pause>", "<long pause>"):
                cap = cap.replace(tag, "")
            assert len(cap.strip()) <= 95, (len(cap), cap)
    print("lines", n)

# ---- figure projection for brief.md (right pyramid, side 2, height 1.8) ----
th, el, s, cx, cy = math.radians(-28), math.radians(24), 210, 900, 640
def proj(p):
    x, y, z = (float(v) for v in p)
    x, y = x - 1, y - 1
    xr = x * math.cos(th) - y * math.sin(th)
    yr = x * math.sin(th) + y * math.cos(th)
    return round(cx + s * xr), round(cy + s * yr * math.sin(el) - s * z * math.cos(el))
pts = {"A": (0, 0, 0), "B": (2, 0, 0), "C": (2, 2, 0), "D": (0, 2, 0), "V": (1, 1, 1.8),
       "M": (1, 0, 0), "N": (2, 1, 0), "K": (0.5, 0.5, 0.9), "T": (1.5, 1.5, 0.9),
       "Q": (0.75, 1.25, 1.35), "X": (0, -1, 0), "Y": (3, 2, 0)}
Vf, Df = pts["V"], pts["D"]
assert all(abs(Df[i] + 0.75 * (Vf[i] - Df[i]) - pts["Q"][i]) < 1e-9 for i in range(3))
print({k: proj(v) for k, v in pts.items()})
print("all checks pass")
