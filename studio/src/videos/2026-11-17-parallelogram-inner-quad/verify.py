"""Verify c1-362: parallelogram ABCD, area 90, AE=AB/3, BF=BC/3, CG=CD/3, DH=DA/3.
Segments AF, BG, CH, DE enclose the shaded quadrilateral. Find its area."""
import math
import random
from fractions import Fraction as Fr

CHOICES = [18, 30, 36, 40, 45]
CORRECT_INDEX = 2


def sub(p, q): return (p[0] - q[0], p[1] - q[1])
def add(p, q): return (p[0] + q[0], p[1] + q[1])
def mul(p, t): return (p[0] * t, p[1] * t)
def cross(p, q): return p[0] * q[1] - p[1] * q[0]
def lerp(p, q, t): return add(p, mul(sub(q, p), t))


def meet(p1, p2, q1, q2):
    """Intersection of segment p1p2 and q1q2 (exact); returns (point, t along p, u along q)."""
    r, s = sub(p2, p1), sub(q2, q1)
    d = cross(r, s)
    t = cross(sub(q1, p1), s) / d
    u = cross(sub(q1, p1), r) / d
    return add(p1, mul(r, t)), t, u


def area(poly):
    return abs(sum(cross(poly[i], poly[(i + 1) % len(poly)]) for i in range(len(poly)))) / 2


def setup(A, B, C, D, k):
    E, F, G, H = lerp(A, B, k), lerp(B, C, k), lerp(C, D, k), lerp(D, A, k)
    P, tP, uP = meet(A, F, B, G)   # AF x BG
    Q, tQ, _ = meet(A, F, D, E)    # AF x DE
    R, _, _ = meet(C, H, D, E)     # CH x DE
    S, _, _ = meet(C, H, B, G)     # CH x BG
    return dict(E=E, F=F, G=G, H=H, P=P, Q=Q, R=R, S=S, tP=tP, tQ=tQ, uP=uP)


def inner_fraction(A, B, C, D, k):
    s = setup(A, B, C, D, k)
    return area([s["Q"], s["P"], s["S"], s["R"]]) / area([A, B, C, D]), s


# ---- main question, a slanted parallelogram of area exactly 90 (like the bank's figure)
A, B = (Fr(0), Fr(0)), (Fr(15), Fr(0))
D = (Fr(4), Fr(6))
C = add(B, D)
assert area([A, B, C, D]) == 90
frac, s = inner_fraction(A, B, C, D, Fr(1, 3))
assert frac == Fr(2, 5), frac
shaded = frac * 90
assert shaded == 36 and CHOICES[CORRECT_INDEX] == 36

# brute force: random parallelograms (float), Monte Carlo point test of the region
random.seed(1)
def inside_shaded(pt, A, B, C, D, s):
    quad = [s["Q"], s["P"], s["S"], s["R"]]
    sign = None
    for i in range(4):
        c = cross(sub(quad[(i + 1) % 4], quad[i]), sub(pt, quad[i]))
        if sign is None: sign = c > 0
        elif (c > 0) != sign: return False
    return True
for _ in range(5):
    A2 = (0.0, 0.0); B2 = (random.uniform(3, 9), 0.0); D2 = (random.uniform(-3, 4), random.uniform(2, 7)); C2 = add(B2, D2)
    f2, s2 = inner_fraction(A2, B2, C2, D2, 1 / 3)
    assert abs(f2 - 0.4) < 1e-12
    hit, N = 0, 200000
    for _ in range(N):
        a, b = random.random(), random.random()
        pt = add(mul(B2, a), mul(D2, b))
        hit += inside_shaded(pt, A2, B2, C2, D2, s2)
    assert abs(hit / N - 0.4) < 0.01, hit / N

# ---- Solution 1: square of side 3
Asq, Bsq, Csq, Dsq = (Fr(0), Fr(0)), (Fr(3), Fr(0)), (Fr(3), Fr(3)), (Fr(0), Fr(3))
fs, ss = inner_fraction(Asq, Bsq, Csq, Dsq, Fr(1, 3))
assert fs == Fr(2, 5)
assert ss["E"] == (1, 0) and ss["F"] == (3, 1) and ss["G"] == (2, 3) and ss["H"] == (0, 2)
# quarter turn about the centre (x,y) -> (3-y, x) maps A->B, F->G
rot = lambda p: (3 - p[1], p[0])
assert rot(Asq) == Bsq and rot(ss["F"]) == ss["G"] and rot(ss["E"]) == ss["F"]
# AF is perpendicular to BG
dot = lambda p, q: p[0] * q[0] + p[1] * q[1]
assert dot(sub(ss["F"], Asq), sub(ss["G"], Bsq)) == 0
P, Q = ss["P"], ss["Q"]
d2 = lambda p, q: dot(sub(p, q), sub(p, q))   # squared length (exact)
BP2, AP2, AQ2, QP2 = d2(Bsq, P), d2(Asq, P), d2(Asq, Q), d2(Q, P)
assert AP2 == 9 * BP2                # AP = 3 * BP  (BP = s)
assert AQ2 == BP2                    # AQ = s
assert QP2 == 4 * BP2                # inner side = 3s - s = 2s
s2 = BP2                             # s^2 = 9/10
assert Fr(1, 2) * 3 * s2 == area([Asq, Bsq, P]) == Fr(3, 2) * s2   # corner triangle = 1.5 little squares
assert 4 * Fr(3, 2) * s2 + 4 * s2 == 10 * s2 == 9                   # 6 + 4 = 10 little squares = whole
assert Fr(4, 10) == Fr(2, 5) and Fr(2, 5) * 90 == 36
assert abs(2 * math.sqrt(float(s2)) - 1.897) < 1e-3 and 2 * math.sqrt(float(s2)) < 2  # side a bit less than 2

