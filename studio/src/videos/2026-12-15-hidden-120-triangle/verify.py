"""Checks for 2026-12-15-hidden-120-triangle (amc_practice_amc10_algebra_template:c5-001).

x^2+xy+y^2=27, y^2+yz+z^2=16, z^2+zx+x^2=43, x,y,z>0  ->  xy+yz+zx = 24 (choice B).
Run: python3 verify.py
"""
import math
import itertools
import sympy as sp

R3 = math.sqrt(3)


def solve_numeric(a, b, c):
    """Positive solution of x^2+xy+y^2=a, y^2+yz+z^2=b, z^2+zx+x^2=c by Newton from many starts."""
    found = []
    for s in itertools.product([0.5, 1.5, 3, 5], repeat=3):
        x, y, z = map(float, s)
        for _ in range(200):
            F = [x*x+x*y+y*y-a, y*y+y*z+z*z-b, z*z+z*x+x*x-c]
            J = [[2*x+y, x+2*y, 0], [0, 2*y+z, y+2*z], [2*x+z, 0, 2*z+x]]
            d = sp.Matrix(J).solve(sp.Matrix(F))
            x, y, z = x-float(d[0]), y-float(d[1]), z-float(d[2])
        if min(x, y, z) > 0 and max(abs(v) for v in [x*x+x*y+y*y-a, y*y+y*z+z*z-b, z*z+z*x+x*x-c]) < 1e-9:
            found.append((x, y, z))
    assert found, "no positive solution"
    ks = {round(x*y+y*z+z*x, 9) for x, y, z in found}
    assert len(ks) == 1, ks
    return found[0], ks.pop()


# ---- 1. The answer (numeric solve, every positive solution gives the same K) ----
(x, y, z), K = solve_numeric(27, 16, 43)
print("x,y,z =", x, y, z, " K =", K)
assert abs(K - 24) < 1e-9
choices = [12, 24, 48, 72, 96]
assert choices.index(24) == 1  # bank correct_index = 1
# x, y, z are not nice numbers ("messy decimals")
for v in (x, y, z):
    assert abs(v - round(v)) > 0.1 and abs(2*v - round(2*v)) > 0.1

# ---- 2. The 120-degree pattern: c^2 = (a + b/2)^2 + (b*sqrt3/2)^2 = a^2+ab+b^2 ----
a, b = sp.symbols('a b', positive=True)
assert sp.expand((a + b/2)**2 + (b*sp.sqrt(3)/2)**2 - (a**2 + a*b + b**2)) == 0
assert sp.expand((a + b/2)**2 - (a**2 + a*b + b**2/4)) == 0
# law of cosines check: cos(120) = -1/2
assert sp.cos(sp.Rational(2, 3)*sp.pi) == sp.Rational(-1, 2)
# derivation figure: a=3, b=2. O=(0,0), far end of a = (-3,0), tip of b = (1, sqrt3), foot F=(1,0)
tip = (2*math.cos(math.radians(60)), 2*math.sin(math.radians(60)))
assert abs(tip[0]-1) < 1e-12 and abs(tip[1]-R3) < 1e-12
assert abs((3+1)**2 + 3 - (9+6+4)) < 1e-12  # 16+3 = 19 = 3^2+3*2+2^2

# ---- 3. Solution 1: campfire figure ----
# P = origin; A = x at angle 90+?; place B=(0,0), C=(4,0), A=(0,3sqrt3) and find P.
AB2, BC2, CA2 = 27, 16, 43
assert AB2 + BC2 == CA2  # right angle at B
Bp = (0.0, 0.0); Cp = (4.0, 0.0); Ap = (0.0, 3*R3)
# P with PA=x, PB=y, PC=z
import numpy as np
P = np.array([1.0, 1.0])
for _ in range(100):
    f = np.array([np.hypot(*(P-np.array(Ap)))-x, np.hypot(*(P-np.array(Bp)))-y])
    J = np.array([(P-np.array(Ap))/np.hypot(*(P-np.array(Ap))), (P-np.array(Bp))/np.hypot(*(P-np.array(Bp)))])
    P = P - np.linalg.solve(J, f)
assert abs(np.hypot(*(P-np.array(Cp))) - z) < 1e-9
print("P =", P)
def ang(U, V):
    u = np.array(U)-P; v = np.array(V)-P
    return math.degrees(math.acos(u@v/np.linalg.norm(u)/np.linalg.norm(v)))
for U, V in [(Ap, Bp), (Bp, Cp), (Cp, Ap)]:
    assert abs(ang(U, V) - 120) < 1e-7
# P inside ABC (the three slices tile ABC)
assert P[0] > 0 and P[1] > 0 and P[0]/4 + P[1]/(3*R3) < 1
area_big = 0.5 * math.sqrt(27) * 4
assert abs(math.sqrt(27) - 3*R3) < 1e-12
assert abs(area_big - 6*R3) < 1e-12
# slice area: 1/2 * x * (y*sqrt3/2) = sqrt3/4 * xy ; sum of slices = area_big
slices = R3/4*(x*y + y*z + z*x)
assert abs(slices - area_big) < 1e-9
# shoelace check of slices
def tri(U, V, W):
    return abs((V[0]-U[0])*(W[1]-U[1]) - (W[0]-U[0])*(V[1]-U[1]))/2
