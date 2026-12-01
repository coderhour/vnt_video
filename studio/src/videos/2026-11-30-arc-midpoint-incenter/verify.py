"""Verification for 2026-11-30-arc-midpoint-incenter
(amc_practice_amc10_mock_test_template:c4-120): MB = 6, MD = 4, find AI. Answer 3 (index 0).
Run: python3 verify.py  (asserts everything; prints figure coordinates for the builder)."""
import math, random
from fractions import Fraction as F

def dist(p, q): return math.dist(p, q)
def lerp(p, q, t): return (p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]))

def line_inter(p1, p2, p3, p4):
    x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
    return lerp(p1, p2, t)

def config(O, R, ta, tb, tc):
    """Triangle on circle (centre O, radius R) at angles ta, tb, tc (radians). Returns all points."""
    P = lambda t: (O[0] + R * math.cos(t), O[1] + R * math.sin(t))
    A, B, C = P(ta), P(tb), P(tc)
    a, b, c = dist(B, C), dist(A, C), dist(A, B)
    I = ((a * A[0] + b * B[0] + c * C[0]) / (a + b + c), (a * A[1] + b * B[1] + c * C[1]) / (a + b + c))
    D = line_inter(A, I, B, C)
    # M = second intersection of line AI with the circle
    dx, dy = I[0] - A[0], I[1] - A[1]
    fx, fy = A[0] - O[0], A[1] - O[1]
    t = -2 * (fx * dx + fy * dy) / (dx * dx + dy * dy)
    M = (A[0] + t * dx, A[1] + t * dy)
    return dict(A=A, B=B, C=C, I=I, D=D, M=M)

def ang(P, Q, R):  # angle PQR in degrees
    v = (P[0] - Q[0], P[1] - Q[1]); w = (R[0] - Q[0], R[1] - Q[1])
    return math.degrees(math.acos((v[0] * w[0] + v[1] * w[1]) / (math.hypot(*v) * math.hypot(*w))))

# 1. The lemma holds for random triangles: MB = MC = MI, MB^2 = MD*MA, triangles MBD ~ MAB
random.seed(1)
for _ in range(2000):
    ts = sorted(random.uniform(0, 2 * math.pi) for _ in range(3))
    if min(ts[1] - ts[0], ts[2] - ts[1], 2 * math.pi - ts[2] + ts[0]) < 0.2: continue
    p = config((0, 0), 1, *ts)
    A, B, C, I, D, M = (p[k] for k in "ABCIDM")
    MB, MC, MI, MD, MA = dist(M, B), dist(M, C), dist(M, I), dist(M, D), dist(M, A)
    assert abs(MB - MC) < 1e-9 and abs(MB - MI) < 1e-9, "MB = MC = MI"
    assert abs(MB ** 2 - MD * MA) < 1e-9, "MB^2 = MD * MA"
    assert abs(ang(M, B, C) - ang(M, A, C)) < 1e-6, "inscribed angles on arc MC"
    assert abs(ang(M, A, B) - ang(M, A, C)) < 1e-6, "AM bisects angle A"
    # angle chase: angle MBI = angle MIB = A/2 + B/2
    half = (ang(B, A, C) + ang(A, B, C)) / 2
    assert abs(ang(M, B, I) - half) < 1e-6 and abs(ang(M, I, B) - half) < 1e-6
    # I lies between A and D, D between I and M
    assert abs(dist(A, I) + dist(I, D) + dist(D, M) - MA) < 1e-9
    # solution 2: intersecting chords in both circles
    BD, DC = dist(B, D), dist(D, C)
    assert abs(BD * DC - dist(A, D) * MD) < 1e-9                      # big circle
    assert abs(BD * DC - (MI - MD) * (MI + MD)) < 1e-9                # small circle (centre M, radius MB)
print("1. lemma checks passed on random triangles")

# 2. The answer, exact: MA = MB^2/MD, AI = MA - MI = MA - MB
def solve(MB, MD):
    MB, MD = F(MB), F(MD)
    MA = MB * MB / MD
    AI = MA - MB
    # solution 2: BD*DC = (MB-MD)(MB+MD) = AD*MD
    AD = (MB - MD) * (MB + MD) / MD
    assert AD - (MB - MD) == AI and MD + AD == MA
    return MA, AI, AD
MA, AI, AD = solve(6, 4)
assert (MA, AI, AD) == (9, 3, 5)
choices = [3, 4, 5, 6, 9]
assert choices.index(AI) == 0 == 0  # bank correct_index 0
print("2. MA = 9, AD = 5, AI = 3 -> choice index 0 (matches bank)")

# 3. A concrete triangle with MB = 6, MD = 4 exists: fix B, C, slide A along the upper arc until MD/MB = 2/3
def ratio(ta):
    p = config((0, 0), 1, ta, math.radians(50), math.radians(130))  # y down: M is the bottom point (90 deg)
    return dist(p["M"], p["D"]) / dist(p["M"], p["B"]), p