# ---- Solution 2: stay in the parallelogram (exact, slanted one)
assert area([A, B, s["F"]]) == 15 == Fr(1, 2) * 90 / 3 and Fr(90, 2) == 45
# extend AF to meet line DC at X
X, tX, uX = meet(A, s["F"], D, C)
assert tX == 3                        # AX = 3 AF  (FX = 2 AF)
assert sub(X, C) == mul(sub(B, A), 2)  # CX = 2 AB
# in thirds of AB: GC = 1, CX = 6, GX = 7
third = Fr(1, 3)
gx = (X[0] - s["G"][0]) / (B[0] - A[0]) / third
assert (C[0] - s["G"][0]) / (B[0] - A[0]) / third == 1 and gx == 7
assert s["tP"] == Fr(9, 10)           # AP = 9/10 AF
assert s["tP"] / tX == Fr(3, 10)      # AP = 3/10 AX
assert area([A, B, s["P"]]) == Fr(27, 2) == Fr(9, 10) * 15
# all four corner triangles have area 27/2
P_, Q_, R_, S_ = s["P"], s["Q"], s["R"], s["S"]
corners = [area([A, B, P_]), area([B, C, S_]), area([C, D, R_]), area([D, A, Q_])]
assert corners == [Fr(27, 2)] * 4, corners
assert sum(corners) == 54 and 90 - 54 == 36 and sum(corners) + area([Q_, P_, S_, R_]) == 90

# ---- traps
assert Fr(90, 5) == 18                                      # A: midpoint version's 1/5
fm, _ = inner_fraction(A, B, C, D, Fr(1, 2)); assert fm == Fr(1, 5)
assert Fr(1, 3) > Fr(1, 5) and fs > fm                      # thirds leave a bigger middle
assert Fr(90, 3) == 30                                      # B: a third of 90
assert 90 - 4 * 15 == 30                                    # B: four ABF triangles taken away
tiny = area([B, s["P"], s["F"]])
assert tiny == Fr(3, 2) == Fr(1, 10) * 15                   # overlap triangle BPF = last tenth of ABF
assert area([A, s["E"], s["Q"]]) == tiny
assert 30 + 4 * tiny == 36
assert Fr(2 * 2, 3 * 3) * 90 == 40                          # D: side 2 in a 3x3 square
assert Fr(90, 2) == 45 and 54 > 45                          # E: half; corners take 54

# ---- variant: points one fourth along, area 51
fv, sv = inner_fraction(Asq, Bsq, Csq, Dsq, Fr(1, 4))
assert fv == Fr(9, 17)
BP2v, APv2, AQv2, QPv2 = d2(Bsq, sv["P"]), d2(Asq, sv["P"]), d2(Asq, sv["Q"]), d2(sv["Q"], sv["P"])
assert APv2 == 16 * BP2v and AQv2 == BP2v and QPv2 == 9 * BP2v     # 4s, s, 3s
assert Fr(1, 2) * 4 == 2 and 4 * 2 == 8 and 9 + 8 == 17
assert 51 % 17 == 0 and 51 // 17 == 3 and 3 * 9 == 27
A3, B3 = (Fr(0), Fr(0)), (Fr(17, 2), Fr(0)); D3 = (Fr(3), Fr(6)); C3 = add(B3, D3)
assert area([A3, B3, C3, D3]) == 51
fv3, _ = inner_fraction(A3, B3, C3, D3, Fr(1, 4))
assert fv3 * 51 == 27

print("OK: answer 36 (choice C); solution 1 (s, 3s, 2s, 10 little squares), solution 2 (15, 9/10, 13.5, 54); traps 18/30/40/45; variant 27")
# trap D, second story: big side taken as AP = 3s -> (2s)^2/(3s)^2 = 4/9; really AB^2 = 9 = 10 s^2 > AP^2 = 9 s^2
assert Fr(4, 9) * 90 == 40 and d2(Asq, Bsq) == 10 * s2 > AP2 == 9 * s2
print("trap D (AP taken as the side) checked")
