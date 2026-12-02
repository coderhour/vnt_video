"""Checks for 2026-12-01-sphere-touches-cube-top (amc_practice_amc10_geometry_template:c3-003)."""
from fractions import Fraction as F
import math, itertools
import sympy as sp

# ---- main question: cube edge 12, A=(0,0,0), B=(12,0,0), C=(12,12,0), D=(0,12,0), top face z=12
A, B, C, D = (0, 0, 0), (12, 0, 0), (12, 12, 0), (0, 12, 0)
M = (12, 6, 0)   # midpoint of BC
N = (6, 12, 0)   # midpoint of CD

# Direct 3D solve: centre (x,y,z), radius R, |P-A|=|P-M|=|P-N|=R and tangent to z=12 (|12-z| = R)
x, y, z, R = sp.symbols('x y z R', real=True)
d2 = lambda P: (x-P[0])**2 + (y-P[1])**2 + (z-P[2])**2
sols = []
for sgn in (1, -1):   # R = 12 - z (centre below plane) or R = z - 12 (centre above)
    eqs = [d2(A) - R**2, d2(M) - R**2, d2(N) - R**2, R - sgn*(12 - z)]
    for s in sp.solve(eqs, [x, y, z, R], dict=True):
        if s[R] > 0:
            sols.append(s)
assert len(sols) == 1, sols                     # unique sphere
s = sols[0]
assert (s[x], s[y], s[z], s[R]) == (5, 5, sp.Rational(47, 12), sp.Rational(97, 12))
R_ans = F(97, 12)

# bank: choices and correct_index
choices = [F(97, 12), F(33, 4), F(17, 2), F(9), F(39, 4)]
assert choices[0] == R_ans  # correct_index 0

# ---- Solution 1: floor circle centre on the diagonal (t,t)
t = F(180, 36)
assert t == 5
assert 2*t*t == (12-t)**2 + (6-t)**2 == (6-t)**2 + (12-t)**2 == 50
r2 = F(50)
# brute force: the only lattice-free check: search t on a fine grid for equal distances
best = min((abs(2*u*u - ((12-u)**2 + (6-u)**2)), u) for u in [F(k, 100) for k in range(0, 1201)])
assert best == (0, 5)
# 3D: R^2 = 50 + (12-R)^2  ->  24R = 194
assert R_ans**2 == r2 + (12 - R_ans)**2
assert F(194, 24) == R_ans
assert 12 - R_ans == F(47, 12) and 12 - R_ans > 0   # centre P above the floor, below the ceiling

# ---- Solution 2: crossing chords, twice
s2 = math.sqrt(2)
AK = 9*s2; KM = 3*s2                       # K = (9,9) midpoint of MN
assert math.isclose(math.dist((0, 0), (9, 9)), AK) and math.isclose(math.dist((9, 9), (12, 6)), KM)
assert math.isclose(math.dist((12, 6), (6, 12)), 6*s2)
xk = KM*KM/AK                               # AK * x = KM * KN
assert math.isclose(xk, s2)
assert math.isclose(math.dist((9, 9), (10, 10)), xk)   # far end of the diameter is (10,10)
diam = AK + xk
assert math.isclose(diam, 10*s2) and math.isclose((diam/2)**2, 50)
# vertical slice: 12 * (2R - 12) = 50
assert 12*(2*R_ans - 12) == 50
assert 2*R_ans - 12 == F(25, 6) and 2*R_ans == F(97, 6)

# ---- traps: every choice = (r^2 + 144)/24 with a wrong floor r^2
f = lambda rr: (F(rr) + 144) / 24
area_AMN = F(144) - F(1, 2)*12*6 - F(1, 2)*12*6 - F(1, 2)*6*6
assert area_AMN == 54 and f(54) == F(33, 4)                   # B: area used as r^2
AM2 = 12**2 + 6**2
assert AM2 == 180 and F(AM2, 3) == 60 and f(60) == F(17, 2)  # C: equilateral rule side^2/3
assert 6**2 + 6**2 == 72 and f(72) == 9                       # D: centre at face middle (6,6): dist to A^2 = 72
assert (12-6)**2 + (6-6)**2 == 36 != 72                       #    ... but dist to M is 6, not root 72
assert F(AM2, 2) == 90 and f(90) == F(39, 4)                  # E: half of AM^2
MN2 = 6**2 + 6**2
assert MN2 == 72                                               # MN = root 72 < AM = root 180: not equilateral
assert f(50) == R_ans

# ---- floor circle pokes slightly past BC / CD (figure note): crosses x=12 at y=4 and y=6
assert (12-5)**2 + (4-5)**2 == 50 and (12-5)**2 + (6-5)**2 == 50
assert 5 + math.sqrt(50) > 12

# ---- Variant: cube edge 16, sphere through A, C, M (M = midpoint of BC), tangent to top face
a = 16
Av, Cv, Mv = (0, 0), (16, 16), (16, 8)
cx, cy = sp.symbols('cx cy', real=True)
sv = sp.solve([(cx-Av[0])**2 + (cy-Av[1])**2 - ((cx-Cv[0])**2 + (cy-Cv[1])**2),
               (cx-Cv[0])**2 + (cy-Cv[1])**2 - ((cx-Mv[0])**2 + (cy-Mv[1])**2)], [cx, cy], dict=True)
assert sv == [{cx: 4, cy: 12}]
rv2 = 4**2 + 12**2
assert rv2 == 160 == (16-4)**2 + (16-12)**2 == (16-4)**2 + (8-12)**2
Rv = F(rv2 + a*a, 2*a)
assert Rv == 13 and Rv**2 == rv2 + (a - Rv)**2
assert a*(2*Rv - a) == 160 and 2*Rv - 16 == 10
# full 3D solve for the variant too
eqs = [(x-0)**2+(y-0)**2+z**2-R**2, (x-16)**2+(y-16)**2+z**2-R**2, (x-16)**2+(y-8)**2+z**2-R**2, R-(16-z)]
sv3 = [q for q in sp.solve(eqs, [x, y, z, R], dict=True) if q[R] > 0]
assert sv3 == [{x: 4, y: 12, z: 3, R: 13}]
# A, C, M not collinear
assert (16-0)*(8-0) - (16-0)*(16-0) != 0

# ---- 3D figure projection (screen px, y down): P -> O + x*ex + y*ey + z*ez
O = (700, 740); ex = (40, 0); ey = (22, -14); ez = (0, -40)
proj = lambda p: (O[0] + p[0]*ex[0] + p[1]*ey[0] + p[2]*ez[0], O[1] + p[0]*ex[1] + p[1]*ey[1] + p[2]*ez[1])
pts = {'A': A, 'B': B, 'C': C, 'D': D, 'E': (0, 0, 12), 'F': (12, 0, 12), 'G': (12, 12, 12), 'H': (0, 12, 12),
       'M': M, 'N': N, 'Q': (5, 5, 0), 'P': (5, 5, 47/12), 'T': (5, 5, 12)}
scr = {k: proj(v) for k, v in pts.items()}
for k, v in scr.items():
    print(k, tuple(round(c, 1) for c in v))
assert all(v[1] < 860 for v in scr.values())
print('sphere silhouette radius px ~', round(float(R_ans)*40, 1), 'lowest y', round(scr['P'][1] + float(R_ans)*40, 1))
assert scr['P'][1] + float(R_ans)*40 < 860

print('all checks pass: R = 97/12; variant R = 13')