def find_A(target):
    """Scan A from 271 to 409 degrees (top of the circle round towards B), bracket, then bisect."""
    degs = [271 + i * 0.5 for i in range(277)]
    for d0, d1 in zip(degs, degs[1:]):
        lo, hi = math.radians(d0), math.radians(d1)
        if (ratio(lo)[0] - target) * (ratio(hi)[0] - target) <= 0:
            for _ in range(100):
                mid = (lo + hi) / 2
                if (ratio(lo)[0] - target) * (ratio(mid)[0] - target) <= 0: hi = mid
                else: lo = mid
            return ratio(lo)
    raise AssertionError("no triangle for ratio %s" % target)

r, p = find_A(2 / 3)
assert abs(r - 2 / 3) < 1e-9
s = 6 / dist(p["M"], p["B"])
assert abs(dist(p["A"], p["I"]) * s - 3) < 1e-6
print("3. concrete triangle with MB=6, MD=4 gives AI =", round(dist(p['A'], p['I']) * s, 9))

# 4. The bank figure (viewBox 260x240, 18 px per unit) is to scale
A, B, C, M, O = (200.6, 64.2), (216.4, 145.2), (43.6, 145.2), (130, 210), (130, 120)
D = line_inter(A, M, B, C)
bp = config(O, 90, math.atan2(A[1] - 120, A[0] - 130), math.atan2(B[1] - 120, B[0] - 130), math.atan2(C[1] - 120, C[0] - 130))
assert dist(bp["M"], M) < 0.1
u = dist(M, B) / 6
print("4. bank figure: MB=%.2f MD=%.2f MA=%.2f MI=%.2f AI=%.2f units" % (6, dist(M, D) / u, dist(M, A) / u, dist(M, bp['I']) / u, dist(A, bp['I']) / u))
assert abs(dist(M, D) / u - 4) < 0.01 and abs(dist(A, bp["I"]) / u - 3) < 0.01
angsA = (ang(B, A, C), ang(A, B, C), ang(A, C, B))
print("   triangle angles A, B, C = %.1f, %.1f, %.1f (no right angle)" % angsA)
assert all(abs(x - 90) > 5 for x in angsA)

# 5. Trap values (choice_notes): 4 = (MB+MD) - MB, 5 = AD = MA - MD, 6 = MI = MB, 9 = MA
assert (6 + 4) - 6 == 4 and MA - 4 == 5 and 6 == 6 and MA == 9
assert sorted({AI, 4, 5, 6, MA}) == choices
print("5. traps: 4 = 6+4-6, 5 = 9-4 (AD), 6 = MI, 9 = MA")

# 6. Variant: MB = 10, MD = 4 -> MA = 25, AI = 15 (AD = 21, DI = 6, DP = 14, 6*14 = 84 = 21*4)
MAv, AIv, ADv = solve(10, 4)
assert (MAv, AIv, ADv) == (25, 15, 21) and (10 - 4) * (10 + 4) == 84 == ADv * 4
r, p = find_A(0.4)
assert abs(r - 0.4) < 1e-9
s = 10 / dist(p["M"], p["B"])
assert abs(dist(p["A"], p["I"]) * s - 15) < 1e-6
print("6. variant MB=10, MD=4: MA = 25, AI = 15 (a real triangle exists)")

# 7. Builder coordinates: bank figure scaled by k about the bank origin, then shifted (1920x1080 frame, y down)
def tf(pt, k, ox, oy): return (round(ox + k * pt[0], 1), round(oy + k * pt[1], 1))
P_ext = lerp(A, M, 1 + 6 * u / dist(A, M))   # point P: line AM past M, MP = 6
assert abs(dist(M, P_ext) - 6 * u) < 1e-9
for name, (k, ox, oy) in {"SOL1 / question (k=3.0)": (3.0, 80, 20), "SOL2 zoomed out (k=2.4)": (2.4, 120, 18)}.items():
    pts = dict(O=O, A=A, B=B, C=C, M=M, D=D, I=bp["I"], P=P_ext)
    print("7.", name, {kk: tf(v, k, ox, oy) for kk, v in pts.items()},
          "R_big=%.1f" % (90 * k), "R_small(M,6)=%.1f" % (6 * u * k))
    ys = [tf(v, k, ox, oy)[1] for v in pts.values()] + [oy + k * (120 - 90)]
    if "SOL2" in name:
        ys += [oy + k * (210 - 108), oy + k * (210 + 108)]
    else:
        ys = [y for y, n in zip(ys, list(pts) + ["top"]) if n != "P"]
    assert min(ys) > 60 and max(ys) < 860, (name, min(ys), max(ys))
print("all checks passed")
