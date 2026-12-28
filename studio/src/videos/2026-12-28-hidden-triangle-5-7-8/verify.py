"""Checks for 2026-12-28-hidden-triangle-5-7-8 (amc_practice_amc10_mock_test_template:c3-002).

x^2+xy+y^2=25, y^2+yz+z^2=49, z^2+zx+x^2=64, x,y,z>0  ->  x^2+y^2+z^2 = 49 (choice B).
Run: python3 verify.py
"""
import json
import math
from pathlib import Path

import sympy as sp

R3 = math.sqrt(3)
HERE = Path(__file__).resolve().parent
x, y, z, K = sp.symbols('x y z K')
E1, E2, E3 = x**2 + x*y + y**2, y**2 + y*z + z**2, z**2 + z*x + x**2
T, P, Q = x + y + z, x*y + y*z + z*x, x**2 + y**2 + z**2


def positive_solutions(a, b, c):
    """Every positive solution, no triangle used: scan x, get y and z from equations 1 and 3 (one positive root each)."""
    def yz(X):
        return ((-X + math.sqrt(4*a - 3*X*X))/2, (-X + math.sqrt(4*c - 3*X*X))/2)

    def f(X):
        Y, Z = yz(X)
        return Y*Y + Y*Z + Z*Z - b
    top = min(math.sqrt(a), math.sqrt(c))
    xs = [top*i/20000 for i in range(1, 20000)]
    out = []
    for lo, hi in zip(xs, xs[1:]):
        if f(lo)*f(hi) < 0:
            for _ in range(100):
                m = (lo + hi)/2
                lo, hi = (m, hi) if f(lo)*f(m) > 0 else (lo, m)
            out.append((lo, *yz(lo)))
    return out


# ---- 1. The answer ----
sols = positive_solutions(25, 49, 64)
assert len(sols) == 1
X, Y, Z = sols[0]
assert abs(X*X + Y*Y + Z*Z - 49) < 1e-9 and abs(X*Y + Y*Z + Z*X - 40) < 1e-9
choices = [40, 49, 69, 89, 98]
assert choices.index(49) == 1  # bank correct_index
# exact: x, y, z = 40, 25, 64 over root 129 (so solving for each letter is messy)
ex = {x: 40/sp.sqrt(129), y: 25/sp.sqrt(129), z: 64/sp.sqrt(129)}
assert [e.subs(ex) for e in (E1, E2, E3, Q, P)] == [25, 49, 64, 49, 40]

# ---- 2. The 120-degree pattern ----
a, b = sp.symbols('a b', positive=True)
assert sp.expand((a + b/2)**2 + (b*sp.sqrt(3)/2)**2 - (a**2 + a*b + b**2)) == 0
assert sp.cos(2*sp.pi/3) == sp.Rational(-1, 2)

# ---- 3. Figure: A=(0,0), C=(8,0), B=(5/2, 5root3/2), P at 120 degrees to every pair ----
A, C, B = (0, 0), (8, 0), (2.5, 2.5*R3)
assert abs(math.dist(A, B) - 5) < 1e-12 and abs(math.dist(B, C) - 7) < 1e-12 and math.dist(C, A) == 8
px = (X*X - Z*Z + 64)/16          # PA = x, PC = z
Pt = (px, math.sqrt(X*X - px*px))
assert abs(math.dist(Pt, B) - Y) < 1e-9
print('PA, PB, PC =', [round(v, 3) for v in (X, Y, Z)], ' P =', [round(v, 3) for v in Pt])
assert [round(v, 3) for v in Pt] == [2.791, 2.148]
assert [round(v, 3) for v in (X, Y, Z)] == [3.522, 2.201, 5.635]
for U, V in ((A, B), (B, C), (C, A)):
    u, v = [(W[0] - Pt[0], W[1] - Pt[1]) for W in (U, V)]
    cos = (u[0]*v[0] + u[1]*v[1])/math.hypot(*u)/math.hypot(*v)
    assert abs(cos + 0.5) < 1e-9
# foot of the height from B on line AP lies beyond P, at distance y/2; height = y root3/2
d = (Pt[0]/X, Pt[1]/X)
along = B[0]*d[0] + B[1]*d[1]
foot = (along*d[0], along*d[1])
assert abs(along - (X + Y/2)) < 1e-9 and abs(math.dist(foot, B) - Y*R3/2) < 1e-9
assert [round(v, 3) for v in foot] == [3.663, 2.82]

# ---- 4. Heron and slices ----
assert (5 + 7 + 8)/2 == 10 and (10 - 5, 10 - 7, 10 - 8) == (5, 3, 2)
assert 10*5*3*2 == 300 and sp.sqrt(300) == 10*sp.sqrt(3)
assert abs(8*B[1]/2 - 10*R3) < 1e-9           # base times height agrees with Heron
assert abs(R3/4*(X*Y + Y*Z + Z*X) - 10*R3) < 1e-9
assert sp.simplify(10*sp.sqrt(3)*4/sp.sqrt(3)) == 40
assert sp.expand(E1 + E2 + E3 - 2*Q - P) == 0 and 25 + 49 + 64 == 138
assert 138 - 40 == 98 and 98/2 == 49

# ---- 5. Solution 2 ----
assert sp.expand(E3 - E2 - (x - y)*T) == 0 and 64 - 49 == 15
assert sp.expand(E2 - E1 - (z - x)*T) == 0 and 49 - 25 == 24
assert sp.expand(E3 - E1 - (z - y)*T) == 0 and 64 - 25 == 39
assert 15**2 + 24**2 + 39**2 == 2322
assert sp.expand((x - y)**2 + (z - x)**2 + (z - y)**2 - (2*Q - 2*P)) == 0   # = (138 - K) - 2K
assert sp.expand(T**2 - Q - 2*P) == 0
assert sp.expand((138 - K)/2 + 2*K - (138 + 3*K)/2) == 0
assert 2*2322 == 4644 and 138**2 == 19044 and 19044 - 4644 == 14400 and 14400 == 9*1600
assert set(sp.solve((138 - 3*K)*(138 + 3*K) - 4644, K)) == {-40, 40}

# ---- 6. Traps ----
assert 138/2 == 69 and 40 + 49 == 89 and 138 - 40 == 98

# ---- 7. Variant: 4, 49, 49 -> 43 ----
vs = positive_solutions(4, 49, 49)
assert len(vs) == 1
assert abs(sum(v*v for v in vs[0]) - 43) < 1e-9
assert (2 + 7 + 7)/2 == 8 and (8 - 2, 8 - 7, 8 - 7) == (6, 1, 1)
assert 8*6*1*1 == 48 and sp.sqrt(48) == 4*sp.sqrt(3)
assert sp.simplify(4*sp.sqrt(3)*4/sp.sqrt(3)) == 16
assert 4 + 49 + 49 == 102 and 102 - 16 == 86 and 86/2 == 43
assert 43 not in choices
VA, VB, VC = (0, 0), (2, 0), (1, 4*R3)        # variant figure in brief.md
assert abs(math.dist(VB, VC) - 7) < 1e-12 and abs(math.dist(VC, VA) - 7) < 1e-12

# ---- 8. Script shape ----
n = json.loads((HERE / 'narration.json').read_text())
assert sum(len(s['lines']) for s in n['scenes']) <= 58
assert all(s['hold'] == 5 for s in n['scenes'] if s.get('kind') == 'pause')
print('all checks passed')