assert abs(tri(P, Ap, Bp) - R3/4*x*y) < 1e-9
assert abs(tri(P, Bp, Cp) - R3/4*y*z) < 1e-9
assert abs(tri(P, Cp, Ap) - R3/4*z*x) < 1e-9
assert sp.simplify(6*sp.sqrt(3) * 4/sp.sqrt(3)) == 24

# ---- 4. Solution 2: all algebra ----
X, Y, Z, T, Kk = sp.symbols('x y z T K')
e1 = X**2+X*Y+Y**2; e2 = Y**2+Y*Z+Z**2; e3 = Z**2+Z*X+X**2
s = X+Y+Z; Kexpr = X*Y+Y*Z+Z*X; Q = X**2+Y**2+Z**2
assert sp.expand(e1+e2+e3 - (2*Q + Kexpr)) == 0           # 2Q + K = 86
assert 27+16+43 == 86
assert sp.expand(e3-e2 - (X-Y)*s) == 0 and 43-16 == 27      # (x-y)T = 27
assert sp.expand(e3-e2 - ((X**2-Y**2) + Z*(X-Y))) == 0
assert sp.expand(e1-e2 - (X-Z)*s) == 0 and 27-16 == 11      # (x-z)T = 11
assert sp.expand(e3-e1 - (Z-Y)*s) == 0 and 43-27 == 16      # (z-y)T = 16
assert 11**2 + 16**2 + 27**2 == 1106
assert sp.expand((X-Y)**2+(X-Z)**2+(Z-Y)**2 - (2*Q - 2*Kexpr)) == 0
# 2Q - 2K = (86 - K) - 2K = 86 - 3K ;  T^2 = Q + 2K = (86-K)/2 + 2K = (86+3K)/2
assert sp.expand(s**2 - (Q + 2*Kexpr)) == 0
assert sp.simplify((86-Kk)/2 + 2*Kk - (86+3*Kk)/2) == 0
# (86-3K) * (86+3K)/2 = 1106  ->  (86-3K)(86+3K) = 2212
assert 1106*2 == 2212 and 86**2 == 7396 and 7396-2212 == 5184 and 5184 % 9 == 0 and 5184//9 == 576 and 24**2 == 576
sols = sp.solve(sp.Eq((86-3*Kk)*(86+3*Kk), 2212), Kk)
assert set(sols) == {-24, 24}  # K > 0 since x,y,z > 0
# numeric cross-checks
assert abs((x-y)*(x+y+z) - 27) < 1e-9 and abs((x-z)*(x+y+z) - 11) < 1e-9 and abs((z-y)*(x+y+z) - 16) < 1e-9
assert abs((x+y+z)**2 - 79) < 1e-9  # T^2 = (86+72)/2 = 79

# ---- 5. Traps ----
assert sp.simplify(6*sp.sqrt(3) / (sp.sqrt(3)/2)) == 12                  # A: no 1/2 in slices
assert sp.simplify(sp.sqrt(27)*4) == 12*sp.sqrt(3)                       # C: no 1/2 in big area
assert sp.simplify(12*sp.sqrt(3) / (sp.sqrt(3)/4)) == 48
assert sp.simplify(6*sp.sqrt(3) * 4*sp.sqrt(3)) == 72                    # D: times 4 root 3
assert sp.simplify(sp.Rational(1, 2)*3*sp.sqrt(3)*16) == 24*sp.sqrt(3)   # E: BC = 16
assert sp.simplify(24*sp.sqrt(3) / (sp.sqrt(3)/4)) == 96

# ---- 6. Variant: 21, 12, 9 -> 12 ----
(vx, vy, vz), VK = solve_numeric(21, 12, 9)
print("variant x,y,z =", vx, vy, vz, " K =", VK)
assert abs(VK - 12) < 1e-9
# AB^2 = 21 (x,y), BC^2 = 12 (y,z), CA^2 = 9 (z,x): 12 + 9 = 21 -> right angle at C
assert 12 + 9 == 21
assert abs(math.sqrt(12) - 2*R3) < 1e-12
assert sp.simplify(sp.Rational(1, 2)*2*sp.sqrt(3)*3) == 3*sp.sqrt(3)
assert sp.simplify(3*sp.sqrt(3) * 4/sp.sqrt(3)) == 12
# algebra route also gives 12: total 42, diffs 9, 12... (86 -> 42)
assert sp.solve(sp.Eq((42-3*Kk)*(42+3*Kk), 2*((21-12)**2 + (21-9)**2 + (12-9)**2)), Kk) in ([-12, 12], [12, -12])

print("all checks passed")
