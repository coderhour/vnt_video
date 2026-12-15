"""Verify amc_practice_amc8_geometry_template:c1-963 (fold corner C of a 12-square onto M, AM = 3).
Coordinates: A(0,0) B(12,0) C(12,12) D(0,12), y up. Exact reflection geometry, Fractions where possible."""
from fractions import Fraction as F
import math

S = 12

def reflect(P, a, b, c):  # reflect P across line a x + b y = c
    x, y = P
    d = (a * x + b * y - c) / (a * a + b * b)
    return (x - 2 * a * d, y - 2 * b * d)

def solve(s, am):
    """Fold corner C onto M=(am,0). Return dict of exact-ish quantities (floats via reflection)."""
    A, B, C, D, M = (0, 0), (s, 0), (s, s), (0, s), (am, 0)
    # crease = perpendicular bisector of CM: points P with |PC|=|PM|  ->  a x + b y = c
    a, b = C[0] - M[0], C[1] - M[1]
    c = (C[0] ** 2 + C[1] ** 2 - M[0] ** 2 - M[1] ** 2) / 2
    yE = (c - a * s) / b                     # E on BC (x = s)
    E = (s, yE)
    Dp = reflect(D, a, b, c)                 # image of D
    # line M->Dp meets AD (x=0) at G
    t = (0 - M[0]) / (Dp[0] - M[0])
    G = (0, M[1] + t * (Dp[1] - M[1]))
    dist = lambda P, Q: math.hypot(P[0] - Q[0], P[1] - Q[1])
    # foot of perpendicular from C to line M Dp  (tangent point T)
    ux, uy = Dp[0] - M[0], Dp[1] - M[1]
    L = math.hypot(ux, uy); ux, uy = ux / L, uy / L
    k = (C[0] - M[0]) * ux + (C[1] - M[1]) * uy
    T = (M[0] + k * ux, M[1] + k * uy)
    return dict(A=A, B=B, C=C, D=D, M=M, E=E, Dp=Dp, G=G, T=T, dist=dist, L=L, crease=(a, b, c))

r = solve(S, 3)
d = r['dist']; A, B, C, D, M, E, G, T, Dp = (r[k] for k in 'A B C D M E G T Dp'.split())
close = lambda x, y: abs(x - y) < 1e-9

# --- Solution 1 numbers as spoken ---
y = F(63, 24)
assert y == F(21, 8) and close(E[1], 21 / 8)                       # BE = 21/8
assert S - y == F(75, 8) and close(d(E, M), 75 / 8) and close(d(E, C), 75 / 8)   # EC = EM = 12 - y
assert S - 3 == 9                                                   # BM = 9
# y^2 + 81 = 144 - 24y + y^2  ->  24y = 63
assert y * y + 81 == 144 - 24 * y + y * y and 144 - 81 == 63 and 24 * y == 63
assert y + 9 + F(75, 8) == 21                                       # perimeter BEM
assert y + F(75, 8) == S                                            # BE + EM = BC
assert F(21, 8) + F(72, 8) + F(75, 8) == 21
# right angle at M (folded corner): vectors M->E and M->Dp perpendicular
assert close((E[0] - M[0]) * (Dp[0] - M[0]) + (E[1] - M[1]) * (Dp[1] - M[1]), 0)
assert close(r['L'], 12)                                            # folded edge M D' = old CD = 12
# angle AMG == angle BEM
angAMG = math.atan2(G[1], M[0]); angBEM = math.atan2(9, 21 / 8)
assert close(angAMG, angBEM)
scale = F(3) / F(21, 8)
assert scale == F(8, 7)
per = 21 * scale
assert per == 24
AG, MG = 9 * scale, F(75, 8) * scale
assert AG == F(72, 7) and MG == F(75, 7)
assert close(G[1], 72 / 7) and close(d(M, G), 75 / 7)
assert close(3 + G[1] + d(M, G), 24)
assert 0 < G[1] < S                                                # G really on side AD
# --- Solution 2: circle centred C radius 12 ---
assert close(d(C, T), 12)                                           # C is 12 from the folded edge
assert close(abs(M[1] - D[1]), 12)                                  # M is 12 below old top edge CD
assert close(d(M, T), 9) and close(d(M, T), d(M, B))                # MT = MB = 9
assert close(d(G, T), 12 - 72 / 7) and close(d(G, T), d(G, D))      # GT = GD = 12/7
tM = (T[0] - M[0]) * (G[0] - M[0]) + (T[1] - M[1]) * (G[1] - M[1])
assert 0 < tM < d(M, G) ** 2                                         # T lies between M and G
assert close(3 + 9 + (12 - 72 / 7) + 72 / 7, 24)                    # AM + MB + GD + AG = 12 + 12
# "wherever M sits on AB, the perimeter is twice the side" (s = 12 and other sides)
for s in (5, 8, 10, 12, 17):
    for i in range(1, 50):
        am = s * i / 50
        q = solve(s, am)
        per_q = am + q['G'][1] + q['dist'](q['M'], q['G'])
        assert 0 < q['G'][1] < s and close(per_q, 2 * s), (s, am, per_q)
# --- choices / traps ---
choices = [21, 24, 27, 30, 36]; correct_index = 1
assert choices[correct_index] == per
assert 3 + 12 + 12 == 27                                            # ceiling: AG < 12, MG < 12 (folded edge)
assert G[1] < 12 and d(M, G) < r['L'] == 12 or close(r['L'], 12)
assert d(M, G) < 12 and G[1] < 12 and 3 + G[1] + d(M, G) < 27
assert 30 > 27 and 36 > 27
assert 9 + 12 + 15 == 36 and close(d(M, C), 15)                     # triangle MBC sides 9, 12, 15
# --- variant: s = 12, M midpoint (AM = 6), ask MG ---
yv = F(144 - 36, 24)
assert 144 - 36 == 108 and yv == F(9, 2)                            # 24y = 108, BE = 9/2
assert yv * yv + 36 == (12 - yv) ** 2
assert 12 - yv == F(15, 2)                                          # EM = 15/2
assert (F(9, 2), F(6), F(15, 2)) == tuple(F(3, 2) * k for k in (3, 4, 5))   # 3-4-5 times 3/2
kv = F(6) / yv
assert kv == F(4, 3)
MGv = F(15, 2) * kv; AGv = 6 * kv
assert MGv == 10 and AGv == 8 and 6 + AGv + MGv == 24
qv = solve(12, 6)
assert close(qv['G'][1], 8) and close(qv['dist'](qv['M'], qv['G']), 10)

# --- pre-pause figure: drawn OFF-scale (an exact fold always measures 2 x side = 24) ---
th = math.radians(20)                      # drawn angle BME (exact is atan(21/72) = 16.26 deg)
Mf = (3.0, 0.0)
AGf = 3 / math.tan(th); MGf = 3 / math.sin(th)
Ef = (12.0, 9 * math.tan(th))
dirx, diry = -math.sin(th), math.cos(th)   # M -> G direction (perpendicular to M -> E)
Dpf = (3 + 12 * dirx, 12 * diry)
tt = -Dpf[0] / math.cos(th)                # F on AD so that D'F is perpendicular to MD'
Ff = (0.0, Dpf[1] + tt * math.sin(th))
meas = 3 + AGf + MGf                       # side 12 (and AM 3) as rulers
nearest = min(choices, key=lambda c: abs(c - meas))
assert nearest != 24, meas
assert 0 < Ff[1] < 12 and 0 < AGf < 12
print(f"figure (pre-pause): E=({Ef[0]:.2f},{Ef[1]:.2f}) G=(0,{AGf:.2f}) D'=({Dpf[0]:.2f},{Dpf[1]:.2f}) "
      f"F=(0,{Ff[1]:.2f}); measured AMG perimeter {meas:.2f} -> nearest {nearest}")
print("exact: E=(12,%.4f) G=(0,%.4f) D'=(%.4f,%.4f) T=(%.4f,%.4f) crease F=(0,%.4f)" % (
    E[1], G[1], Dp[0], Dp[1], T[0], T[1], (r['crease'][2]) / r['crease'][1]))
# variant pre-pause figure, also off-scale: drawn angle BME 42 deg (exact 36.87)
thv = math.radians(42)
MGv_drawn = 6 / math.sin(thv)
assert round(MGv_drawn) != 10 and abs(MGv_drawn - 10) > 0.9, MGv_drawn
print(f"variant figure (pre-pause): E=(12,{6*math.tan(thv):.2f}) G=(0,{6/math.tan(thv):.2f}) "
      f"D'=({6-12*math.sin(thv):.2f},{12*math.cos(thv):.2f}) F=(0,10.75); drawn MG {MGv_drawn:.2f}")
print("all checks pass: answer 24 (index 1), variant MG = 10")
